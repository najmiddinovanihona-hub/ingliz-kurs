// English Kursi — butun mantiq (login, kurs, dars, admin)
import { STAGES, TOTAL, READY, PASS, HW_PASS, LESSONS, lessonInfo, stageOf, pad, levelOf } from "./data.js?v=3";
import { checkAns } from "./check.js?v=3";
import { firebaseConfig, ADMIN_NAME, EMAIL_DOMAIN, SITE_URL } from "./config.js?v=3";

const VER = "3";
const FB = "10.12.2";
const ONLINE_MS = 3 * 60 * 1000;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const app = $("#app");

/* ---------- Ism → email ---------- */
const CYR = { а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "j", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "x", ц: "ts", ч: "ch", ш: "sh", щ: "sh", ъ: "", ы: "i", ь: "", э: "e", ю: "yu", я: "ya", ў: "o", қ: "q", ғ: "g", ҳ: "h" };
export function aliasKey(name) {
  let s = String(name || "").trim().toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");
  s = [...s].map((c) => CYR[c] ?? c).join("");
  s = s.replace(/['’‘ʻʼ`´]/g, "").replace(/\s+/g, "").replace(/[^a-z0-9._-]/g, "");
  return s || "user";
}
export const toEmail = (name) => aliasKey(name) + "@" + EMAIL_DOMAIN;
const ADMIN_EMAIL = toEmail(ADMIN_NAME);

/* ---------- Yordamchi ---------- */
function setPath(obj, path, val) {
  const ks = path.split(".");
  let o = obj;
  for (let i = 0; i < ks.length - 1; i++) { if (typeof o[ks[i]] !== "object" || !o[ks[i]]) o[ks[i]] = {}; o = o[ks[i]]; }
  o[ks.at(-1)] = val;
}
const withTimeout = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]);
function devName() {
  const ua = navigator.userAgent;
  if (/iPhone/.test(ua)) return "iPhone";
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "iPad";
  if (/Android/.test(ua)) return /Mobile/.test(ua) ? "Android telefon" : "Android planshet";
  if (/Windows/.test(ua)) return "Windows kompyuter";
  if (/Mac/.test(ua)) return "Mac kompyuter";
  if (/Linux/.test(ua)) return "Linux kompyuter";
  return "Noma'lum qurilma";
}
const fmtDate = (t) => (t ? new Date(t).toLocaleDateString("uz-UZ", { day: "2-digit", month: "2-digit", year: "numeric" }) : "—");
const fmtTime = (t) => (t ? new Date(t).toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" }) : "—");
function fmtDur(ms) {
  if (!ms || ms < 0) return "0 daq";
  const m = Math.round(ms / 60000);
  if (m < 60) return m + " daq";
  return Math.floor(m / 60) + " soat " + (m % 60) + " daq";
}
function ago(t) {
  if (!t) return "hech qachon";
  const s = (Date.now() - t) / 1000;
  if (s < 60) return "hozirgina";
  if (s < 3600) return Math.floor(s / 60) + " daqiqa oldin";
  if (s < 86400) return Math.floor(s / 3600) + " soat oldin";
  if (s < 86400 * 7) return Math.floor(s / 86400) + " kun oldin";
  return fmtDate(t);
}
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const isOnline = (u) => !u.off && u.lastSeen && Date.now() - u.lastSeen < ONLINE_MS;
const siteUrl = () => SITE_URL || location.origin + location.pathname;
const invite = (name, code) => `Assalomu alaykum, ${name}! Ingliz tili kursiga kirish: ${siteUrl()} · Ism: ${name} · Kod: ${code}`;
function genCode() { const a = "abcdefghjkmnpqrstuvwxyz23456789"; let s = ""; const r = crypto.getRandomValues(new Uint32Array(6)); for (const x of r) s += a[x % a.length]; return s; }
async function copy(t) {
  try { await navigator.clipboard.writeText(t); toast("✓ Nusxalandi"); }
  catch { const ta = document.createElement("textarea"); ta.value = t; document.body.append(ta); ta.select(); document.execCommand("copy"); ta.remove(); toast("✓ Nusxalandi"); }
}
let toastT;
function toast(msg, kind = "") {
  const t = $("#toast");
  t.textContent = msg; t.className = "show " + kind;
  clearTimeout(toastT); toastT = setTimeout(() => (t.className = ""), 4000);
}
const idle = window.requestIdleCallback || ((cb) => setTimeout(() => cb({ timeRemaining: () => 8 }), 1));

/* ---------- Talaffuz (speechSynthesis) ---------- */
const TTS = "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
let enVoice = null;
function pickVoice() {
  if (!TTS) return;
  const vs = speechSynthesis.getVoices();
  enVoice = vs.find((v) => /en[-_]US/i.test(v.lang)) || vs.find((v) => /en[-_]GB/i.test(v.lang)) || vs.find((v) => /^en/i.test(v.lang)) || null;
  document.body.classList.toggle("no-tts", vs.length > 0 && !enVoice);
}
if (TTS) { pickVoice(); speechSynthesis.addEventListener?.("voiceschanged", pickVoice); } else document.body.classList.add("no-tts");
function say(text) {
  if (!TTS || !text) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = enVoice?.lang || "en-US"; if (enVoice) u.voice = enVoice; u.rate = 0.9;
  speechSynthesis.speak(u);
}
function addSayButtons(root) {
  for (const el of $$(".en, [data-say]", root)) {
    if (el.dataset.sayDone || el.closest(".say") || el.classList.contains("say")) continue;
    el.dataset.sayDone = 1;
    const b = document.createElement("button");
    b.type = "button"; b.className = "say"; b.title = "Tinglash"; b.setAttribute("aria-label", "Tinglash");
    b.dataset.t = el.dataset.say || el.textContent.trim(); b.textContent = "🔊";
    el.after(b);
  }
}
document.addEventListener("click", (e) => { const b = e.target.closest(".say"); if (b && b.dataset.t) { e.preventDefault(); say(b.dataset.t); } });

/* ================= BACKEND ================= */
const DEMO = !firebaseConfig.apiKey || /^PASTE/.test(firebaseConfig.apiKey);
let B;

function demoBackend() {
  const K = "ek_demo_v1";
  const load = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch { return {}; } };
  let S = Object.assign({ users: {}, codes: {}, visits: {}, session: null }, load());
  const save = () => localStorage.setItem(K, JSON.stringify(S));
  let cb = () => {};
  const who = () => (S.session === "admin" ? { uid: "admin", email: ADMIN_EMAIL } : S.session && S.users[S.session] ? { uid: S.session, email: S.codes[S.session]?.email } : null);
  return {
    demo: true,
    onAuth(f) { cb = f; setTimeout(() => cb(who()), 0); },
    async signIn(name, code) {
      if (aliasKey(name) === aliasKey(ADMIN_NAME)) { if (code !== "admin") throw { code: "auth/invalid-credential" }; S.session = "admin"; save(); cb(who()); return; }
      const uid = Object.keys(S.codes).find((u) => aliasKey(S.codes[u].name) === aliasKey(name) && S.codes[u].code === code);
      if (!uid) throw { code: "auth/invalid-credential" };
      S.session = uid; save(); cb(who());
    },
    async signOut() { S.session = null; save(); cb(null); },
    async getUser(uid) { S = Object.assign(S, load()); return S.users[uid] ? { uid, ...structuredClone(S.users[uid]) } : null; },
    async update(uid, patch) { S = Object.assign(S, load()); if (!S.users[uid]) return; for (const [k, v] of Object.entries(patch)) setPath(S.users[uid], k, v); save(); },
    async listUsers() { S = Object.assign(S, load()); return Object.entries(S.users).map(([uid, u]) => ({ uid, ...structuredClone(u) })); },
    async getCode(uid) { return S.codes[uid] || null; },
    async addStudent(name, code) {
      const uid = "u" + Math.random().toString(36).slice(2, 10);
      S.users[uid] = { name, done: [], doneAt: {}, tests: {}, stage: {}, hw: {}, steps: {}, lastSeen: 0, off: true, createdAt: Date.now() };
      S.codes[uid] = { code, name, email: toEmail(name) };
      save(); return uid;
    },
    async deleteStudent(uid) { delete S.users[uid]; delete S.codes[uid]; delete S.visits[uid]; save(); return true; },
    async addVisit(uid, dev) { const id = "v" + Date.now(); const now = Date.now(); (S.visits[uid] ||= []).push({ id, at: now, last: now, dev }); save(); return id; },
    async touchVisit(uid, vid) { S = Object.assign(S, load()); const v = (S.visits[uid] || []).find((x) => x.id === vid); if (v) { v.last = Date.now(); save(); } },
    async listVisits(uid) { S = Object.assign(S, load()); return [...(S.visits[uid] || [])].sort((a, b) => b.at - a.at); },
  };
}

