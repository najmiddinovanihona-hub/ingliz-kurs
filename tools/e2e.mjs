// Sayt oqimini DEMO rejimda tekshiradi (Firebase'siz): node tools/e2e.mjs [darsRaqami=1]
// admin → o'quvchi qo'shish → o'quvchi: ketma-ket ochilish (69%/70%, 80%/90%) → admin: natijalar, kirishlar, o'chirish, qayta qo'shish.
// Har sahifada 360 px kenglikda gorizontal skroll yo'qligi va konsol xatolari tekshiriladi.
import { useDemo, serve, launch } from "./lib.mjs";

const N = +(process.argv[2] || 1);
const local = process.env.BASE ? null : await serve();
const srv = local ? local.srv : { close() {} };
const url = process.env.BASE || local.url;
const browser = await launch();
const page = await browser.newPage();
await useDemo(page);
await page.setViewport({ width: 360, height: 740, isMobile: true, hasTouch: true });
await page.setUserAgent("Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36");
const errs = [];
page.on("pageerror", (e) => errs.push("pageerror: " + e.message));
page.on("console", (m) => { if (m.type() === "error") errs.push("console: " + m.text()); });
page.on("dialog", (d) => d.accept());

let fails = 0;
const ok = (cond, msg) => { console.log((cond ? "  ✓ " : "  ✗ ") + msg); if (!cond) fails++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const $text = (sel) => page.$eval(sel, (e) => e.textContent).catch(() => "");
const noHScroll = async (where) => {
  const w = await page.evaluate(() => document.documentElement.scrollWidth);
  ok(w <= 360, `${where}: gorizontal skroll yo'q (scrollWidth=${w})`);
};
const waitFor = (sel) => page.waitForSelector(sel, { timeout: 8000 });
async function login(name, code) {
  await waitFor("#lf");
  await page.type("#lf [name=name]", name);
  await page.type("#lf [name=code]", code);
  await page.click("#lf [type=submit]");
}
async function logout() { await page.click("#logout"); await waitFor("#lf"); }

console.log("1. Login sahifasi");
await page.goto(url + "/index.html", { waitUntil: "networkidle0" });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: "networkidle0" });
await waitFor("#lf");
ok(await page.$eval("#demoBar", (e) => !e.hidden), "DEMO paneli ko'rinadi");
await noHScroll("login");
await login("admin", "xato");
await sleep(300);
ok((await $text("#lerr")).includes("noto'g'ri"), "noto'g'ri kod — xato xabari");

console.log("2. Admin: o'quvchi qo'shish");
await page.$eval("#lf [name=code]", (e) => (e.value = ""));
await page.type("#lf [name=code]", "admin");
await page.click("#lf [type=submit]");
await waitFor("#addf");
await noHScroll("admin");
await page.type("#addf [name=name]", "Aziza");
await page.click("#gen");
const code = await page.$eval("#addf [name=code]", (e) => e.value);
ok(code.length === 6, "🎲 kod yaratildi: " + code);
await page.click("#addf [type=submit]");
await waitFor("#inv textarea");
const inv = await page.$eval("#inv textarea", (e) => e.value);
ok(inv.includes("Aziza") && inv.includes(code) && inv.startsWith("Assalomu alaykum"), "taklif xabari: " + inv.slice(0, 60) + "…");
await sleep(200);
ok((await page.$$(".urow")).length === 1, "ro'yxatda 1 o'quvchi");
await page.type("#addf [name=name]", "aziza");
await page.type("#addf [name=code]", "qwerty1");
await page.click("#addf [type=submit]");
await sleep(300);
ok((await $text("#toast")).includes("allaqachon"), "takroriy ism — ogohlantirish");
ok((await page.$$(".urow")).length === 1, "takroriy qo'shilmadi");
ok((await page.$$(".mat")).length >= 1, "dars materiallari bo'limi bor");
await logout();

console.log("3. O'quvchi: kurs xaritasi");
await login("Aziza", code);
await waitFor(".hero");
await noHScroll("kurs xaritasi");
const st = await page.$$eval(".lessons li", (ls) => ls.slice(0, 3).map((l) => l.className));
ok(st[0].includes("open") && st[1].includes("locked"), `1-dars ochiq, 2-dars yopiq (${st.join(", ")})`);
await page.click(".lessons li.locked a");
await sleep(200);
ok((await $text("#toast")).includes("yopiq"), "yopiq dars — toast");

