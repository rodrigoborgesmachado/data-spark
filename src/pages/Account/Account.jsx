import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Button from "react-bootstrap/Button";
import PageHeader from "../../components/PageHeader";
import SubscribeButton from "../../components/SubscribeButton";
import { LoadingState } from "../../components/Feedback";
import { useAuth } from "../../auth/AuthContext";
import { PREMIUM_FEATURES } from "../../routes/plans";

const dateFormatter = new Intl.DateTimeFormat("pt-BR", { dateStyle: "long" });

export default function Account() {
  const { session, profile, premium, openLogin, logout, refreshProfile } = useAuth();
  const [params] = useSearchParams();
  const returning = params.get("retorno") === "1";
  const [checking, setChecking] = useState(false);

  async function refresh() {
    setChecking(true);
    try {
      await refreshProfile();
    } catch { /* Keep the current status. */ }
    setChecking(false);
  }

  useEffect(() => {
    if (returning && session) refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [returning, session?.token]);

  if (!session) return <article className="verify info-page">
    <PageHeader eyebrow="Conta" title="Minha conta" description="Entre com sua conta SunSale para ver seu plano e assinar o Premium." />
    <section className="panel info-page__content">
      <p>Você não está conectado.</p>
      <div className="actions"><Button onClick={() => openLogin()}>Entrar ou criar conta</Button></div>
    </section>
  </article>;

  const expiresAt = profile?.expiresAt ? dateFormatter.format(new Date(profile.expiresAt)) : "";
  return <article className="verify info-page">
    <PageHeader eyebrow="Conta" title="Minha conta" description={session.email} actions={<Button variant="outline-secondary" onClick={logout}>Sair</Button>} />

    {returning && !premium && <section className="panel info-page__content" role="status">
      <h2 className="panel__title">Pagamento em processamento</h2>
      <p>Pix e cartão costumam ser confirmados em instantes; boleto pode levar até 3 dias úteis. Assim que o pagamento for confirmado, o Premium aparece aqui.</p>
      <div className="actions"><Button variant="outline-secondary" onClick={refresh} disabled={checking}>{checking ? "Conferindo…" : "Atualizar status"}</Button></div>
    </section>}

    <section className="panel info-page__content plan-card">
      {profile === undefined ? <LoadingState>Conferindo sua conta…</LoadingState> : premium ? <>
        <h2 className="panel__title"><i className="bi bi-stars" aria-hidden="true" /> Premium ativo</h2>
        <p>{expiresAt ? `Seu acesso vale até ${expiresAt}.` : "Seu acesso está ativo."} Não há renovação automática.</p>
        <ul>{PREMIUM_FEATURES.map((feature) => <li key={feature}>{feature}</li>)}</ul>
        <p>Quer garantir mais um ano? A renovação soma 365 dias ao seu acesso.</p>
        <SubscribeButton renew />
      </> : <>
        <h2 className="panel__title">Plano gratuito</h2>
        <p>{profile === null ? "Não foi possível conferir seu plano agora. Tente atualizar a página." : "Assine o Premium para usar todas as ferramentas sem limite:"}</p>
        <ul>{PREMIUM_FEATURES.map((feature) => <li key={feature}>{feature}</li>)}</ul>
        <SubscribeButton />
      </>}
    </section>
  </article>;
}
