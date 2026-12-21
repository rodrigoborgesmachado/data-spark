import PageHeader from "../../components/PageHeader";
import { SEO } from "../../routes/seo";
export default function Faq() {
  return (
    <article className="verify info-page">
      <PageHeader eyebrow="Institucional" title="Perguntas frequentes" description="Dúvidas sobre as ferramentas, a conta e o plano Premium." />

      {SEO["/perguntas-frequentes"].groups.map(([group, questions]) => <section key={group} className="panel info-page__content">
        <h2>{group}</h2>
        {questions.map(([question, answer]) => <div key={question}>
          <h3>{question}</h3>
          <p>{answer}</p>
        </div>)}
      </section>)}
    </article>
  );
}