console.log(`4. ${N}-dars: ketma-ket tablar`);
const t0 = Date.now();
await page.evaluate((n) => (location.hash = `lesson/${n}`), N);
await waitFor("#th .chunk");
ok(Date.now() - t0 < 3000, `nazariya ochildi (${Date.now() - t0} ms, birinchi yuklash bilan)`);
const tabSwitch = await page.evaluate(async (n) => { location.hash = "course"; await new Promise((r) => setTimeout(r, 50)); const t = performance.now(); location.hash = `lesson/${n}/nazariya`; await new Promise((r) => { const iv = setInterval(() => { if (document.querySelector("#th .chunk")) { clearInterval(iv); r(); } }, 2); }); return performance.now() - t; }, N);
ok(tabSwitch < 50, `keshlangan nazariya ${tabSwitch.toFixed(1)} ms da chizildi (<50 ms)`);
await sleep(600);
await noHScroll("nazariya");
ok((await page.$$(".theory .say")).length > 0 || (await page.evaluate(() => document.body.classList.contains("no-tts"))), "🔊 tugmalar qo'shildi (yoki ovoz yo'q)");
const locks = await page.$$eval(".tabs button", (b) => b.map((x) => x.classList.contains("lock")));
ok(!locks[0] && locks[1] && locks[2] && locks[3], "faqat Nazariya ochiq, qolganlari 🔒");
await page.click('.tabs [data-t="1"]');
await sleep(200);
ok((await $text("#toast")).includes("nazariya"), "yopiq tab — qaysi qadam yetishmasligi aytildi");
await sleep(800); await page.$eval("[data-step='1']", (e) => e.scrollIntoView({ block: "center" }));
await page.click("[data-step='1']");
await waitFor(".cw");
await noHScroll("sinf ishi");
ok((await page.$$(".cw details")).length >= 10, "sinf ishi: javoblar yashirin (details)");
await page.click("[data-step='2']");
await waitFor(".hw");
await noHScroll("uyga vazifa");

console.log("5. Uyga vazifa 69% / 70%");
const L = await page.evaluate(async (n) => (await import(`./lessons/L${String(n).padStart(2, "0")}.js`)).default.homework.map((h) => ({ a: Array.isArray(h.a) ? h.a[0] : h.a, o: h.o || null })), N);
const total = L.length;
const pct = (k) => Math.round((k / total) * 100);
let k69 = 0; while (pct(k69 + 1) < 70) k69++;
async function fillHw(k) {
  await page.evaluate((L, k) => {
    L.forEach((h, i) => {
      if (h.o) {
        const rs = [...document.querySelectorAll(`input[name=o${i}]`)];
        const right = rs.find((r) => r.value === h.a) || rs[h.o.indexOf(h.a)];
        const wrong = rs.find((r) => r !== right);
        (i < k ? right : wrong).checked = true;
      } else document.querySelector(`#a${i}`).value = i < k ? h.a : "zzz";
    });
    document.querySelector("#chkAll").click();
  }, L, k);
  await sleep(250);
}
ok(!(await page.$eval(".hw", (e) => e.innerHTML.includes("data-a=") || e.innerHTML.includes("<details><summary>Javob"))), "javoblar sahifada ko'rsatilmaydi");
await fillHw(k69);
let tlock = await page.$eval('.tabs [data-t="3"]', (b) => b.classList.contains("lock"));
const p69 = await page.evaluate(() => window.__ek.me.hw);
ok(!(await page.evaluate((n) => window.__ek.tabOpen(n, 3), N)), `${pct(k69)}% → test yopiq (saqlangan: ${JSON.stringify(p69)})`);
await fillHw(k69 + 1);
ok(await page.evaluate((n) => window.__ek.tabOpen(n, 3), N), `${pct(k69 + 1)}% → test ochildi`);
ok((await page.$$("#hwnext a")).length === 1, "«Testga o'tish» tugmasi chiqdi");
const fbs = await page.$$eval(".fb", (f) => f.map((x) => x.textContent));
ok(fbs.some((t) => t.includes("To'g'ri")) && fbs.some((t) => t.includes("Xato. Daftaringizda")), "✓ To'g'ri! / ✗ Xato… xabarlari");

