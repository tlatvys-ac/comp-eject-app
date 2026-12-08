// node render.mjs <page> <cssW> <cssH> <out.png>
//   <page> is a path under ~/Documents/GitHub (e.g. comp-eject-app/tools/shots/og.html)
// Needs: python3 -m http.server $HTTP (default 7499) from ~/Documents/GitHub and
// headless Chrome with --remote-debugging-port=$CDP (default 9412).
// Env: DPR (default 2), TRANSPARENT=1, UA="<user agent>", REDUCE=1 (prefers-reduced-motion),
//      EVAL="<js run before the shot>", WAIT=<ms> (default 400), TABS=<n> (press Tab n times first).
import fs from "node:fs";
const [, , page, W, H, out] = process.argv;
const port = +(process.env.CDP || 9412), http = +(process.env.HTTP || 7499);
const url = `http://127.0.0.1:${http}/${page}`;
const tab = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((ok) => ws.addEventListener("open", ok));
let id = 0; const pending = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const call = (method, params = {}) => new Promise((ok) => { const i = ++id; pending.set(i, ok); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const evaluate = async (expression) => {
  const r = await call("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) console.log("js error:", JSON.stringify(r.result.exceptionDetails.exception?.description));
  return r.result?.result?.value;
};
await call("Emulation.setDeviceMetricsOverride", { width: +W, height: +H, deviceScaleFactor: +(process.env.DPR || 2), mobile: false });
if (process.env.TRANSPARENT) await call("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
if (process.env.UA) await call("Emulation.setUserAgentOverride", { userAgent: process.env.UA });
if (process.env.REDUCE) await call("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
await call("Page.enable");
await call("Page.navigate", { url });
for (let i = 0; i < 100 && (await evaluate("document.readyState")) !== "complete"; i++) await sleep(100);
await evaluate("document.fonts.ready.then(() => true)");
for (let i = 0; i < 50 && (await evaluate("window.ready === false")); i++) await sleep(100);
await sleep(+(process.env.WAIT || 400));
for (let i = 0; i < +(process.env.TABS || 0); i++) {
  for (const type of ["rawKeyDown", "keyUp"]) await call("Input.dispatchKeyEvent", { type, key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
  await sleep(30);
}
if (process.env.EVAL) console.log("eval:", JSON.stringify(await evaluate(process.env.EVAL)));
await sleep(150);
const shot = await call("Page.captureScreenshot", { format: "png" });
fs.writeFileSync(out, Buffer.from(shot.result.data, "base64"));
console.log("wrote", out);
await fetch(`http://127.0.0.1:${port}/json/close/${tab.id}`);
ws.close();
