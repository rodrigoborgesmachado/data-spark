import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Table from "react-bootstrap/Table";
import { useAuth } from "../../auth/AuthContext";
import { onCloudChange, pushCloud } from "../../auth/cloud";
import { useDailyLimit } from "../../auth/usage";
import { ErrorState, LoadingState } from "../../components/Feedback";
import PageHeader from "../../components/PageHeader";
import PremiumNotice from "../../components/PremiumNotice";
import UsageLimit from "../../components/UsageLimit";
import { ROUTES } from "../../routes/config";
import { BATCH_MAX } from "../../routes/plans";
import { getFirstObject, getList } from "../../services/api";
import { downloadCsv, downloadJson, downloadText, downloadXlsx } from "../../utils/exportData";
import { configError, DIALECTS, moveField, pickFields, restoreFields, toSqlInsert } from "../../utils/testData";
import { EXAMPLES } from "../RandomInfoPage/examples";
import { readTemplates, saveTemplates, TEMPLATES_MAX } from "./templates";

const SOURCES = ROUTES.filter((route) => route.type === "random");
const TABLES = { "/person": "pessoas", "/company": "empresas", "/card": "cartoes", "/vehicle": "veiculos", "/school": "escolas" };
const FORMATS = { sql: "SQL INSERT", csv: "CSV", xlsx: "Excel", json: "JSON" };

function createConfig(saved) {
  const source = SOURCES.find((route) => route.path === saved?.source) ?? SOURCES[0];
  return {
    source: source.path,
    fields: restoreFields(Object.keys(EXAMPLES[source.apiPath]), saved?.fields),
    format: Object.hasOwn(FORMATS, saved?.format) ? saved.format : "sql",
    dialect: Object.hasOwn(DIALECTS, saved?.dialect) ? saved.dialect : "sqlserver",
    table: typeof saved?.table === "string" ? saved.table : TABLES[source.path],
  };
}

function Templates({ config, onUse }) {
  const [templates, setTemplates] = useState(readTemplates);
  const [name, setName] = useState("");
  useEffect(() => onCloudChange("dataTemplates", () => setTemplates(readTemplates())), []);

  function save(next) {
    setTemplates(next);
    saveTemplates(next);
    pushCloud("dataTemplates", next);
  }

  function add(event) {
    event.preventDefault();
    const label = name.trim();
    save([{ id: crypto.randomUUID(), name: label, config }, ...templates.filter((item) => item.name !== label)].slice(0, TEMPLATES_MAX));
    setName("");
  }

  return <section className="panel">
    <h2 className="panel__title">Modelos salvos</h2>
    <p className="hint">Guarde esta configuração na sua conta para usar de novo em qualquer dispositivo. Salvar com o mesmo nome substitui o modelo. Limite de {TEMPLATES_MAX} modelos.</p>
    <Form className="batch__form" onSubmit={add}>
      <Form.Group controlId="template-name"><Form.Label>Nome do modelo</Form.Label><Form.Control value={name} maxLength={60} onChange={(event) => setName(event.target.value)} /></Form.Group>
      <Button type="submit" disabled={!name.trim()}>Salvar modelo</Button>
    </Form>
    {templates.length > 0 && <ul className="password-list">
      {templates.map((template) => <li key={template.id} className="password-list__item">
        <strong className="password-list__value">{template.name}</strong>
        <div className="actions">
          <Button type="button" variant="outline-secondary" aria-label={`Usar ${template.name}`} onClick={() => onUse(template.config)}>Usar</Button>
          <Button type="button" variant="outline-secondary" aria-label={`Excluir ${template.name}`} onClick={() => save(templates.filter((item) => item.id !== template.id))}>Excluir</Button>
        </div>
      </li>)}
    </ul>}
  </section>;
}

