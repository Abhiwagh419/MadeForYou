# Own sign-in: setup (replaces the Clerk steps in README.md)

1. Google Cloud Console > new project > Google Auth Platform. Audience: External, then Publish app. Scopes: only openid, email, profile.
2. Clients > Create client > Web application. Authorised JavaScript origin: https://madeforyou-9pj.pages.dev (add http://localhost:5173 for local work). Copy the client ID.
3. In apps/studio/.env.production keep VITE_REMOTE=1, add VITE_GOOGLE_CLIENT_ID=<id>, remove VITE_CLERK_PUBLISHABLE_KEY.
4. In apps/studio: pnpm exec wrangler pages secret put GOOGLE_CLIENT_ID --project-name madeforyou (paste the same ID).
5. Email codes use the existing BREVO_API_KEY and MAIL_FROM secrets. Check both are set on the Pages project.
6. Delete apps/studio/src/lib/ClerkBridge.tsx, then: pnpm install, pnpm test, pnpm run cf:deploy (from apps/studio).
7. Check: Google sign-in on a laptop and a phone; email code from a link tapped inside Instagram; "delete my account".
8. When all pass, delete the CLERK_* secrets from the Pages project.

Local test logins need VITE_DEV_LOGIN=1 (and ALLOW_DEV_AUTH=1 on a local server only).
