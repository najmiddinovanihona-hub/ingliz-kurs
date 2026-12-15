// Uyga vazifa PDF yasovchi: node tools/pdf-uy.mjs NN  (bir nechta: node tools/pdf-uy.mjs 1 2 3)
// LNN.js dan uyga vazifani olib A4 PDF yasaydi: sarlavha, ism/sana joyi, raqamlangan topshiriqlar,
// yozish uchun chiziqlar, oxirgi sahifada javoblar kaliti.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { STAGES, stageOf } from "../data.js";
import { ROOT, launch, pad } from "./lib.mjs";

const ids = process.argv.slice(2).map(Number).filter(Boolean);
if (!ids.length) { console.log("Foydalanish: node tools/pdf-uy.mjs NN"); process.exit(1); }
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function html(L) {
  const s = stageOf(L.n);
  const tasks = L.homework.map((h, i) => {
    const lines = h.o ? "" : `<div class="lines">${'<div class="ln"></div>'.repeat(h.hard ? 3 : /[.?!]\s*$/.test(String(Array.isArray(h.a) ? h.a[0] : h.a)) || String(Array.isArray(h.a) ? h.a[0] : h.a).length > 18 ? 2 : 1)}</div>`;
    const opts = Array.isArray(h.o) ? `<div class="opts">${h.o.map((o, j) => `<span>${String.fromCharCode(97 + j)}) ${esc(o)}</span>`).join("")}</div>` : "";
    return `<li class="${h.hard ? "hard" : ""}"><div class="q">${h.hard ? '<b class="star">★</b> ' : ""}${h.q}${h.say ? ' <i class="lis">🎧 Ustoz matnni o\'qib beradi (2 marta).</i>' : ""}</div>${opts}${lines}</li>`;
  }).join("");
  const key = L.homework.map((h, i) => {
    const a = Array.isArray(h.a) ? h.a : [h.a];
    return `<li><b>${esc(a[0])}</b>${a.length > 1 ? ` <span class="alt">(yana: ${a.slice(1).map(esc).join("; ")})</span>` : ""}${h.say ? `<div class="say">🎧 Matn: «${esc(h.say)}»</div>` : ""}</li>`;
  }).join("");
  return `<!DOCTYPE html><html lang="uz"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Nunito:wght@900&display=swap">
<style>
@page{size:A4;margin:16mm 14mm 16mm 16mm}
*{box-sizing:border-box}
body{font:11pt/1.45 Inter,"Segoe UI",Arial,sans-serif;color:#1d0a0c;margin:0}
.head{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #e11d2e;padding-bottom:8px;margin-bottom:10px}
.logo{display:inline-grid;place-items:center;width:40px;height:40px;border-radius:50%;background:#e11d2e;color:#fff;font:900 15pt Nunito,Arial;margin-right:10px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.brand{display:flex;align-items:center}
h1{font:900 18pt Nunito,Arial,sans-serif;margin:0;color:#9f1239}
.sub{color:#7a4a4f;font-size:9.5pt}
.fields{display:grid;grid-template-columns:2fr 1fr 1fr;gap:14px;margin:8px 0 14px;font-size:10pt}
.fields div{border-bottom:1px solid #999;padding-top:14px;color:#555}
.info{background:#fff1f2;border-left:4px solid #e11d2e;padding:6px 10px;font-size:9.5pt;margin-bottom:10px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
ol.tasks{padding-left:22px;margin:0}
ol.tasks>li{break-inside:avoid;margin:0 0 9px;padding-left:2px}
ol.tasks>li::marker{font-weight:700;color:#e11d2e}
.q{margin-bottom:2px}
.q table{border-collapse:collapse;margin:4px 0;font-size:10pt}.q td,.q th{border:1px solid #bbb;padding:2px 6px}
.lines .ln{height:22px;border-bottom:1px solid #b9c6dc}
.opts{display:flex;flex-wrap:wrap;gap:6px 20px;margin:3px 0}
.hard{background:#fffbea;border-radius:6px;padding:4px 6px!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.star{color:#d97706}
.lis{color:#555;font-size:9.5pt}
.key{break-before:page}
.key h2{font:900 15pt Nunito,Arial;color:#9f1239;border-bottom:2px solid #e11d2e;padding-bottom:4px}
.key ol{columns:2;column-gap:28px;font-size:9.5pt;padding-left:22px}
.key li{break-inside:avoid;margin-bottom:3px}
.alt{color:#666}.say{color:#555;font-size:8.5pt}
.foot{margin-top:12px;font-size:9pt;color:#777;text-align:center}
.en{font-weight:600}
</style></head><body>
<div class="head"><div class="brand"><span class="logo">EN</span><div><h1>Uyga vazifa · ${L.n}-dars</h1><div class="sub">${esc(L.title)} · ${s + 1}-bosqich: ${esc(STAGES[s].name)}</div></div></div><div class="sub">English Kursi</div></div>
<div class="fields"><div>Ism, familiya:</div><div>Sinf/guruh:</div><div>Sana:</div></div>
<div class="info">Jami <b>${L.homework.length}</b> ta topshiriq. ★ — qiyin topshiriq. Saytda kamida <b>70%</b> to'plasangiz test ochiladi, testdan <b>90%</b> — keyingi dars.</div>
<ol class="tasks">${tasks}</ol>
<div class="foot">Ball: ______ / ${L.homework.length}</div>
<section class="key"><h2>🔑 Javoblar kaliti (faqat ustoz uchun)</h2><ol>${key}</ol></section>
</body></html>`;
}

const browser = await launch();
fs.mkdirSync(path.join(ROOT, "pdf"), { recursive: true });
for (const n of ids) {
  const L = (await import(pathToFileURL(path.join(ROOT, `lessons/L${pad(n)}.js`)).href)).default;
  const page = await browser.newPage();
  await page.setContent(html(L), { waitUntil: "networkidle0" });
  const out = path.join(ROOT, `pdf/uy-vazifa-${pad(n)}.pdf`);
  await page.pdf({ path: out, format: "A4", printBackground: true, displayHeaderFooter: true, headerTemplate: "<span></span>", footerTemplate: `<div style="font-size:8pt;width:100%;text-align:center;color:#999">${n}-dars · <span class="pageNumber"></span> / <span class="totalPages"></span></div>`, margin: { top: "14mm", bottom: "16mm", left: "14mm", right: "14mm" } });
  await page.close();
  console.log("✓", path.relative(ROOT, out), Math.round(fs.statSync(out).size / 1024) + " KB");
}
await browser.close();
