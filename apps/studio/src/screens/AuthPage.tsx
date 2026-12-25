import { authMode } from "../lib/config";
import { saveLogin, useSession } from "../lib/auth";
import SignIn from "../lib/SignIn";
import { Button } from "../ui/Button";
import { Shell } from "../ui/Shell";

export function AuthPage(_: { mode: "in" | "up" }) {
  const session = useSession();
  return (
    <Shell>
      <div className="wrap auth-page">
        {session.userId ? (
          <Button href="/#/" iconRight="right">You are signed in. Go home</Button>
        ) : authMode() === "own" ? (
          <SignIn onDone={(l) => { saveLogin(l); window.location.assign("/"); }} />
        ) : (
          <h1>Signing in is not switched on here</h1>
        )}
      </div>
    </Shell>
  );
}