async function fbBackend() {
  const base = `https://www.gstatic.com/firebasejs/${FB}/`;
  const [A, Au, F] = await Promise.all([import(base + "firebase-app.js"), import(base + "firebase-auth.js"), import(base + "firebase-firestore.js")]);
  const fapp = A.initializeApp(firebaseConfig);
  const auth = Au.getAuth(fapp);
  let db;
  try { db = F.initializeFirestore(fapp, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) }); }
  catch { db = F.getFirestore(fapp); }
  const { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, getDocs, addDoc, query, orderBy } = F;
  let cAuth = null;
  const creator = () => {
    if (!cAuth) { const capp = A.initializeApp(firebaseConfig, "creator"); cAuth = Au.initializeAuth(capp, { persistence: Au.inMemoryPersistence }); }
    return cAuth;
  };
  const badCred = (e) => /invalid-credential|wrong-password|user-not-found|invalid-login/.test(e?.code || "");
  return {
    demo: false,
    onAuth(f) { Au.onAuthStateChanged(auth, (u) => f(u ? { uid: u.uid, email: u.email } : null)); },
    async signIn(name, code) {
      const email = toEmail(name);
      try { await Au.signInWithEmailAndPassword(auth, email, code); }
      catch (e) {
        if (!badCred(e)) throw e;
        let alt = null;
        try { const s = await getDoc(doc(db, "alias", aliasKey(name))); alt = s.exists() ? s.data().email : null; } catch {}
        if (!alt || alt === email) throw e;
        await Au.signInWithEmailAndPassword(auth, alt, code);
      }
    },
    async signOut() { await Au.signOut(auth); },
    async getUser(uid) { const s = await getDoc(doc(db, "users", uid)); return s.exists() ? { uid, ...s.data() } : null; },
    async update(uid, patch) { await updateDoc(doc(db, "users", uid), patch); },
    async listUsers() { const s = await getDocs(collection(db, "users")); return s.docs.map((d) => ({ uid: d.id, ...d.data() })); },
    async getCode(uid) { const s = await getDoc(doc(db, "codes", uid)); return s.exists() ? s.data() : null; },
    async addStudent(name, code) {
      const key = aliasKey(name), primary = key + "@" + EMAIL_DOMAIN, ca = creator();
      let cred, used = primary;
      try { cred = await Au.createUserWithEmailAndPassword(ca, primary, code); }
      catch (e) {
        if (e.code !== "auth/email-already-in-use") throw e;
        try { cred = await Au.signInWithEmailAndPassword(ca, primary, code); }
        catch {
          used = `${key}.${Math.random().toString(36).slice(2, 8)}@${EMAIL_DOMAIN}`;
          cred = await Au.createUserWithEmailAndPassword(ca, used, code);
          await setDoc(doc(db, "alias", key), { email: used });
        }
      }
      const uid = cred.user.uid;
      await setDoc(doc(db, "users", uid), { name, done: [], doneAt: {}, tests: {}, stage: {}, hw: {}, steps: {}, lastSeen: 0, off: true, createdAt: Date.now() });
      await setDoc(doc(db, "codes", uid), { code, name, email: used });
      try { await Au.signOut(ca); } catch {}
      return uid;
    },
    async deleteStudent(uid) {
      const cs = await getDoc(doc(db, "codes", uid));
      const cd = cs.exists() ? cs.data() : null;
      let authGone = false;
      if (cd) {
        const ca = creator();
        try { const cr = await Au.signInWithEmailAndPassword(ca, cd.email, cd.code); await Au.deleteUser(cr.user); authGone = true; }
        catch (e) { console.warn("Auth hisobini o'chirib bo'lmadi:", e?.code); }
        try { await Au.signOut(ca); } catch {}
      }
      const vs = await getDocs(collection(db, "users", uid, "visits"));
      await Promise.all(vs.docs.map((d) => deleteDoc(d.ref)));
      await deleteDoc(doc(db, "users", uid));
      await deleteDoc(doc(db, "codes", uid));
      if (cd) { try { await deleteDoc(doc(db, "alias", aliasKey(cd.name))); } catch {} }
      return authGone;
    },
    async addVisit(uid, dev) { const now = Date.now(); const r = await addDoc(collection(db, "users", uid, "visits"), { at: now, last: now, dev }); return r.id; },
    async touchVisit(uid, vid) { await updateDoc(doc(db, "users", uid, "visits", vid), { last: Date.now() }); },
    async listVisits(uid) { const s = await getDocs(query(collection(db, "users", uid, "visits"), orderBy("at", "desc"))); return s.docs.map((d) => ({ id: d.id, ...d.data() })); },
  };
}

/* ================= HOLAT ================= */
let session = null;   // {uid, email}
let isAdmin = false;
let me = null;        // o'quvchi hujjati (admin uchun soxta "hammasi ochiq")
let adminView = "admin"; // admin: "admin" | "course"
const lessonCache = new Map();

function blankUser(name) { return { name, done: [], doneAt: {}, tests: {}, stage: {}, hw: {}, steps: {}, lastSeen: 0, off: false }; }

// Mahalliy holatni darhol yangilaymiz, Firestore'ga esa kutmasdan yozamiz (internet uzilsa ham qotmaydi)
function save(patch) {
  if (!me) return;
  for (const [k, v] of Object.entries(patch)) setPath(me, k, v);
  if (isAdmin) return;
  try { B.update(session.uid, patch).catch((e) => console.warn("Saqlanmadi:", e?.code || e)); } catch (e) { console.warn(e); }
}

