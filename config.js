// Firebase sozlamalari: Firebase konsoli → Project settings → General → "Your apps" → Web app → firebaseConfig.
// Qiymatlarni shu yerga qo'ying. apiKey "PASTE..." bo'lib turgan paytda sayt DEMO rejimda ishlaydi
// (ma'lumotlar faqat shu brauzerning localStorage'ida saqlanadi — sinash uchun).
export const firebaseConfig = {
  apiKey: "PASTE_API_KEY",
  authDomain: "PASTE_PROJECT.firebaseapp.com",
  projectId: "PASTE_PROJECT",
  storageBucket: "PASTE_PROJECT.appspot.com",
  messagingSenderId: "PASTE",
  appId: "PASTE",
};

// Admin kirish ismi. Email: ADMIN_NAME + "@" + EMAIL_DOMAIN (firestore.rules ichidagi email bilan bir xil bo'lsin!)
export const ADMIN_NAME = "admin";
export const EMAIL_DOMAIN = "example.com";

// Taklif xabaridagi sayt havolasi (bo'sh qolsa — joriy manzil olinadi)
export const SITE_URL = "https://najmiddinovanihona-hub.github.io/ingliz-kurs/";
