import { useEffect, useMemo, useRef, useState } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { Link } from "react-router-dom";
import { EmptyState, ErrorState, LoadingState } from "../../components/Feedback";
import { AI_ANALYSES_PER_MONTH } from "../../routes/plans";
import { fetchSpendingAnalysis } from "../../services/api";
import { AI_PERIODS, buildAiAnalysis, findAiItem } from "../../utils/mobills/aiAnalysis.js";
import { formatMoney, formatMonthKey } from "../../utils/mobills/formatters.js";

function SentData({ data }) {
  return (
    <details className="mobills-ai-data">
      <summary>Ver os dados que serão enviados</summary>
      <h3>Total por mês</h3>
      <div className="mobills-mini-table">
        {data.mensal.map((item) => (
          <span key={item.mes}>{formatMonthKey(item.mes)}: {formatMoney(item.total)}{item.parcial ? " (mês em andamento)" : ""}</span>
        ))}
      </div>
      <h3>Categorias</h3>
      <div className="mobills-mini-table">
        {data.categorias.map((item) => (
          <span key={item.id}>
            {item.nome}: total {formatMoney(item.total)}, média mensal {formatMoney(item.mediaMensal)}, média recente {formatMoney(item.mediaRecente)}
            {item.mediaAnterior === null ? "" : `, média anterior ${formatMoney(item.mediaAnterior)}`}
          </span>
        ))}
      </div>
      {data.recorrencias.length ? <h3>Possíveis recorrências</h3> : null}
      <div className="mobills-mini-table">
        {data.recorrencias.map((item) => <span key={item.id}>{item.nome}: {formatMoney(item.mediaMensal)} por mês, em {item.meses} meses</span>)}
      </div>
      <h3>Maiores gastos</h3>
      <div className="mobills-mini-table">
        {data.maioresGastos.map((item) => <span key={item.id}>{item.nome} ({item.categoria}), {formatMonthKey(item.mes)}: {formatMoney(item.valor)}</span>)}
      </div>
    </details>
  );
}

function AnalysisResult({ analysis, data }) {
  return (
    <div className="mobills-recurrences" aria-live="polite">
      <h3>Resumo</h3>
      <p className="mobills-summary-text">{analysis.resumo}</p>
      <h3>Onde dá para economizar</h3>
      <ul className="mobills-insights">
        {analysis.dicas.map((tip) => (
          <li key={tip.id}>
            <i className="bi bi-piggy-bank" aria-hidden="true" />
            <div>
              <strong>{tip.titulo}</strong>
              <p className="mobills-summary-text">{tip.texto}</p>
              <span className="hint">
                {findAiItem(data, tip.id)?.nome}: {formatMoney(tip.gastoMensal)} por mês. Economia estimada: {formatMoney(tip.economiaMensal)} por mês.
              </span>
            </div>
          </li>
        ))}
      </ul>
      {analysis.revisar.length ? (
        <>
          <h3>Para revisar</h3>
          <ul className="mobills-insights">
            {analysis.revisar.map((item) => (
              <li key={item.id}>
                <i className="bi bi-search" aria-hidden="true" />
                <div><strong>{findAiItem(data, item.id)?.nome}</strong><p className="mobills-summary-text">{item.motivo}</p></div>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      <p className="hint">
        Texto gerado por IA, que pode errar. As economias são estimativas e não devem ser somadas, porque um gasto pode aparecer em mais de uma dica.
        {" "}Análises restantes neste mês: {analysis.restantes}.
      </p>
    </div>
  );
}

export default function AiAnalysisPanel({ transactions }) {
  const [months, setMonths] = useState(12);
  const [consent, setConsent] = useState(false);
  const [{ status, analysis, error }, setState] = useState({ status: "idle" });
  const requestRef = useRef(0);
  const data = useMemo(() => buildAiAnalysis(transactions, months), [transactions, months]);

  useEffect(() => {
    requestRef.current += 1;
    setConsent(false);
    setState({ status: "idle" });
  }, [data]);

  async function analyze() {
    const request = ++requestRef.current;
    setState({ status: "loading" });
    try {
      const result = await fetchSpendingAnalysis({ ...data, consentimento: consent });
      if (request === requestRef.current) setState({ status: "success", analysis: result });
    } catch (nextError) {
      if (request === requestRef.current) setState({ status: "error", error: nextError.message });
    }
  }

  const loading = status === "loading";

  return (
    <section className="panel" aria-busy={loading}>
      <div className="panel__head mobills-section-head">
        <div>
          <p className="eyebrow">Análise com IA</p>
          <h2 className="panel__title">Resumo e dicas para gastar menos</h2>
          <p className="muted">
            Usa todas as despesas do período escolhido, contado a partir do último mês da planilha, sem os filtros da página. São até {AI_ANALYSES_PER_MONTH} análises por mês.
          </p>
        </div>
        <Form.Select className="tool-select mobills-compact-select" aria-label="Período da análise com IA" value={months} disabled={loading} onChange={(event) => setMonths(Number(event.target.value))}>
          {AI_PERIODS.map((value) => <option key={value} value={value}>Últimos {value} meses</option>)}
        </Form.Select>
      </div>

      {data ? (
        <>
          <SentData data={data} />
          <Form.Check
            id="mobills-ai-consent"
            type="checkbox"
            checked={consent}
            disabled={loading}
            onChange={(event) => setConsent(event.target.checked)}
            label="Autorizo o envio destes dados à SunSale System e à OpenAI para gerar a análise."
          />
          <p className="hint">
            A planilha e o nome das contas não são enviados. As descrições dos maiores gastos e das recorrências são, e podem conter nomes de pessoas: confira antes de autorizar.
            {" "}Veja a <Link to="/politica-de-privacidade">Política de Privacidade</Link>.
          </p>
          <div className="form__row">
            <Button className="btn" type="button" onClick={analyze} disabled={!consent || loading}>
              <i className="bi bi-stars" aria-hidden="true" />
              {loading ? "Analisando..." : "Analisar com IA"}
            </Button>
          </div>
          {loading ? <LoadingState>Analisando seus gastos. Pode levar até um minuto…</LoadingState> : null}
          {status === "error" ? <ErrorState>{error}</ErrorState> : null}
          {status === "success" ? <AnalysisResult analysis={analysis} data={data} /> : null}
        </>
      ) : (
        <EmptyState title="Sem despesas para analisar">A planilha não tem despesas até a data de hoje.</EmptyState>
      )}
    </section>
  );
}
