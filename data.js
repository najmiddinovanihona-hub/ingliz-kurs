// Kurs rejasi: bosqichlar va darslar.
// [bosqich nomi, [[dars nomi, manba/izoh], ...]]
const RAW = [
  ["Starter: tovushlar va salomlashish", [["Alifbo va tovushlar"], ["Salomlashish va tanishuv"], ["Sonlar 1–100"], ["Ranglar va narsalar"], ["To be: am / is / are"], ["Kishilik olmoshlari va egalik"]]],
  ["A1: Men va atrofim", [["Oila"], ["Kasblar"], ["This/that/these/those"], ["Have got / has got"], ["Ko'plik shakli"], ["There is / there are"], ["Predloglar: in, on, under, next to"]]],
  ["A1: Kundalik hayot", [["Present Simple (+)"], ["Present Simple (− ?)"], ["Kun tartibi va soat"], ["Hafta kunlari, oylar, sanalar"], ["Chastota ravishlari"], ["Ovqat: countable/uncountable"], ["Some / any / much / many"]]],
  ["A1: Hozir va qobiliyat", [["Present Continuous"], ["Present Simple vs Continuous"], ["Can / can't"], ["Kiyim va ob-havo"], ["Imperativ va yo'nalish"], ["Like / love / hate + -ing"]]],
  ["A2: O'tgan zamon", [["Was / were"], ["Past Simple: to'g'ri fe'llar"], ["Past Simple: noto'g'ri fe'llar"], ["Past Simple (− ?)"], ["Ago, last, yesterday"], ["Hikoya aytish"], ["Past Continuous"]]],
  ["A2: Taqqoslash", [["Comparative"], ["Superlative"], ["As ... as"], ["Too / enough"], ["Sifat va ravish"], ["Shahar va joylar"]]],
  ["A2: Kelasi zamon va reja", [["Going to"], ["Will"], ["Present Continuous — reja"], ["Sayohat lug'ati"], ["Telefon va xat yozish"], ["Zero/First Conditional"]]],
  ["A2–B1: Tajriba", [["Present Perfect"], ["Ever / never / just / already / yet"], ["For / since"], ["Present Perfect vs Past Simple"], ["Sog'liq va sport"], ["Phrasal verbs 1"], ["Takrorlash"]]],
  ["B1: Modal fe'llar", [["Must / have to"], ["Should / ought to"], ["May / might / could"], ["Requests & offers"], ["Ish va o'qish"], ["Phrasal verbs 2"]]],
  ["B1: Murakkab gaplar", [["Passive Voice (Present/Past)"], ["Relative clauses: who/which/that"], ["Second Conditional"], ["Reported speech"], ["Gerund vs infinitive"], ["Used to"]]],
  ["B1–B2: Yozish va nutq", [["Paragraf yozish"], ["Email (rasmiy/norasmiy)"], ["Fikr bildirish (opinion essay)"], ["Bog'lovchilar: however, although"], ["Taqdimot qilish"], ["Intervyu va suhbat"]]],
  ["B2: Imtihonga tayyorgarlik", [["Past Perfect"], ["Third Conditional"], ["Collocations"], ["Reading strategiyalari"], ["Listening strategiyalari"], ["Yakuniy takrorlash"]]],
];

export const READY = new Set(Array.from({ length: 20 }, (_, i) => i + 1)); // 1–20 // faqat tayyor darslar ochiq ko'rinadi
export const PASS = 90;                            // test o'tish foizi
export const HW_PASS = 70;                         // uyga vazifa: test ochilishi uchun
export const LEVELS = ["Starter–A1", "A2", "B1–B2"]; // bosqichga qarab daraja nishoni

let k = 0;
export const STAGES = RAW.map(([name, ls], i) => ({
  i,
  name,
  lessons: ls.map(([title, src]) => ({ n: ++k, title, src: src || "" })),
}));
export const TOTAL = k;

export const LESSONS = STAGES.flatMap((s) => s.lessons.map((l) => ({ ...l, stage: s.i })));
export const lessonInfo = (n) => LESSONS[n - 1] || null;
export const stageOf = (n) => (LESSONS[n - 1] ? LESSONS[n - 1].stage : -1);
export const pad = (n) => String(n).padStart(2, "0");
// 0–3 bosqich → Starter–A1, 4–7 → A2, 8–11 → B1–B2
export const levelOf = (stageIndex) => LEVELS[Math.min(LEVELS.length - 1, Math.floor(stageIndex / 4))];
