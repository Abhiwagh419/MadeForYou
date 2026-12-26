import type { PointerEvent } from "react";
import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactElement } from "react";
import type { Block } from "@madeforyou/schema";
import { useFields, useRender } from "./context";
import { label } from "./labels";
import { MORE } from "./more";
import { SOCIAL } from "./social";
import { parseTarget, shape } from "./util";

type P = { block: Block };

const paragraphs = (s: string) => s.split(/\n{2,}/).filter((p) => p.trim() !== "");
const idx = (i: number) => ({ "--i": i }) as CSSProperties;

export function Hero({ block }: P) {
  const x = useFields(block);
  const layout = x.str("layout", "centered");
  const cover = x.ref(x.raw("cover"));
  const coverUrl = x.url(x.raw("cover"));
  const showFrame = !!cover || block.ph.includes("cover");
  const sub = x.t("subtitle");
  return (
    <div className={`mfy-hero mfy-hero-${layout}`}>
      {showFrame && (
        <div className="mfy-frame-wrap">
          <div className={`mfy-frame ${coverUrl ? "" : "mfy-frame-empty"}`}>
            {coverUrl && <img src={coverUrl} alt={cover?.alt ?? ""} decoding="async" />}
          </div>
        </div>
      )}
      <div className="mfy-hero-text">
        <h1 className={`mfy-hero-title ${x.ph("title")}`}>
          {x.t("title").split(/\s+/).filter(Boolean).map((w, i) => (
            <Fragment key={i}>
              {i > 0 && " "}
              <span className="mfy-word" style={idx(i)}>{w}</span>
            </Fragment>
          ))}
        </h1>
        <p className={`mfy-hero-recipient ${x.ph("recipient")}`}>{x.t("recipient")}</p>
        {sub && <p className={`mfy-hero-sub ${x.ph("subtitle")}`}>{sub}</p>}
      </div>
    </div>
  );
}

export function TextBlock({ block }: P) {
  const x = useFields(block);
  const heading = x.t("heading");
  return (
    <div className="mfy-text">
      {heading && <h2 className={`mfy-h2 ${x.ph("heading")}`}>{heading}</h2>}
      <div className={`mfy-prose ${x.ph("body")}`}>
        {paragraphs(x.t("body")).map((p, i) => (
          <p key={i} style={idx(i)}>{typeof p === "string" ? p.split(/(\s+)/).map((w, j) => (w.trim() ? <span key={j} className="mfy-w">{w}</span> : w)) : p}</p>
        ))}
      </div>
    </div>
  );
}

export function Letter({ block }: P) {
  const x = useFields(block);
  const [hugs, setHugs] = useState(0);
  const tilt = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--ty", `${((e.clientX - r.left) / (r.width || 1) - 0.5) * 7}deg`);
    e.currentTarget.style.setProperty("--tx", `${(0.5 - (e.clientY - r.top) / (r.height || 1)) * 5}deg`);
  };
  const rest = (e: PointerEvent<HTMLElement>) => { e.currentTarget.style.setProperty("--tx", "0deg"); e.currentTarget.style.setProperty("--ty", "0deg"); };
  return (
    <article className={`mfy-letter mfy-paper-${x.str("paper", "cream")}`} onPointerMove={tilt} onPointerLeave={rest}>
      <p className={`mfy-salutation ${x.ph("salutation")}`}>{x.t("salutation")}</p>
      <div className={`mfy-letter-body ${x.ph("body")}`}>
        {paragraphs(x.t("body")).map((p, i) => (
          <p key={i} style={idx(i)}>{p}</p>
        ))}
      </div>
      <p className={`mfy-closing ${x.ph("closing")}`}>{x.t("closing")}</p>
      <button type="button" className="mfy-hug" onClick={() => setHugs((n) => n + 1)}>
        {hugs ? `Hug sent ×${hugs}` : "Tap to send a hug"}
        {hugs > 0 && <span key={hugs} aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <i key={i} style={{ "--x": `${Math.cos(i * 0.63) * 110}px`, "--y": `${Math.sin(i * 0.63) * 90 - 40}px` } as CSSProperties}>♥</i>)}</span>}
      </button>
    </article>
  );
}

