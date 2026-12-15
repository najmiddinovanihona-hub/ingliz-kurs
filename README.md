# English Kursi — ingliz tili onlayn kursi

O'zbek tilida so'zlashuvchi o'quvchilar uchun ingliz tili kursi: 12 bosqich, 80 dars (CEFR Starter → B2),
admin paneli, progress, kirishlar tarixi. Statik sayt (HTML + CSS + JS modullar), build yo'q, GitHub Pages'da ishlaydi.
Login va ma'lumotlar — Firebase (Authentication + Cloud Firestore).

> Firebase sozlanmaguncha sayt **DEMO rejimda** ishlaydi: ma'lumotlar faqat brauzerning localStorage'ida, admin: `admin` / `admin`.

## Fayllar

| Fayl | Vazifasi |
|---|---|
| `index.html` | Yagona sahifa (login, kurs, dars, admin — hash-marshrut) |
| `style.css` | Dizayn (qizil tema, yorug' tema ham bor) |
| `app.js` | Butun mantiq |
| `check.js` | Aqlli javob tekshiruvchi `checkAns()` |
| `config.js` | Firebase sozlamalari, `ADMIN_NAME` |
| `data.js` | Kurs rejasi, `READY` (ochiq darslar), `PASS` (90) |
| `firestore.rules` | Firestore xavfsizlik qoidalari |
| `lessons/LNN.js`, `lessons/DNN.js` | Dars va "Daftarga ko'chirish" konspekti |
| `slides/SNN.html` | Animatsiyali prezentatsiya (`deck.css`, `deck.js`, `_namuna.html`) |
| `pdf/uy-vazifa-NN.pdf` | Uyga vazifa PDF (javoblar kaliti bilan) |
| `tools/` | PDF yasovchi va tekshiruv skriptlari, `DARS-QOLLANMA.md` |

## 1. Firebase'ni sozlash (qadam-baqadam)

1. <https://console.firebase.google.com> → **Add project** → nom bering (masalan `ingliz-kurs`) → Google Analytics shart emas → **Create project**.
2. **Build → Authentication → Get started → Sign-in method → Email/Password → Enable → Save.**
   (“Email link” ni yoqmang.)
3. **Authentication → Settings → Authorized domains → Add domain:** `najmiddinovanihona-hub.github.io`.
4. **Build → Firestore Database → Create database** → joylashuv (masalan `eur3` yoki `europe-west`) → **Start in production mode** → Create.
5. **Firestore → Rules** → `firestore.rules` faylidagi matnni to'liq qo'ying → **Publish**.
   Admin emaili qoidalarda `admin@example.com`. `ADMIN_NAME` yoki `EMAIL_DOMAIN` ni o'zgartirsangiz, qoidalardagi emailni ham o'zgartiring.
6. **Admin hisobini yarating:** Authentication → Users → **Add user** → Email: `admin@example.com`, Password: o'zingiz tanlagan kuchli parol (kamida 6 belgi).
   Saytga **Ism: `admin`**, **Kod: shu parol** bilan kirasiz.
7. **Project settings (⚙) → General → Your apps → Web (`</>`)** → ilova nomi → Register app → ko'rsatilgan `firebaseConfig` qiymatlarini
   `config.js` ichidagi `firebaseConfig` ga qo'ying. (Bu kalitlar ochiq bo'lishi normal — himoya Firestore qoidalari orqali.)
8. `config.js` → `SITE_URL` ga sayt havolasini yozing (masalan `https://najmiddinovanihona-hub.github.io/ingliz-kurs/`) — taklif xabarida ishlatiladi.

## 2. GitHub Pages

1. Repo: `najmiddinovanihona-hub/ingliz-kurs`, branch `main`, barcha fayllar repo ildizida.
2. GitHub → repo → **Settings → Pages → Source: Deploy from a branch → `main` / `(root)` → Save.**
3. 1–2 daqiqadan keyin sayt: `https://najmiddinovanihona-hub.github.io/ingliz-kurs/`.

## 3. Foydalanish

- **Admin** (`admin` + parol): o'quvchi qo'shadi (ism + kod, 🎲 — kod yaratish), taklif xabarini nusxalaydi, progress, onlayn holat (🟢),
  kirishlar tarixi, o'chirish, dars materiallari (prezentatsiya, uyga vazifa PDF), "Kursni ko'rish" (hamma narsa ochiq).
- **O'quvchi:** ism + kod bilan kiradi. Har dars: Nazariya → Sinf ishi → Uyga vazifa (≥70% → test) → Test (≥90% → keyingi dars).
  Bosqich oxirida bosqich testi (≥90% → keyingi bosqich).

## 4. Yangilash (kesh)

Har yangilanishda versiya raqamini oshiring: `index.html` → `app.js?v=N`, `style.css?v=N`; `app.js` → `import … ?v=N` va `const VER = "N"`.

## 5. Yangi dars qo'shish

1. `tools/DARS-QOLLANMA.md` bo'yicha `lessons/LNN.js`, `lessons/DNN.js`, `slides/SNN.html` yozing.
2. Tekshiring:
   ```
   cd tools && npm install && cd ..
   node tools/test-check.mjs            # javob tekshiruvchi testlari
   node tools/verify-lessons.mjs NN     # dars tuzilmasi va har bir javob
   node tools/check-slides.mjs NN       # slaydlar 1280×720 ga sig'adi
   node tools/pdf-uy.mjs NN             # uyga vazifa PDF
   node tools/check-stage.mjs 1            # bosqichlar ketma-ket ochilishi (o'quvchi sifatida)
node tools/e2e.mjs                   # sayt oqimi (lokal, DEMO sozlama bilan — Firebase'ga yozmaydi)
   ```
3. `data.js` → `READY` ga dars raqamini qo'shing, versiyani oshiring, push qiling.

Skriptlar uchun Node.js 18+ va kompyuterda Google Chrome (yoki `CHROME_PATH`) kerak.
