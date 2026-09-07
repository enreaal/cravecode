// Minimal CDP client for driving the fingerprinted Chromium over the DevTools protocol.
// Usage: node scripts/cdp.mjs <urlMatch> "<js-expression>"
// Evaluates a JS expression (await-able) in the matching page tab and prints the JSON result.

import { readFileSync } from "node:fs";

const targetMatch = process.argv[2] || "";
let expression = process.argv[3];

// Allow passing an expression file to avoid shell quoting issues: @path/to/file.js
if (expression && expression.startsWith("@")) {
  expression = readFileSync(expression.slice(1), "utf8");
}

if (!expression) {
  console.error("usage: node scripts/cdp.mjs <urlMatch> \"<js-expression>\" | @file.js");
  process.exit(1);
}

const targets = await (await fetch("http://127.0.0.1:9222/json")).json();
const page = targets.find((t) => t.type === "page" && t.url.includes(targetMatch));
if (!page) {
  console.error("no matching page target for: " + targetMatch);
  console.error("open pages:\n" + targets.filter(t=>t.type==="page").map(t=>t.url).join("\n"));
  process.exit(1);
}

const ws = new WebSocket(page.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();

function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const msgId = ++id;
    pending.set(msgId, { resolve, reject });
    ws.send(JSON.stringify({ id: msgId, method, params }));
  });
}

ws.addEventListener("message", (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(JSON.stringify(msg.error)));
    else resolve(msg.result);
  }
});

await new Promise((r) => ws.addEventListener("open", r, { once: true }));

await send("Runtime.enable");
const res = await send("Runtime.evaluate", {
  expression: `(async () => { ${expression} })()`,
  awaitPromise: true,
  returnByValue: true,
});

if (res.exceptionDetails) {
  console.error("page exception:", JSON.stringify(res.exceptionDetails, null, 2));
  process.exit(2);
}

console.log(JSON.stringify(res.result.value, null, 2));
ws.close();
process.exit(0);
