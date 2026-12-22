import { useState } from "react";
import { Link } from "react-router-dom";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Table from "react-bootstrap/Table";
import { useAuth } from "../../auth/AuthContext";
import { EmptyState, ErrorState, LoadingState } from "../../components/Feedback";
import PageHeader from "../../components/PageHeader";
import { BATCH_MAX, FREE_DOCUMENTS_MAX } from "../../routes/plans";
import { checkDocument, DOCUMENTS, generateDocuments, pickDocuments } from "../../utils/documents";
import { downloadCsv, downloadXlsx } from "../../utils/exportData";
import { readRows } from "./readFile";

const PREVIEW_MAX = 200;

function ExportButtons({ rows, name }) {
  const [error, setError] = useState("");
  return <>
    <Button type="button" variant="outline-secondary" onClick={() => downloadCsv(rows, name)}>Baixar CSV</Button>
    <Button type="button" variant="outline-secondary" onClick={() => { setError(""); downloadXlsx(rows, name).catch(() => setError("Não foi possível gerar o Excel.")); }}>Baixar Excel</Button>
    {error && <ErrorState>{error}</ErrorState>}
  </>;
}

function Generator({ type }) {
  const { premium } = useAuth();
  const { label } = DOCUMENTS[type];
  const max = premium ? BATCH_MAX : FREE_DOCUMENTS_MAX;
  const [quantity, setQuantity] = useState("1");
  const [punctuation, setPunctuation] = useState(true);
  const [alphanumeric, setAlphanumeric] = useState(false);
  const [values, setValues] = useState([]);
  const [copied, setCopied] = useState("");
  const [error, setError] = useState("");

  function generate(event) {
    event.preventDefault();
    const safeQuantity = Math.min(max, Math.max(1, Math.trunc(Number(quantity)) || 1));
    setQuantity(String(safeQuantity));
    setValues(generateDocuments(type, safeQuantity, { punctuation, alphanumeric }));
    setCopied("");
    setError("");
  }

  async function copy(id, text) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setError("");
    } catch {
      setCopied("");
      setError("Não foi possível copiar. Selecione o texto e copie manualmente.");
    }
  }

  return <>
    <Form className="form" onSubmit={generate}>
      <h2 className="panel__title">Gerar {label}</h2>
      <div className="form__group">
        <label htmlFor="document-quantity">Quantidade (até {max})</label>
        <Form.Control id="document-quantity" className="input" type="number" min={1} max={max} value={quantity} onChange={(event) => setQuantity(event.target.value)} />
        {!premium && <p className="hint">Com o <Link to="/planos">Premium</Link> você gera até {BATCH_MAX} por vez e exporta em CSV ou Excel.</p>}
      </div>
      {type === "cnpj" && <div className="form__group">
        <label htmlFor="document-format">Formato</label>
        <Form.Select id="document-format" className="input tool-select" value={alphanumeric ? "alphanumeric" : "numeric"} onChange={(event) => setAlphanumeric(event.target.value === "alphanumeric")}>
          <option value="numeric">Só números</option>
          <option value="alphanumeric">Com letras e números</option>
        </Form.Select>
      </div>}
      <label className="password-options__item">
        <Form.Check.Input type="checkbox" checked={punctuation} onChange={() => setPunctuation(!punctuation)} />
        Com pontuação
      </label>
      <div className="form__row"><Button type="submit">Gerar {label}</Button></div>
    </Form>

    {error && <ErrorState>{error}</ErrorState>}
    <section className="panel" aria-live="polite">
      <div className="panel__head">
        <h2 className="panel__title">Resultado</h2>
        {values.length > 0 && <div className="actions">
          <Button type="button" variant="outline-secondary" onClick={() => copy("all", values.join("\n"))}>{copied === "all" ? "Copiados" : "Copiar todos"}</Button>
          {premium && <ExportButtons rows={values.map((value) => ({ [label]: value }))} name={`${type}-gerados`} />}
        </div>}
      </div>
      {values.length ? <ul className="password-list">
        {values.map((value) => <li key={value} className="password-list__item">
          <strong className="password-list__value">{value}</strong>
          <Button type="button" variant="outline-secondary" aria-label={`Copiar ${value}`} onClick={() => copy(value, value)}>{copied === value ? "Copiado" : "Copiar"}</Button>
        </li>)}
      </ul> : <EmptyState>Os números gerados aparecerão aqui.</EmptyState>}
    </section>
  </>;
}

