import { useAuth } from "../auth/AuthContext";
import { LoadingState } from "./Feedback";
import PageHeader from "./PageHeader";
import PremiumNotice from "./PremiumNotice";

export default function PremiumGate({ title, description, children }) {
  const { session, profile, premium } = useAuth();
  if (premium) return children;
  return <section className="verify">
    <PageHeader eyebrow="Premium" title={title} description={description} />
    {session && profile === undefined ? <LoadingState>Conferindo sua conta…</LoadingState>
      : <PremiumNotice title="Ferramenta exclusiva do Premium">Esta ferramenta faz parte do Premium. Assine por um valor simbólico anual para usá-la junto com todas as outras ferramentas sem limite.</PremiumNotice>}
  </section>;
}