/* ---------- Ochilish qoidalari ---------- */
const doneSet = () => new Set(me?.done || []);
const best = (obj, k) => Number(obj?.[k] || 0);
function lessonOpen(n) {
  if (!READY.has(n)) return false;
  if (isAdmin || n === 1) return true;
  if (doneSet().has(n)) return true;
  const s = stageOf(n), st = STAGES[s];
  if (st.lessons[0].n === n) return s > 0 && best(me.stage, s - 1) >= PASS;
  return best(me.tests, n - 1) >= PASS;
}
function stageTestOpen(s) {
  if (isAdmin) return true;
  const st = STAGES[s];
  return st.lessons.every((l) => READY.has(l.n) && best(me.tests, l.n) >= PASS);
}
function tabOpen(n, t) {
  if (isAdmin || doneSet().has(n) || t === 0) return true;
  const st = me.steps?.[n] || {};
  if (t === 1) return !!st[1];
  if (t === 2) return !!st[1] && !!st[2];
  if (t === 3) return !!st[1] && !!st[2] && best(me.hw, n) >= HW_PASS;
  return false;
}
const TAB_NAMES = ["Nazariya", "Sinf ishi", "Uyga vazifa", "Test"];
const TAB_SLUG = ["nazariya", "sinf", "uy", "test"];
const TAB_NEED = [
  "",
  "Avval nazariyani o'qib chiqing va pastdagi «O'qib chiqdim» tugmasini bosing.",
  "Avval sinf ishini tugatib, «Sinf ishini tugatdim» tugmasini bosing.",
  `Test uyga vazifadan kamida ${HW_PASS}% olgandan keyin ochiladi.`,
];

/* ---------- Kirish va onlayn holati ---------- */
let visitId = null, beat = null, hiddenAt = 0;
async function startPresence() {
  if (isAdmin || !me) return;
  save({ off: false, lastSeen: Date.now() });
  try { visitId = await withTimeout(B.addVisit(session.uid, devName()), 4000) || null; } catch (e) { console.warn(e); }
  clearInterval(beat);
  beat = setInterval(() => {
    if (document.visibilityState !== "visible" || !session || isAdmin) return;
    save({ lastSeen: Date.now(), off: false });
    if (visitId) B.touchVisit(session.uid, visitId).catch(() => {});
  }, 60000);
}
function stopPresence() { clearInterval(beat); beat = null; visitId = null; }
document.addEventListener("visibilitychange", async () => {
  if (!session || isAdmin || !me) return;
  if (document.visibilityState === "hidden") {
    hiddenAt = Date.now();
    save({ off: true, lastSeen: Date.now() });
    if (visitId) B.touchVisit(session.uid, visitId).catch(() => {});
  } else {
    save({ off: false, lastSeen: Date.now() });
    if (hiddenAt && Date.now() - hiddenAt > 5 * 60000) { // uzoq tanaffusdan keyin — yangi kirish
      try { visitId = await B.addVisit(session.uid, devName()); } catch {}
    } else if (visitId) B.touchVisit(session.uid, visitId).catch(() => {});
  }
});
window.addEventListener("pagehide", () => { if (session && !isAdmin && me) save({ off: true, lastSeen: Date.now() }); });

/* ================= MARSHRUT ================= */
let renderToken = 0;
window.addEventListener("hashchange", route);
function route() {
  renderToken++;
  clearInterval(adminTimer); adminTimer = null;
  if (TTS) speechSynthesis.cancel();
  if (!session) return renderLogin();
  const h = decodeURIComponent(location.hash.slice(1));
  const [a, b, c] = h.split("/");
  updateTop();
  if (isAdmin && a === "admin") { adminView = "admin"; return b === "u" && c ? renderStudent(c) : renderAdmin(); }
  if (a === "lesson" && b) return renderLesson(+b, Math.max(0, TAB_SLUG.indexOf(c || "nazariya")));
  if (a === "stage" && b) return renderStageTest(+b);
  if (a === "course") { adminView = "course"; return renderCourse(); }
  if (isAdmin && adminView === "admin") return renderAdmin();
  return renderCourse();
}
const go = (h) => { if (location.hash === "#" + h) route(); else location.hash = h; };

function updateTop() {
  $("#top").hidden = !session;
  $("#who").textContent = session ? (isAdmin ? "Admin" : me?.name || "") : "";
  $("#toAdmin").hidden = !isAdmin;
  $("#toCourse").hidden = !isAdmin;
}
$("#toAdmin").onclick = () => go("admin");
$("#toCourse").onclick = () => go("course");
$(".logo").onclick = (e) => { e.preventDefault(); go(isAdmin && adminView === "admin" ? "admin" : "course"); };
$("#logout").onclick = logout;

async function logout() {
  if (!isAdmin && me && session) {
    try { await withTimeout(B.update(session.uid, { off: true, lastSeen: Date.now() }), 1500); } catch {}
  }
  stopPresence();
  try { await B.signOut(); } catch {}
  session = null; me = null; isAdmin = false;
  location.hash = "";
  renderLogin();
}

/* ================= LOGIN ================= */
function renderLogin() {
  updateTop();
  app.innerHTML = `
  <section class="login card">
    <div class="login-logo"><span class="logo-dot big">EN</span></div>
    <h1>English Kursi</h1>
    <p class="mut">Ingliz tili kursiga xush kelibsiz! Ism va kodingizni kiriting.</p>
    <form id="lf" autocomplete="on">
      <label>Ism<input name="name" autocomplete="username" required placeholder="Masalan: Aziza"></label>
      <label>Kod<input name="code" type="password" autocomplete="current-password" required placeholder="••••••"></label>
      <button class="btn block" type="submit">Kirish</button>
      <p class="err" id="lerr" hidden></p>
    </form>
    <p class="mut small">Kodingiz yo'qmi? Ustozingizga murojaat qiling.</p>
  </section>`;
  $("#lf").onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target, btn = f.querySelector("button"), err = $("#lerr");
    err.hidden = true; btn.disabled = true; btn.textContent = "Kirilmoqda…";
    try { await B.signIn(f.name.value.trim(), f.code.value); }
    catch (ex) {
      const c = ex?.code || "";
      err.textContent = /invalid-credential|wrong-password|user-not-found|invalid-email/.test(c) ? "Ism yoki kod noto'g'ri." : /network/.test(c) ? "Internet bilan aloqa yo'q." : /too-many/.test(c) ? "Juda ko'p urinish. Birozdan keyin qayta urinib ko'ring." : "Kirib bo'lmadi: " + (c || ex);
      err.hidden = false; btn.disabled = false; btn.textContent = "Kirish";
    }
  };
}