interface GalleryItem {
  image?: unknown;
  caption?: string;
}

export function Gallery({ block }: P) {
  const x = useFields(block);
  const layout = x.str("layout", "grid");
  const raw = x.raw("items");
  const items: GalleryItem[] = Array.isArray(raw) ? (raw as GalleryItem[]) : [];
  const sample = items.length === 0;
  const list: GalleryItem[] = sample ? [{}, {}, {}, {}] : items;
  return (
    <ul className={`mfy-gallery mfy-gallery-${layout} ${sample ? "mfy-ph" : ""}`}>
      {list.map((it, i) => {
        const url = x.url(it.image);
        const alt = x.ref(it.image)?.alt ?? it.caption ?? "";
        return (
          <li key={i} className="mfy-tile" data-tone={i % 4} style={idx(i)} aria-hidden={sample || undefined}>
            <figure>
              {url ? <img src={url} alt={alt} loading="lazy" decoding="async" style={shape(x.ref(it.image))} /> : <span className="mfy-tile-fill" />}
              {it.caption && <figcaption>{it.caption}</figcaption>}
            </figure>
          </li>
        );
      })}
    </ul>
  );
}

export { parseTarget };

export function splitRemaining(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    d: Math.floor(total / 86400),
    h: Math.floor((total % 86400) / 3600),
    m: Math.floor((total % 3600) / 60),
    s: total % 60,
  };
}

function useNow(): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export function Countdown({ block }: P) {
  const x = useFields(block);
  const { lang } = useRender();
  const now = useNow();
  const target = parseTarget(x.str("target"));
  const remaining = target !== null && now !== null ? target - now : null;
  const done = remaining !== null && remaining <= 0;
  const parts = remaining !== null ? splitRemaining(remaining) : null;
  const units: [string, number | null][] = [
    ["days", parts?.d ?? null], ["hours", parts?.h ?? null],
    ["minutes", parts?.m ?? null], ["seconds", parts?.s ?? null],
  ];
  return (
    <div className="mfy-countdown">
      <h2 className={`mfy-h2 ${x.ph("title")}`}>{x.t("title")}</h2>
      {target === null ? (
        <p className="mfy-ph mfy-count-empty">{label(lang, "pickDate")}</p>
      ) : done ? (
        <p className="mfy-count-done">{x.t("endMessage")}</p>
      ) : (
        <dl className={`mfy-count ${x.ph("target")}`}>
          {units.map(([k, v]) => (
            <div key={k}>
              <dt>{label(lang, k)}</dt>
              <dd key={v === null ? "-" : v}>{v === null ? "–" : String(v).padStart(2, "0")}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

export function Signature({ block }: P) {
  const x = useFields(block);
  return (
    <div className="mfy-signature">
      <p className={`mfy-sign-msg ${x.ph("message")}`}>{x.t("message")}</p>
      <p className={`mfy-sign-name ${x.ph("name")}`}>{x.t("name")}</p>
    </div>
  );
}

export const COMPONENTS: Record<string, (p: P) => ReactElement> = {
  hero: Hero,
  text: TextBlock,
  letter: Letter,
  gallery: Gallery,
  countdown: Countdown,
  signature: Signature,
  ...MORE,
  ...SOCIAL,
};

export function BlockView({ block }: P) {
  const C = COMPONENTS[block.type];
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.01 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!C) return null;
  const s = block.style;
  return (
    <section
      ref={ref}
      id={block.id}
      data-block={block.type}
      data-in={seen}
      data-reveal={s.anim === "none" ? undefined : s.anim}
      className={`mfy-block mfy-bg-${s.bg} mfy-space-${s.space} mfy-align-${s.align}`}
    >
      <div className="mfy-inner">
        <C block={block} />
      </div>
    </section>
  );
}
