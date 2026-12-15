// Firebase sozlamalari: Firebase konsoli → Project settings → General → "Your apps" → Web app → firebaseConfig.
// Qiymatlarni shu yerga qo'ying. apiKey "PASTE..." bo'lib turgan paytda sayt DEMO rejimda ishlaydi
// (ma'lumotlar faqat shu brauzerning localStorage'ida saqlanadi — sinash uchun).
export const firebaseConfig = {
  apiKey: "AIzaSyAVrtoykR8UiLSK4lFFmWV11kHVViEn6iw",
  authDomain: "ingliz-kurs.firebaseapp.com",
  projectId: "ingliz-kurs",
  storageBucket: "ingliz-kurs.firebasestorage.app",
  messagingSenderId: "516419344577",
  appId: "1:516419344577:web:60fb7c9bea7fef70ab1c40",
};

// Admin kirish ismi. Email: ADMIN_NAME + "@" + EMAIL_DOMAIN (firestore.rules ichidagi email bilan bir xil bo'lsin!)
export const ADMIN_NAME = "admin";
export const EMAIL_DOMAIN = "example.com";

// Taklif xabaridagi sayt havolasi (bo'sh qolsa — joriy manzil olinadi)
export const SITE_URL = "https://najmiddinovanihona-hub.github.io/ingliz-kurs/";
