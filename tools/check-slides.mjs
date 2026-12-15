// Slaydlar 1280×720 ga sig'ishini tekshiradi: node tools/check-slides.mjs [NN ...]
// Barcha .step ochiq holda har slaydda scrollHeight <= clientHeight va scrollWidth <= clientWidth bo'lishi kerak.
// Qo'shimcha: slaydlar soni (28–32), animatsiyali SVG'li slaydlar soni (>=12), konsol xatolari.
import fs from "node:fs";
import path from "node:path";
import { ROOT, serve, launch, pad } from "./lib.mjs";

let ids = process.argv.slice(2).map((x) => pad(+x));
if (!ids.length) ids = fs.readdirSync(path.join(ROOT, "slides")).filter((f) => /^S\d\d\.html$/.test(f)).map((f) => f.slice(1, 3));
const shots = process.env.SHOTS; // SHOTS=1 bo'lsa tools/out/ ga skrinshotlar

const { srv, url } = await serve();
const browser = await launch();
let bad = 0;
for (const id of ids) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720 });
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  page.on("response", (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) errs.push(r.status() + " " + r.url()); });
  await page.goto(`${url}/slides/S${id}.html?all`, { waitUntil: "networkidle0" });
  const r = await page.evaluate(async () => {
    const D = window.__deck; if (!D) return { err: "deck.js topilmadi" };
    D.revealAll();
    const out = [];
    let svgAnim = 0;
    for (let i = 0; i < D.slides.length; i++) {
      D.show(i, true);
      const s = D.slides[i];
      // animatsiyalarni yakuniy holatga keltirish
      s.getAnimations({ subtree: true }).forEach((a) => { try { if (a.effect?.getTiming().iterations !== Infinity) a.finish(); } catch {} });
      await new Promise((r) => requestAnimationFrame(r));
      const over = s.scrollHeight > s.clientHeight + 1 || s.scrollWidth > s.clientWidth + 1;
      // ichki elementlar slayd chegarasidan chiqmasin
      const sb = s.getBoundingClientRect();
      let outside = null;
      for (const el of s.querySelectorAll("h1,h2,h3,p,li,.card,.ex,table,svg,.vocab,.chip")) {
        if (el.closest("svg") && el.tagName !== "svg") continue;
        const b = el.getBoundingClientRect();
        if (b.width && (b.bottom > sb.bottom + 1 || b.right > sb.right + 1)) { outside = el.tagName + "." + el.className + " «" + (el.textContent || "").trim().slice(0, 40) + "»"; break; }
      }
      if (s.querySelector("svg :is(.a-up,.a-down,.a-left,.a-right,.a-pop,.a-fade,.a-zoom,.a-spin,.draw,.float,.pulse,.wiggle,.orbit), svg:is(.a-up,.a-down,.a-left,.a-right,.a-pop,.a-fade,.a-zoom,.a-spin,.float,.pulse,.wiggle,.orbit)")) svgAnim++;
      out.push({ i: i + 1, over, outside, sh: s.scrollHeight, ch: s.clientHeight });
    }
    return { n: D.slides.length, svgAnim, out };
  });
  if (r.err) { console.log(`S${id}: ${r.err}`); bad++; continue; }
  const probs = r.out.filter((x) => x.over || x.outside);
  const okCount = r.n >= 28 && r.n <= 32, okSvg = r.svgAnim >= 12;
  console.log(`S${id}: ${r.n} slayd ${okCount ? "✓" : "✗ (28–32 kerak)"} · animatsiyali SVG: ${r.svgAnim} ${okSvg ? "✓" : "✗ (>=12 kerak)"} · sig'maydigan: ${probs.length}${errs.length ? " · konsol xatolari: " + errs.length : ""}`);
  for (const p of probs) console.log(`   ✗ ${p.i}-slayd: ${p.over ? `scrollHeight ${p.sh} > ${p.ch}` : ""} ${p.outside ? "chiqib ketgan: " + p.outside : ""}`);
  for (const e of errs) console.log("   konsol:", e);
  if (probs.length || !okCount || !okSvg || errs.length) bad++;
  if (shots) {
    fs.mkdirSync(path.join(ROOT, "tools/out"), { recursive: true });
    const list = shots === "1" ? [1, 5, 10, 15, 20, 25] : shots.split(",").map(Number);
    for (const k of list) {
      if (k > r.n) continue;
      await page.evaluate((k) => { window.__deck.show(k - 1, true); window.__deck.slides[k - 1].getAnimations({ subtree: true }).forEach((a) => { try { if (a.effect?.getTiming().iterations !== Infinity) a.finish(); } catch {} }); }, k);
      await new Promise((r) => setTimeout(r, 150));
      await page.screenshot({ path: path.join(ROOT, `tools/out/S${id}-${k}.png`) });
    }
  }
  await page.close();
}
await browser.close();
srv.close();
console.log(bad ? `\n${bad} ta faylda muammo bor` : "\nHammasi joyida ✓");
process.exit(bad ? 1 : 0);
