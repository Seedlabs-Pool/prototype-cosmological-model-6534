const TRACK_ORIGIN = "https://seedlabs.tech";
const IDEA_ID = "8a3ba087-6f98-4091-9659-0de871246f49";

function sessionId(): string {
  const k = "sid";
  let v = sessionStorage.getItem(k);
  if (!v) { v = crypto.randomUUID(); sessionStorage.setItem(k, v); }
  return v;
}

function send(type: string, metadata?: Record<string, unknown>) {
  const body = JSON.stringify({ type, ideaId: IDEA_ID, sessionId: sessionId(), metadata });
  if (navigator.sendBeacon) {
    navigator.sendBeacon(TRACK_ORIGIN + "/api/track", new Blob([body], { type: "application/json" }));
  } else {
    void fetch(TRACK_ORIGIN + "/api/track", { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } });
  }
}

export function initTracking() {
  send("pageview");
  document.addEventListener("click", (e) => {
    const el = (e.target as HTMLElement)?.closest("[data-cta]");
    if (el) send("cta", { cta: el.getAttribute("data-cta") });
  });
}
