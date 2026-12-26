import { installEffects } from "./lib/fx";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./fonts";
import "@madeforyou/renderer/styles.css";
import "./studio.css";
import { App } from "./App";
import { AuthProvider } from "./lib/auth";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>,
);

installEffects();

// After a new deployment an open tab still asks for the old files, which are gone. Reload once to get the new ones.
window.addEventListener("vite:preloadError", (e) => {
  try {
    if (Date.now() - Number(sessionStorage.getItem("mfy:reloaded") ?? 0) < 10_000) return;
    sessionStorage.setItem("mfy:reloaded", String(Date.now()));
  } catch {
    return;
  }
  e.preventDefault();
  window.location.reload();
});
