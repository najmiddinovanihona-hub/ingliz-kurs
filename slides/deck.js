// Prezentatsiya dvigateli: ←/→, bo'shliq, sensor surish, to'liq ekran, "3 / 30" hisoblagich, qadam-baqadam (.step).
// URL: S01.html#5 — 5-slayd; S01.html?all — barcha qadamlar ochiq (tekshiruv/chop etish uchun).
(function () {
  const deck = document.querySelector(".deck");
  if (!deck) return;
  const slides = [...deck.querySelectorAll(":scope > .slide")];
  const ALL = /[?&]all\b/.test(location.search);
  let cur = 0;

  // Boshqaruv elementlari
  const prog = document.createElement("div"); prog.className = "prog"; document.body.append(prog);
  const ctrl = document.createElement("div"); ctrl.className = "ctrl";
  ctrl.innerHTML = '<button type="button" data-a="prev" aria-label="Oldingi">←</button><span class="count" aria-live="polite"></span><button type="button" data-a="next" aria-label="Keyingi">→</button><button type="button" data-a="fs" aria-label="To\'liq ekran" title="To\'liq ekran (F)">⛶</button>';
  document.body.append(ctrl);
  const count = ctrl.querySelector(".count");

  function fit() {
    const s = Math.min(innerWidth / 1280, innerHeight / 720);
    deck.style.transform = `translate(-50%,-50%) scale(${s})`;
    deck.style.transformOrigin = "center center";
    deck.style.left = "50%"; deck.style.top = "50%";
  }
  addEventListener("resize", fit); fit();

  const steps = (i) => [...slides[i].querySelectorAll(".step")];
  function show(i, fromEnd) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    slides.forEach((s, k) => { if (k !== i) s.classList.remove("on"); });
    const s = slides[i];
    // animatsiyalar qaytadan boshlanishi uchun
    s.classList.remove("on"); void s.offsetWidth; s.classList.add("on");
    steps(i).forEach((e) => e.classList.toggle("shown", ALL || !!fromEnd));
    cur = i;
    count.textContent = `${i + 1} / ${slides.length}`;
    prog.style.width = ((i + 1) / slides.length) * 100 + "%";
    history.replaceState(null, "", location.pathname + location.search + "#" + (i + 1));
    if (window.speechSynthesis) speechSynthesis.cancel();
  }
  function next() {
    const hidden = steps(cur).filter((e) => !e.classList.contains("shown"));
    if (hidden.length) { hidden[0].classList.add("shown"); return; }
    if (cur < slides.length - 1) show(cur + 1);
  }
  function prev() {
    const shown = steps(cur).filter((e) => e.classList.contains("shown"));
    if (shown.length && !ALL) { shown.at(-1).classList.remove("shown"); return; }
    if (cur > 0) show(cur - 1, true);
  }
  function fs() {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)?.call(document.documentElement);
  }

  addEventListener("keydown", (e) => {
    if (e.target.closest("input,textarea")) return;
    const k = e.key;
    if (["ArrowRight", "PageDown", " ", "Enter"].includes(k)) { e.preventDefault(); next(); }
    else if (["ArrowLeft", "PageUp", "Backspace"].includes(k)) { e.preventDefault(); prev(); }
    else if (k === "Home") show(0);
    else if (k === "End") show(slides.length - 1, true);
    else if (k === "f" || k === "F") fs();
  });
  ctrl.addEventListener("click", (e) => {
    const a = e.target.closest("[data-a]")?.dataset.a;
    if (a === "next") next(); else if (a === "prev") prev(); else if (a === "fs") fs();
  });
  // Slaydga bosish: o'ng 2/3 — oldinga, chap 1/3 — orqaga
  deck.addEventListener("click", (e) => {
    if (e.target.closest("button,a,input,.say")) return;
    (e.clientX > innerWidth / 3 ? next : prev)();
  });
  // Sensor surish
  let tx = 0, ty = 0;
  addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) (dx < 0 ? next : prev)();
  }, { passive: true });

  // Talaffuz: <button class="say" data-say="apple">🔊</button>
  const TTS = "speechSynthesis" in window;
  let voice = null;
  const pick = () => { const v = speechSynthesis.getVoices(); voice = v.find((x) => /en[-_]US/i.test(x.lang)) || v.find((x) => /en[-_]GB/i.test(x.lang)) || v.find((x) => /^en/i.test(x.lang)) || null; if (v.length && !voice) document.body.classList.add("no-tts"); };
  if (TTS) { pick(); speechSynthesis.onvoiceschanged = pick; } else document.body.classList.add("no-tts");
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".say"); if (!b || !TTS) return;
    e.stopPropagation();
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(b.dataset.say || b.previousElementSibling?.textContent || "");
    u.lang = voice?.lang || "en-US"; if (voice) u.voice = voice; u.rate = 0.9;
    speechSynthesis.speak(u);
  });

  // Chop etishda hamma qadam ochiq
  addEventListener("beforeprint", () => slides.forEach((s, i) => steps(i).forEach((e) => e.classList.add("shown"))));

  const start = parseInt(location.hash.slice(1), 10);
  show(Number.isFinite(start) ? start - 1 : 0);

  // Tekshiruv skriptlari uchun API
  window.__deck = {
    slides, show, next, prev,
    revealAll() { slides.forEach((s, i) => steps(i).forEach((e) => e.classList.add("shown"))); },
    get index() { return cur; },
  };
})();
