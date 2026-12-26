import { describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import { loginCode } from "../src/signin";
import { SECRET, makeEnv } from "../src/testing";

const NOW = Date.now();
const env = () => makeEnv({ BREVO_API_KEY: "k", MAIL_FROM: "a@b.com", ALLOW_DEV_AUTH: "0" });
const app = createApp({ now: () => NOW, fetch: (async () => new Response("{}", { status: 201 })) as typeof fetch });
const post = (e: ReturnType<typeof env>, path: string, json: unknown) => app.request(`/api${path}`, { method: "POST", body: JSON.stringify(json), headers: { "content-type": "application/json" } }, e);

describe("own sign-in", () => {
  it("emails a code, signs in, and ends the session when the account is deleted", async () => {
    const e = env();
    expect((await post(e, "/auth/code", { email: "Me@x.com" })).status).toBe(200);
    const code = await loginCode(SECRET, "me@x.com", Math.floor(NOW / 600_000));
    const res = await post(e, "/auth/verify", { email: "me@x.com", code });
    expect(res.status).toBe(200);
    const { token } = (await res.json()) as { token: string };
    const headers = { authorization: `Bearer ${token}`, "content-type": "application/json" };
    expect((await app.request("/api/me/pages", { headers }, e)).status).toBe(200);
    await app.request("/api/me", { method: "DELETE", headers, body: JSON.stringify({ confirm: "DELETE" }) }, e);
    expect((await app.request("/api/me/pages", { headers }, e)).status).toBe(401);
  });

  it("stops code guessing and rejects forged tokens", async () => {
    const e = env();
    const right = await loginCode(SECRET, "me@x.com", Math.floor(NOW / 600_000));
    const wrong = right === "000000" ? "111111" : "000000";
    let last = 0;
    for (let i = 0; i < 7; i++) last = (await post(e, "/auth/verify", { email: "me@x.com", code: wrong })).status;
    expect(last).toBe(429);
    expect((await app.request("/api/me/pages", { headers: { authorization: "Bearer s:u_1.9999999999.bad" } }, e)).status).toBe(401);
  });
});

describe("the code email", () => {
  it("shows the code in both the designed and the plain version", async () => {
    let sent: { htmlContent: string; textContent: string } | undefined;
    const mailer = createApp({ now: () => NOW, fetch: (async (_u: unknown, init?: RequestInit) => ((sent = JSON.parse(String(init?.body))), new Response("{}", { status: 201 }))) as typeof fetch });
    await mailer.request("/api/auth/code", { method: "POST", body: JSON.stringify({ email: "me@x.com" }), headers: { "content-type": "application/json" } }, env());
    const code = await loginCode(SECRET, "me@x.com", Math.floor(NOW / 600_000));
    expect(sent!.htmlContent).toContain(`>${code}</div>`);
    expect(sent!.textContent).toContain(`Your sign-in code: ${code}`);
  });
});

describe("the status page login check", () => {
  it("accepts a real session and does not mention Clerk", async () => {
    const e = env();
    const code = await loginCode(SECRET, "me@x.com", Math.floor(NOW / 600_000));
    const { token } = (await (await post(e, "/auth/verify", { email: "me@x.com", code })).json()) as { token: string };
    const d = await (await app.request("/api/diag", { headers: { authorization: `Bearer ${token}` } }, { ...e, CLERK_ISSUER: "https://old.clerk.accounts.dev" })).json();
    expect(d).toMatchObject({ ok: true, configuredIssuer: null, problem: null });
  });
});
