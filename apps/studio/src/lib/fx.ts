/** Enter presses the next button, and the page reacts to the mouse or finger. */
const SCOPES = ".sheet, .auth-page, .guided, .gate-card, .inline-form, .contrib-form, .publish, .share, .support, .mfy-gate, form";

function enter(e: KeyboardEvent) {
  const t = e.target;
  if (e.key !== "Enter" || e.defaultPrevented || e.isComposing || !(t instanceof HTMLInputElement)) return;
  if (/^(checkbox|radio|file|button|submit|color|range)$/.test(t.type) || t.form?.querySelector('[type="submit"]')) return;
  const scope = t.closest(SCOPES);
  for (let el = t.parentElement; el && scope?.contains(el); el = el.parentElement) {
    const next = el.querySelector<HTMLButtonElement>(".btn-primary:not(:disabled), button[type=submit]:not(:disabled)");
    if (next) { e.preventDefault(); next.click(); return; }
  }
  t.blur();
}

export function installEffects() {
  document.addEventListener("keydown", enter);
  if (typeof matchMedia !== "function" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const GLYPHS = ["✦", "♥", "✧", "•"];
  const COLOURS = ["#e11d48", "#8b5cf6", "#0ea5e9", "#f59e0b"];
  let last = 0;
  let n = 0;
  const spark = (x: number, y: number, spread: number) => {
    const s = document.createElement("i");
    s.className = "fx-spark";
    s.setAttribute("aria-hidden", "true");
    s.textContent = GLYPHS[n % 4]!;
    s.style.cssText = `left:${x}px;top:${y}px;color:${COLOURS[n++ % 4]};--dx:${(Math.random() - 0.5) * spread}px;--dy:${(Math.random() - 0.3) * spread}px`;
    document.body.append(s);
    setTimeout(() => s.remove(), 900);
  };
  let tilted: HTMLElement | null = null;
  document.addEventListener("pointermove", (e) => {
    const t = e.target as Element;
    const root = document.documentElement.style;
    root.setProperty("--mx", `${(e.clientX / innerWidth - 0.5) * 60}px`);
    root.setProperty("--my", `${(e.clientY / innerHeight - 0.5) * 60}px`);
    const card = t.closest?.<HTMLElement>(".tcard, .pcard, .hp") ?? null;
    if (tilted && tilted !== card) tilted.style.transform = "";
    tilted = card;
    if (card && e.pointerType === "mouse") {
      const r = card.getBoundingClientRect();
      card.style.transform = `perspective(700px) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 14}deg) rotateX(${(0.5 - (e.clientY - r.top) / r.height) * 12}deg) translateY(-6px)`;
    }
    if (e.timeStamp - last > 55 && !t.closest?.(".editor, input, textarea")) { last = e.timeStamp; spark(e.clientX, e.clientY, 50); }
  }, { passive: true });
  document.addEventListener("pointerdown", (e) => {
    if (!(e.target as Element).closest?.(".editor, input, textarea")) for (let i = 0; i < 8; i++) spark(e.clientX, e.clientY, 160);
  }, { passive: true });
}
