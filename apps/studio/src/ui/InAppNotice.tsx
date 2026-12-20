import { useState } from "react";
import { Button } from "./Button";
import type { InApp } from "../lib/inapp";

/** Shown above the sign-in box inside Instagram, Facebook, TikTok and similar apps. */
export function InAppNotice({ app }: { app: InApp }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const address = typeof window === "undefined" ? "" : window.location.origin + "/";
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setState("copied");
    } catch {
      setState("failed");
    }
  };
  const where = app.name === "this app" ? "this app" : `${app.name}'s browser`;
  return (
    <div className="note-box inapp-note" role="note">
      <p>
        <strong>You are in {where}.</strong> Google sign-in does not work here, so use your email below. Your work stays safe on this phone.
      </p>
      <p className="field-hint">
        Want Google instead? Tap the menu (three dots or the share icon) and choose "Open in browser", or copy the address and paste it into Chrome or Safari.
      </p>
      <Button size="sm" variant="secondary" onClick={copy}>
        {state === "copied" ? "Address copied" : "Copy the address"}
      </Button>
      {state === "failed" && <p className="field-hint">Could not copy. Press and hold this address instead: <code>{address}</code></p>}
    </div>
  );
}
