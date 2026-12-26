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
