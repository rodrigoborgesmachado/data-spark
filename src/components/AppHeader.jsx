import Button from "react-bootstrap/Button";
import { useLocation } from "react-router-dom";
import { ROUTES } from "../routes/config";
import { SEO } from "../routes/seo";
import AccountMenu from "./AccountMenu";
import ThemeToggle from "./ThemeToggle";

export default function AppHeader({ onMenu }) {
  const { pathname } = useLocation();
  const title = ROUTES.find((route) => route.path === pathname)?.label || SEO[pathname]?.title || "Página não encontrada";
  return <header className="app-header">
    <div className="app-header__location">
      <Button variant="outline-secondary" className="mobile-menu" onClick={onMenu} aria-label="Abrir navegação"><i className="bi bi-list" aria-hidden="true" /></Button>
      <span>{title}</span>
    </div>
    <div className="app-header__actions"><ThemeToggle /><AccountMenu /></div>
  </header>;
}
