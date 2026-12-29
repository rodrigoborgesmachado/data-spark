import { useEffect, useMemo, useRef, useState } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { Link } from "react-router-dom";
import { EmptyState, ErrorState, LoadingState } from "../../components/Feedback";
import { AI_ANALYSES_PER_MONTH } from "../../routes/plans";
import { fetchSpendingAnalysis } from "../../services/api";
import { AI_PERIODS, buildAiAnalysis, buildDiagnosis, compareDiagnosis, reorganize } from "../../utils/mobills/aiAnalysis.js";
import { loadAiStorage, saveAiStorage } from "../../utils/mobills/aiStorage.js";
import { formatMoney, formatMonthKey } from "../../utils/mobills/formatters.js";
import AiAnalysisResult from "./AiAnalysisResult";

const MOBILLS_TEXTS = {
  description: `Separa os gastos únicos do dia a dia, sugere categorias mais claras e mostra onde dá para economizar. Usa todas as despesas do período escolhido, contado a partir do último mês da planilha, sem os filtros da página. São até ${AI_ANALYSES_PER_MONTH} análises por mês, somadas às do analisador de fatura.`,
  period: (value) => `Últimos ${value} meses`,
  privacy: "A planilha e o nome das contas não são enviados.",
  saved: "As dicas ficam salvas só neste navegador, para mostrar o que mudou quando você importar uma planilha mais nova.",
  emptyTitle: "Sem despesas para analisar",
  empty: "A planilha não tem despesas até a data de hoje.",
};

function SentData({ payload, names, omitted, disabled, onToggle }) {
  return (
    <details className="mobills-ai-data">
      <summary>Ver os dados que serão enviados e retirar nomes</summary>
      <h3>Nomes de lugares e pessoas</h3>
      <p className="hint">Toque em um nome para não enviá-lo. O valor continua nos totais da categoria.</p>
      <div className="mobills-chips">
        {names.map(({ key, name }) => (
          <button key={key} type="button" className={omitted.has(key) ? "is-off" : ""} aria-pressed={omitted.has(key)} disabled={disabled} onClick={() => onToggle(key)}>
            {name}<i className={`bi bi-${omitted.has(key) ? "plus" : "x"}`} aria-hidden="true" />
          </button>
        ))}
      </div>
      <h3>Total por mês</h3>
      <div className="mobills-mini-table">
        {payload.mensal.map((item) => (
          <span key={item.mes}>{formatMonthKey(item.mes)}: {formatMoney(item.total)}{item.parcial ? " (mês em andamento)" : ""}</span>
        ))}
      </div>
      <h3>Categorias</h3>
      <div className="mobills-mini-table">
        {payload.categorias.map((item) => (
          <span key={item.id}>
            {item.nome}: total {formatMoney(item.total)}, {item.lancamentos} lançamentos em {item.mesesComGasto} meses, média mensal {formatMoney(item.mediaMensal)}, média recente {formatMoney(item.mediaRecente)}
            {item.mediaAnterior === null ? "" : `, média anterior ${formatMoney(item.mediaAnterior)}`}
          </span>
        ))}
      </div>
      <h3>Possíveis recorrências</h3>
      <div className="mobills-mini-table">
        {payload.recorrencias.map((item) => (
          <span key={item.id}>{item.nome}: {formatMoney(item.mediaMensal)} por mês, em {item.meses} meses, de {formatMoney(item.primeiroValor)} para {formatMoney(item.ultimoValor)}</span>
        ))}
      </div>
      <h3>Lugares</h3>
      <div className="mobills-mini-table">
        {payload.lugares.map((item) => (
          <span key={item.id}>{item.nome} ({item.categorias}): {item.lancamentos} vezes, total {formatMoney(item.total)}, média mensal {formatMoney(item.mediaMensal)}</span>
        ))}
      </div>
      <h3>Maiores gastos</h3>
      <div className="mobills-mini-table">
        {payload.maioresGastos.map((item) => <span key={item.id}>{item.nome} ({item.categoria}), {formatMonthKey(item.mes)}: {formatMoney(item.valor)}</span>)}
      </div>
    </details>
  );
}