function Validator({ type }) {
  const { label, placeholder } = DOCUMENTS[type];
  const [value, setValue] = useState("");
  const [result, setResult] = useState(null);

  return <Form className="form" onSubmit={(event) => { event.preventDefault(); setResult(checkDocument(type, value)); }}>
    <h2 className="panel__title">Validar {label}</h2>
    <div className="form__group">
      <label htmlFor="document-value">{label}</label>
      <div className="form__row">
        <Form.Control id="document-value" value={value} placeholder={placeholder} inputMode={type === "cpf" ? "numeric" : undefined} autoCapitalize="characters" autoComplete="off"
          onChange={(event) => { setValue(event.target.value); setResult(null); }} />
        <Button type="submit">Validar</Button>
      </div>
      <p className="hint">Com ou sem pontuação. A validação confere o formato e os dígitos, mas não confirma se o {label} existe.</p>
    </div>
    <div role="status">
      {result && <p><span className={`pill ${result.valid ? "pill--success" : "pill--warning"}`}>{result.valid ? "Válido" : "Inválido"}</span> {result.valid ? result.value : result.reason}</p>}
    </div>
  </Form>;
}

function BatchValidator({ type }) {
  const { premium } = useAuth();
  const { label } = DOCUMENTS[type];
  const [text, setText] = useState("");
  const [results, setResults] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const valid = results.filter((result) => result.valid).length;

  function validate(values) {
    setResults(values.map((value) => ({ input: value, ...checkDocument(type, value) })));
    setError(values.length ? "" : `Nenhum ${label} encontrado.`);
  }

  async function selectFile(event) {
    const [file] = event.target.files;
    event.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      validate(pickDocuments(type, await readRows(file)));
    } catch (err) {
      setResults([]);
      setError(err?.message || "Não foi possível ler o arquivo.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="panel batch">
    <h2 className="panel__title"><i className="bi bi-stars" aria-hidden="true" /> Validar lista ou planilha</h2>
    {premium ? <>
      <Form className="form" onSubmit={(event) => { event.preventDefault(); validate(text.split(/[\n;,\t]/).map((item) => item.trim()).filter(Boolean)); }}>
        <div className="form__group">
          <label htmlFor="document-list">Lista de {label}</label>
          <Form.Control id="document-list" as="textarea" rows={6} className="input" value={text} onChange={(event) => setText(event.target.value)} />
          <p className="hint">Um por linha, ou separados por vírgula ou ponto e vírgula.</p>
        </div>
        <div className="form__row"><Button type="submit" disabled={busy}>Validar lista</Button></div>
        <div className="form__group">
          <label htmlFor="document-file">Ou escolha um arquivo CSV ou Excel (.xlsx)</label>
          <Form.Control id="document-file" type="file" accept=".csv,.txt,.xlsx" disabled={busy} onChange={selectFile} />
          <p className="hint">Usamos a coluna com {label} no título. O arquivo é lido no seu navegador e não é enviado a servidores.</p>
        </div>
      </Form>
      {busy && <LoadingState>Lendo arquivo…</LoadingState>}
      {error && <ErrorState>{error}</ErrorState>}
      {results.length > 0 && <>
        <div className="batch__result">
          <span role="status">{results.length} verificados: {valid} válidos e {results.length - valid} inválidos.</span>
          <div className="actions"><ExportButtons name={`${type}-validados`} rows={results.map((result) => ({ [label]: result.value, Situação: result.valid ? "Válido" : "Inválido", Motivo: result.reason }))} /></div>
        </div>
        <Table responsive hover className="data-table">
          <thead><tr><th scope="col">Item</th><th scope="col">{label}</th><th scope="col">Situação</th><th scope="col">Motivo</th></tr></thead>
          <tbody>{results.slice(0, PREVIEW_MAX).map((result, index) => <tr key={index}>
            <td>{index + 1}</td><td>{result.value}</td>
            <td><span className={`pill ${result.valid ? "pill--success" : "pill--warning"}`}>{result.valid ? "Válido" : "Inválido"}</span></td>
            <td>{result.reason}</td>
          </tr>)}</tbody>
        </Table>
        {results.length > PREVIEW_MAX && <p className="hint">Mostrando os {PREVIEW_MAX} primeiros. Baixe o arquivo para ver todos.</p>}
      </>}
    </> : <p className="muted">Com o <Link to="/planos">Premium</Link> você valida uma lista ou planilha inteira de uma vez e baixa o resultado em CSV ou Excel.</p>}
  </section>;
}

export default function DocumentTool({ type, title }) {
  const { label } = DOCUMENTS[type];
  return <section className="verify">
    <PageHeader eyebrow="Geradores de dados" title={title} description={`Gere números de ${label} para testes ou confira se um ${label} é válido. Tudo acontece no seu navegador, sem enviar os números a servidores.`} />
    <Generator type={type} />
    <Validator type={type} />
    <BatchValidator type={type} />
  </section>;
}