async function onAuthChange(u) {
  if (!u) { session = null; me = null; isAdmin = false; stopPresence(); return renderLogin(); }
  session = u;
  isAdmin = (u.email || "").toLowerCase() === ADMIN_EMAIL;
  if (isAdmin) { me = blankUser("Admin"); adminView = "admin"; if (!/^#admin/.test(location.hash)) history.replaceState(null, "", "#admin"); updateTop(); return route(); }
  app.innerHTML = `<div class="loading"><span class="spin"></span> Yuklanmoqda…</div>`;
  try { me = await B.getUser(u.uid); } catch (e) { console.warn(e); me = null; }
  if (!me) {
    toast("Hisobingiz topilmadi. Ustozga murojaat qiling.", "bad");
    try { await B.signOut(); } catch {}
    return;
  }
  for (const k of ["done", "doneAt", "tests", "stage", "hw", "steps"]) me[k] ||= k === "done" ? [] : {};
  updateTop();
  startPresence();
  route();
}

/* ================= KURS XARITASI ================= */
function renderCourse() {
  const done = doneSet();
  const cnt = [...done].filter((n) => n <= TOTAL).length;
  const pct = Math.round((cnt / TOTAL) * 100);
  const curStage = STAGES.find((s) => !(best(me.stage, s.i) >= PASS)) || STAGES.at(-1);
  let html = `
  <section class="hero card">
    <div>
      <p class="kicker">${isAdmin ? "Admin · kurs ko'rinishi (hammasi ochiq)" : "Xush kelibsiz"}</p>
      <h1>Salom, ${esc(me.name)}! 👋</h1>
      <p class="mut">${cnt} / ${TOTAL} dars o'tildi</p>
      <div class="bar"><i style="width:${pct}%"></i></div>
    </div>
    <div class="lvl-badge" title="Joriy daraja"><small>Daraja</small><b>${levelOf(curStage.i)}</b></div>
  </section>`;
  for (const s of STAGES) {
    const sDone = s.lessons.filter((l) => done.has(l.n)).length;
    html += `<article class="stage card"><header><div><p class="kicker">${s.i + 1}-bosqich · ${levelOf(s.i)}</p><h2>${esc(cap(s.name.replace(/^[^:]+:\s*/, "")))}</h2></div><span class="pill">${sDone}/${s.lessons.length}</span></header><ol class="lessons">`;
    for (const l of s.lessons) {
      let st, cls, href = `#lesson/${l.n}`;
      if (!READY.has(l.n)) { st = "tez kunda"; cls = "soon"; href = ""; }
      else if (done.has(l.n)) { st = `✓ ${best(me.tests, l.n)}%`; cls = "done"; }
      else if (lessonOpen(l.n)) { st = "ochiq"; cls = "open"; }
      else { st = "🔒"; cls = "locked"; href = ""; }
      html += `<li class="${cls}">${href ? `<a href="${href}">` : `<a role="link" aria-disabled="true" data-locked="${cls}">`}<span class="num">${l.n}</span><span class="t">${esc(l.title)}</span><span class="st">${st}</span></a></li>`;
    }
    const sOpen = stageTestOpen(s.i) && s.lessons.every((l) => READY.has(l.n));
    const sb = best(me.stage, s.i);
    html += `<li class="stest ${sb >= PASS ? "done" : sOpen ? "open" : "locked"}">${sOpen ? `<a href="#stage/${s.i}">` : `<a role="link" aria-disabled="true" data-locked="stage">`}<span class="num">★</span><span class="t">Bosqich testi</span><span class="st">${sb ? `eng yaxshi: ${sb}%` : sOpen ? "ochiq" : "🔒"}</span></a></li>`;
    html += `</ol></article>`;
  }
  app.innerHTML = html;
  app.onclick = (e) => {
    const a = e.target.closest("[data-locked]");
    if (!a) return;
    const k = a.dataset.locked;
    toast(k === "soon" ? "Bu dars tez kunda qo'shiladi." : k === "stage" ? `Bosqich testi shu bosqichdagi barcha darslar testidan ${PASS}% olingandan keyin ochiladi.` : `Bu dars hali yopiq: oldingi dars testidan ${PASS}% (yoki oldingi bosqich testidan ${PASS}%) oling.`, "warn");
  };
}

/* ================= DARS ================= */
async function loadLesson(n) {
  if (lessonCache.has(n)) return lessonCache.get(n);
  const m = await import(`./lessons/L${pad(n)}.js?v=${VER}`);
  lessonCache.set(n, m.default);
  return m.default;
}

async function renderLesson(n, tab) {
  const info = lessonInfo(n);
  if (!info || !READY.has(n)) { toast("Bu dars hali tayyor emas.", "warn"); return go("course"); }
  if (!lessonOpen(n)) { toast("Bu dars hali yopiq.", "warn"); return go("course"); }
  if (!tabOpen(n, tab)) { toast(TAB_NEED[tab], "warn"); tab = [3, 2, 1, 0].find((t) => tabOpen(n, t)); history.replaceState(null, "", `#lesson/${n}/${TAB_SLUG[tab]}`); }
  const tok = renderToken;
  const s = stageOf(n);
  app.innerHTML = `
  <div class="lhead">
    <a class="back" href="#course">← Kurs xaritasi</a>
    <p class="kicker">${s + 1}-bosqich · ${n}-dars</p>
    <h1>${esc(info.title)}</h1>
    <div class="lbtns">
      <a class="btn ghost sm" href="slides/S${pad(n)}.html" target="_blank" rel="noopener">▶ Prezentatsiya</a>
      <button class="btn ghost sm" id="noteBtn">📒 Daftarga ko'chirish</button>
    </div>
  </div>
  <nav class="tabs" role="tablist">${TAB_NAMES.map((t, i) => `<button role="tab" data-t="${i}" class="${i === tab ? "on" : ""} ${tabOpen(n, i) ? "" : "lock"}">${tabOpen(n, i) ? "" : "🔒 "}${t}</button>`).join("")}</nav>
  <section id="tb" class="tabbody"><div class="loading"><span class="spin"></span> Yuklanmoqda…</div></section>`;
  $(".tabs").onclick = (e) => {
    const b = e.target.closest("[data-t]"); if (!b) return;
    const t = +b.dataset.t;
    if (!tabOpen(n, t)) return toast(TAB_NEED[t], "warn");
    go(`lesson/${n}/${TAB_SLUG[t]}`);
  };
  $("#noteBtn").onclick = () => openNote(n);
  let L;
  try { L = await loadLesson(n); } catch (e) { console.error(e); if (tok === renderToken) $("#tb").innerHTML = `<p class="err">Darsni yuklab bo'lmadi. Internetni tekshirib, sahifani yangilang.</p>`; return; }
  if (tok !== renderToken) return;
  const tb = $("#tb");
  [renderTheory, renderClass, renderHomework, renderTest][tab](tb, L, n, tok);
}

function nextStepBtn(n, step, label, tab) {
  return `<div class="nextstep"><button class="btn big" data-step="${step}" data-n="${n}" data-tab="${tab}">${label}</button></div>`;
}
function bindNext(root, n) {
  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-step]"); if (!b) return;
    const st = +b.dataset.step;
    if (!me.steps?.[n]?.[st]) save({ [`steps.${n}.${st}`]: true });
    go(`lesson/${n}/${TAB_SLUG[+b.dataset.tab]}`);
    scrollTo(0, 0);
  });
}

