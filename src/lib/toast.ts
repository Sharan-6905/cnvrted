// Minimal, dependency-free toast.
export function notify(message: string, ms = 2600) {
  if (typeof document === "undefined") return;
  const el = document.createElement("div");
  el.textContent = message;
  el.style.cssText = [
    "position:fixed",
    "left:50%",
    "bottom:32px",
    "transform:translateX(-50%) translateY(8px)",
    "background:#111",
    "color:#fff",
    "font:500 13px/1.4 'Helvetica Neue',Helvetica,Arial,sans-serif",
    "padding:10px 16px",
    "border-radius:999px",
    "box-shadow:0 8px 32px rgba(0,0,0,0.18)",
    "z-index:9999",
    "opacity:0",
    "transition:opacity .2s ease, transform .2s ease",
    "pointer-events:none",
  ].join(";");
  document.body.appendChild(el);
  requestAnimationFrame(() => {
    el.style.opacity = "1";
    el.style.transform = "translateX(-50%) translateY(0)";
  });
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateX(-50%) translateY(8px)";
    setTimeout(() => el.remove(), 250);
  }, ms);
}

// Marks not-yet-built buttons as "coming soon" so they give honest feedback.
export function notifySoon(message = "Coming soon — build in progress") {
  notify(message, 1800);
}
