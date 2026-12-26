import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "./api";
import { googleClientId } from "./config";
import { detectInApp } from "./inapp";
import { humanToken } from "./turnstile";
import { Button } from "../ui/Button";
import { InAppNotice } from "../ui/InAppNotice";

export interface Login { token: string; userId: string; email: string }

export default function SignIn({ onDone }: { onDone: (l: Login) => void }) {
  const inApp = useMemo(() => detectInApp(), []);
  const box = useRef<HTMLDivElement>(null);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try { await fn(); } catch (e) { setError((e as Error).message); }
    setBusy(false);
  };

  useEffect(() => {
    const id = googleClientId();
    if (!id || inApp) return;
    const draw = () => {
      const g = (window as any).google?.accounts.id;
      if (!g || !box.current) return;
      g.initialize({ client_id: id, callback: (r: { credential: string }) => void run(async () => onDone(await api<Login>("/auth/google", { json: r, auth: false }))) });
      g.renderButton(box.current, { theme: "outline", size: "large", text: "continue_with", width: 280 });
    };
    if ((window as any).google?.accounts) return draw();
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.onload = draw;
    document.head.appendChild(s);
  }, []);

  const submit = () =>
    run(async () => {
      if (!sent) {
        await api("/auth/code", { json: { email, turnstile: await humanToken() }, auth: false });
        setSent(true);
      } else onDone(await api<Login>("/auth/verify", { json: { email, code }, auth: false }));
    });

  return (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {inApp ? <InAppNotice app={inApp} /> : <div ref={box} />}
      <input className="in" type="email" autoComplete="email" aria-label="Email" placeholder="you@example.com" value={email} disabled={sent} onChange={(e) => setEmail(e.target.value)} />
      {sent && (
        <>
          <p className="field-hint">We sent a 6 digit code. Check spam too.</p>
          <input className="in" inputMode="numeric" autoComplete="one-time-code" maxLength={6} aria-label="Code" placeholder="123456" value={code} onChange={(e) => setCode(e.target.value)} />
        </>
      )}
      {error && <p className="field-hint" role="alert">{error}</p>}
      <Button onClick={submit} disabled={busy || !email || (sent && code.length < 6)}>{sent ? "Sign in" : "Email me a code"}</Button>
      {sent && <Button variant="secondary" size="sm" onClick={() => { setSent(false); setCode(""); setError(""); }}>Change email or resend</Button>}
    </div>
  );
}