function renderTheory(tb, L, n, tok) {
  const parts = String(L.theory || "").split(/(?=<h3[\s>])/i).filter((x) => x.trim());
  tb.innerHTML = `<article class="theory" id="th"></article>${nextStepBtn(n, 1, "✓ O'qib chiqdim — Sinf ishiga o'tish →", 1)}`;
  const th = $("#th", tb);
  const put = (h) => { const d = document.createElement("div"); d.className = "chunk"; d.innerHTML = h; th.append(d); addSayButtons(d); };
  parts.slice(0, 2).forEach(put);
  let i = 2;
  const step = (dl) => {
    if (tok !== renderToken) return; // eskirgan ish bekor
    while (i < parts.length && (dl.timeRemaining() > 4 || i < 3)) put(parts[i++]);
    if (i < parts.length) idle(step);
  };
  if (i < parts.length) idle(step);
  bindNext(tb, n);
}

function renderClass(tb, L, n) {
  const items = L.classwork || [];
  tb.innerHTML = `<p class="mut">Ustoz bilan birga ishlang. Avval o'zingiz o'ylang, keyin javobni oching.</p>
  <ol class="cw">${items.map((it, i) => `<li class="card task"><div class="q"><b class="qn">${i + 1}.</b> ${it.q}</div><details><summary>Javobni ko'rish</summary><div class="a">${it.a}</div></details></li>`).join("")}</ol>
  ${nextStepBtn(n, 2, "✓ Sinf ishini tugatdim — Uyga vazifaga o'tish →", 2)}`;
  addSayButtons(tb);
  bindNext(tb, n);
}

function renderHomework(tb, L, n) {
  const items = L.homework || [];
  const key = `hw-${session.uid}-${n}`;
  let saved = {}; try { saved = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
  const ok = new Map(); // i → true/false (oxirgi tekshiruv)
  const plays = {};
  tb.innerHTML = `
  <div class="hwinfo card"><p>Jami <b>${items.length}</b> ta topshiriq. Har birini daftaringizda ishlab, javobni yozing va <b>«Tekshirish»</b> ni bosing. <b>${HW_PASS}%</b> dan keyin test ochiladi.</p>
  <div class="bar"><i id="hwbar"></i></div><p class="small mut" id="hwpct"></p></div>
  <ol class="hw">${items.map((it, i) => `
    <li class="card task ${it.hard ? "hard" : ""}" data-i="${i}">
      <div class="q"><b class="qn">${i + 1}.</b> ${it.hard ? '<span class="star" title="Qiyin">★</span> ' : ""}${it.q}</div>
      ${it.say ? `<div class="listen"><button class="btn sm" data-play="${i}">🔊 Eshitish</button> <span class="small mut" id="pl${i}">2 marta eshitish mumkin</span><span class="notts small">Ovoz mavjud emas — ustozdan o'qib berishini so'rang.</span></div>` : ""}
      ${Array.isArray(it.o) ? `<div class="opts">${it.o.map((o) => `<label class="opt"><input type="radio" name="o${i}" value="${esc(o)}" ${saved[i] === o ? "checked" : ""}> ${esc(o)}</label>`).join("")}</div>`
        : `<input class="ans" id="a${i}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Javobingiz…" value="${esc(saved[i] || "")}">`}
      <div class="row"><button class="btn sm" data-chk="${i}">Tekshirish</button>${it.hint ? `<details class="hint"><summary>💡 Yordam</summary>${esc(it.hint)}</details>` : ""}</div>
      <p class="fb" id="fb${i}"></p>
    </li>`).join("")}</ol>
  <div class="nextstep"><button class="btn big" id="chkAll">Hammasini tekshirish</button></div>
  <div id="hwnext"></div>`;
  addSayButtons(tb);
  const val = (i) => (Array.isArray(items[i].o) ? $(`input[name=o${i}]:checked`, tb)?.value || "" : $(`#a${i}`, tb).value);
  const upd = () => {
    const c = [...ok.values()].filter(Boolean).length;
    const pct = Math.round((c / items.length) * 100);
    const prev = best(me.hw, n);
    const shown = Math.max(pct, prev);
    $("#hwbar").style.width = shown + "%";
    $("#hwpct").textContent = `Joriy natija: ${pct}% (${c}/${items.length}) · eng yaxshi natija: ${shown}%`;
    if (pct > prev) {
      save({ [`hw.${n}`]: pct });
      if (pct >= HW_PASS && prev < HW_PASS) toast(`🎉 ${pct}% — test ochildi!`, "good");
    }
    $("#hwnext").innerHTML = shown >= HW_PASS ? `<div class="nextstep"><a class="btn big" href="#lesson/${n}/test">Testga o'tish →</a></div>` : "";
  };
  const check = (i, quiet) => {
    const v = val(i).trim();
    const fb = $(`#fb${i}`, tb);
    const li = fb.closest("li");
    saved[i] = v; try { localStorage.setItem(key, JSON.stringify(saved)); } catch {}
    if (!v) { if (!quiet) { fb.textContent = "Avval javob yozing."; fb.className = "fb warn"; } ok.set(i, false); return; }
    const r = checkAns(v, items[i].a, items[i]);
    ok.set(i, r);
    fb.textContent = r ? "✓ To'g'ri!" : "✗ Xato. Daftaringizda qaytadan ishlab ko'ring.";
    fb.className = "fb " + (r ? "good" : "bad");
    li.classList.toggle("ok", r); li.classList.toggle("no", !r);
  };
  tb.addEventListener("click", (e) => {
    const c = e.target.closest("[data-chk]"); if (c) { check(+c.dataset.chk); upd(); return; }
    const p = e.target.closest("[data-play]");
    if (p) {
      const i = +p.dataset.play; plays[i] = (plays[i] || 0) + 1;
      say(items[i].say);
      const left = 2 - plays[i];
      $(`#pl${i}`).textContent = left > 0 ? `Yana ${left} marta eshitish mumkin` : "Eshitish imkoni tugadi";
      if (left <= 0) p.disabled = true;
    }
  });
  tb.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.classList.contains("ans")) { check(+e.target.id.slice(1)); upd(); } });
  $("#chkAll").onclick = () => { items.forEach((_, i) => check(i, true)); upd(); const c = [...ok.values()].filter(Boolean).length; toast(`Natija: ${Math.round((c / items.length) * 100)}% (${c}/${items.length})`, c / items.length >= HW_PASS / 100 ? "good" : "warn"); };
  // Oldin yozilgan javoblarni jim tekshirib, natijani tiklaymiz
  items.forEach((_, i) => { if (saved[i]) check(i, true); });
  upd();
}

