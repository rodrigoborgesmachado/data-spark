import { Link } from "react-router-dom";
import Button from "react-bootstrap/Button";
import { useAuth } from "../auth/AuthContext";

export default function PremiumNotice({ title = "Limite do plano gratuito atingido", limit, children }) {
  const { session, openLogin } = useAuth();
  return <div className="premium-notice panel" role="status">
    <div>
      <h2 className="panel__title"><i className="bi bi-stars" aria-hidden="true" /> {title}</h2>
      <p className="muted">{children || `O plano gratuito inclui ${limit.label}. Volte amanhã ou assine o Premium para usar sem limite.`}</p>
    </div>
    <div className="actions">
      <Button as={Link} to="/planos">Conhecer o Premium</Button>
      {!session && <Button variant="outline-secondary" onClick={() => openLogin("Entre com sua conta SunSale. Se você já tem o Premium, os limites são liberados na hora.")}>Já tenho conta</Button>}
    </div>
  </div>;
}
