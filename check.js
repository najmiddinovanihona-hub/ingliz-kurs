// Aqlli javob tekshiruvchi: checkAns(given, accepted, question)
// Brauzerda ham, Node'da ham ishlaydi (tools/test-check.mjs, tools/verify-lessons.mjs).

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const ORD = ["zeroth", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth",
  "eleventh", "twelfth", "thirteenth", "fourteenth", "fifteenth", "sixteenth", "seventeenth", "eighteenth", "nineteenth"];

export function numWords(n) {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? " " + ONES[n % 10] : "");
  if (n < 1000) return ONES[Math.floor(n / 100)] + " hundred" + (n % 100 ? " " + numWords(n % 100) : "");
  if (n < 1000000) return numWords(Math.floor(n / 1000)) + " thousand" + (n % 1000 ? " " + numWords(n % 1000) : "");
  return String(n);
}
function ordWords(n) {
  if (n < 20) return ORD[n];
  if (n < 100) {
    const t = TENS[Math.floor(n / 10)];
    return n % 10 ? t + " " + ORD[n % 10] : t.replace(/y$/, "ieth");
  }
  return null;
}

// Ko'p ma'noli yoki maxsus qisqartmalar
const SPECIAL = {
  "can't": ["can not"], "cannot": ["can not"], "won't": ["will not"], "shan't": ["shall not"],
  "ain't": ["am not", "is not", "are not"], "let's": ["let us"],
  // apostrofsiz yozilgan, boshqa so'z bilan adashmaydigan shakllar
  "dont": ["do not"], "doesnt": ["does not"], "didnt": ["did not"], "isnt": ["is not"], "arent": ["are not"],
  "wasnt": ["was not"], "werent": ["were not"], "havent": ["have not"], "hasnt": ["has not"],
  "couldnt": ["could not"], "shouldnt": ["should not"], "wouldnt": ["would not"], "im": ["i am"],
  "ive": ["i have"], "youre": ["you are"], "theyre": ["they are"],
  // noto'g'ri egalik shakllari "hers/yours/ours/theirs" bilan teng bo'lib qolmasin
  "her's": ["her's"], "your's": ["your's"], "our's": ["our's"], "their's": ["their's"],
  // Britaniya / Amerika imlosi teng
  "colour": ["color"], "colours": ["colors"], "grey": ["gray"], "favourite": ["favorite"], "favourites": ["favorites"],
  "centre": ["center"], "theatre": ["theater"], "metre": ["meter"], "metres": ["meters"], "litre": ["liter"],
  "neighbour": ["neighbor"], "neighbours": ["neighbors"], "honour": ["honor"], "organise": ["organize"],
  "realise": ["realize"], "travelling": ["traveling"], "travelled": ["traveled"], "programme": ["program"],
  "amn't": ["amn't"], // ingliz tilida yo'q shakl — "am not" ga teng emas
  // ha / yo'q
  "ha": ["yes"], "yoq": ["no"], "yo'q": ["no"],
};
const S_PRON = new Set(["he", "she", "it", "that", "there", "what", "who", "where", "here", "how", "when", "this", "name"]);