console.log("6. Test 80% / 90%");
await page.evaluate((n) => (location.hash = `lesson/${n}/test`), N);
await waitFor(".test");
await noHScroll("test");
const T = await page.evaluate(async (n) => (await import(`./lessons/L${String(n).padStart(2, "0")}.js`)).default.test.map((q) => q.c), N);
async function doTest(right) {
  await waitFor("#finish");
  await page.evaluate((T, right) => { T.forEach((c, i) => { const rs = document.querySelectorAll(`input[name=t${i}]`); rs[i < right ? c : (c + 1) % 4].checked = true; }); document.querySelector("#finish").click(); }, T, right);
  await sleep(250);
}
await doTest(8);
ok((await $text(".result h2")) === "80%", "natija 80%");
ok(!(await page.evaluate((n) => window.__ek.lessonOpen(n + 1) && !window.__ek.me.done.includes(n), N)), "80% → dars o'tilmadi");
ok(!(await page.evaluate((n) => window.__ek.me.done.includes(n), N)), "done ichida yo'q");
await page.$eval("#retry", (e) => e.click());
await sleep(150);
await doTest(9);
ok((await $text(".result h2")) === "90%", "natija 90%");
ok(await page.evaluate((n) => window.__ek.me.done.includes(n), N), "90% → dars o'tildi (done)");
if (N < 6) ok(await page.evaluate((n) => window.__ek.lessonOpen(n + 1), N), "keyingi dars ochildi");
ok(!(await page.evaluate(() => window.__ek.stageTestOpen(0))), "bosqich testi hali yopiq (boshqa darslar o'tilmagan)");

console.log("7. Daftarga ko'chirish");
await page.evaluate((n) => (location.hash = `lesson/${n}`), N);
await waitFor("#noteBtn");
await page.click("#noteBtn");
await waitFor(".notebook");
ok((await page.$eval(".notebook", (e) => e.textContent.length)) > 800, "konspekt ochildi");
await page.click("#cls");

console.log("8. Admin: natijalar va kirishlar");
await logout();
await login("admin", "admin");
await waitFor(".urow");
await page.click(".urow");
await waitFor(".stats");
await noHScroll("o'quvchi kartochkasi");
const card = await page.$eval("#app", (e) => e.innerText);
ok(card.includes("90%") && card.includes(pct(k69 + 1) + "%"), "dars natijalari (uy %, test %) ko'rinadi");
const vis = await page.$$eval(".tbl:last-of-type tbody tr", (r) => r.length);
ok(vis >= 2, `kirishlar tarixi: ${vis} qator`);
ok(card.includes("Sana") && card.includes("Qurilma") && card.includes("Android telefon"), "jadval ustunlari va qurilma nomi");
await page.click("#show");
ok((await $text("#sec")) === code, "kodni ko'rish");
ok(card.includes("Oxirgi faollik") || card.includes("onlayn"), "onlayn/faollik holati");
const online = await page.evaluate(async () => { const u = JSON.parse(localStorage.getItem("ek_demo_v1")).users; return Object.values(u)[0].off; });
ok(online === true, "o'quvchi chiqqach off=true (onlayn bo'lib qolmaydi)");

console.log("9. O'chirish va qayta qo'shish");
await page.click("#del");
await waitFor("#addf");
await sleep(300);
ok((await page.$$(".urow")).length === 0, "o'quvchi o'chirildi");
await page.type("#addf [name=name]", "Aziza");
await page.type("#addf [name=code]", "yangi123");
await page.click("#addf [type=submit]");
await waitFor("#inv textarea");
await sleep(200);
ok((await page.$$(".urow")).length === 1, "xuddi shu ism bilan qayta qo'shildi");
await logout();
await login("Aziza", "yangi123");
await waitFor(".hero");
ok((await $text(".hero")).includes("0 / "), "yangi hisob — progress 0");

console.log("\nKonsol xatolari:", errs.length ? "\n  " + errs.join("\n  ") : "yo'q");
if (errs.length) fails++;
await browser.close();
srv.close();
console.log(fails ? `\n✗ ${fails} ta tekshiruv o'tmadi` : "\n✓ Barcha tekshiruvlar o'tdi");
process.exit(fails ? 1 : 0);
