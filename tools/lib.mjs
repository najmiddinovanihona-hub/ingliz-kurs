// Umumiy yordamchilar: statik server va Chrome (puppeteer-core)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".pdf": "application/pdf", ".png": "image/png", ".mp3": "audio/mpeg" };

export function serve(port = 0) {
  return new Promise((res) => {
    const srv = http.createServer((req, rsp) => {
      let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
      if (p.endsWith("/")) p += "index.html";
      const f = path.join(ROOT, p);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); return rsp.end("404"); }
      rsp.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" });
      fs.createReadStream(f).pipe(rsp);
    });
    srv.listen(port, "127.0.0.1", () => res({ srv, url: `http://127.0.0.1:${srv.address().port}` }));
  });
}

export function chromePath() {
  const c = [process.env.CHROME_PATH,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean);
  const f = c.find((x) => fs.existsSync(x));
  if (!f) throw new Error("Chrome topilmadi. CHROME_PATH muhit o'zgaruvchisini bering.");
  return f;
}

export async function launch() {
  return puppeteer.launch({ executablePath: chromePath(), headless: true, args: ["--no-sandbox", "--disable-gpu"] });
}

export const pad = (n) => String(n).padStart(2, "0");

// Lokal sinovlar uchun: config.js o'rniga DEMO sozlama (Firebase'ga yozilmaydi)
export async function useDemo(page) {
  await page.setRequestInterception(true);
  page.on("request", (r) => (new URL(r.url()).pathname.endsWith("/config.js")
    ? r.respond({ contentType: "text/javascript", body: 'export const firebaseConfig={apiKey:"PASTE"};export const ADMIN_NAME="admin";export const EMAIL_DOMAIN="example.com";export const SITE_URL="";' })
    : r.continue()));
}
