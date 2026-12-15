# Dars yozish qo'llanmasi (har bir dars uchun 4 ta material)

Loyiha: o'zbek tilida so'zlashuvchi o'quvchilar uchun ingliz tili kursi. Interfeys tili — o'zbekcha (lotin),
o'rganiladigan til — ingliz tili. Barcha inglizcha matnlar grammatik jihatdan 100% to'g'ri bo'lsin.
O'zbekcha matnlar lotin yozuvida, apostrof uchun oddiy `'` (o'zbek, g'isht).

Dars nomlari `data.js` dagi nom bilan **aynan** bir xil bo'lishi kerak.

## 1. `lessons/LNN.js`

```js
export default {
  n: 1,
  title: "Alifbo va tovushlar",
  theory: String.raw`<h3>...</h3><p>...</p> ...`,
  classwork: [ { q: String.raw`...`, a: String.raw`javob va tushuntirish` }, ... ],   // 10–12 ta
  homework:  [ { q: String.raw`...`, a: ["asosiy javob", "boshqa to'g'ri variant"], hint: "ixtiyoriy", say: "ixtiyoriy", hard: true, o: ["..."], any: true }, ... ], // 35–45 ta
  test: [ { q: "...", o: ["A", "B", "C", "D"], c: 2 }, ... ],   // aniq 10 ta
  sources: ["..."]
};
```

**DIQQAT (JS sintaksisi):** `String.raw\`...\`` ichida backtick (\`) va `${` ishlatmang. Oddiy satrlarda qo'shtirnoq/apostrofni to'g'ri ekranlang.

### theory (kamida 15 000 belgi, 8–12 ta `<h3>` bo'lim)
Tuzilishi: qiziqarli kirish → qoida (jadval bilan) → 6–10 ta yechilgan misol (inglizcha + o'zbekcha tarjima) →
tez-tez uchraydigan xatolar → lug'at kartochkalari → mini-matn (reading) → xulosa.
Ilova nazariyani `<h3>` bo'yicha bo'laklarga bo'lib chizadi — har bo'lim `<h3>` bilan boshlansin.

HTML klasslari (style.css da tayyor):
- Inglizcha misol: `<div class="ex"><span class="en">She is a teacher.</span><span class="uz">U o'qituvchi.</span></div>`
  → `.en` elementlar yoniga ilova avtomatik 🔊 tugma qo'shadi (brauzer ovozi). `data-say="..."` bilan boshqa matn o'qitish mumkin.
- Lug'at kartochkalari: `<div class="vgrid"><div class="vcard"><span class="en w">apple</span><span class="tr">[ˈæpl]</span><span class="uz">olma</span><em class="en">I have an apple.</em></div>...</div>`
- Jadval: `<div class="tw"><table>...</table></div>` (mobil uchun gorizontal skroll faqat jadval ichida)
- Qutichalar: `<div class="box tip">💡 ...</div>`, `<div class="box warn">⚠️ ...</div>`, `<div class="box fact">🔎 ...</div>`, `<div class="box ok">...</div>`
- Xatolar: `<p><span class="no">❌ He go to school.</span> → <span class="yes">✅ He goes to school.</span></p>`
- Inline SVG diagrammalar ruxsat (`<svg viewBox="..." width="100%" style="max-width:520px">`), ranglar: #e11d2e #ff4d5e #fbbf24 #22c55e #60a5fa #fb7185; matn uchun `fill="currentColor"`.
- 360 px kenglikda gorizontal skroll bo'lmasin (keng jadval/SVG `max-width:100%`).

### classwork (10–12 ta)
Ustoz bilan birga ishlanadigan mashqlar. `a` — javob + qisqa tushuntirish (sahifada "Javobni ko'rish" ostida yashirin).

### homework (35–45 ta, kamida 4 tasi `hard: true` ★)
Javoblar avtomatik tekshiriladi (`check.js` → `checkAns(given, accepted, question)`):
- katta-kichik harf, bo'shliqlar, oxirgi tinish belgisi, apostrof turi ahamiyatsiz; qisqartmalar teng (don't = do not, I'm = I am ...);
  raqam = so'z (5 = five, 21 = twenty-one = twenty one); defis/vergul farqi kechiriladi; `ha = yes`, `yo'q = no`.
- `a` — massiv: birinchisi asosiy, qolganlari boshqa to'g'ri variantlar. **Har bir ehtimoliy to'g'ri javobni kiriting**
  (masalan, tarjimada "Hi" va "Hello", "colour" va "color", "Good evening, ..." va hokazo). Savolni shunday tuzingki, to'g'ri javoblar soni cheklangan bo'lsin
  (so'z yoki qavs ichida ko'rsatma bering: "(to be)", "1 so'z yozing", "kichik harflar bilan").
- Ro'yxat javobi: `a: ["am;is;are"]` — o'quvchi `;`, `,` yoki bo'shliq bilan yozadi. Tartib muhim bo'lmasa `any: true` qo'shing.
- Variant tanlash: `o: ["am", "is", "are"]` (ixtiyoriy) — radio tugmalar chiqadi; `a` dagi javob variantlardan aynan biriga mos kelsin.
- Listening: `say: "My name is Anna."` — matn ekranda KO'RINMAYDI, 🔊 bilan 2 marta eshittiriladi. `q` faqat ko'rsatma bo'lsin
  ("Eshiting va gapni yozing" / "Eshiting: ism nima?"). Javob `q` ichida ko'rinib qolmasin.
- `hint` — ixtiyoriy qisqa yordam (javobni aytib qo'ymasin).

Uyga vazifada kamida: 8 ta gap to'ldirish, 6 ta tarjima (uz→en va en→uz), 4 ta so'z tartibi, 4 ta listening (`say`),
4 ta xatoni topish (to'g'ri gapni yozish), 1 ta qisqa matn + 3–4 savol (matn `q` ichida, savollar alohida topshiriqlar).
Shuningdek: to'g'ri shaklni yozish, savol tuzish, qisqa javob (Yes, I am).
**Javoblar sahifada ko'rsatilmaydi**, shuning uchun noto'g'ri `a` — eng og'ir xato. Har bir javobni qayta tekshiring.

### test (aniq 10 ta)
4 variant, `c` — to'g'ri variant indeksi (0..3), to'g'ri javoblar har xil o'rinda (masalan 2,0,3,1,1,3,0,2,3,1). Variantlar takrorlanmasin.
Bitta aniq to'g'ri javob bo'lsin.

## 2. `lessons/DNN.js` — "Daftarga ko'chirish"
```js
export default { n: 1, title: "Alifbo va tovushlar", html: String.raw`...` };
```
Matn hajmi (teglarsiz) **2500–4500 belgi** (o'quvchilar daftarga ko'proq yozishi kerak): asosiy qoidalar, `<table>`, 3 ta "Namuna" (`<p><b>Namuna 1:</b> ...</p>`),
`<div class="remember"><b>Eslab qol!</b> ...</div>`, qoidalar jadvali + har qoida uchun 2–3 misol, "Xatolar" bo'limi (❌ → ✅). Yangi so'zlar ro'yxatini D ga YOZMANG: ilova nazariyadagi `.vcard` kartochkalardan avtomatik lug'at jadvali (so'z, talaffuz, tarjima, misol) va 12 ta misol gap qo'shadi. Shuning uchun nazariyada **kamida 16–24 ta `.vcard`** bo'lsin, har birida `.tr` va `<em class="en">` misol. Sarlavhalar `<h3>`.
Daftar varag'iga o'xshash fon ilovada tayyor.

## 3. `slides/SNN.html` — animatsiyali prezentatsiya
`slides/_namuna.html` dan nusxa oling (head, deck.css, deck.js, barcha klasslar va qo'llanma o'sha faylda).
- **28–32 ta slayd**, 1280×720 sahna. Titul kicker: `1-bosqich · N-dars`.
- Tartib: titul → "Bugun nimani o'rganamiz" → qiziqarli topishmoq/savol → qoida slaydlari → misollar (`.step`) →
  lug'at (SVG ikonka + so'z + 🔊) → "Keng tarqalgan xatolar" → "Sinfda birga yechamiz" (3–4 slayd) →
  "Tez savol-javob" (3–4 slayd, testdagidan BOSHQA savollar) → xulosa → "Uyga vazifa" (necha topshiriq, 70% → test, 90% → keyingi dars) → "Barakalla!".
- **Kamida 12 ta slaydda qo'lda chizilgan animatsiyali SVG** (SVG ichidagi elementlarda a-*/draw/float/pulse/wiggle/orbit klasslari).
  Masalan: og'iz shakli bilan tovush, harflar uchib kelishi, qo'l silkitayotgan personaj, sonlar ustunlari, rang palitrasi, narsalar ikonkalari, so'z bloklari joy almashishi.
- SVG'da `transform="..."` atributi bor elementga a-* klass qo'ymang — ichiga `<g class="a-pop">` qo'ying.
- Har slayd barcha `.step` ochiq holda 1280×720 ga sig'sin. Matnni ko'p yozmang: slaydda 3–6 qator.
- 🔊: `<button class="say" data-say="Hello">🔊</button>`.

## 4. `pdf/uy-vazifa-NN.pdf`
`node tools/pdf-uy.mjs NN` — LNN.js dan avtomatik yasaladi (javoblar kaliti bilan).

## Tekshirish (majburiy, xatolar 0 bo'lguncha tuzating)
```
node tools/verify-lessons.mjs NN        # tuzilma, hajm, har javob checkAns'dan o'tadi, test
node tools/check-slides.mjs NN          # 28–32 slayd, >=12 animatsiyali SVG, hammasi 1280×720 ga sig'adi, konsol xatosiz
SHOTS=1 node tools/check-slides.mjs NN  # tools/out/SNN-*.png skrinshotlar — ko'z bilan ko'ring
node tools/pdf-uy.mjs NN
```