function testHtml(qs) {
  return `<ol class="test">${qs.map((q, i) => `
    <li class="card task" data-i="${i}"><div class="q"><b class="qn">${i + 1}.</b> ${q.q}</div>
    <div class="opts">${q.o.map((o, j) => `<label class="opt"><input type="radio" name="t${i}" value="${j}"> <span>${String.fromCharCode(65 + j)}) ${esc(o)}</span></label>`).join("")}</div></li>`).join("")}</ol>
    <div class="nextstep"><button class="btn big" id="finish">Yakunlash</button></div><div id="tres"></div>`;
}
function gradeTest(tb, qs) {
  let miss = 0;
  qs.forEach((_, i) => { if (!$(`input[name=t${i}]:checked`, tb)) miss++; });
  if (miss) { toast(`Yana ${miss} ta savolga javob bering.`, "warn"); return null; }
  let c = 0;
  qs.forEach((q, i) => {
    const li = $(`li[data-i="${i}"]`, tb);
    const v = +$(`input[name=t${i}]:checked`, tb).value;
    const r = v === q.c; if (r) c++;
    li.classList.add(r ? "ok" : "no");
    $$(".opt", li).forEach((o, j) => { o.classList.toggle("right", j === q.c); o.classList.toggle("wrong", j === v && !r); o.querySelector("input").disabled = true; });
  });
  return Math.round((c / qs.length) * 100);
}

