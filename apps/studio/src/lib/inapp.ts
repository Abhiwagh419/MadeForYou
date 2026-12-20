// Detects the little browsers that Instagram, Facebook, TikTok and similar apps open
// when someone taps a link. Google refuses to sign people in inside them
// ("disallowed_useragent"), so the sign-in box hides the Google button there and
// puts email first. This is a helper for the screen, never a gate: if the guess is
// wrong, the person still gets a working sign-in.

export interface InApp {
  /** A name people recognise, like "Instagram". */
  name: string;
}

const APPS: Array<[RegExp, string]> = [
  [/Instagram/i, "Instagram"],
  [/FBAN|FBAV|FB_IAB|FBIOS|FB4A|Messenger/i, "Facebook"],
  [/musical_ly|BytedanceWebview|TikTok|trill_/i, "TikTok"],
  [/Snapchat/i, "Snapchat"],
  [/LinkedInApp/i, "LinkedIn"],
  [/\bLine\//i, "Line"],
  [/Pinterest/i, "Pinterest"],
  [/Twitter/i, "X"],
];

export function detectInApp(ua: string = typeof navigator === "undefined" ? "" : navigator.userAgent): InApp | null {
  if (!ua) return null;
  for (const [re, name] of APPS) if (re.test(ua)) return { name };
  // Any other app's own browser: Android WebView says "wv", and an iPhone browser
  // that is not Safari, Chrome, Firefox, Edge or Opera has no "Safari" in its name.
  if (/Android/.test(ua) && /; wv\)/.test(ua)) return { name: "this app" };
  if (/(iPhone|iPad|iPod)/.test(ua) && !/(Safari|CriOS|FxiOS|EdgiOS|OPiOS)/.test(ua)) return { name: "this app" };
  return null;
}
