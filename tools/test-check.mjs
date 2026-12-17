// checkAns uchun test: node tools/test-check.mjs
import { checkAns } from "../check.js";

// [berilgan, qabul qilinadigan, kutilgan natija, (savol)]
const cases = [
  // katta-kichik harf, bo'shliq, tinish belgilari
  ["he goes", "He goes.", true],
  ["  HE   GOES  ", "He goes.", true],
  ["He goes!", "he goes", true],
  ["Is she a doctor", "Is she a doctor?", true],
  // apostroflar
  ["I don’t know", "I don't know", true],
  ["I donʻt know", "I don't know", true],
  ["I don`t know", "I don't know", true],
  // qisqartmalar
  ["I do not like tea", "I don't like tea", true],
  ["She does not work", "She doesn't work.", true],
  ["It is not big", "It isn't big", true],
  ["They are not here", "They aren't here", true],
  ["I am a student", "I'm a student", true],
  ["It's cold", "It is cold", true],
  ["I can't swim", "I cannot swim", true],
  ["I can not swim", "I can't swim", true],
  ["We won't go", "We will not go", true],
  ["I have finished", "I've finished", true],
  ["She has got a cat", "She's got a cat", true],
  ["She is happy", "She's happy", true],
  ["They're students", "They are students", true],
  ["He did not come", "He didn't come", true],
  ["We have not seen it", "We haven't seen it", true],
  ["You wouldn't, shouldn't, couldn't", "You would not should not could not", true],
  ["Yes, I do", "Yes, I do.", true],
  ["No, she doesn't", "No, she does not", true],
  ["Yes, I'm.", "Yes, I am.", false],
  ["Yes, she's", "Yes, she is", false],
  ["No, she isn't", "No, she is not", true],
  ["I amn't hungry", "I am not hungry", false],
  ["I'm hungry", "I am hungry", true],
  ["I dont know", "I don't know", true],
  // raqam va so'z
  ["5", "five", true],
  ["five", "5", true],
  ["21", "twenty-one", true],
  ["twenty one", "twenty-one", true],
  ["twenty-one", "21", true],
  ["100", "one hundred", true],
  ["a hundred", "100", true],
  ["one hundred and five", "105", true],
  ["the 1st of May", "the first of May", true],
  ["'m thinking", "am thinking", true],
  ["'s cooking", "is cooking", true],
  ["'s got", "has got", true],
  ["’re playing", "are playing", true],
  ["'m thinking", "is thinking", false],
  ["'s cooking", "are cooking", false],
  ["the 22nd of May", "the twenty-second of May", true],
  ["the 22th of May", "the twenty-second of May", false],
  ["3th", "third", false],
  ["12nd", "twelfth", false],
  ["12th", "twelfth", true],
  ["the 11th", "the eleventh", true],
  ["the 11st", "the eleventh", false],
  ["21st", "twenty-first", true],
  ["99th", "ninety-ninth", true],
  ["I am 12 years old", "I'm twelve years old", true],
  ["071 385", "071385", true],
  ["071-38-50", "0713850", true],
  ["71385", "071385", false],
  ["071", "71", false],
  ["What colour is it", "What color is it?", true],
  ["a grey cat", "a gray cat", true],
  ["a green cat", "a gray cat", false],
  // bir nechta variant
  ["Hi", ["Hello", "Hi"], true],
  ["Good morning", ["Hello", "Hi"], false],
  // ro'yxatlar
  ["a; b; c", "a;b;c", true],
  ["a, b, c", "a;b;c", true],
  ["a b c", "a;b;c", true],
  ["c, a, b", "a;b;c", true, { any: true }],
  ["c, a, b", "a;b;c", false],
  ["am, is, are", "am;is;are", true],
  ["is, am, are", "am;is;are", false],
  ["red, blue", "red;blue;green", false],
  // so'z tartibi (aniq tartib)
  ["Where are you from", "Where are you from?", true],
  ["Where you are from", "Where are you from?", false],
  // ha / yo'q
  ["ha", "yes", true],
  ["yo'q", "no", true],
  ["yoq", "No", true],
  ["yes", "no", false],
  // noto'g'ri javoblar hech qachon to'g'ri emas
  ["go", "went", false],
  ["went", "go", false],
  ["he go", "he goes", false],
  ["its", "it's", false],
  ["It is her's", "It is hers", false],
  ["It is theirs", "It is theirs.", true],
  ["it's", "its", false],
  ["a apple", "an apple", false],
  ["is", "are", false],
  ["", "are", false],
  ["   ", "are", false],
  ["six", "5", false],
  ["twenty two", "21", false],
  ["I am student", "I am a student", false],
  ["She don't work", "She doesn't work", false],
  // o'zbekcha tarjima
  ["Men talabaman", "Men talabaman.", true],
  ["O'qituvchi", "Oʻqituvchi", true],
];

let fail = 0;
for (const [g, a, exp, q] of cases) {
  const got = checkAns(g, a, q);
  if (got !== exp) { fail++; console.log("XATO:", JSON.stringify(g), "vs", JSON.stringify(a), "kutilgan", exp, "olindi", got); }
}
console.log(`${cases.length} ta holat, ${fail} ta xato`);
process.exit(fail ? 1 : 0);
