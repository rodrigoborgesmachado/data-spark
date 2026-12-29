import { useMemo, useRef, useState } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Modal from "react-bootstrap/Modal";
import { ErrorState, LoadingState } from "../../components/Feedback";
import PageHeader from "../../components/PageHeader";
import { addMonths, analyzeBill, mergeBill } from "../../utils/cardBill/analysis.js";
import { AI_STORAGE_KEY } from "../../utils/cardBill/aiData.js";
import { readBillFile } from "../../utils/cardBill/reader.js";
import { saveAiStorage } from "../../utils/mobills/aiStorage.js";
import { loadCardBills, saveCardBills } from "../../utils/cardBill/storage.js";
import { formatMoney, formatMonthKey, formatNumber } from "../../utils/mobills/formatters.js";
import BillAiPanel from "./BillAiPanel";
import BillCharts from "./BillCharts";
import BillComparison from "./BillComparison";
import BillPurchases from "./BillPurchases";
import BillSummary from "./BillSummary";

function UploadPanel({ isLoading, onFiles }) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  return (
    <section
      className={`panel mobills-upload ${isDragging ? "is-dragging" : ""}`}
      onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(event) => { event.preventDefault(); setIsDragging(false); onFiles([...event.dataTransfer.files]); }}
      aria-busy={isLoading}
    >
      <div className="mobills-upload__icon" aria-hidden="true"><i className="bi bi-credit-card" /></div>
      <div className="mobills-upload__content">
        <p className="eyebrow">Importação local</p>
        <h2 className="panel__title">Arraste as faturas do Nubank</h2>
        <p className="muted">O Nubank exporta um arquivo por mês. Envie um ou vários de uma vez e, no mês seguinte, só a fatura nova.</p>
        <p className="hint">Formato aceito: .csv. As faturas ficam salvas só neste navegador, e os arquivos não são enviados a servidores. A análise com IA é opcional e envia só totais e alguns gastos, com a sua autorização.</p>
      </div>
      <div className="mobills-upload__actions">
        <Form.Control
          ref={inputRef}
          className="sr-only"
          aria-label="Faturas do cartão"
          type="file"
          accept=".csv"
          multiple
          onChange={(event) => { onFiles([...event.target.files]); event.target.value = ""; }}
        />
        <Button className="btn" type="button" onClick={() => inputRef.current?.click()} disabled={isLoading}>
          <i className="bi bi-upload" aria-hidden="true" />
          {isLoading ? "Carregando..." : "Selecionar faturas"}
        </Button>
      </div>
    </section>
  );
}

function PendingMonth({ bill, onConfirm, onCancel }) {
  const [month, setMonth] = useState("");
  const lastDate = bill.items.reduce((last, item) => (item.date > last ? item.date : last), "");
  const options = [0, 1, 2].map((count) => addMonths(lastDate.slice(0, 7), count));

  return (
    <section className="panel">
      <h2 className="panel__title">Qual é o mês de vencimento desta fatura?</h2>
      <p className="muted">O nome do arquivo {bill.fileName} não tem a data. A última compra é de {lastDate.split("-").reverse().join("/")}.</p>
      <div className="mobills-upload__actions">
        <Form.Select className="tool-select mobills-compact-select" aria-label="Mês de vencimento" value={month} onChange={(event) => setMonth(event.target.value)}>
          <option value="">Escolha o mês</option>
          {options.map((option) => <option key={option} value={option}>{formatMonthKey(option)}</option>)}
        </Form.Select>
        <Button type="button" disabled={!month} onClick={() => onConfirm({ ...bill, month })}>Adicionar fatura</Button>
        <Button variant="outline-secondary" className="btn btn--ghost" type="button" onClick={onCancel}>Descartar</Button>
      </div>
    </section>
  );
}

