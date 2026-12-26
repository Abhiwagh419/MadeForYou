import type { Context, Hono } from "hono";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { cleanEmail } from "@madeforyou/schema";
import { randomHex, readToken, signToken, timingSafeEqual } from "./crypto";
import { DAILY_CAP, mailConfig, sendMail, sentInLastDay } from "./mail";
import { render } from "./mailLayout";
import type { Deps, Env } from "./types";

const TTL = 30 * 86400;
const WINDOW = 600_000;
const googleKeys = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

export const verifySession: Deps["verify"] = async (token, env) => {
  const scope = await readToken(env.SESSION_SECRET, token, Date.now());
  if (!scope?.startsWith("s:u_")) throw new Error("Session is not valid. Please sign in again.");
  return { sub: scope.slice(2) };
};

const sha = async (s: string) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");

/** Six digits that need no database row: derived from the secret, the address and a 10 minute window. */
export async function loginCode(secret: string, email: string, window: number) {
  const sig = (await signToken(secret, `code:${window}:${await sha(email)}`, 0, 0)).split(".")[2]!;
  return String(parseInt(sig.slice(0, 8), 16) % 1_000_000).padStart(6, "0");
}

interface Tools {
  throttle: (c: any, key: string, windowSec: number, max: number) => Promise<void>;
  ipOf: (c: any) => Promise<string>;
  human: (c: any, token: unknown) => Promise<boolean>;
}

export function mountSignIn(app: Hono<any>, deps: Deps, { throttle, ipOf, human }: Tools) {
  const body = async (c: Context<any>) => (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const emailOf = (v: unknown) => cleanEmail(typeof v === "string" ? v.trim().toLowerCase() : "");

  const session = async (c: Context<any>, email: string) => {
    const env = c.env as Env;
    const id = `u_${(await sha(email)).slice(0, 32)}`;
    const at = new Date(deps.now()).toISOString();
    await env.DB.prepare("INSERT INTO users (id, created_at, email, email_at) VALUES (?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET email = excluded.email, email_at = excluded.email_at")
      .bind(id, at, email, at).run();
    return c.json({ token: await signToken(env.SESSION_SECRET, `s:${id}`, TTL, deps.now()), userId: id, email });
  };

  app.post("/auth/code", async (c) => {
    const env = c.env as Env;
    const b = await body(c);
    const email = emailOf(b.email);
    if (!email) return c.json({ error: "Enter a valid email address" }, 400);
    if (!mailConfig(env)) return c.json({ error: "Email sign-in is not switched on" }, 503);
    if (!(await human(c, b.turnstile))) return c.json({ error: "We could not confirm you are a person. Please try again." }, 403);
    await throttle(c, `code-ip:${await ipOf(c)}`, 3600, 8);
    await throttle(c, `code:${await sha(email)}`, 600, 3);
    await throttle(c, "code-all", 86_400, 150);
    if ((await sentInLastDay(env, deps.now())) >= DAILY_CAP) return c.json({ error: "Email is busy today. Please use Google, or try tomorrow." }, 503);
    const code = await loginCode(env.SESSION_SECRET, email, Math.floor(deps.now() / WINDOW));
    const mail = render({
      preheader: "It works for 10 minutes.",
      heading: "Here is your code",
      paragraphs: ["Type this into MadeForYou to finish signing in."],
      code,
      notes: ["It works for 10 minutes.", "Never share it. We will never ask you for it.", "Did not ask for a code? You can ignore this email."],
      footer: "You got this because someone entered this address to sign in to MadeForYou.",
    });
    await sendMail(env, deps, { to: email, subject: `${code} is your MadeForYou code`, ...mail });
    await env.DB.prepare("INSERT INTO mail_log (key, at, sent) VALUES (?, ?, 1)").bind(`code:${randomHex(8)}`, new Date(deps.now()).toISOString()).run();
    return c.json({ ok: true });
  });

  app.post("/auth/verify", async (c) => {
    const env = c.env as Env;
    const b = await body(c);
    const email = emailOf(b.email);
    const code = String(b.code ?? "").trim();
    if (!email || !/^\d{6}$/.test(code)) return c.json({ error: "Enter the 6 digit code" }, 400);
    await throttle(c, `try:${await sha(email)}`, 600, 6);
    const now = Math.floor(deps.now() / WINDOW);
    for (const w of [now, now - 1]) if (timingSafeEqual(code, await loginCode(env.SESSION_SECRET, email, w))) return session(c, email);
    return c.json({ error: "That code is not right or has expired" }, 401);
  });

  app.post("/auth/google", async (c) => {
    const env = c.env as Env & { GOOGLE_CLIENT_ID?: string };
    if (!env.GOOGLE_CLIENT_ID) return c.json({ error: "Google sign-in is not switched on" }, 503);
    await throttle(c, `g:${await ipOf(c)}`, 600, 20);
    try {
      const { payload } = await jwtVerify(String((await body(c)).credential ?? ""), googleKeys, { audience: env.GOOGLE_CLIENT_ID, issuer: ["https://accounts.google.com", "accounts.google.com"] });
      const email = emailOf(payload.email);
      if (email && payload.email_verified === true) return session(c, email);
    } catch (e) {
      console.error("google token rejected:", (e as Error).message);
    }
    return c.json({ error: "Google sign-in failed. Please try again." }, 401);
  });
}
