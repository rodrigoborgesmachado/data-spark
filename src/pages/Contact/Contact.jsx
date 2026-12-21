import { Link } from "react-router-dom";
import PageHeader from "../../components/PageHeader";
import { CONTACT_EMAIL } from "../../routes/plans";
const SUBJECTS = ["Dúvida", "Sugestão de ferramenta", "Problema em uma ferramenta", "Pagamento ou reembolso", "Privacidade e dados pessoais"];
export default function Contact() {
  return (
    <article className="verify info-page">
      <PageHeader eyebrow="Institucional" title="Contato" description="Fale com a equipe do Data Spark." />

      <section className="panel info-page__content">
        <h2>E-mail</h2>
        <p><a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Data Spark")}`}>{CONTACT_EMAIL}</a></p>

        <h2>Assunto</h2>
        <p>Para agilizar a resposta, comece o assunto com "Data Spark" e o tema da mensagem:</p>
        <ul>
          {SUBJECTS.map((subject) => <li key={subject}><a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Data Spark - ${subject}`)}`}>Data Spark - {subject}</a></li>)}
        </ul>

        <h2>Antes de escrever</h2>
        <ul>
          <li>Em um problema, informe a ferramenta, o que você fez e a mensagem que apareceu.</li>
          <li>Em pagamento, reembolso ou dados pessoais, escreva a partir do e-mail da sua conta.</li>
          <li>Muitas dúvidas já estão respondidas em <Link to="/perguntas-frequentes">Perguntas frequentes</Link>.</li>
        </ul>
      </section>
    </article>
  );
}
