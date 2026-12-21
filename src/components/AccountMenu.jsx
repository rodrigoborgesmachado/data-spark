import { Link } from "react-router-dom";
import Button from "react-bootstrap/Button";
import Dropdown from "react-bootstrap/Dropdown";
import { useAuth } from "../auth/AuthContext";

export default function AccountMenu() {
  const { session, premium, openLogin, logout } = useAuth();
  if (!session) return <Button variant="outline-secondary" className="account-menu" onClick={() => openLogin()}>
    <i className="bi bi-person-circle" aria-hidden="true" /><span>Entrar</span>
  </Button>;
  return <Dropdown align="end">
    <Dropdown.Toggle variant="outline-secondary" className="account-menu" aria-label="Menu da conta">
      <i className={`bi bi-${premium ? "stars" : "person-circle"}`} aria-hidden="true" /><span>{session.name.split(" ")[0] || "Conta"}</span>
    </Dropdown.Toggle>
    <Dropdown.Menu>
      <Dropdown.ItemText className="account-menu__email">{session.email}</Dropdown.ItemText>
      <Dropdown.Item as={Link} to="/conta">Minha conta</Dropdown.Item>
      {!premium && <Dropdown.Item as={Link} to="/planos">Conhecer o Premium</Dropdown.Item>}
      <Dropdown.Divider />
      <Dropdown.Item as="button" onClick={logout}>Sair</Dropdown.Item>
    </Dropdown.Menu>
  </Dropdown>;
}
