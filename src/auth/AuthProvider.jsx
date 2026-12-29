import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Modal from "react-bootstrap/Modal";
import { ErrorState } from "../components/Feedback";
import { fetchProfile, loadSession, login, recoverPassword, register, renewSession, storeSession } from "../services/auth";
import { AuthContext } from "./AuthContext";
import { startCloud, stopCloud } from "./cloud";
import { renewStoredSession } from "./sessionRenewal";

const TITLES = { login: "Entrar no Data Spark", register: "Criar sua conta", recover: "Recuperar senha" };
const ACTIONS = { login: "Entrar", register: "Criar conta", recover: "Enviar link" };

function AuthForm({ reason, onDone }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function change(next) {
    setMode(next);
    setError("");
    setNotice("");
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (mode === "recover") {
        await recoverPassword(email);
        setNotice("Se o e-mail estiver cadastrado, você vai receber um link para criar uma nova senha.");
      } else onDone(mode === "login" ? await login(email, password) : await register(name, email, password));
    } catch (err) {
      setError(err?.message || "Não foi possível continuar.");
    } finally {
      setBusy(false);
    }
  }

  return <Form className="auth-form" onSubmit={submit}>
    <Modal.Header closeButton><Modal.Title id="auth-title">{TITLES[mode]}</Modal.Title></Modal.Header>
    <Modal.Body className="auth-form__body">
      <p className="muted">{reason || "Use sua conta SunSale. Com o Premium, todas as ferramentas ficam sem limite e seus dados ficam salvos na nuvem."}</p>
      {mode === "register" && <Form.Group controlId="auth-name"><Form.Label>Nome</Form.Label><Form.Control autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required /></Form.Group>}
      <Form.Group controlId="auth-email"><Form.Label>E-mail</Form.Label><Form.Control type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></Form.Group>
      {mode !== "recover" && <Form.Group controlId="auth-password"><Form.Label>Senha</Form.Label><Form.Control type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={mode === "register" ? 6 : undefined} value={password} onChange={(event) => setPassword(event.target.value)} required /></Form.Group>}
      {error && <ErrorState>{error}</ErrorState>}
      {notice && <p className="auth-form__notice" role="status">{notice}</p>}
      {mode === "register" && <p className="auth-form__terms">Ao criar a conta você concorda com os <Link to="/termos-de-uso" target="_blank">Termos de Uso</Link> e a <Link to="/politica-de-privacidade" target="_blank">Política de Privacidade</Link>.</p>}
    </Modal.Body>
    <Modal.Footer className="auth-form__footer">
      <div className="auth-form__switch">
        {mode === "login" ? <>
          <Button variant="link" onClick={() => change("register")}>Criar conta</Button>
          <Button variant="link" onClick={() => change("recover")}>Esqueci minha senha</Button>
        </> : <Button variant="link" onClick={() => change("login")}>Já tenho conta</Button>}
      </div>
      <Button type="submit" disabled={busy}>{busy ? "Aguarde…" : ACTIONS[mode]}</Button>
    </Modal.Footer>
  </Form>;
}

export default function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession);
  const [profile, setProfile] = useState(undefined);
  const [dialog, setDialog] = useState(null);
  const token = session?.token || "";

  const update = useCallback((value) => {
    storeSession(value);
    setSession(value);
    setProfile(undefined);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!token) return null;
    const value = await fetchProfile(token);
    if (!value) update(null);
    else setProfile(value);
    return value;
  }, [token, update]);

  useEffect(() => {
    if (!token) return;
    let active = true;
    fetchProfile(token)
      .then(async (value) => {
        if (!active) return;
        if (!value) {
          update(null);
          return;
        }
        const renewed = await renewStoredSession(token, loadSession, renewSession);
        if (!active) return;
        if (renewed) {
          storeSession(renewed);
          setSession(renewed);
        }
        setProfile(value);
      })
      .catch(() => { if (active) setProfile(null); });
    return () => { active = false; };
  }, [token, update]);

  const premium = Boolean(session && profile?.premium);
  useEffect(() => {
    if (!premium) return;
    startCloud(token).catch(() => {});
    return stopCloud;
  }, [premium, token]);

  const openLogin = useCallback((reason) => setDialog(reason || ""), []);
  const logout = useCallback(() => update(null), [update]);

  return <AuthContext.Provider value={{ session, profile: session ? profile : null, premium, openLogin, logout, refreshProfile }}>
    {children}
    <Modal show={dialog !== null} onHide={() => setDialog(null)} centered aria-labelledby="auth-title">
      {dialog !== null && <AuthForm reason={dialog} onDone={(value) => { update(value); setDialog(null); }} />}
    </Modal>
  </AuthContext.Provider>;
}
