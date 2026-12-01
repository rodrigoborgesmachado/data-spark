import { EmptyState, ErrorState } from "../../components/Feedback";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import PageHeader from "../../components/PageHeader";
import { useState } from "react";

const CODE_STYLE = { fontFamily: "ui-monospace, SFMono-Regular, Consolas, monospace" };

export default function JsonFormatter({ title = "Formatador de JSON" }) {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  function handleFormat(event) {
    event.preventDefault();
    setCopied(false);

    if (!input.trim()) {
      setOutput("");
      setError("Cole um JSON para formatar.");
      return;
    }

    try {
      setOutput(JSON.stringify(JSON.parse(input), null, 2));
      setError("");
    } catch (parseError) {
      setOutput("");
      setError(`JSON inválido: ${parseError.message}`);
    }
  }

  function handleClear() {
    setInput("");
    setOutput("");
    setError("");
    setCopied(false);
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setError("");
    } catch {
      setCopied(false);
      setError("Não foi possível copiar. Selecione o JSON e copie manualmente.");
    }
  }

  return (
    <section className="verify">
      <PageHeader eyebrow="Utilidades" title={<>{title}</>} description={<>
            Cole um JSON para visualizá-lo formatado e copie o resultado.
          </>} />

      <Form className="form" onSubmit={handleFormat}>
        <div className="form__group">
          <label htmlFor="json-input">JSON</label>
          <Form.Control as="textarea"
            id="json-input"
            name="json-input"
            rows={10}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder='{"exemplo": [1, 2, 3]}'
            autoComplete="off"
            spellCheck={false}
            style={CODE_STYLE}
          />
        </div>

        <div className="form__row">
          <Button className="btn" type="submit">
            Formatar
          </Button>
          <Button variant="outline-secondary"
            className="btn btn--ghost"
            type="button"
            onClick={handleClear}
            disabled={!input && !output}
          >
            Limpar
          </Button>
        </div>
      </Form>

      {error && <ErrorState>{error}</ErrorState>}
      <section className="panel" aria-live="polite">
        <div className="panel__head">
          <div>
            <p className="eyebrow">JSON formatado</p>
            <h2 className="panel__title">Resultado</h2>
          </div>
          {output && (
            <Button variant="outline-secondary"
              className="btn btn--ghost"
              type="button"
              onClick={handleCopy}
            >
              {copied ? "Copiado" : "Copiar"}
            </Button>
          )}
        </div>

        {output ? (
          <Form.Control as="textarea"
            id="json-output"
            name="json-output"
            aria-label="JSON formatado"
            rows={Math.min(25, output.split("\n").length)}
            value={output}
            readOnly
            spellCheck={false}
            style={CODE_STYLE}
          />
        ) : (
          <EmptyState>O JSON formatado aparecerá aqui.</EmptyState>
        )}
      </section>
    </section>
  );
}
