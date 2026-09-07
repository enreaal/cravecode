// Screenshot helper: node scripts/shot.mjs <urlMatch> <out.png> [fullPage]
import { readFileSync } from "node:fs";
import { writeFileSync } from "node:fs";

const targetMatch = process.argv[2] || "localhost:4322";
const out = process.argv[3] || "shot.png";
const fullPage = process.argv[4] === "full";

const targets = await (await fetch("http://127.0.0.1:9222/json")).json();
const page = targets.find((t) => t.type === "page" && t.url.includes(targetMatch));
if (!page) {
  console.error("no page matching: " + targetMatch);
  process.exit(1);
}

const ws = new WebSocket(page.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const mid = ++id;
    pending.set(mid, { resolve, reject });
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
ws.addEventListener("message", (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result);
  }
});
await new Promise((r) => ws.addEventListener("open", r, { once: true }));

await send("Page.enable");
if (fullPage) {
  const m = await send("Runtime.evaluate", {
    expression: "JSON.stringify({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight})",
    returnByValue: true,
  });
  const { w, h } = JSON.parse(m.result.value);
  await send("Emulation.setDeviceMetricsOverride", { width: Math.min(w, 1440), height: Math.min(h, 4000), deviceScaleFactor: 1, mobile: false });
}
const shot = await send("Page.captureScreenshot", { format: "png" });
writeFileSync(out, Buffer.from(shot.data, "base64"));
console.log("saved", out);
ws.close();
process.exit(0);
