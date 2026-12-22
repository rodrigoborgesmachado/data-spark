import PremiumNotice from "./PremiumNotice";

export default function UsageLimit({ usage }) {
  if (usage.blocked) return <PremiumNotice limit={usage.limit} />;
  if (usage.remaining === null) return null;
  return <p className="hint">Usos gratuitos restantes hoje: {usage.remaining} de {usage.limit.max}.</p>;
}
