// Functional gate for the deployed OC Maker site.
// Drives the layered OC tool with real inputs, checks every control, both
// exports (PNG magic + dimensions, sheet text), share-link round trip,
// first-screen geometry, phone layout without WebGPU, and every page.
import { chromium, webkit } from "playwright";
import fs from "node:fs";

const BASE = (process.env.SHIPSITE_URL || "").replace(/\/$/, "");
const BROWSER_NAME = (process.env.SHIPSITE_BROWSER || "chromium").toLowerCase();
const launcher = BROWSER_NAME === "webkit" ? webkit : chromium;

const controls = [];
const downloads = [];
const overflow = [];
const consoleErrors = [];
const failedRequests = [];
let share = { ok: false, detail: "not run" };
let ok = true;

function record(name, passed, detail) {
  controls.push({ name, ok: !!passed, detail: String(detail).slice(0, 140) });
  if (!passed) ok = false;
}

function ignore(text) {
  return /\[Report Only\]|delivered in report-only mode/i.test(text);
}

function wire(page) {
  page.on("console", (msg) => {
    if (msg.type() === "error" && !ignore(msg.text())) consoleErrors.push(msg.text().slice(0, 200));
  });
  page.on("pageerror", (err) => consoleErrors.push(String(err.message || err).slice(0, 200)));
  page.on("requestfailed", (req) => {
    if (req.url().startsWith(BASE)) failedRequests.push(`${req.method()} ${req.url().slice(0, 160)}`);
  });
  page.on("response", (res) => {
    if (res.url().startsWith(BASE) && res.status() >= 400) failedRequests.push(`${res.status()} ${res.url().slice(0, 160)}`);
  });
}

const canvasHash = (page) =>
  page.evaluate(() => {
    const c = document.querySelector('[data-capability="oc-layer-studio"] canvas');
    if (!c) return "";
    return c.toDataURL("image/png").slice(-240);
  });

const statusText = (page) =>
  page.evaluate(() => (document.querySelector("[data-tool-output]")?.textContent || "").trim());

async function clickMirror(page, selector) {
  const el = page.locator(selector);
  await el.scrollIntoViewIfNeeded();
  await el.click();
}

async function downloadVia(page, text) {
  const btn = page.locator("button", { hasText: text }).first();
  await btn.scrollIntoViewIfNeeded();
  const [dl] = await Promise.all([page.waitForEvent("download", { timeout: 20000 }), btn.click()]);
  return dl;
}

