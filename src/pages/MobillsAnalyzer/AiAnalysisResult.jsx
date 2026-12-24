import Form from "react-bootstrap/Form";
import { SPENDING_TYPES } from "../../utils/mobills/aiAnalysis.js";
import { formatMoney, formatPercent } from "../../utils/mobills/formatters.js";

const EFFORT_LABELS = { baixo: "Esforço baixo", medio: "Esforço médio", alto: "Esforço alto" };
const TYPE_HELP = {
  pontual: "Eventos e compras que não se repetem",
  fixo: "Compromissos com valor ou data certa",
  essencial: "Necessário, com valor que dá para ajustar",
  escolha: "Onde há mais liberdade para mudar",
};

export default function AiAnalysisResult({ analysis, refs, organized, onOverride }) {
  const tips = [...analysis.dicas].sort((a, b) => b.economiaMensal - a.economiaMensal);

  return (
    <div className="mobills-recurrences" aria-live="polite">
      <h3>Resumo</h3>
      <p className="mobills-summary-text">{analysis.resumo}</p>

      <h3>Para onde o dinheiro foi</h3>
      <div className="stats-grid mobills-quality-grid">
        {organized.types.map((item) => (
          <div className="stat-card" key={item.type}>
            <div className="stat-card__value mobills-stat-small">{formatMoney(item.total)}</div>
            <div className="stat-card__label">
              <strong>{SPENDING_TYPES[item.type]}</strong> ({formatPercent(organized.total ? item.total / organized.total : 0)}). {TYPE_HELP[item.type]}.
            </div>
          </div>
        ))}
      </div>
      <p className="mobills-summary-text">
        Sem os gastos únicos, o seu dia a dia custa em média <strong>{formatMoney(organized.daily.monthly)} por mês</strong>.
      </p>

      <h3>Onde dá para economizar</h3>
      <ul className="mobills-insights">
        {tips.map((tip) => (
          <li key={tip.id}>
            <i className="bi bi-piggy-bank" aria-hidden="true" />
            <div>
              <strong>{tip.titulo}</strong>
              <p className="mobills-summary-text">{tip.texto}</p>
              <span className="hint">
                {refs[tip.id]?.name}: {formatMoney(tip.gastoMensal)} por mês. Economia estimada: {formatMoney(tip.economiaMensal)} por mês, {formatMoney(tip.economiaMensal * 12)} por ano. {EFFORT_LABELS[tip.esforco]}.
              </span>
            </div>
          </li>
        ))}
      </ul>

      <h3>Seus gastos em uma organização melhor</h3>
      <p className="hint">Dia a dia do período refeito nas categorias sugeridas, sem os gastos únicos. A média considera só os meses completos.</p>
      <div className="mobills-ai-table" tabIndex="0" role="region" aria-label="Gastos na organização sugerida">
        <table>
          <thead>
            <tr><th>Categoria sugerida</th><th>Junta</th><th className="is-number">Média por mês</th><th className="is-number">Total</th></tr>
          </thead>
          <tbody>
            {organized.categories.map((item) => (
              <tr key={item.name}>
                <td><strong>{item.name}</strong><br /><span className="hint">{item.types.map((type) => SPENDING_TYPES[type]).join(", ")}</span></td>
                <td>{item.originals.join(", ")}</td>
                <td className="is-number">{formatMoney(item.monthly)}</td>
                <td className="is-number">{formatMoney(item.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {organized.moves.length ? (
        <>
          <h3>O que lançar sempre na mesma categoria</h3>
          <ul className="mobills-insights">
            {organized.moves.map((move) => (
              <li key={move.id}>
                <i className="bi bi-arrow-left-right" aria-hidden="true" />
                <div><strong>{move.name}: de {move.from.join(", ")} para {move.novaCategoria}</strong><p className="mobills-summary-text">{move.motivo}</p></div>
              </li>
            ))}
          </ul>
        </>
      ) : null}

      <details className="mobills-ai-data">
        <summary>Corrigir os grupos</summary>
        <p className="hint">Se a IA classificou algo errado, mude aqui. Os valores se ajustam na hora e a correção fica salva neste navegador.</p>
        <div className="form__grid">
          {organized.originals.map((item, index) => (
            <div className="form__group" key={item.name}>
              <label htmlFor={`mobills-group-${index}`}>{item.name} ({formatMoney(item.total)})</label>
              <Form.Select id={`mobills-group-${index}`} className="tool-select" value={item.type} onChange={(event) => onOverride(item.name, event.target.value)}>
                {Object.entries(SPENDING_TYPES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </Form.Select>
            </div>
          ))}
        </div>
      </details>

      {analysis.revisar.length ? (
        <>
          <h3>Para revisar</h3>
          <ul className="mobills-insights">
            {analysis.revisar.map((item) => (
              <li key={item.id}>
                <i className="bi bi-search" aria-hidden="true" />
                <div><strong>{refs[item.id]?.name}</strong><p className="mobills-summary-text">{item.motivo}</p></div>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      <p className="hint">
        Texto e classificação gerados por IA, que pode errar. As economias são estimativas e não devem ser somadas, porque um gasto pode aparecer em mais de uma dica.
        {" "}Análises restantes neste mês: {analysis.restantes}.
      </p>
    </div>
  );
}