function Comparison({ comparison }) {
  return (
    <div className="mobills-recurrences">
      <h3>Desde o último diagnóstico</h3>
      <p className="hint">Média de {comparison.months === 1 ? "1 mês completo" : `${comparison.months} meses completos`} depois da análise anterior.</p>
      <ul className="mobills-insights">
        {comparison.items.map((item) => (
          <li key={`${item.kind}-${item.key}`}>
            <i className={`bi bi-arrow-${item.change > 0 ? "up" : "down"}-circle`} aria-hidden="true" />
            <div>
              <strong>{item.name}: {item.change > 0 ? "subiu" : item.change < 0 ? "caiu" : "ficou igual"}{item.change ? ` ${formatMoney(Math.abs(item.change))} por mês` : ""}</strong>
              <p className="mobills-summary-text">Era {formatMoney(item.monthly)} e agora é {formatMoney(item.current)}. Dica: {item.title}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function AiAnalysisPanel({ transactions, today, storageKey, texts = MOBILLS_TEXTS, children }) {
  const [months, setMonths] = useState(12);
  const [consent, setConsent] = useState(false);
  const [omitted, setOmitted] = useState(() => new Set());
  const [stored, setStored] = useState(() => loadAiStorage(storageKey));
  const [{ status, analysis, source, error }, setState] = useState({ status: "idle" });
  const requestRef = useRef(0);
  const data = useMemo(() => buildAiAnalysis(transactions, months, { today, omitted }), [transactions, months, omitted, today]);
  const names = useMemo(() => {
    const refs = Object.values(buildAiAnalysis(transactions, months, { today })?.refs ?? {}).concat(Object.values(data?.refs ?? {}));
    return [...new Map(refs.filter((ref) => ref.kind !== "category").map((ref) => [ref.key, ref])).values()];
  }, [transactions, months, data, today]);
  const comparison = useMemo(() => compareDiagnosis(transactions, stored.diagnosis, today), [transactions, stored.diagnosis, today]);
  const organized = useMemo(
    () => (analysis && source === data ? reorganize(transactions, months, analysis, data.refs, stored.overrides, today) : null),
    [analysis, source, data, months, stored.overrides, transactions, today],
  );

  useEffect(() => {
    requestRef.current += 1;
    setConsent(false);
    setState({ status: "idle" });
  }, [data]);

  function updateStored(next) {
    setStored(next);
    saveAiStorage(next, storageKey);
  }

  function toggleName(key) {
    setOmitted((current) => {
      const next = new Set(current);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  }

  function clearStored() {
    setStored({ overrides: {}, diagnosis: null });
    saveAiStorage(null, storageKey);
  }

  async function analyze() {
    const request = ++requestRef.current;
    setState({ status: "loading" });
    try {
      const result = await fetchSpendingAnalysis({ ...data.payload, consentimento: consent });
      if (request !== requestRef.current) return;
      setState({ status: "success", analysis: result, source: data });
      updateStored({ ...stored, diagnosis: buildDiagnosis(transactions, months, result, data.refs, today) });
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
          <h2 className="panel__title">Diagnóstico e organização dos gastos</h2>
          <p className="muted">{texts.description}</p>
        </div>
        <Form.Select className="tool-select mobills-compact-select" aria-label="Período da análise com IA" value={months} disabled={loading} onChange={(event) => setMonths(Number(event.target.value))}>
          {AI_PERIODS.map((value) => <option key={value} value={value}>{texts.period(value)}</option>)}
        </Form.Select>
      </div>

      {children}
      {comparison ? <Comparison comparison={comparison} /> : null}

      {data ? (
        <>
          <SentData payload={data.payload} names={names} omitted={omitted} disabled={loading} onToggle={toggleName} />
          <Form.Check
            id="mobills-ai-consent"
            type="checkbox"
            checked={consent}
            disabled={loading}
            onChange={(event) => setConsent(event.target.checked)}
            label="Autorizo o envio destes dados à SunSale System e à OpenAI para gerar a análise."
          />
          <p className="hint">
            {texts.privacy} Os nomes de lugares e as descrições dos maiores gastos são, e podem incluir pessoas: confira antes de autorizar.
            {" "}Veja a <Link to="/politica-de-privacidade">Política de Privacidade</Link>.
          </p>
          <div className="form__row">
            <Button className="btn" type="button" onClick={analyze} disabled={!consent || loading}>
              <i className="bi bi-stars" aria-hidden="true" />
              {loading ? "Analisando..." : "Analisar com IA"}
            </Button>
            {stored.diagnosis || Object.keys(stored.overrides).length ? (
              <Button variant="outline-secondary" className="btn btn--ghost" type="button" onClick={clearStored} disabled={loading}>
                Apagar diagnóstico salvo
              </Button>
            ) : null}
          </div>
          <p className="hint">{texts.saved}</p>
          {loading ? <LoadingState>Analisando seus gastos. Pode levar até um minuto…</LoadingState> : null}
          {status === "error" ? <ErrorState>{error}</ErrorState> : null}
          {organized ? (
            <AiAnalysisResult
              analysis={analysis}
              refs={data.refs}
              organized={organized}
              onOverride={(category, type) => updateStored({ ...stored, overrides: { ...stored.overrides, [category]: type } })}
            />
          ) : null}
        </>
      ) : (
        <EmptyState title={texts.emptyTitle}>{texts.empty}</EmptyState>
      )}
    </section>
  );
}
