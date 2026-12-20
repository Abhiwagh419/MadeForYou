import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { detectInApp } from "../src/lib/inapp";
import { InAppNotice } from "../src/ui/InAppNotice";

let root: Root | null = null;
let host: HTMLElement | null = null;
afterEach(async () => {
  await act(async () => root?.unmount());
  host?.remove();
  root = host = null;
});

const CHROME_ANDROID = "Mozilla/5.0 (Linux; Android 13; Redmi Note 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36";
const SAFARI_IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
const CHROME_IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/126.0.0.0 Mobile/15E148 Safari/604.1";
const IG_ANDROID = "Mozilla/5.0 (Linux; Android 13; Redmi Note 8 Build/TKQ1; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/126.0.0.0 Mobile Safari/537.36 Instagram 330.0.0.40.97 Android (33/13; 320dpi; 720x1465; Xiaomi/Redmi; Redmi Note 8; ginkgo; qcom; en_IN; 600000000)";
const IG_IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/21F90 Instagram 330.0.0.36.90 (iPhone14,5; iOS 17_5; en_IN; en; scale=3.00; 1170x2532; 600000000)";
const FB_ANDROID = "Mozilla/5.0 (Linux; Android 13; SM-A135F Build/TP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/126.0.0.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/460.0.0.0;]";
const TIKTOK = "Mozilla/5.0 (Linux; Android 13; V2204 Build/TP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/126.0.0.0 Mobile Safari/537.36 musical_ly_2023 BytedanceWebview/d8a21c6";
const UNKNOWN_IOS_WEBVIEW = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";

describe("detecting in-app browsers", () => {
  it("spots Instagram, Facebook and TikTok on Android and iPhone", () => {
    expect(detectInApp(IG_ANDROID)?.name).toBe("Instagram");
    expect(detectInApp(IG_IOS)?.name).toBe("Instagram");
    expect(detectInApp(FB_ANDROID)?.name).toBe("Facebook");
    expect(detectInApp(TIKTOK)?.name).toBe("TikTok");
  });
  it("catches an unnamed app browser by its shape", () => {
    expect(detectInApp(UNKNOWN_IOS_WEBVIEW)?.name).toBe("this app");
  });
  it("leaves real browsers alone", () => {
    expect(detectInApp(CHROME_ANDROID)).toBeNull();
    expect(detectInApp(SAFARI_IOS)).toBeNull();
    expect(detectInApp(CHROME_IOS)).toBeNull();
    expect(detectInApp("")).toBeNull();
  });
  it("tells the person what to do, in plain words", async () => {
    host = document.createElement("div");
    document.body.append(host);
    root = createRoot(host);
    await act(async () => root!.render(<InAppNotice app={{ name: "Instagram" }} />));
    const note = host.querySelector("[role=note]")!;
    expect(note.textContent).toMatch(/Instagram's browser/);
    expect(note.textContent).toMatch(/use your email/i);
    expect([...host.querySelectorAll("button")].some((b) => /copy the address/i.test(b.textContent ?? ""))).toBe(true);
  });
});
