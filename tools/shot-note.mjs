// Skrinshotlar: daftar konspekti va dars sahifasi (demo rejimda emas — Firebase'siz lokal sinov uchun config almashtiriladi)
import { serve, launch, ROOT, useDemo } from "./lib.mjs";
const n = +(process.argv[2] || 2);
const { srv, url } = await serve(); const b = await launch(); const p = await b.newPage();
const errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
await useDemo(p);
await p.setViewport({ width: 390, height: 844 });
await p.goto(url + "/index.html", { waitUntil: "networkidle0" });
await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: "networkidle0" });
await p.type("[name=name]", "admin"); await p.type("[name=code]", "admin"); await p.click("[type=submit]");
await p.waitForSelector("#addf");
await p.evaluate((n) => (location.hash = `lesson/${n}`), n); await p.waitForSelector("#th .chunk"); await new Promise((r) => setTimeout(r, 500));
await p.screenshot({ path: `${ROOT}/tools/out/lesson-bright.png` });
await p.click("#noteBtn"); await p.waitForSelector(".vocab-t");
const info = await p.evaluate(() => ({ words: document.querySelectorAll(".vocab-t tr").length - 1, ex: document.querySelectorAll(".ex-list li").length, dupHeading: [...document.querySelectorAll(".notebook h3")].map((h) => h.textContent), len: document.querySelector(".notebook").textContent.length }));
console.log(JSON.stringify(info));
await p.evaluate(() => document.querySelector(".vocab-t").scrollIntoView());
await p.screenshot({ path: `${ROOT}/tools/out/note-vocab.png` });
console.log("errors:", errs); await b.close(); srv.close();
