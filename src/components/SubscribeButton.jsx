import { useState } from "react";
import { Link } from "react-router-dom";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { useAuth } from "../auth/AuthContext";
import { PREMIUM } from "../routes/plans";
import { startCheckout } from "../services/auth";
import { ErrorState } from "./Feedback";

export default function SubscribeButton({ renew = false }) {
  const { session, profile, premium, openLogin } = useAuth();
  const [coupon, setCoupon] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!session) return <Button onClick={() => openLogin("Entre ou crie sua conta SunSale para assinar o Premium.")}>Entrar para assinar</Button>;
  if (profile === undefined) return <Button disabled>Conferindo sua conta…</Button>;
  if (premium && !renew) return <Button as={Link} to="/conta" variant="outline-secondary">Seu Premium está ativo</Button>;

  async function subscribe(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      window.location.assign(await startCheckout(session.token, coupon));
    } catch (err) {
      setError(err?.message || "Não foi possível iniciar o pagamento.");
      setBusy(false);
    }
  }

  return <Form className="subscribe" onSubmit={subscribe}>
    <div className="subscribe__row">
      <Form.Control aria-label="Cupom de desconto" placeholder="Cupom (opcional)" value={coupon} onChange={(event) => setCoupon(event.target.value)} />
      <Button type="submit" disabled={busy}>{busy ? "Abrindo pagamento…" : `${renew ? "Renovar" : "Assinar"} por ${PREMIUM.price}`}</Button>
    </div>
    {error && <ErrorState>{error}</ErrorState>}
  </Form>;
}
