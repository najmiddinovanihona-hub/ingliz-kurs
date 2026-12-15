// Dars fayllarini tekshiradi: node tools/verify-lessons.mjs [NN ...]
// L: tuzilma, hajm, har bir saqlangan javob checkAns'dan o'tadi, test 10 ta / 4 variant / c 0..3
// D: konspekt hajmi (matn 1200–4500 belgi)
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { checkAns } from "../check.js";
import { LESSONS } from "../data.js";
import { ROOT, pad } from "./lib.mjs";

let ids = process.argv.slice(2).map((x) => +x);
if (!ids.length) ids = fs.readdirSync(path.join(ROOT, "lessons")).filter((f) => /^L\d\d\.js$/.test(f)).map((f) => +f.slice(1, 3));
const text = (h) => String(h).replace(/<[^>]+>/g, " ").replace(/&[a-z]+;/g, " ").replace(/\s+/g, " ").trim();
let totalBad = 0;

for (const n of ids) {
  const P = [];
  const warn = (m) => P.push(m);
  const L = (await import(pathToFileURL(path.join(ROOT, `lessons/L${pad(n)}.js`)).href + "?t=" + Date.now())).default;
  if (L.n !== n) warn(`n=${L.n}, ${n} bo'lishi kerak`);
  if (L.title !== LESSONS[n - 1].title) warn(`title «${L.title}» data.js dagi «${LESSONS[n - 1].title}» bilan bir xil emas`);
  const th = String(L.theory || "");
  const h3 = (th.match(/<h3[\s>]/gi) || []).length;
  if (th.length < 15000) warn(`theory ${th.length} belgi (>=15000 kerak)`);
  if (h3 < 8 || h3 > 12) warn(`theory ichida ${h3} ta <h3> (8–12 kerak)`);
  if (!/class="[^"]*\ben\b/.test(th)) warn(`theory'da class="en" misollar yo'q (🔊 tugmalari uchun)`);
  if (!/vcard/.test(th)) warn(`theory'da lug'at kartochkalari (.vcard) yo'q`);
  if (n > 6 && (th.match(/class="vcard/g) || []).length < 16) warn(`lug'at kartochkalari ${(th.match(/class="vcard/g) || []).length} ta (>=16 kerak — daftardagi lug'at jadvali shulardan yasaladi)`);
  const cw = L.classwork || [];
  if (cw.length < 10 || cw.length > 12) warn(`classwork ${cw.length} ta (10–12 kerak)`);
  cw.forEach((c, i) => { if (!c.q || !c.a) warn(`classwork[${i}] q yoki a bo'sh`); });
  const hw = L.homework || [];
  if (hw.length < 35 || hw.length > 45) warn(`homework ${hw.length} ta (35–45 kerak)`);
  const hard = hw.filter((h) => h.hard).length;
  if (hard < 4) warn(`★ qiyin topshiriqlar ${hard} ta (kamida 4 kerak)`);
  const listen = hw.filter((h) => h.say).length;
  if (listen < 4) warn(`listening (say) ${listen} ta (kamida 4 kerak)`);
  hw.forEach((h, i) => {
    if (!h.q) warn(`homework[${i}] q bo'sh`);
    const acc = Array.isArray(h.a) ? h.a : [h.a];
    if (!acc.length || acc.some((x) => !String(x ?? "").trim())) { warn(`homework[${i}] a bo'sh`); return; }
    acc.forEach((a, j) => { if (!checkAns(a, h.a, h)) warn(`homework[${i}] a[${j}] «${a}» o'z tekshiruvidan o'tmadi`); });
    if (Array.isArray(h.o)) { const ok = h.o.filter((o) => checkAns(o, h.a, h)); if (ok.length !== 1) warn(`homework[${i}] variantlardan ${ok.length} tasi to'g'ri deb topildi (1 ta bo'lishi kerak)`); }
    if (h.say && th.includes(h.say) && h.say.length > 25) warn(`homework[${i}] listening matni nazariyada aynan bor (ko'rinib qoladi)`);
    // javob savol matnida ochiq turmasin (listening uchun)
    if (h.say && text(h.q).toLowerCase().includes(String(acc[0]).toLowerCase()) && String(acc[0]).length > 3) warn(`homework[${i}] listening javobi savol matnida ko'rinib turibdi`);
  });
  const t = L.test || [];
  if (t.length !== 10) warn(`test ${t.length} ta (aniq 10 kerak)`);
  const pos = [0, 0, 0, 0];
  t.forEach((q, i) => {
    if (!Array.isArray(q.o) || q.o.length !== 4) warn(`test[${i}] 4 ta variant emas`);
    if (!(Number.isInteger(q.c) && q.c >= 0 && q.c <= 3)) warn(`test[${i}] c=${q.c} (0..3 kerak)`);
    else pos[q.c]++;
    if (Array.isArray(q.o) && new Set(q.o.map((x) => String(x).trim().toLowerCase())).size !== q.o.length) warn(`test[${i}] takroriy variant`);
  });
  if (Math.max(...pos) > 4 || pos.filter(Boolean).length < 3) warn(`test to'g'ri javob o'rinlari bir xil: ${pos.join("/")}`);
  if (!Array.isArray(L.sources) || !L.sources.length) warn("sources bo'sh");
  // D fayl
  const dp = path.join(ROOT, `lessons/D${pad(n)}.js`);
  if (!fs.existsSync(dp)) warn("D fayl yo'q");
  else {
    const D = (await import(pathToFileURL(dp).href + "?t=" + Date.now())).default;
    const dl = text(D.html).length;
    if (D.n !== n) warn(`D.n=${D.n}`);
    if (dl < 1200 || dl > 4500) warn(`D matni ${dl} belgi (1200–4500 kerak)`);
    if (!/Eslab qol/i.test(D.html)) warn("D'da «Eslab qol!» bloki yo'q");
    if ((D.html.match(/Namuna/g) || []).length < 3) warn("D'da 3 ta «Namuna» yo'q");
    if (!/<table/i.test(D.html)) warn("D'da jadval yo'q");
  }
  if (!fs.existsSync(path.join(ROOT, `slides/S${pad(n)}.html`))) warn("S fayl yo'q");
  console.log(`L${pad(n)} «${L.title}»: nazariya ${th.length} belgi, ${h3} bo'lim · sinf ${cw.length} · uy ${hw.length} (★${hard}, 🔊${listen}) · test ${t.length} [${pos.join("/")}] → ${P.length ? "✗ " + P.length + " muammo" : "✓"}`);
  for (const m of P) console.log("   ✗ " + m);
  totalBad += P.length;
}
console.log(totalBad ? `\nJami ${totalBad} ta muammo` : "\nHammasi joyida ✓");
process.exit(totalBad ? 1 : 0);
