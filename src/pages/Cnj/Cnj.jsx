import { EmptyState, ErrorState, LoadingState } from "../../components/Feedback";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import PageHeader from "../../components/PageHeader";
import { useEffect, useState } from "react";
import { fetchCnjCommunications, fetchCnjCourts } from "../../services/api";
import UsageLimit from "../../components/UsageLimit";
import { useDailyLimit } from "../../auth/usage";

const PAGE_SIZE = 10;
const STATES = ["AC", "AL", "AM", "AP", "BA", "CE", "DF", "ES", "GO", "MA", "MG", "MS", "MT", "PA", "PB", "PE", "PI", "PR", "RJ", "RN", "RO", "RR", "RS", "SC", "SE", "SP", "TO"];

function formatDateLabel(value) {
  if (!value) return "";
  if (value.includes("/")) return value;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("pt-BR");
}

function maskProcess(number, masked) {
  if (masked) return masked;
  const digits = String(number ?? "").replace(/\D/g, "");
  if (digits.length !== 20) return number || "";
  return `${digits.slice(0, 7)}-${digits.slice(7, 9)}.${digits.slice(
    9,
    13
  )}.${digits.slice(13, 14)}.${digits.slice(14, 16)}.${digits.slice(16)}`;
}

function listNames(items) {
  if (!Array.isArray(items)) return "";
  return items
    .map((item) => item?.nome)
    .filter(Boolean)
    .join("; ");
}