function BillList({ analyses, selected, onSelect, onRemove, onClear }) {
  return (
    <section className="panel">
      <div className="panel__head mobills-section-head">
        <div>
          <p className="eyebrow">Faturas</p>
          <h2 className="panel__title">Escolha a fatura para analisar</h2>
          <p className="muted">O mês é o do vencimento. Se a fatura ainda estiver aberta, os valores são parciais: envie o arquivo de novo depois do fechamento.</p>
        </div>
        <Button variant="outline-secondary" className="btn btn--ghost btn--danger" type="button" onClick={onClear}>Apagar tudo</Button>
      </div>
      <div className="mobills-ai-table">
        <table>
          <thead><tr><th>Vencimento</th><th className="is-number">Compras</th><th className="is-number">Total</th><th><span className="sr-only">Ações</span></th></tr></thead>
          <tbody>
            {[...analyses].reverse().map((bill) => (
              <tr key={bill.month}>
                <td>
                  <Form.Check type="radio" name="card-bill" id={`bill-${bill.month}`} label={formatMonthKey(bill.month)} checked={bill.month === selected} onChange={() => onSelect(bill.month)} />
                </td>
                <td className="is-number">{formatNumber(bill.purchases.length)}</td>
                <td className="is-number">{formatMoney(bill.total)}</td>
                <td className="is-number">
                  <Button size="sm" variant="outline-secondary" type="button" aria-label={`Remover a fatura de ${formatMonthKey(bill.month)}`} onClick={() => onRemove(bill.month)}>Remover</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function CardBillAnalyzer({ title }) {
  const [data, setData] = useState(loadCardBills);
  const [selectedMonth, setSelectedMonth] = useState("");
  const [pending, setPending] = useState([]);
  const [messages, setMessages] = useState([]);
  const [errors, setErrors] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(true);
  const [isClearing, setIsClearing] = useState(false);

  const analyses = useMemo(() => data.bills.map((bill) => analyzeBill(bill, data.overrides)), [data]);
  const current = analyses.find((bill) => bill.month === selectedMonth) ?? analyses.at(-1);

  function update(next) {
    setData(next);
    setIsSaved(saveCardBills(next));
  }

  function describe(bill, bills) {
    const action = bills.some((item) => item.month === bill.month) ? "substituída" : "adicionada";
    const ignored = bill.ignored ? ` ${formatNumber(bill.ignored)} linhas inválidas foram ignoradas.` : "";
    return `Fatura de ${formatMonthKey(bill.month)} ${action}, com ${formatNumber(bill.items.length)} lançamentos.${ignored}`;
  }

  async function importFiles(files) {
    if (!files.length || isLoading) return;
    setIsLoading(true);
    const results = await Promise.allSettled(files.map(readBillFile));
    const read = results.filter((result) => result.status === "fulfilled").map((result) => result.value);
    const nextMessages = [];
    let bills = data.bills;
    read.filter((bill) => bill.month).forEach((bill) => {
      nextMessages.push(describe(bill, bills));
      bills = mergeBill(bills, bill);
    });
    if (bills !== data.bills) {
      update({ ...data, bills });
      setSelectedMonth("");
    }
    setPending((items) => [...items, ...read.filter((bill) => !bill.month)]);
    setMessages(nextMessages);
    setErrors(results.flatMap((result, index) => (result.status === "rejected" ? [`${files[index].name}: ${result.reason.message}`] : [])));
    setIsLoading(false);
  }

  function confirmPending(bill) {
    setMessages([describe(bill, data.bills)]);
    update({ ...data, bills: mergeBill(data.bills, bill) });
    setSelectedMonth(bill.month);
    setPending((items) => items.slice(1));
  }

  function removeBill(month) {
    update({ ...data, bills: data.bills.filter((bill) => bill.month !== month) });
    setMessages([`Fatura de ${formatMonthKey(month)} removida deste navegador.`]);
  }

  function clearAll() {
    update({ bills: [], overrides: {} });
    saveAiStorage(null, AI_STORAGE_KEY);
    setMessages([]);
    setErrors([]);
    setPending([]);
    setIsClearing(false);
  }

  return (
    <section className="verify mobills-page">
      <PageHeader eyebrow="Ferramentas" title={title} description="Veja para onde foi o dinheiro da fatura do Nubank, quanto dos próximos meses já está comprometido em parcelas e o que mudou de um mês para o outro." />

      <Modal show={isClearing} onHide={() => setIsClearing(false)} centered aria-labelledby="clear-bills-title">
        <Modal.Header closeButton><Modal.Title id="clear-bills-title">Apagar todas as faturas?</Modal.Title></Modal.Header>
        <Modal.Body>As faturas, as categorias corrigidas e o diagnóstico da IA serão apagadas deste navegador.</Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setIsClearing(false)}>Cancelar</Button>
          <Button variant="danger" onClick={clearAll}>Apagar tudo</Button>
        </Modal.Footer>
      </Modal>

      <UploadPanel isLoading={isLoading} onFiles={importFiles} />
      {isLoading ? <LoadingState>Lendo as faturas...</LoadingState> : null}
      {errors.map((error) => <ErrorState key={error}>{error}</ErrorState>)}
      {!isSaved ? <ErrorState>Não foi possível salvar neste navegador. A análise vale só até você fechar a página.</ErrorState> : null}
      {messages.length ? <div className="mobills-success" role="status">{messages.map((message, index) => <div key={index}>{message}</div>)}</div> : null}
      {pending.length ? <PendingMonth key={pending.length} bill={pending[0]} onConfirm={confirmPending} onCancel={() => setPending((items) => items.slice(1))} /> : null}

      {current ? (
        <>
          <BillList analyses={analyses} selected={current.month} onSelect={setSelectedMonth} onRemove={removeBill} onClear={() => setIsClearing(true)} />
          <BillSummary analyses={analyses} bill={current} />
          <BillAiPanel analyses={analyses} bill={current} fileName={data.bills.find((bill) => bill.month === current.month).fileName} />
          <BillComparison analyses={analyses} bill={current} />
          <BillCharts analyses={analyses} bill={current} />
          <BillPurchases key={current.month} bill={current} onCategoryChange={(key, category) => update({ ...data, overrides: { ...data.overrides, [key]: category } })} />
        </>
      ) : (
        <section className="panel mobills-before">
          <h2 className="panel__title">Como baixar a fatura</h2>
          <p className="muted">No app do Nubank, abra a fatura do cartão, escolha o mês e exporte em CSV. O arquivo vem com o nome Nubank_ seguido da data de vencimento: mantenha esse nome para o mês ser reconhecido.</p>
          <div className="mobills-info-list">
            <span>Com uma fatura, você vê categorias, estabelecimentos, parcelas futuras e cobranças para conferir.</span>
            <span>Com duas ou mais, vê também a comparação entre os meses e as cobranças que se repetem.</span>
          </div>
        </section>
      )}
    </section>
  );
}