export default function TestData({ title }) {
  const { premium } = useAuth();
  const usage = useDailyLimit("generators");
  const [config, setConfig] = useState(createConfig);
  const [sample, setSample] = useState(null);
  const [quantity, setQuantity] = useState("100");
  const [batch, setBatch] = useState(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(false);

  const { apiPath } = SOURCES.find((route) => route.path === config.source);
  const invalid = configError(config);
  const preview = invalid ? [] : pickFields([sample ?? EXAMPLES[apiPath]], config.fields);

  const update = (values) => setConfig((current) => ({ ...current, ...values }));
  const updateField = (key, values) => update({ fields: config.fields.map((field) => (field.key === key ? { ...field, ...values } : field)) });

  function applyConfig(saved) {
    setConfig(createConfig(saved));
    setSample(null);
    setBatch(null);
    setError("");
  }

  async function generateSample() {
    if (!usage.allow()) return;
    setBusy("sample");
    setError("");
    try {
      setSample(await getFirstObject(apiPath, { qt: 1 }));
      usage.count();
    } catch (err) {
      usage.fail(err);
      setError(err?.message || "Não foi possível gerar a prévia.");
    } finally {
      setBusy("");
    }
  }

  async function generateBatch(event) {
    event.preventDefault();
    if (!premium) {
      setNotice(true);
      return;
    }
    const qt = Math.min(BATCH_MAX, Math.max(1, Math.trunc(Number(quantity)) || 1));
    setQuantity(String(qt));
    setBusy("batch");
    setError("");
    try {
      setBatch(await getList(apiPath, { qt }));
    } catch (err) {
      setBatch(null);
      setError(err?.message || "Não foi possível gerar o lote.");
    } finally {
      setBusy("");
    }
  }

  async function download() {
    const rows = pickFields(batch, config.fields);
    const name = `massa-${TABLES[config.source]}`;
    setError("");
    try {
      if (config.format === "sql") downloadText(toSqlInsert(rows, config.table, config.dialect), `${name}.sql`);
      else if (config.format === "csv") downloadCsv(rows, name);
      else if (config.format === "json") downloadJson(rows, name);
      else await downloadXlsx(rows, name);
    } catch {
      setError("Não foi possível gerar o arquivo.");
    }
  }

  return <section className="verify">
    <PageHeader eyebrow="Geradores de dados" title={title} description="Escolha os campos, a ordem e o nome das colunas e exporte dados fictícios em SQL, CSV, Excel ou JSON." />

    <section className="panel form">
      <h2 className="panel__title">1. Dados e colunas</h2>
      <fieldset disabled={Boolean(busy)} className="test-data__fieldset">
        <legend className="visually-hidden">Configuração dos dados</legend>
        <div className="form__group">
          <label htmlFor="data-source">Tipo de dado</label>
          <Form.Select id="data-source" className="input tool-select" value={config.source} onChange={(event) => applyConfig({ source: event.target.value, format: config.format, dialect: config.dialect })}>
            {SOURCES.map((route) => <option key={route.path} value={route.path}>{route.label}</option>)}
          </Form.Select>
        </div>
        <div className="actions">
          <Button type="button" variant="outline-secondary" onClick={() => update({ fields: config.fields.map((field) => ({ ...field, selected: true })) })}>Marcar todos</Button>
          <Button type="button" variant="outline-secondary" onClick={() => update({ fields: config.fields.map((field) => ({ ...field, selected: false })) })}>Desmarcar todos</Button>
        </div>
        <ul className="test-data__fields">
          {config.fields.map((field, index) => <li key={field.key}>
            <label className="password-options__item">
              <Form.Check.Input type="checkbox" checked={field.selected} onChange={() => updateField(field.key, { selected: !field.selected })} />
              {field.key}
            </label>
            <Form.Control aria-label={`Nome da coluna de ${field.key}`} value={field.name} maxLength={60} disabled={!field.selected} onChange={(event) => updateField(field.key, { name: event.target.value })} />
            <div className="actions">
              <Button type="button" variant="outline-secondary" aria-label={`Subir ${field.key}`} disabled={index === 0} onClick={() => update({ fields: moveField(config.fields, index, -1) })}><i className="bi bi-arrow-up" aria-hidden="true" /></Button>
              <Button type="button" variant="outline-secondary" aria-label={`Descer ${field.key}`} disabled={index === config.fields.length - 1} onClick={() => update({ fields: moveField(config.fields, index, 1) })}><i className="bi bi-arrow-down" aria-hidden="true" /></Button>
            </div>
          </li>)}
        </ul>
      </fieldset>
    </section>

    <section className="panel form">
      <h2 className="panel__title">2. Formato</h2>
      <div className="form__group">
        <label htmlFor="data-format">Exportar como</label>
        <Form.Select id="data-format" className="input tool-select" value={config.format} onChange={(event) => update({ format: event.target.value })}>
          {Object.entries(FORMATS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </Form.Select>
      </div>
      {config.format === "sql" && <>
        <div className="form__group">
          <label htmlFor="data-dialect">Banco de dados</label>
          <Form.Select id="data-dialect" className="input tool-select" value={config.dialect} onChange={(event) => update({ dialect: event.target.value })}>
            {Object.entries(DIALECTS).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
          </Form.Select>
        </div>
        <div className="form__group">
          <label htmlFor="data-table">Nome da tabela</label>
          <Form.Control id="data-table" className="input" value={config.table} maxLength={120} autoComplete="off" onChange={(event) => update({ table: event.target.value })} />
          <p className="hint">Aceita o esquema antes do nome, como dbo.pessoas. A tabela já precisa existir no banco.{config.dialect === "postgresql" && " No PostgreSQL, use maiúsculas e minúsculas iguais às da tabela."}</p>
        </div>
      </>}
    </section>

    <section className="panel">
      <div className="panel__head">
        <h2 className="panel__title">3. Prévia com 1 registro</h2>
        <Button type="button" variant="outline-secondary" onClick={generateSample} disabled={Boolean(busy)}>{busy === "sample" ? "Gerando..." : "Gerar outra prévia"}</Button>
      </div>
      <UsageLimit usage={usage} />
      {!sample && <p className="hint"><span className="pill">Exemplo</span> Os dados abaixo são fixos.</p>}
      {invalid ? <ErrorState>{invalid}</ErrorState> : config.format === "sql" ? <pre className="code">{toSqlInsert(preview, config.table, config.dialect)}</pre>
        : config.format === "json" ? <pre className="code">{JSON.stringify(preview, null, 2)}</pre>
          : <Table responsive className="data-table">
            <thead><tr>{Object.keys(preview[0]).map((name) => <th key={name} scope="col">{name}</th>)}</tr></thead>
            <tbody><tr>{Object.entries(preview[0]).map(([name, value]) => <td key={name}>{value}</td>)}</tr></tbody>
          </Table>}
    </section>

    <section className="panel batch">
      <h2 className="panel__title"><i className="bi bi-stars" aria-hidden="true" /> 4. Gerar e exportar</h2>
      <Form className="batch__form" onSubmit={generateBatch}>
        <Form.Group controlId="data-quantity"><Form.Label>Quantidade (até {BATCH_MAX})</Form.Label><Form.Control type="number" min={1} max={BATCH_MAX} value={quantity} onChange={(event) => setQuantity(event.target.value)} /></Form.Group>
        <Button type="submit" disabled={Boolean(busy) || Boolean(invalid)}>{busy === "batch" ? "Gerando..." : "Gerar lote"}</Button>
      </Form>
      {!premium && !notice && <p className="muted">A geração em lote, a exportação e os modelos salvos fazem parte do <Link to="/planos">Premium</Link>.</p>}
      {!premium && notice && <PremiumNotice title="Geração em lote é do Premium">Com o Premium, você gera até {BATCH_MAX} registros por vez, exporta em SQL, CSV, Excel ou JSON e salva seus modelos na nuvem.</PremiumNotice>}
      {busy === "batch" && <LoadingState>Gerando registros…</LoadingState>}
      {error && <ErrorState>{error}</ErrorState>}
      {premium && batch && <div className="batch__result">
        <span role="status">{batch.length} registros prontos.</span>
        <Button type="button" onClick={download} disabled={!batch.length || Boolean(invalid)}>Baixar {FORMATS[config.format]}</Button>
      </div>}
    </section>

    {premium && <Templates config={config} onUse={applyConfig} />}
  </section>;
}