export default function Cnj() {
  const usage = useDailyLimit("cnj");
  const [oab, setOab] = useState("");
  const [state, setState] = useState("");
  const [court, setCourt] = useState("");
  const [courts, setCourts] = useState([]);
  const [courtsFailed, setCourtsFailed] = useState(false);
  const [search, setSearch] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [payload, setPayload] = useState(null);

  const hasResults = Array.isArray(payload?.items) && payload.items.length > 0;

  const totalPages = Math.ceil((payload?.count || 0) / PAGE_SIZE);

  useEffect(() => {
    fetchCnjCourts().then(setCourts).catch(() => setCourtsFailed(true));
  }, []);

  async function loadPage(query, page) {
    const data = await fetchCnjCommunications({ ...query, pagina: page, itensPorPagina: PAGE_SIZE });
    setPayload({
      ...data,
      items: Array.isArray(data?.items) ? data.items : [],
    });
    setSearch({ query, page });
  }

  const handlePage = async (page) => {
    try {
      setError("");
      setLoading(true);
      await loadPage(search.query, page);
    } catch (err) {
      usage.fail(err);
      setError(err?.message || "Erro ao consultar comunicacoes.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!usage.allow()) return;
    try {
      setError("");
      setLoading(true);
      await loadPage({
        numeroOab: oab,
        ufOab: state,
        dataInicio: startDate,
        dataFim: endDate,
        siglaTribunal: court,
      }, 1);
      usage.count();
    } catch (err) {
      usage.fail(err);
      setPayload(null);
      setError(err?.message || "Erro ao consultar comunicacoes.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="verify">
      <PageHeader eyebrow="Consulta CNJ" title="Comunicacoes por OAB" description={<>
            Consulte comunicações processuais em todos os tribunais pelo número da OAB e pelo período de disponibilização.
          </>} />

      <Form className="form" onSubmit={handleSubmit}>
        <div className="form__group">
          <label htmlFor="oab">Numero da OAB</label>
          <div className="form__row">
            <Form.Control
              id="oab"
              name="oab"
              value={oab}
              onChange={(e) => setOab(e.target.value)}
              placeholder="216372"
              inputMode="numeric"
              autoComplete="off"
            />
            <Form.Select
              id="uf-oab"
              aria-label="UF da OAB"
              className="input tool-select"
              value={state}
              onChange={(e) => setState(e.target.value)}
            >
              <option value="" disabled hidden>UF da OAB</option>
              {STATES.map((uf) => <option key={uf} value={uf}>{uf}</option>)}
            </Form.Select>
          </div>
          <p className="hint">Informe só os números e escolha a UF da inscrição, porque o mesmo número pode existir em outros estados.</p>
        </div>

        <div className="form__group">
          <label htmlFor="tribunal">Tribunal</label>
          <Form.Select
            id="tribunal"
            className="input tool-select"
            value={court}
            onChange={(e) => setCourt(e.target.value)}
          >
            <option value="">Todos os tribunais</option>
            {courts.map((group) => (
              <optgroup key={group.name} label={group.name}>
                {group.courts.map((item) => <option key={item.code} value={item.code}>{item.code} - {item.name}</option>)}
              </optgroup>
            ))}
          </Form.Select>
          {courtsFailed && <p className="hint">Não foi possível carregar a lista de tribunais. Você ainda pode consultar em todos eles.</p>}
        </div>

        <div className="form__group">
          <label>Periodo de disponibilizacao</label>
          <div className="form__row">
            <Form.Control
              type="date"
              aria-label="Data inicial"
              id="data-inicio"
              name="dataInicio"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
            <Form.Control
              type="date"
              aria-label="Data final"
              id="data-fim"
              name="dataFim"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
            <Button
              className="btn"
              type="submit"
              disabled={loading || !oab || !state || !startDate || !endDate}
            >
              {loading ? "Consultando..." : "Consultar"}
            </Button>
          </div>
          <p className="hint">
            Exemplo: 2025-12-01 ate 2025-12-09 (periodo maximo definido pela API).
          </p>
        </div>
      </Form>

      <UsageLimit usage={usage} />
      {error && <ErrorState>{error}</ErrorState>}
      {loading && <LoadingState>Consultando CNJ...</LoadingState>}

      {!loading && payload && (
        <div className="panel">
          <div className="panel__head">
            <div>
              <p className="eyebrow">Retorno</p>
              <h2 className="panel__title">
                {payload?.count ?? payload?.items?.length ?? 0} comunicacao(oes)
              </h2>
              <p className="muted">
                {payload?.message || "Resultados retornados pela comunicaapi.pje.jus.br"}
              </p>
            </div>
          </div>

          {!hasResults && (
            <div className="empty">
              Nenhuma comunicacao encontrada para este numero e periodo.
            </div>
          )}

          {hasResults && (
            <div>
              {payload.items.map((item) => {
                const destinatarios = listNames(item?.destinatarios);
                const advogados = listNames(
                  item?.destinatarioadvogados?.map((d) => d?.advogado)
                );
                const processLabel = maskProcess(
                  item?.numero_processo,
                  item?.numeroprocessocommascara
                );
                const fields = [
                  {
                    label: "Data de disponibilizacao",
                    value:
                      formatDateLabel(item?.data_disponibilizacao) ||
                      formatDateLabel(item?.datadisponibilizacao),
                  },
                  { label: "Tribunal", value: item?.siglaTribunal },
                  { label: "Orgao", value: item?.nomeOrgao },
                  { label: "Tipo", value: item?.tipoComunicacao || item?.tipoDocumento },
                  { label: "Meio", value: item?.meiocompleto || item?.meio },
                  { label: "Processo", value: processLabel },
                  { label: "Destinatarios", value: destinatarios },
                  { label: "Advogados", value: advogados },
                  {
                    label: "Documento",
                    value: item?.link ? (
                      <a href={item.link} target="_blank" rel="noreferrer">
                        Abrir documento
                      </a>
                    ) : null,
                  },
                ].filter((f) => f.value);

                return (
                  <div key={item?.id || item?.numeroComunicacao} className="result-card">
                    <div className="result-card__head">
                      <div>
                        <p className="eyebrow">{item?.siglaTribunal || "Comunicacao"}</p>
                        <h3 className="result-card__title">
                          {processLabel || item?.numeroComunicacao || "Processo"}
                        </h3>
                        {item?.nomeOrgao && <p className="muted">{item.nomeOrgao}</p>}
                      </div>
                      <span className="pill pill--muted">
                        {item?.tipoComunicacao || item?.tipoDocumento || "Comunicacao"}
                      </span>
                    </div>

                    {fields.length > 0 && (
                      <ul className="kv kv--compact">
                        {fields.map((field) => (
                          <li key={field.label} className="kv__row">
                            <div className="kv__key">{field.label}</div>
                            <div className="kv__val">{field.value}</div>
                          </li>
                        ))}
                      </ul>
                    )}

                    {item?.texto && (
                      <details className="json-view">
                        <summary>Texto da comunicacao</summary>
                        <p>{item.texto}</p>
                      </details>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {totalPages > 1 && (
            <div className="actions">
              <Button type="button" variant="outline-secondary" disabled={search.page <= 1} onClick={() => handlePage(search.page - 1)}>Anterior</Button>
              <span className="muted">Página {search.page} de {totalPages}</span>
              <Button type="button" variant="outline-secondary" disabled={search.page >= totalPages} onClick={() => handlePage(search.page + 1)}>Próxima</Button>
            </div>
          )}
        </div>
      )}
      {!loading && !error && !payload && <EmptyState>Informe a OAB e o período para consultar comunicações.</EmptyState>}
    </section>
  );
}