function renderTest(tb, L, n) {
  const qs = L.test || [];
  tb.innerHTML = `<div class="card hwinfo"><p>${qs.length} ta savol. Darsdan o'tish uchun kamida <b>${PASS}%</b> kerak. ${best(me.tests, n) ? `Eng yaxshi natijangiz: <b>${best(me.tests, n)}%</b>` : ""}</p></div>` + testHtml(qs);
  addSayButtons(tb);
  $("#finish", tb).onclick = () => {
    const pct = gradeTest(tb, qs); if (pct == null) return;
    const prev = best(me.tests, n);
    const patch = {};
    if (pct > prev) patch[`tests.${n}`] = pct;
    const pass = pct >= PASS;
    if (pass && !doneSet().has(n)) { patch.done = [...doneSet(), n].sort((a, b) => a - b); patch[`doneAt.${n}`] = Date.now(); }
    if (Object.keys(patch).length) save(patch);
    const nx = n + 1, lastOfStage = STAGES[stageOf(n)].lessons.at(-1).n === n;
    $("#finish", tb).remove();
    $("#tres", tb).innerHTML = `<div class="card result ${pass ? "good" : "bad"}"><h2>${pct}%</h2><p>${pass ? (lastOfStage ? "🎉 Barakalla! Dars o'tildi. Endi bosqich testini topshiring." : "🎉 Barakalla! Dars o'tildi, keyingi dars ochildi.") : `Afsus, ${PASS}% kerak edi. Nazariyani takrorlab, qaytadan urinib ko'ring.`}</p>
      <div class="row center">${pass ? (lastOfStage ? `<a class="btn" href="#stage/${stageOf(n)}">★ Bosqich testi →</a>` : READY.has(nx) ? `<a class="btn" href="#lesson/${nx}">Keyingi dars →</a>` : `<a class="btn" href="#course">Kurs xaritasi</a>`) : ""}<button class="btn ghost" id="retry">Qaytadan</button></div></div>`;
    $("#retry", tb).onclick = () => { renderTest(tb, L, n); scrollTo(0, tb.offsetTop - 80); };
    toast(pass ? `✓ ${pct}% — dars o'tildi!` : `✗ ${pct}% — yana urinib ko'ring`, pass ? "good" : "bad");
  };
}

/* ================= BOSQICH TESTI ================= */
async function renderStageTest(s) {
  const st = STAGES[s];
  if (!st) return go("course");
  if (!stageTestOpen(s)) { toast(`Bosqich testi barcha darslar testidan ${PASS}% olingach ochiladi.`, "warn"); return go("course"); }
  const tok = renderToken;
  app.innerHTML = `<div class="lhead"><a class="back" href="#course">← Kurs xaritasi</a><p class="kicker">${s + 1}-bosqich · bosqich testi</p><h1>${esc(st.name)}</h1></div><section id="tb" class="tabbody"><div class="loading"><span class="spin"></span> Yuklanmoqda…</div></section>`;
  let qs = [];
  try { for (const l of st.lessons) if (READY.has(l.n)) qs = qs.concat((await loadLesson(l.n)).test || []); }
  catch (e) { console.error(e); $("#tb").innerHTML = `<p class="err">Testni yuklab bo'lmadi.</p>`; return; }
  if (tok !== renderToken) return;
  const tb = $("#tb");
  const prevBest = best(me.stage, s);
  tb.innerHTML = `<div class="card hwinfo"><p>Bosqichdagi barcha darslar bo'yicha <b>${qs.length}</b> ta savol. O'tish uchun <b>${PASS}%</b>. ${prevBest ? `Eng yaxshi natija: <b>${prevBest}%</b>` : ""}</p></div>` + testHtml(qs);
  $("#finish", tb).onclick = () => {
    const pct = gradeTest(tb, qs); if (pct == null) return;
    if (pct > best(me.stage, s)) save({ [`stage.${s}`]: pct });
    const pass = pct >= PASS, nx = STAGES[s + 1]?.lessons[0]?.n;
    $("#finish", tb).remove();
    $("#tres", tb).innerHTML = `<div class="card result ${pass ? "good" : "bad"}"><h2>${pct}%</h2><p>${pass ? "🏆 Bosqich muvaffaqiyatli yakunlandi!" : `${PASS}% kerak. Darslarni takrorlab, qayta urinib ko'ring.`}</p><div class="row center">${pass && nx && READY.has(nx) ? `<a class="btn" href="#lesson/${nx}">Keyingi bosqich →</a>` : `<a class="btn" href="#course">Kurs xaritasi</a>`}</div></div>`;
    toast(pass ? `🏆 ${pct}%` : `${pct}%`, pass ? "good" : "bad");
  };
}

/* ================= DAFTARGA KO'CHIRISH ================= */
// Nazariyadagi lug'at kartochkalari va misollardan daftar uchun jadvallar yasaymiz
function notebookExtras(L) {
  const tpl = document.createElement("template");
  tpl.innerHTML = L?.theory || "";
  const txt = (el) => (el ? el.textContent.replace(/\s+/g, " ").trim() : "");
  const seen = new Set();
  const words = [];
  for (const c of tpl.content.querySelectorAll(".vcard")) {
    const w = txt(c.querySelector(".w") || c.querySelector(".en"));
    if (!w || seen.has(w.toLowerCase())) continue;
    seen.add(w.toLowerCase());
    words.push({ w, tr: txt(c.querySelector(".tr")), uz: txt(c.querySelector(".uz")), ex: txt(c.querySelector("em")) });
  }
  const exs = [], exSeen = new Set();
  for (const e of tpl.content.querySelectorAll(".ex")) {
    const en = txt(e.querySelector(".en")), uz = txt(e.querySelector(".uz"));
    if (!en || !uz || exSeen.has(en) || en.length > 90) continue;
    exSeen.add(en); exs.push({ en, uz });
    if (exs.length >= 12) break;
  }
  let h = "";
  if (words.length) h += `<h3>📖 Lug'at — daftarga yozing (${words.length} ta so'z)</h3>
    <table class="vocab-t"><tr><th>№</th><th>So'z va talaffuz</th><th>Tarjima va misol</th></tr>
    ${words.map((v, i) => `<tr><td>${i + 1}</td><td><b class="en" data-say="${esc(v.w)}">${esc(v.w)}</b><br><span class="tr">${esc(v.tr)}</span></td><td><b>${esc(v.uz)}</b>${v.ex ? `<br><i>${esc(v.ex)}</i>` : ""}</td></tr>`).join("")}</table>
    <p class="tip-line">✍️ Har bir so'zni daftarga 3 marta yozing va ovoz chiqarib talaffuz qiling.</p>`;
  if (exs.length) h += `<h3>📝 Misol gaplar — ko'chirib yozing</h3><ol class="ex-list">${exs.map((x) => `<li><span class="en">${esc(x.en)}</span><br><span class="uz">${esc(x.uz)}</span></li>`).join("")}</ol>`;
  return h;
}

async function openNote(n) {
  const dlg = $("#dlg"), body = $("#dlgBody");
  body.innerHTML = `<div class="loading"><span class="spin"></span></div>`;
  dlg.showModal();
  try {
    const [m, L] = await Promise.all([import(`./lessons/D${pad(n)}.js?v=${VER}`), loadLesson(n).catch(() => null)]);
    const D = m.default;
    body.innerHTML = `<div class="dlg-head"><h2>📒 ${esc(D.title)}</h2><div><button class="btn sm" id="prn">🖨 Chop etish</button> <button class="btn sm ghost" id="cls">✕</button></div></div><div class="notebook">${D.html}${notebookExtras(L)}</div>`;
    // Konspektdagi qisqa "Yangi so'zlar" ro'yxati to'liq lug'at jadvali bilan takrorlanmasin
    const nb = $(".notebook", body);
    if (nb.querySelector(".vocab-t")) {
      for (const h of [...nb.querySelectorAll("h3")]) {
        if (!/yangi so'zlar|so'zlar ro'yxati/i.test(h.textContent) || h.textContent.includes("📖")) continue;
        let el = h.nextElementSibling;
        while (el && el.tagName !== "H3") { const nx = el.nextElementSibling; el.remove(); el = nx; }
        h.remove();
      }
    }
    addSayButtons(body);
  } catch (e) {
    body.innerHTML = `<p class="err">Konspektni yuklab bo'lmadi.</p><button class="btn sm ghost" id="cls">Yopish</button>`;
  }
  $("#cls", body).onclick = () => dlg.close();
  const p = $("#prn", body); if (p) p.onclick = () => { document.body.classList.add("print-note"); window.print(); setTimeout(() => document.body.classList.remove("print-note"), 500); };
}
$("#dlg").addEventListener("click", (e) => { if (e.target.id === "dlg") e.target.close(); });

/* ================= ADMIN ================= */
let adminTimer = null;
let usersCache = [];

async function renderAdmin() {
  const tok = renderToken;
  app.innerHTML = `
  <section class="admin-head"><div><p class="kicker">Boshqaruv paneli</p><h1>O'quvchilar</h1></div>
    <div class="row"><button class="btn ghost sm" id="refresh">↻ Yangilash</button><button class="btn sm" id="toCourse2">📚 Kursni ko'rish</button></div></section>
  <section class="card">
    <h2>➕ O'quvchi qo'shish</h2>
    <form id="addf" class="addf">
      <input name="name" required placeholder="Ism (masalan: Aziza)" autocomplete="off">
      <div class="codebox"><input name="code" required minlength="6" placeholder="Kod (kamida 6 belgi)" autocomplete="off"><button type="button" class="btn ghost sm" id="gen" title="Kod yaratish">🎲</button></div>
      <button class="btn" type="submit">Qo'shish</button>
    </form>
    <div id="inv"></div>
  </section>
  <section class="card"><div class="row between"><h2>📋 Ro'yxat <span class="pill" id="ucount"></span></h2><span class="small mut" id="upd"></span></div><div id="ulist" class="ulist"><div class="loading"><span class="spin"></span></div></div></section>
  <section class="card"><h2>📁 Dars materiallari</h2><div class="mats">${LESSONS.filter((l) => READY.has(l.n)).map((l) => `<div class="mat"><span class="num">${l.n}</span><span class="t">${esc(l.title)}</span><a class="btn ghost sm" href="slides/S${pad(l.n)}.html" target="_blank" rel="noopener">▶ Prezentatsiya</a><a class="btn ghost sm" href="pdf/uy-vazifa-${pad(l.n)}.pdf" target="_blank" rel="noopener">📄 Uyga vazifa PDF</a></div>`).join("")}</div></section>`;
  $("#toCourse2").onclick = () => go("course");
  $("#refresh").onclick = () => loadUsers(tok);
  $("#gen").onclick = () => { $("#addf").code.value = genCode(); };
  $("#addf").onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target, name = f.name.value.trim().replace(/\s+/g, " "), code = f.code.value.trim();
    if (!name || code.length < 6) return toast("Ism va kamida 6 belgili kod kiriting.", "warn");
    if (aliasKey(name) === aliasKey(ADMIN_NAME)) return toast("Bu ism band.", "warn");
    const list = await B.listUsers().catch(() => usersCache);
    if (list.some((u) => aliasKey(u.name) === aliasKey(name))) return toast(`«${name}» ismli o'quvchi ro'yxatda allaqachon bor.`, "warn");
    const btn = f.querySelector("[type=submit]"); btn.disabled = true; btn.textContent = "Qo'shilmoqda…";
    try {
      await B.addStudent(name, code);
      const msg = invite(name, code);
      $("#inv").innerHTML = `<div class="invite"><p><b>✓ ${esc(name)} qo'shildi.</b> Taklif xabari:</p><textarea readonly rows="3">${esc(msg)}</textarea><button class="btn sm" id="cpy">📋 Nusxalash</button></div>`;
      $("#cpy").onclick = () => copy(msg);
      f.reset();
      loadUsers(tok);
    } catch (ex) {
      toast("Qo'shib bo'lmadi: " + (ex?.code || ex), "bad");
    } finally { btn.disabled = false; btn.textContent = "Qo'shish"; }
  };
  await loadUsers(tok);
  adminTimer = setInterval(() => loadUsers(tok, true), 30000);
}

async function loadUsers(tok, quiet) {
  let list;
  try { list = await B.listUsers(); } catch (e) { if (!quiet) toast("Ro'yxatni yuklab bo'lmadi: " + (e?.code || e), "bad"); return; }
  if (tok !== renderToken) return;
  usersCache = list;
  list.sort((a, b) => (isOnline(b) - isOnline(a)) || (b.lastSeen || 0) - (a.lastSeen || 0));
  $("#ucount").textContent = list.length;
  $("#upd").textContent = "Yangilandi: " + fmtTime(Date.now());
  const el = $("#ulist");
  if (!list.length) { el.innerHTML = `<p class="mut">Hali o'quvchi yo'q. Yuqoridagi forma orqali qo'shing.</p>`; return; }
  el.innerHTML = list.map((u) => {
    const d = (u.done || []).length, pct = Math.round((d / TOTAL) * 100);
    const last = (u.done || []).length ? Math.max(...u.done) : 0;
    return `<a class="urow" href="#admin/u/${u.uid}">
      <span class="dot ${isOnline(u) ? "on" : ""}" title="${isOnline(u) ? "Onlayn" : "Oflayn"}"></span>
      <span class="uname">${esc(u.name)}</span>
      <span class="uprog"><span class="bar sm"><i style="width:${pct}%"></i></span><small>${d}/${TOTAL} · ${pct}%</small></span>
      <span class="ulast small mut">${last ? `${last}. ${esc(lessonInfo(last)?.title || "")}` : "—"}</span>
      <span class="useen small mut">${isOnline(u) ? "🟢 onlayn" : ago(u.lastSeen)}</span>
    </a>`;
  }).join("");
}

async function renderStudent(uid) {
  const tok = renderToken;
  app.innerHTML = `<div class="loading"><span class="spin"></span> Yuklanmoqda…</div>`;
  let u, cd, visits = [];
  try { [u, cd, visits] = await Promise.all([B.getUser(uid), B.getCode(uid), B.listVisits(uid).catch(() => [])]); }
  catch (e) { app.innerHTML = `<p class="err">Yuklab bo'lmadi: ${esc(e?.code || e)}</p>`; return; }
  if (tok !== renderToken) return;
  if (!u) { toast("O'quvchi topilmadi.", "warn"); return go("admin"); }
  const totalTime = visits.reduce((s, v) => s + Math.max(0, (v.last || v.at) - v.at), 0);
  const rows = LESSONS.filter((l) => READY.has(l.n) || u.tests?.[l.n] || u.hw?.[l.n]).map((l) => {
    const d = (u.done || []).includes(l.n);
    return `<tr class="${d ? "ok" : ""}"><td>${l.n}. ${esc(l.title)}</td><td>${u.hw?.[l.n] != null ? u.hw[l.n] + "%" : "—"}</td><td>${u.tests?.[l.n] != null ? u.tests[l.n] + "%" : "—"}</td><td>${d ? "✓ " + fmtDate(u.doneAt?.[l.n]) : "—"}</td></tr>`;
  }).join("");
  const stRows = STAGES.filter((s) => u.stage?.[s.i] != null).map((s) => `<tr class="${u.stage[s.i] >= PASS ? "ok" : ""}"><td>${s.i + 1}. ${esc(s.name)}</td><td>${u.stage[s.i]}%</td></tr>`).join("");
  app.innerHTML = `
  <div class="lhead"><a class="back" href="#admin">← O'quvchilar</a><p class="kicker">O'quvchi kartochkasi</p>
    <h1><span class="dot ${isOnline(u) ? "on" : ""}"></span> ${esc(u.name)}</h1>
    <p class="mut">${isOnline(u) ? "🟢 Hozir onlayn" : "Oxirgi faollik: " + ago(u.lastSeen)} · ${(u.done || []).length}/${TOTAL} dars</p></div>
  <section class="card">
    <h2>🔑 Kirish ma'lumotlari</h2>
    <p>Ism: <b>${esc(u.name)}</b> · Kod: <b class="secret" id="sec">••••••</b> <button class="btn ghost sm" id="show">Ko'rsatish</button></p>
    <div class="row"><button class="btn sm" id="cpyInv">📋 Taklif xabarini nusxalash</button><button class="btn danger sm" id="del">🗑 O'chirish</button></div>
  </section>
  <section class="card"><h2>📊 Darslar bo'yicha natijalar</h2>
    <div class="tbl"><table><thead><tr><th>Dars</th><th>Uy vazifa</th><th>Test</th><th>Sana</th></tr></thead><tbody>${rows || `<tr><td colspan="4" class="mut">Hali natija yo'q</td></tr>`}</tbody></table></div>
    <h3>★ Bosqich testlari</h3>
    <div class="tbl"><table><thead><tr><th>Bosqich</th><th>Natija</th></tr></thead><tbody>${stRows || `<tr><td colspan="2" class="mut">Hali topshirilmagan</td></tr>`}</tbody></table></div>
  </section>
  <section class="card"><h2>🕘 Kirishlar tarixi</h2>
    <div class="stats"><div><small>Jami kirishlar</small><b>${visits.length}</b></div><div><small>Jami vaqt</small><b>${fmtDur(totalTime)}</b></div><div><small>Oxirgi kirish</small><b>${visits[0] ? fmtDate(visits[0].at) + " " + fmtTime(visits[0].at) : "—"}</b></div></div>
    <div class="tbl"><table><thead><tr><th>Sana</th><th>Kirdi</th><th>Chiqdi</th><th>Davomiyligi</th><th>Qurilma</th></tr></thead><tbody>
    ${visits.slice(0, 50).map((v) => `<tr><td>${fmtDate(v.at)}</td><td>${fmtTime(v.at)}</td><td>${fmtTime(v.last)}</td><td>${fmtDur((v.last || v.at) - v.at)}</td><td>${esc(v.dev || "—")}</td></tr>`).join("") || `<tr><td colspan="5" class="mut">Hali kirmagan</td></tr>`}
    </tbody></table></div>
  </section>`;
  $("#show").onclick = (e) => { const s = $("#sec"); const sh = s.textContent.startsWith("•"); s.textContent = sh ? cd?.code || "(topilmadi)" : "••••••"; e.target.textContent = sh ? "Yashirish" : "Ko'rsatish"; };
  $("#cpyInv").onclick = () => (cd ? copy(invite(u.name, cd.code)) : toast("Kod topilmadi.", "warn"));
  $("#del").onclick = async (e) => {
    if (!confirm(`${u.name} butunlay o'chirilsinmi?\nHisob, natijalar va kirishlar tarixi o'chadi. Bu amalni qaytarib bo'lmaydi.`)) return;
    e.target.disabled = true; e.target.textContent = "O'chirilmoqda…";
    try {
      const authGone = await B.deleteStudent(uid);
      toast(authGone ? `✓ ${u.name} butunlay o'chirildi.` : `${u.name} ma'lumotlari o'chirildi (kirish hisobini o'chirib bo'lmadi — qayta qo'shishda zaxira email ishlatiladi).`, authGone ? "good" : "warn");
      go("admin");
    } catch (ex) { toast("O'chirib bo'lmadi: " + (ex?.code || ex), "bad"); e.target.disabled = false; e.target.textContent = "🗑 O'chirish"; }
  };
}

/* ================= ISHGA TUSHIRISH ================= */
(async function init() {
  if (DEMO) $("#demoBar").hidden = false;
  try { B = DEMO ? demoBackend() : await fbBackend(); }
  catch (e) {
    console.error(e);
    app.innerHTML = `<section class="card"><h2>Ulanishda xato</h2><p class="mut">Firebase kutubxonasini yuklab bo'lmadi. Internetni tekshirib, sahifani yangilang.</p><button class="btn" onclick="location.reload()">Yangilash</button></section>`;
    return;
  }
  B.onAuth(onAuthChange);
})();

// Sinov uchun (brauzer konsolidan): holatni ko'rish
window.__ek = { get me() { return me; }, get isAdmin() { return isAdmin; }, lessonOpen, tabOpen, stageTestOpen, VER };