async function runCore(page, label, { full }) {
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.waitForSelector('[data-capability="oc-layer-studio"] canvas', { timeout: 20000 });
  await page.waitForTimeout(400);

  const root = '[data-capability="oc-layer-studio"]';

  // 1. Layer tabs: every tab switches the panel.
  const tabIds = await page.evaluate(() =>
    [...document.querySelectorAll("[data-layer-tab]")].map((b) => b.getAttribute("data-layer-tab")),
  );
  let tabsOk = tabIds.length === 7;
  for (const id of tabIds) {
    await clickMirror(page, `[data-layer-tab="${id}"]`);
    const active = await page.getAttribute("[data-layer]", "data-layer");
    if (active !== id) tabsOk = false;
  }
  record(`${label} layer tabs`, tabsOk, `${tabIds.length} tabs switch the panel`);

  // 2. Choose a shape option on the hair layer (last tab is accessories -> use "hair").
  if (tabIds.includes("hair")) {
    await clickMirror(page, '[data-layer-tab="hair"]');
    const before = await canvasHash(page);
    const optionButtons = page.locator("[data-layer] [aria-pressed]");
    const n = await optionButtons.count();
    let changed = false;
    for (let i = 0; i < n; i++) {
      const b = optionButtons.nth(i);
      const pressed = await b.getAttribute("aria-pressed");
      if (pressed !== "true") {
        await b.click();
        const now = await canvasHash(page);
        changed = now !== before;
        break;
      }
    }
    record(`${label} layer option`, n > 0 && changed, `${n} options, picks redraw the canvas`);
  }

  // 3. Lock toggle.
  await clickMirror(page, '[data-layer-tab="hair"]');
  const lock = page.locator("[data-lock]").first();
  const lockBefore = await lock.getAttribute("aria-pressed");
  await lock.click();
  const lockAfter = await lock.getAttribute("aria-pressed");
  record(`${label} lock layer`, lockBefore !== lockAfter, `aria-pressed ${lockBefore} -> ${lockAfter}`);
  await lock.click();

  // 4. Randomise changes the character, Undo restores it.
  const beforeRandom = await canvasHash(page);
  await page.locator(`${root} button`, { hasText: "Randomise" }).first().click();
  await page.waitForTimeout(120);
  const afterRandom = await canvasHash(page);
  const randomStatus = await statusText(page);
  record(`${label} randomise`, afterRandom !== beforeRandom && randomStatus.length > 0, randomStatus.slice(0, 80));

  await page.locator(`${root} button`, { hasText: "Undo" }).first().click();
  await page.waitForTimeout(120);
  const afterUndo = await canvasHash(page);
  record(`${label} undo`, afterUndo === beforeRandom, "undo restores the previous character");

  // 5. Reset + Try a sample.
  await page.locator(`${root} button`, { hasText: "Reset" }).first().click();
  await page.waitForTimeout(100);
  const resetStatus = await statusText(page);
  record(`${label} reset`, /Reset/i.test(resetStatus), resetStatus.slice(0, 80));

  await page.locator(`${root} button`, { hasText: "Try a sample" }).first().click();
  await page.waitForTimeout(150);
  const sampleStatus = await statusText(page);
  record(`${label} sample`, /sample/i.test(sampleStatus), sampleStatus.slice(0, 80));

  // 6. PNG export.
  try {
    const dl = await downloadVia(page, "Download transparent PNG");
    const p = await dl.path();
    const buf = fs.readFileSync(p);
    const sig = buf.subarray(0, 8).toString("hex") === "89504e470d0a1a0a";
    const w = buf.readUInt32BE(16);
    const h = buf.readUInt32BE(20);
    const good = sig && w === 1024 && h === 1024 && buf.length > 2000;
    downloads.push({ name: "png", ok: good, type: "PNG", bytes: buf.length, detail: `${w}x${h}` });
    if (!good) ok = false;
    record(`${label} png export`, good, `${w}x${h}, ${buf.length} bytes`);
  } catch (e) {
    downloads.push({ name: "png", ok: false, type: "PNG", bytes: 0 });
    record(`${label} png export`, false, String(e.message || e));
  }
  const doneState = await page.getAttribute(root, "data-state");
  record(`${label} done state`, doneState === "done", `data-state=${doneState}`);

  // 7. Character sheet export.
  try {
    const dl = await downloadVia(page, "Download character sheet");
    const p = await dl.path();
    const text = fs.readFileSync(p, "utf8");
    const good = text.length > 60 && /layer|hair|eyes/i.test(text);
    downloads.push({ name: "sheet", ok: good, type: "text/plain", bytes: Buffer.byteLength(text) });
    if (!good) ok = false;
    record(`${label} sheet export`, good, `${text.length} chars`);
  } catch (e) {
    downloads.push({ name: "sheet", ok: false, type: "text/plain", bytes: 0 });
    record(`${label} sheet export`, false, String(e.message || e));
  }

  // 8. Share link round trip.
  try {
    const sampleHash = await canvasHash(page);
    await page.locator(`${root} button`, { hasText: "Copy link" }).first().click();
    await page.waitForTimeout(150);
    const url = await page.evaluate(() => window.__copied || "");
    if (!url || !/\?c=/.test(url)) throw new Error(`no share url captured: ${url}`);
    const fresh = await page.context().newPage();
    wire(fresh);
    await fresh.goto(url, { waitUntil: "networkidle" });
    await fresh.waitForSelector('[data-capability="oc-layer-studio"] canvas', { timeout: 20000 });
    await fresh.waitForTimeout(400);
    const restored = await canvasHash(fresh);
    share = { ok: restored === sampleHash, detail: restored === sampleHash ? "canvas restored from ?c=" : "canvas differs" };
    if (!share.ok) ok = false;
    record(`${label} share link`, share.ok, share.detail);
    await fresh.close();
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    await page.waitForSelector(`${root} canvas`, { timeout: 20000 });
    await page.waitForTimeout(300);
  } catch (e) {
    share = { ok: false, detail: String(e.message || e) };
    ok = false;
    record(`${label} share link`, false, share.detail);
  }

  if (full) {
    // 9. First-screen geometry at 1440x900 after a run.
    await page.locator(`${root} button`, { hasText: "Randomise" }).first().click();
    await page.waitForTimeout(120);
    const geo = await page.evaluate(() => {
      const inner = window.innerHeight;
      const box = (el) => (el ? Math.round(el.getBoundingClientRect().bottom) : null);
      const btns = [...document.querySelectorAll('[data-capability="oc-layer-studio"] button')];
      const find = (t) => btns.find((b) => (b.textContent || "").includes(t));
      const tabs = [...document.querySelectorAll("[data-layer-tab]")];
      const canvas = document.querySelector('[data-capability="oc-layer-studio"] canvas');
      const sw = document.documentElement.scrollWidth;
      return {
        inner,
        width: window.innerWidth,
        scrollWidth: sw,
        canvas: box(canvas),
        lastTab: box(tabs[tabs.length - 1]),
        randomise: box(find("Randomise")),
        png: box(find("Download transparent PNG")),
        sheet: box(find("Download character sheet")),
      };
    });
    const fits = Object.entries(geo)
      .filter(([k]) => ["canvas", "lastTab", "randomise", "png", "sheet"].includes(k))
      .every(([, v]) => v !== null && v <= geo.inner);
    record(`${label} first screen`, fits, JSON.stringify(geo));
    if (geo.scrollWidth > geo.width) overflow.push(`/ @${geo.width}: scrollWidth ${geo.scrollWidth}`);
  }
}