function tokenOptions(t) {
  if (SPECIAL[t]) return SPECIAL[t];
  if (/^0\d+$/.test(t)) return [[...t].map((d) => ONES[+d]).join(" ")]; // 071 → zero seven one
  if (/^\d+$/.test(t)) return [numWords(parseInt(t, 10))];
  let m = t.match(/^(\d+)(st|nd|rd|th)$/);
  if (m) {
    // faqat to'g'ri qo'shimcha: 1st, 2nd, 3rd, 4th, 11th–13th, 21st, 22nd ... ("22th", "3th" — xato, so'z sifatida qoladi)
    const v = parseInt(m[1], 10), l2 = v % 100, l1 = v % 10;
    const suf = l2 >= 11 && l2 <= 13 ? "th" : l1 === 1 ? "st" : l1 === 2 ? "nd" : l1 === 3 ? "rd" : "th";
    if (m[2] === suf) { const w = ordWords(v); if (w) return [w]; }
    return [t];
  }
  if ((m = t.match(/^(\w+)n't$/))) return [m[1] + " not"];
  if ((m = t.match(/^(\w+)'m$/))) return [m[1] + " am"];
  if ((m = t.match(/^(\w+)'re$/))) return [m[1] + " are"];
  if ((m = t.match(/^(\w+)'ve$/))) return [m[1] + " have"];
  if ((m = t.match(/^(\w+)'ll$/))) return [m[1] + " will"];
  if ((m = t.match(/^(\w+)'d$/))) return [m[1] + " would", m[1] + " had"];
  if ((m = t.match(/^(\w+)'s$/)) && S_PRON.has(m[1])) return [m[1] + " is", m[1] + " has"];
  return [t.replace(/'/g, "")];
}

function base(s) {
  return String(s ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[’‘ʻʼ´`]/g, "'")
    .replace(/[“”«»„]/g, '"')
    .replace(/[-–—‐]/g, " ")
    .replace(/[.,!?;:"()\[\]…/\\]/g, " ")
    .replace(/(^|\s)'+|'+(?=\s|$)/g, " ") // so'z chetidagi yolg'iz apostroflar
    .replace(/\s+/g, " ")
    .trim();
}

// Matnning barcha "teng" shakllari (masalan, she's → she is / she has)
const LEAD = { m: ["am"], re: ["are"], ve: ["have"], ll: ["will"], s: ["is", "has"], d: ["would", "had"] };
export function variants(s) {
  // Bo'sh joyga ega-siz qisqartma yozilsa ("'m thinking", "'s cooking") — to'liq shaklga tenglashtiramiz
  const lead = String(s ?? "").trim().match(/^['’‘ʻʼ`](m|re|ve|ll|s|d)(?=\s)/i);
  if (lead) {
    const rest = String(s).trim().slice(lead[0].length);
    return [...new Set(LEAD[lead[1].toLowerCase()].flatMap((w) => variants(w + rest)))];
  }
  const toks = base(s).split(" ").filter(Boolean);
  let out = [""];
  for (let k = 0; k < toks.length; k++) {
    const t = toks[k];
    // Gap oxirida tasdiq qisqartmasi (Yes, I'm. / Yes, she's.) — xato; to'liq shaklga tenglashtirmaymiz
    const opts = k === toks.length - 1 && /^\w+'(m|re|s|ve|ll|d)$/.test(t) && S_PRON.has(t.split("'")[0]) || (k === toks.length - 1 && /^(i'm|you're|we're|they're|i've|you've|we've|they've|i'll|you'll|he'll|she'll|we'll|they'll|i'd|you'd|he'd|she'd|we'd|they'd)$/.test(t)) ? [t] : tokenOptions(t);
    const next = [];
    for (const o of out) for (const p of opts) { next.push(o ? o + " " + p : p); if (next.length > 128) break; }
    out = next;
  }
  return out.map((v) =>
    v.replace(/\bhundred and\b/g, "hundred").replace(/\bthousand and\b/g, "thousand")
      .replace(/(^|\s)a (hundred|thousand)\b/g, "$1one $2")
      .replace(/\s+/g, " ").trim()
  );
}

const digitsOnly = (x) => (/^[\d\s-]+$/.test(String(x).trim()) ? String(x).replace(/[\s-]/g, "") : null);
function same(g, a) {
  const dg = digitsOnly(g), da = digitsOnly(a);
  if (dg !== null && da !== null) return dg === da; // telefon raqamlari: 071 385 = 071385
  const G = new Set(variants(g));
  return variants(a).some((v) => v && G.has(v));
}

function listMatch(g, a, any) {
  const A = a.split(";").map((x) => x.trim()).filter(Boolean);
  let parts = g.split(/[;,]/).map((x) => x.trim()).filter(Boolean);
  if (parts.length !== A.length) parts = g.split(/[\s;,]+/).filter(Boolean);
  if (parts.length !== A.length) return false;
  if (!any) return A.every((x, i) => same(parts[i], x));
  const used = new Array(parts.length).fill(false);
  const rec = (i) => {
    if (i === A.length) return true;
    for (let j = 0; j < parts.length; j++) {
      if (!used[j] && same(parts[j], A[i])) {
        used[j] = true;
        if (rec(i + 1)) return true;
        used[j] = false;
      }
    }
    return false;
  };
  return rec(0);
}

/**
 * given    — o'quvchi yozgan javob
 * accepted — to'g'ri javob (satr) yoki to'g'ri variantlar massivi (birinchisi asosiy)
 * question — topshiriq obyekti; question.any === true bo'lsa "a;b;c" ro'yxati istalgan tartibda qabul qilinadi
 */
export function checkAns(given, accepted, question = {}) {
  const g = String(given ?? "").trim();
  if (!g) return false;
  const acc = (Array.isArray(accepted) ? accepted : [accepted]).filter((x) => x != null && String(x).trim() !== "").map(String);
  for (const a of acc) {
    if (a.includes(";")) { if (listMatch(g, a, !!(question && question.any))) return true; continue; }
    if (same(g, a)) return true;
  }
  return false;
}
