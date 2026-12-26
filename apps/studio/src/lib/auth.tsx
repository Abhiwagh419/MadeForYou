import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { setTokenGetter } from "./api";
import { authMode } from "./config";
import { setAccount } from "../state/store";
import SignIn, { type Login } from "./SignIn";
import { Button } from "../ui/Button";
import { Sheet } from "../ui/Controls";

export interface Session {
  mode: "none" | "dev" | "own";
  ready: boolean;
  userId: string | null;
  label: string;
  signIn: () => void;
  signOut: () => void;
}

const NONE: Session = { mode: "none", ready: true, userId: null, label: "", signIn: () => {}, signOut: () => {} };
const Ctx = createContext<Session>(NONE);
export const useSession = () => useContext(Ctx);


const DEV_KEY = "mfy:dev-user";

function DevAuth({ children }: { children: ReactNode }) {
  const [name, setName] = useState<string | null>(() => localStorage.getItem(DEV_KEY));
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    setTokenGetter(async () => (name ? `dev:${name}` : null));
  }, [name]);

  const value = useMemo<Session>(
    () => ({
      mode: "dev", ready: true, userId: name ? `dev_${name}` : null, label: name ?? "",
      signIn: () => setOpen(true),
      signOut: () => { localStorage.removeItem(DEV_KEY); setName(null); },
    }),
    [name],
  );
  const submit = () => {
    const n = draft.toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 40);
    if (n.length < 3) return;
    localStorage.setItem(DEV_KEY, n);
    setTokenGetter(async () => `dev:${n}`);
    setName(n);
    setOpen(false);
  };
  return (
    <Ctx.Provider value={value}>
      {children}
      <Sheet open={open} onClose={() => setOpen(false)} title="Sign in (development)">
        <p className="muted">Real sign-in with Google or email turns on in the normal build. For now, pick any name to test with.</p>
        <input className="in" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="a name, like abhi" aria-label="Test name" onKeyDown={(e) => e.key === "Enter" && submit()} style={{ margin: "1rem 0" }} />
        <Button onClick={submit} disabled={draft.length < 3}>Continue</Button>
      </Sheet>
    </Ctx.Provider>
  );
}

const SESSION_KEY = "mfy:session";
const load = (): Login | null => {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) ?? "null"); } catch { return null; }
};

export function saveLogin(l: Login | null) {
  setAccount(l?.userId ?? null);
  try { l ? localStorage.setItem(SESSION_KEY, JSON.stringify(l)) : localStorage.removeItem(SESSION_KEY); } catch {}
  window.dispatchEvent(new Event("mfy:session"));
}

function OwnAuth({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [login, setLogin] = useState(load);
  setTokenGetter(async () => load()?.token ?? null);
  useEffect(() => {
    const sync = () => { setLogin(load()); setOpen(false); };
    window.addEventListener("mfy:session", sync);
    return () => window.removeEventListener("mfy:session", sync);
  }, []);
  const value = useMemo<Session>(
    () => ({ mode: "own", ready: true, userId: login?.userId ?? null, label: login?.email ?? "", signIn: () => setOpen(true), signOut: () => saveLogin(null) }),
    [login],
  );
  return (
    <Ctx.Provider value={value}>
      {children}
      <Sheet open={open} onClose={() => setOpen(false)} title="Sign in to MadeForYou">
        <SignIn onDone={saveLogin} />
      </Sheet>
    </Ctx.Provider>
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const mode = authMode();
  if (mode === "dev") return <DevAuth>{children}</DevAuth>;
  if (mode === "own") return <OwnAuth>{children}</OwnAuth>;
  return <Ctx.Provider value={NONE}>{children}</Ctx.Provider>;
}
