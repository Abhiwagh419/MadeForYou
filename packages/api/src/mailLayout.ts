export const escHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const nl = (s: string) => escHtml(s).replace(/\r?\n/g, "<br>");

export type Tone = "rose" | "green" | "amber" | "ink";

export interface Fact { label: string; value: string; href?: string }

export interface Layout {
  preheader: string;
  badge?: { label: string; tone: Tone };
  heading: string;
  paragraphs: string[];
  code?: string;
  quote?: { label?: string; text: string };
  facts?: Fact[];
  notes?: string[];
  button?: { label: string; url: string };
  footer: string;
  unsubscribeUrl?: string;
}

const SANS = "Helvetica,Arial,sans-serif";
const SERIF = "Georgia,'Times New Roman',serif";

function paragraph(t: string) {
  return `<p style="margin:0 0 14px;font-family:${SANS};font-size:16px;line-height:1.6;color:#4A0E1F">${nl(t)}</p>`;
}

function quote(q: NonNullable<Layout["quote"]>) {
  const label = q.label ? `<div style="font-family:${SANS};font-size:12px;font-weight:bold;letter-spacing:0.5px;text-transform:uppercase;color:#7E626A;margin:0 0 6px">${escHtml(q.label)}</div>` : "";
  return `<div style="margin:8px 0 20px;padding:14px 18px;border-left:4px solid #E11D48;background:#FFF8F0;border-radius:4px 12px 12px 4px">${label}<div style="font-family:${SERIF};font-style:italic;font-size:17px;line-height:1.55;color:#4A0E1F">${nl(q.text)}</div></div>`;
}

function facts(list: Fact[]) {
  const rows = list
    .map((f, i) => {
      const value = f.href
        ? `<a href="${escHtml(f.href)}" style="color:#BE123C;text-decoration:underline">${escHtml(f.value)}</a>`
        : nl(f.value);
      const top = i ? "border-top:1px solid #F3DCCB;" : "";
      return `<tr><td style="${top}padding:12px 18px"><div style="font-family:${SANS};font-size:11px;font-weight:bold;letter-spacing:0.7px;text-transform:uppercase;color:#7E626A;margin:0 0 3px">${escHtml(f.label)}</div><div style="font-family:${SANS};font-size:15px;line-height:1.5;color:#4A0E1F">${value}</div></td></tr>`;
    })
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 22px;background:#FFF8F0;border:1px solid #F3DCCB;border-radius:14px;border-collapse:separate">${rows}</table>`;
}

function notes(list: string[]) {
  const items = list.map((t, i) => `<p style="margin:${i ? "8px" : "0"} 0 0;font-family:${SANS};font-size:14px;line-height:1.55;color:#6B3B12">${nl(t)}</p>`).join("");
  return `<div style="margin:4px 0 22px;padding:14px 18px;background:#FFF6E0;border:1px solid #F8E2A8;border-radius:14px"><div style="font-family:${SANS};font-size:11px;font-weight:bold;letter-spacing:0.7px;text-transform:uppercase;color:#92400E;margin:0 0 6px">Good to know</div>${items}</div>`;
}

function button(b: NonNullable<Layout["button"]>) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px"><tr><td bgcolor="#C0135A" style="background:#C0135A;background-image:linear-gradient(100deg,#E11D48,#7C3AED);border-radius:12px"><a href="${escHtml(b.url)}" style="display:inline-block;font-family:${SANS};font-size:16px;font-weight:bold;color:#ffffff;text-decoration:none;padding:15px 34px;border-radius:12px">${escHtml(b.label)}</a></td></tr></table>`;
}

function codeBox(c: string) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 22px"><tr><td align="center" bgcolor="#FFF8F0" style="background:#FFF8F0;border:2px dashed #F59E0B;border-radius:16px;padding:20px 8px"><div style="font-family:${SANS};font-size:11px;font-weight:bold;letter-spacing:0.7px;text-transform:uppercase;color:#7E626A;margin:0 0 8px">Your sign-in code</div><div style="font-family:'Courier New',Courier,monospace;font-size:40px;font-weight:bold;letter-spacing:8px;color:#4A0E1F">${escHtml(c)}</div></td></tr></table>`;
}

export function render(l: Layout): { html: string; text: string } {
  const unsub = l.unsubscribeUrl
    ? `<br><a href="${escHtml(l.unsubscribeUrl)}" style="color:#7E626A;text-decoration:underline">Stop emails like this</a>`
    : "";
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${escHtml(l.heading)}</title></head>
<body style="margin:0;padding:0;background:#F5F2FA">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:#F5F2FA">${escHtml(l.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F2FA"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:20px;border-collapse:separate;overflow:hidden">
<tr><td bgcolor="#3B0A45" style="background:#3B0A45;background-image:linear-gradient(135deg,#4A0E1F,#3B0A45 55%,#2E1065);padding:26px 32px 30px">
<div style="font-family:${SANS};font-size:15px;font-weight:bold;color:#ffffff;margin:0 0 26px"><span style="color:#FB7185;font-size:18px">&#9829;</span>&nbsp; MadeForYou</div>
${l.badge ? `<div style="font-family:${SANS};font-size:12px;font-weight:bold;letter-spacing:1.4px;text-transform:uppercase;color:#FBCFE8;margin:0 0 8px">${escHtml(l.badge.label)}</div>` : ""}
<h1 style="margin:0;font-family:${SERIF};font-size:30px;line-height:1.2;font-weight:normal;color:#ffffff">${escHtml(l.heading)}</h1>
</td></tr>
<tr><td style="padding:30px 32px 6px">
${l.paragraphs.map(paragraph).join("")}
${l.code ? codeBox(l.code) : ""}
${l.quote ? quote(l.quote) : ""}
${l.facts?.length ? facts(l.facts) : ""}
${l.notes?.length ? notes(l.notes) : ""}
${l.button ? button(l.button) : ""}
</td></tr>
</table>
<p style="max-width:500px;margin:20px auto 0;font-family:${SANS};font-size:12px;line-height:1.7;color:#6B6478;text-align:center">${escHtml(l.footer)}${unsub}</p>
</td></tr></table>
</body></html>`;

  const text = [
    l.badge ? l.badge.label.toUpperCase() : "",
    l.heading,
    "",
    ...l.paragraphs.flatMap((t) => [t, ""]),
    ...(l.code ? [`Your sign-in code: ${l.code}`, ""] : []),
    ...(l.quote ? [...(l.quote.label ? [`${l.quote.label}:`] : []), `"${l.quote.text}"`, ""] : []),
    ...(l.facts ? [...l.facts.map((f) => `${f.label}: ${f.href ?? f.value}`), ""] : []),
    ...(l.notes ? [...l.notes, ""] : []),
    ...(l.button ? [`${l.button.label}: ${l.button.url}`, ""] : []),
    l.footer,
    ...(l.unsubscribeUrl ? [`Stop emails like this: ${l.unsubscribeUrl}`] : []),
  ]
    .filter((line, i, all) => !(line === "" && (i === 0 || all[i - 1] === "")))
    .join("\n");
  return { html, text };
}
