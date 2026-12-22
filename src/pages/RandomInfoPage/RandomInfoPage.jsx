import { EmptyState, ErrorState, LoadingState } from "../../components/Feedback";
import { ROUTES } from "../../routes/config";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { Link } from "react-router-dom";
import { useState, useMemo } from "react";
import { getFirstObject, getList } from "../../services/api";
import UsageLimit from "../../components/UsageLimit";
import { useAuth } from "../../auth/AuthContext";
import { useDailyLimit } from "../../auth/usage";
import { BATCH_MAX } from "../../routes/plans";
import { downloadCsv, downloadJson, downloadXlsx } from "../../utils/exportData";
import { EXAMPLES } from "./examples";

/**
 * Reusable dynamic page:
 * - path: API path (e.g. "/api/ForDevPublic/person/random")
 * - params: query params (e.g. { qt: 1 })
 * - title: page title
 */
export default function RandomInfoPage({
  path = "/api/ForDevPublic/person/random",
  params = { qt: 1 },
  title = "Informacoes",
}) {
  const [entity, setEntity] = useState(EXAMPLES[path] ?? null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const { premium } = useAuth();
  const usage = useDailyLimit("generators");
  const [quantity, setQuantity] = useState("100");
  const [batch, setBatch] = useState(null);
  const [batchState, setBatchState] = useState({ busy: false, error: "" });
  const isExample = entity === EXAMPLES[path];
  const fileName = path.split("/").filter(Boolean).at(-2) || "dados";

  async function load() {
    if (!usage.allow()) return;
    try {
      setErr("");
      setLoading(true);
      const obj = await getFirstObject(path, params);
      setEntity(obj ?? {});
      usage.count();
    } catch (e) {
      usage.fail(e);
      setErr(e.message || "Erro ao carregar dados");
    } finally {
      setLoading(false);
    }
  }

  async function generateBatch(event) {
    event.preventDefault();
    const qt = Math.min(BATCH_MAX, Math.max(1, Math.trunc(Number(quantity)) || 1));
    setQuantity(String(qt));
    setBatchState({ busy: true, error: "" });
    try {
      setBatch(await getList(path, { ...params, qt }));
      setBatchState({ busy: false, error: "" });
    } catch (e) {
      setBatch(null);
      setBatchState({ busy: false, error: e.message || "Erro ao gerar o lote" });
    }
  }

  // Pretty label from key: "dataNascimento" -> "Data Nascimento", "cpf" -> "CPF"
  const formatKey = (k) => {
    if (!k) return "";
    const specials = new Set(["id", "cpf", "rg", "cep", "cnpj", "uf"]);
    if (specials.has(k.toLowerCase())) return k.toUpperCase();
    return k
      .replaceAll("_", " ")
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .replace(/\s+/g, " ")
      .replace(/^./, (s) => s.toUpperCase());
  };

  const pairs = useMemo(() => {
    if (!entity || typeof entity !== "object") return [];
    return Object.entries(entity);
  }, [entity]);

  const copy = async (label, value) => {
    try {
      await navigator.clipboard.writeText(String(value ?? ""));
      const el = document.createElement("div");
      el.className = "copy-toast";
      el.setAttribute("role", "status");
      el.textContent = `${label} copiado!`;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1200);
    } catch {
      /* ignore clipboard errors */
    }
  };

  return (
    <section className="random">
      <header className="random__header">
        <div><p className="eyebrow">Geradores de dados</p><h1 className="page-title">{title}</h1><p className="muted">{ROUTES.find((route) => route.apiPath === path)?.description}</p></div>
        <div className="actions">
          <Button className="btn" onClick={load} disabled={loading}>
            {loading ? "Gerando..." : isExample ? "Gerar dados" : "Gerar novamente"}
          </Button>
          {entity && (
            <Button variant="outline-secondary"
              className="btn btn--ghost"
              onClick={() => copy("JSON", JSON.stringify(entity, null, 2))}
            >
              Copiar JSON
            </Button>
          )}
        </div>
      </header>

      <UsageLimit usage={usage} />
      {err && <ErrorState>{err}</ErrorState>}
      {loading && <LoadingState>Carregando...</LoadingState>}

      {!loading && !err && !usage.blocked && pairs.length === 0 && <EmptyState title="Nenhum dado retornado">Gere novamente para tentar obter novos dados.</EmptyState>}

      {!loading && entity && pairs.length > 0 && (
        <>
          {isExample && <p className="hint"><span className="pill">Exemplo</span> Clique em "Gerar dados" para criar um registro novo.</p>}
          <ul className="kv">
            {pairs.map(([key, value]) => (
              <li key={key} className="kv__row">
                <div className="kv__key">{formatKey(key)}</div>
                <div className="kv__val">
                  {typeof value === "object"
                    ? JSON.stringify(value)
                    : String(value ?? "")}
                </div>
                <Button
                  variant="outline-secondary"
                  className="icon-btn"
                  aria-label={`Copiar ${formatKey(key)}`}
                  title={`Copiar ${formatKey(key)}`}
                  onClick={() => copy(formatKey(key), value)}
                >
                  Copiar
                </Button>
              </li>
            ))}
          </ul>

          <details className="json-view">
            <summary>JSON</summary>
            <pre className="code">{JSON.stringify(entity, null, 2)}</pre>
          </details>
        </>
      )}

      <section className="panel batch">
        <h2 className="panel__title"><i className="bi bi-stars" aria-hidden="true" /> Geração em lote</h2>
        {premium ? <>
          <Form className="batch__form" onSubmit={generateBatch}>
            <Form.Group controlId="batch-quantity"><Form.Label>Quantidade (até {BATCH_MAX})</Form.Label><Form.Control type="number" min={1} max={BATCH_MAX} value={quantity} onChange={(event) => setQuantity(event.target.value)} /></Form.Group>
            <Button type="submit" disabled={batchState.busy}>{batchState.busy ? "Gerando..." : "Gerar lote"}</Button>
          </Form>
          {batchState.error && <ErrorState>{batchState.error}</ErrorState>}
          {batch && <div className="batch__result">
            <span>{batch.length} registros gerados.</span>
            <div className="actions">
              <Button variant="outline-secondary" onClick={() => downloadCsv(batch, fileName)}>Baixar CSV</Button>
              <Button variant="outline-secondary" onClick={() => downloadXlsx(batch, fileName)}>Baixar Excel</Button>
              <Button variant="outline-secondary" onClick={() => downloadJson(batch, fileName)}>Baixar JSON</Button>
            </div>
          </div>}
        </> : <p className="muted">Precisa de vários registros? Com o <Link to="/planos">Premium</Link> você gera até {BATCH_MAX} de uma vez e exporta em CSV, Excel ou JSON.</p>}
      </section>
    </section>
  );
}
