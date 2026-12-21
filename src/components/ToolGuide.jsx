import { SEO } from "../routes/seo";

export default function ToolGuide({ path }) {
  const page = SEO[path];
  if (!page?.intro) return null;
  return <section className="panel info-page__content tool-guide" aria-labelledby="tool-guide-title">
    <h2 id="tool-guide-title">{path === "/" ? "Sobre o Data Spark" : "Sobre esta ferramenta"}</h2>
    {page.intro.map((text) => <p key={text}>{text}</p>)}
    {page.faq?.length > 0 && <>
      <h2>Perguntas frequentes</h2>
      {page.faq.map(([question, answer]) => <div key={question}>
        <h3>{question}</h3>
        <p>{answer}</p>
      </div>)}
    </>}
  </section>;
}
