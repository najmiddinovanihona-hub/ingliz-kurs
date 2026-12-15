// Har dars: 4 tab + konspekt admin rejimida brauzerda ochiladi, konsol xatosiz, 360 px da gorizontal skroll yo'q.
import { useDemo, serve, launch, ROOT } from "./lib.mjs";
import { READY } from "../data.js";
import fs from "node:fs";
const { srv, url } = await serve(); const b = await launch(); const p = await b.newPage();
await useDemo(p);
await p.setViewport({ width: 360, height: 740 });
const errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
await p.goto(url + "/index.html", { waitUntil: "networkidle0" });
await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: "networkidle0" });
await p.waitForSelector("#lf"); await p.type("[name=name]", "admin"); await p.type("[name=code]", "admin"); await p.click("[type=submit]");
await p.waitForSelector("#addf");
const shots = process.env.SHOTS; if (shots) fs.mkdirSync(ROOT + "/tools/out", { recursive: true });
let bad = 0;
for (const n of READY) {
  const res = [];
  for (const [t, sel] of [["nazariya", "#th .chunk"], ["sinf", ".cw"], ["uy", ".hw"], ["test", ".test"]]) {
    await p.evaluate((h) => (location.hash = h), `lesson/${n}/${t}`);
    await p.waitForSelector(sel, { timeout: 8000 }); await new Promise((r) => setTimeout(r, 700));
    const w = await p.evaluate(() => document.documentElement.scrollWidth);
    if (w > 360) { res.push(`${t}: scrollWidth ${w}`); }
    if (shots) await p.screenshot({ path: `${ROOT}/tools/out/L${n}-${t}.png`, fullPage: t === "nazariya" ? false : false });
  }
  await p.click("#noteBtn"); await p.waitForSelector(".notebook");
  const nw = await p.evaluate(() => document.querySelector("#dlg").scrollWidth <= document.querySelector("#dlg").clientWidth + 1);
  if (!nw) res.push("konspekt gorizontal skroll");
  if (shots) await p.screenshot({ path: `${ROOT}/tools/out/D${n}.png` });
  await p.click("#cls");
  console.log(`${n}-dars: ${res.length ? "✗ " + res.join("; ") : "✓"}`); bad += res.length;
}
console.log("konsol xatolari:", errs.length ? errs : "yo'q");
await b.close(); srv.close(); process.exit(bad || errs.length ? 1 : 0);
