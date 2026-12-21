import { Link } from "react-router-dom";
import PageHeader from "../../components/PageHeader";
import SubscribeButton from "../../components/SubscribeButton";
import { FREE_LIMITS, PREMIUM, PREMIUM_FEATURES } from "../../routes/plans";
export default function Plans() {
  return (
    <article className="verify info-page">
      <PageHeader eyebrow="Institucional" title="Planos" description="Use todas as ferramentas de graça ou libere tudo, sem limites, por um valor simbólico ao ano." />

      <div className="panel-grid">
        <section className="panel info-page__content plan-card">
          <h2 className="panel__title">Gratuito</h2>
          <p className="plan-card__price">R$ 0</p>
          <p>Sem conta e sem cartão. Todas as ferramentas abrem e funcionam, e as que usam mais recursos têm um limite diário:</p>
          <ul>
            {FREE_LIMITS.map(([tool, limit]) => <li key={tool}><strong>{tool}:</strong> {limit}</li>)}
          </ul>
          <p>As demais ferramentas, como consultas de CEP, FIPE e bancos, texto, JSON, senhas e QR Code, não têm limite.</p>
        </section>

        <section className="panel info-page__content plan-card plan-card--premium">
          <h2 className="panel__title">Premium</h2>
          <p className="plan-card__price">{PREMIUM.price}<span> por ano</span></p>
          <p>Pagamento único por Pix, cartão de crédito ou boleto, com {PREMIUM.days} dias de acesso e sem renovação automática.</p>
          <ul>
            {PREMIUM_FEATURES.map((feature) => <li key={feature}>{feature}</li>)}
          </ul>
          <SubscribeButton />
        </section>
      </div>

      <section className="panel info-page__content">
        <h2>Como funciona o pagamento</h2>
        <p>
          O Premium é contratado com a sua conta SunSale e liberado assim que o
          pagamento é confirmado. Ao fim dos {PREMIUM.days} dias, a conta volta
          ao plano gratuito, sem nenhuma cobrança automática.
        </p>
        <p>
          Você pode desistir em até 7 dias após o pagamento e receber o valor
          integral de volta. Veja as condições nos{" "}
          <Link to="/termos-de-uso">Termos de Uso</Link> e outras dúvidas em{" "}
          <Link to="/perguntas-frequentes">Perguntas frequentes</Link>.
        </p>
      </section>
    </article>
  );
}