async function phonePass(browser) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  await context.addInitScript(() => {
    try {
      delete Navigator.prototype.gpu;
    } catch {
      /* ignore */
    }
  });
  const page = await context.newPage();
  wire(page);
  await runCore(page, "phone", { full: false });
  const m = await page.evaluate(() => ({
    width: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    canvasVisible: (() => {
      const c = document.querySelector('[data-capability="oc-layer-studio"] canvas');
      if (!c) return false;
      const r = c.getBoundingClientRect();
      return r.top >= 0 && r.bottom <= window.innerHeight;
    })(),
  }));
  if (m.scrollWidth > m.width) overflow.push(`/ @390: scrollWidth ${m.scrollWidth}`);
  record("phone canvas on first screen", m.canvasVisible, JSON.stringify(m));
  await context.close();
}

async function pagePass(browser) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const page = await context.newPage();
  wire(page);
  const routes = ["/", "/pricing/", "/contact/", "/refund/", "/privacy/", "/terms/", "/cookies/"];
  const bad = [];
  for (const r of routes) {
    const res = await page.goto(BASE + r, { waitUntil: "networkidle" });
    const st = res ? res.status() : 0;
    if (st !== 200) bad.push(`${r}=${st}`);
    const sw = await page.evaluate(() => ({ w: window.innerWidth, s: document.documentElement.scrollWidth }));
    if (sw.s > sw.w) overflow.push(`${r} @390: scrollWidth ${sw.s}`);
  }
  record("routes answer 200", bad.length === 0, bad.join(",") || "7 routes");
  await page.goto(BASE + "/contact/", { waitUntil: "networkidle" });
  const form = await page.evaluate(() => {
    const f = document.querySelector("form[data-shipsite-contact]");
    return !!(f && f.querySelector('textarea[name="message"]') && f.querySelector('input[name="email"]') && f.querySelector('button[type="submit"]') && document.querySelector("p[data-shipsite-status]"));
  });
  record("contact form", form, "fields + status line present");
  await context.close();
}

async function main() {
  if (!BASE) throw new Error("SHIPSITE_URL missing");
  const browser = await launcher.launch();
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    try {
      await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    } catch {
      /* webkit does not support it; init script supplies clipboard */
    }
    await context.addInitScript(() => {
      try {
        Object.defineProperty(navigator, "clipboard", {
          configurable: true,
          value: {
            writeText: async (t) => {
              window.__copied = t;
            },
            readText: async () => window.__copied || "",
          },
        });
      } catch {
        /* ignore */
      }
    });
    const page = await context.newPage();
    wire(page);
    await runCore(page, "desktop", { full: true });
    const sw = await page.evaluate(() => ({ w: window.innerWidth, s: document.documentElement.scrollWidth }));
    if (sw.s > sw.w) overflow.push(`/ @1440: scrollWidth ${sw.s}`);
    await context.close();
    await pagePass(browser);
    if (BROWSER_NAME === "chromium") await phonePass(browser);
  } finally {
    await browser.close();
  }

  const out = {
    controls,
    downloads,
    share: { ok: share.ok, detail: share.detail },
    overflow,
    consoleErrors,
    failedRequests,
  };
  const passed =
    ok &&
    controls.every((c) => c.ok) &&
    downloads.every((d) => d.ok) &&
    share.ok &&
    overflow.length === 0 &&
    consoleErrors.length === 0 &&
    failedRequests.length === 0;
  console.log("VERIFY_LIVE " + JSON.stringify(out));
  process.exit(passed ? 0 : 1);
}

main().catch((e) => {
  console.log("VERIFY_LIVE " + JSON.stringify({ controls, downloads, share, overflow, consoleErrors, failedRequests, error: String(e && e.message || e) }));
  process.exit(1);
});
