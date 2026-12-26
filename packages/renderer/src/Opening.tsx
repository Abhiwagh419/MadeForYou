import { useState } from "react";

export type OpeningKind = "envelope" | "giftbox" | "curtain" | "diary" | "heart";

const HEART = "M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.7 5 6 5c2 0 3.4 1.1 4.2 2.4h3.6C14.6 6.1 16 5 18 5c3.3 0 5.1 3.4 3.6 6.8C19.5 16.4 12 21 12 21z";
const SHAPE: Record<OpeningKind, string> = { envelope: "mfy-env", giftbox: "mfy-gift", curtain: "mfy-curtain", diary: "mfy-diary", heart: "mfy-bigheart" };

export function Opening({ text, kind = "envelope", onOpen }: { text: string; kind?: OpeningKind; onOpen: () => void }) {
  const [opening, setOpening] = useState(false);

  const tap = () => {
    if (opening) return;
    setOpening(true);
    const reduce = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(onOpen, reduce ? 0 : 900);
  };
  const heart = (size: number) => (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true"><path fill="currentColor" d={HEART} /></svg>
  );

  return (
    <div className="mfy-opening" data-opening={opening}>
      <div className="mfy-sparks" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 90}%`, animationDelay: `${i * 0.35}s` }} />)}</div>
      <button type="button" className={SHAPE[kind]} data-opening={opening} onClick={tap} aria-label={text}>
        {kind === "envelope" && <span className="mfy-seal" aria-hidden="true">{heart(22)}</span>}
        {kind === "giftbox" && <><b className="lid" /><b className="box" /></>}
        {kind === "curtain" && <><b className="left" /><b className="right" /><span>{heart(40)}</span></>}
        {kind === "diary" && <><b className="page" /><b className="cover">{heart(34)}</b></>}
        {kind === "heart" && heart(190)}
      </button>
      <p className="mfy-opening-text">{text}</p>
    </div>
  );
}
