/**
 * Reasoning questions made by code, so practice never runs out.
 * Every generator takes a seeded random generator and returns one question with its explanation;
 * several also return a small drawing (direction path, clock, mirror image, Venn diagram, figure).
 */
import type { Question, Vis } from './types';
import { type Rng, makeRng, pick, randInt, shuffle } from './rng';

type Q = Omit<Question, 'id' | 'ch'>;
const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const letter = (i: number) => AZ[((i % 26) + 26) % 26];
const ord = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th')}`;

/** Four different options containing the answer, as strings. */
function numOpts(rng: Rng, ans: number, spread: number[] = [1, 2, 3, 4, 5, 6, 10]): { opts: string[]; ans: number } {
  const set = new Set<number>([ans]);
  let guard = 0;
  while (set.size < 4 && guard++ < 80) {
    const v = ans + pick(rng, spread) * (rng() < 0.5 ? -1 : 1);
    if (v > 0 || ans <= 0) set.add(v);
  }
  let k = 1;
  while (set.size < 4) set.add(ans + 7 * k++);
  const opts = shuffle(rng, [...set]).map(String);
  return { opts, ans: opts.indexOf(String(ans)) };
}
function strOpts(rng: Rng, ans: string, wrong: string[]): { opts: string[]; ans: number } {
  const w = shuffle(rng, [...new Set(wrong)].filter((x) => x !== ans)).slice(0, 3);
  const opts = shuffle(rng, [ans, ...w]);
  return { opts, ans: opts.indexOf(ans) };
}

/* ───────── 1. number series ───────── */
function numberSeries(rng: Rng): Q {
  const type = randInt(rng, 0, 6);
  let terms: number[] = [];
  let ruleEn = '';
  let ruleHi = '';
  const a = randInt(rng, 2, 12);
  if (type === 0) {
    const d = randInt(rng, 3, 9);
    terms = Array.from({ length: 6 }, (_, i) => a + i * d);
    ruleEn = `Add ${d} each time`;
    ruleHi = `हर बार ${d} जोड़ें`;
  } else if (type === 1) {
    const r = randInt(rng, 2, 3);
    terms = Array.from({ length: 6 }, (_, i) => a * r ** i);
    ruleEn = `Multiply by ${r} each time`;
    ruleHi = `हर बार ${r} से गुणा करें`;
  } else if (type === 2) {
    const s = randInt(rng, 2, 9);
    terms = Array.from({ length: 6 }, (_, i) => (s + i) ** 2);
    ruleEn = `Squares: ${s}², ${s + 1}², ${s + 2}² …`;
    ruleHi = `वर्ग: ${s}², ${s + 1}², ${s + 2}² …`;
  } else if (type === 3) {
    const s = randInt(rng, 1, 4);
    terms = Array.from({ length: 6 }, (_, i) => (s + i) ** 3);
    ruleEn = `Cubes: ${s}³, ${s + 1}³, ${s + 2}³ …`;
    ruleHi = `घन: ${s}³, ${s + 1}³, ${s + 2}³ …`;
  } else if (type === 4) {
    const d0 = randInt(rng, 1, 4);
    terms = [a];
    for (let i = 0; i < 5; i++) terms.push(terms[i] + d0 + i);
    ruleEn = `The difference grows by 1: +${d0}, +${d0 + 1}, +${d0 + 2} …`;
    ruleHi = `अंतर 1-1 बढ़ता है: +${d0}, +${d0 + 1}, +${d0 + 2} …`;
  } else if (type === 5) {
    const s = randInt(rng, 2, 8);
    terms = Array.from({ length: 6 }, (_, i) => (s + i) ** 2 + 1);
    ruleEn = `n² + 1, starting from n = ${s}`;
    ruleHi = `n² + 1, n = ${s} से शुरू`;
  } else {
    const b = randInt(rng, 1, 6);
    terms = [a, a + b];
    for (let i = 2; i < 6; i++) terms.push(terms[i - 1] + terms[i - 2]);
    ruleEn = 'Each term is the sum of the two terms before it';
    ruleHi = 'हर पद पिछले दो पदों का योग है';
  }
  const ans = terms[5];
  const shown = terms.slice(0, 5).join(', ');
  return { en: `Find the next number: ${shown}, ?`, hi: `अगली संख्या ज्ञात कीजिए: ${shown}, ?`, ...numOpts(rng, ans, [1, 2, 3, 5, 8, 10, 12]), exEn: `${ruleEn}. Answer: ${ans}`, exHi: `${ruleHi}। उत्तर: ${ans}` };
}

/* ───────── 2. letter series ───────── */
function letterSeries(rng: Rng): Q {
  const step = randInt(rng, 2, 5);
  const start = randInt(rng, 0, 5);
  if (rng() < 0.5) {
    const terms = Array.from({ length: 6 }, (_, i) => letter(start + i * step));
    const ans = terms[5];
    return { en: `Find the next letter: ${terms.slice(0, 5).join(', ')}, ?`, hi: `अगला अक्षर ज्ञात कीजिए: ${terms.slice(0, 5).join(', ')}, ?`, ...strOpts(rng, ans, [letter(start + 5 * step + 1), letter(start + 5 * step - 1), letter(start + 5 * step + 2), letter(start + 5 * step - 2)]), exEn: `Each letter moves ${step} places forward. Answer: ${ans}`, exHi: `हर अक्षर ${step} स्थान आगे बढ़ता है। उत्तर: ${ans}` };
  }
  // pairs from both ends: AZ, BY, CX …
  const terms = Array.from({ length: 5 }, (_, i) => letter(start + i) + letter(25 - start - i));
  const ans = terms[4];
  const k = start + 4;
  return { en: `Find the next pair: ${terms.slice(0, 4).join(', ')}, ?`, hi: `अगला जोड़ा ज्ञात कीजिए: ${terms.slice(0, 4).join(', ')}, ?`, ...strOpts(rng, ans, [letter(k) + letter(25 - k + 1), letter(k + 1) + letter(25 - k), letter(k) + letter(25 - k - 1), letter(k - 1) + letter(25 - k)]), exEn: `First letters go forward, second letters go backward. Answer: ${ans}`, exHi: `पहला अक्षर आगे बढ़ता है, दूसरा पीछे जाता है। उत्तर: ${ans}` };
}

/* ───────── 3. analogy ───────── */
function analogy(rng: Rng): Q {
  const a = randInt(rng, 2, 9);
  let b = randInt(rng, 3, 12);
  if (b === a) b += 1;
  const type = randInt(rng, 0, 2);
  const [f, en, hi] = (
    [
      [(n: number) => n * n, 'second number = square of the first', 'दूसरी संख्या = पहली का वर्ग'],
      [(n: number) => n * n * n, 'second number = cube of the first', 'दूसरी संख्या = पहली का घन'],
      [(n: number) => n * n + n, 'second number = n² + n', 'दूसरी संख्या = n² + n'],
    ] as [(n: number) => number, string, string][]
  )[type];
  const ans = f(b);
  return { en: `${a} : ${f(a)} :: ${b} : ?`, hi: `${a} : ${f(a)} :: ${b} : ?`, ...numOpts(rng, ans, [1, 2, b, b + 1, 2 * b, 10]), exEn: `Rule: ${en}. Answer: ${ans}`, exHi: `नियम: ${hi}। उत्तर: ${ans}` };
}

/* ───────── 4. odd one out ───────── */
function oddOne(rng: Rng): Q {
  const type = randInt(rng, 0, 2);
  let good: number[];
  let bad: number;
  let en: string;
  let hi: string;
  if (type === 0) {
    good = shuffle(rng, [11, 13, 17, 19, 23, 29, 31, 37, 41, 43]).slice(0, 3);
    bad = pick(rng, [21, 27, 33, 39, 49, 51]);
    en = 'The others are prime numbers';
    hi = 'बाकी सब अभाज्य संख्याएँ हैं';
  } else if (type === 1) {
    good = shuffle(rng, [16, 25, 36, 49, 64, 81, 121, 144]).slice(0, 3);
    bad = pick(rng, [48, 63, 80, 120, 50]);
    en = 'The others are perfect squares';
    hi = 'बाकी सब पूर्ण वर्ग हैं';
  } else {
    const m = pick(rng, [3, 7, 9]);
    good = shuffle(rng, [2, 3, 4, 5, 6, 7, 8]).slice(0, 3).map((k) => k * m);
    bad = pick(rng, [2, 4, 5, 8]) * m + 1;
    en = `The others are multiples of ${m}`;
    hi = `बाकी सब ${m} के गुणज हैं`;
  }
  const opts = shuffle(rng, [...good, bad]).map(String);
  return { en: 'Find the odd one out.', hi: 'विषम (बेमेल) संख्या चुनिए।', opts, ans: opts.indexOf(String(bad)), exEn: `${en}. Odd one: ${bad}`, exHi: `${hi}। विषम: ${bad}` };
}

/* ───────── 5. coding-decoding ───────── */
const WORDS = ['CAT', 'DOG', 'PEN', 'SUN', 'BOOK', 'TREE', 'FISH', 'LAMP', 'ROAD', 'MILK', 'GOLD', 'STAR', 'BIRD', 'KING', 'RAIN', 'DESK'];
const shiftWord = (w: string, k: number) => [...w].map((c) => letter(AZ.indexOf(c) + k)).join('');
function coding(rng: Rng): Q {
  const [w1, w2] = shuffle(rng, WORDS);
  const type = randInt(rng, 0, 2);
  if (type === 0) {
    const k = pick(rng, [1, 2, 3, -1, -2]);
    const ans = shiftWord(w2, k);
    return { en: `In a code, ${w1} is written as ${shiftWord(w1, k)}. How is ${w2} written?`, hi: `एक कूट भाषा में ${w1} को ${shiftWord(w1, k)} लिखा जाता है। ${w2} को कैसे लिखेंगे?`, ...strOpts(rng, ans, [shiftWord(w2, k + 1), shiftWord(w2, k - 1), shiftWord(w2, -k), [...ans].reverse().join('')]), exEn: `Each letter moves ${Math.abs(k)} place(s) ${k > 0 ? 'forward' : 'backward'}. ${w2} → ${ans}`, exHi: `हर अक्षर ${Math.abs(k)} स्थान ${k > 0 ? 'आगे' : 'पीछे'} जाता है। ${w2} → ${ans}` };
  }
  if (type === 1) {
    const rev = (w: string) => [...w].reverse().join('');
    const ans = rev(w2);
    return { en: `In a code, ${w1} is written as ${rev(w1)}. How is ${w2} written?`, hi: `एक कूट भाषा में ${w1} को ${rev(w1)} लिखा जाता है। ${w2} को कैसे लिखेंगे?`, ...strOpts(rng, ans, [shiftWord(w2, 1), w2, shiftWord(rev(w2), 1), rev(w2).slice(1) + rev(w2)[0]]), exEn: `The letters are written in reverse order. ${w2} → ${ans}`, exHi: `अक्षर उल्टे क्रम में लिखे जाते हैं। ${w2} → ${ans}` };
  }
  const sum = (w: string) => [...w].reduce((s, c) => s + AZ.indexOf(c) + 1, 0);
  const ans = sum(w2);
  return { en: `If A = 1, B = 2 … Z = 26 and ${w1} = ${sum(w1)}, then ${w2} = ?`, hi: `यदि A = 1, B = 2 … Z = 26 और ${w1} = ${sum(w1)} हो, तो ${w2} = ?`, ...numOpts(rng, ans, [1, 2, 3, 5, 10]), exEn: `Add the positions of the letters: ${[...w2].map((c) => AZ.indexOf(c) + 1).join(' + ')} = ${ans}`, exHi: `अक्षरों के स्थान जोड़ें: ${[...w2].map((c) => AZ.indexOf(c) + 1).join(' + ')} = ${ans}` };
}

/* ───────── 6. direction and distance ───────── */
const DIR: Record<string, [number, number, string, string]> = { N: [0, 1, 'north', 'उत्तर'], S: [0, -1, 'south', 'दक्षिण'], E: [1, 0, 'east', 'पूर्व'], W: [-1, 0, 'west', 'पश्चिम'] };
const TRIPLES: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]];
const NAMES: [string, string][] = [['Ravi', 'रवि'], ['Sita', 'सीता'], ['Aman', 'अमन'], ['Pooja', 'पूजा'], ['Rohit', 'रोहित'], ['Neha', 'नेहा']];
function direction(rng: Rng): Q {
  const [x, y, d] = pick(rng, TRIPLES);
  const extra = randInt(rng, 2, 6);
  const v = pick(rng, ['N', 'S']);
  const h = pick(rng, ['E', 'W']);
  const back = v === 'N' ? 'S' : 'N';
  // walk (y + extra) one way, x sideways, then come back extra: net = (x, y)
  const moves: [string, number][] = [[v, y + extra], [h, x], [back, extra]];
  const [name, nameHi] = pick(rng, NAMES);
  const en = moves.map(([m, k], i) => `${i === 0 ? 'walks' : 'then'} ${k} m ${DIR[m][2]}`).join(', ');
  const hi = moves.map(([m, k]) => `${k} मीटर ${DIR[m][3]}`).join(', फिर ');
  if (rng() < 0.6) {
    return { en: `${name} ${en}. How far is ${name} from the starting point?`, hi: `${nameHi} ${hi} चलता/चलती है। वह शुरुआती बिंदु से कितनी दूर है?`, ...(() => { const o = numOpts(rng, d, [1, 2, 3, extra, x, y]); return { opts: o.opts.map((s) => `${s} m`), ans: o.ans }; })(), exEn: `Net movement: ${y} m ${DIR[v][2]} and ${x} m ${DIR[h][2]}. Distance = √(${x}² + ${y}²) = ${d} m`, exHi: `कुल विस्थापन: ${y} मीटर ${DIR[v][3]} और ${x} मीटर ${DIR[h][3]}। दूरी = √(${x}² + ${y}²) = ${d} मीटर`, exVis: { t: 'path', moves } };
  }
  const ans = `${DIR[v][2]}-${DIR[h][2]}`;
  const ansHi = `${DIR[v][3]}-${DIR[h][3]}`;
  const all: [string, string][] = [['north-east', 'उत्तर-पूर्व'], ['north-west', 'उत्तर-पश्चिम'], ['south-east', 'दक्षिण-पूर्व'], ['south-west', 'दक्षिण-पश्चिम']];
  const opts = shuffle(rng, all.map((o) => o[0]));
  return { en: `${name} ${en}. In which direction is ${name} from the starting point?`, hi: `${nameHi} ${hi} चलता/चलती है। वह शुरुआती बिंदु से किस दिशा में है?`, opts, optsHi: opts.map((o) => all.find((p) => p[0] === o)![1]), ans: opts.indexOf(ans), exEn: `Net movement: ${y} m ${DIR[v][2]} and ${x} m ${DIR[h][2]}, so the direction is ${ans}.`, exHi: `कुल विस्थापन: ${y} मीटर ${DIR[v][3]} और ${x} मीटर ${DIR[h][3]}, इसलिए दिशा ${ansHi} है।`, exVis: { t: 'path', moves } };
}

/* ───────── 7. blood relations ───────── */
const REL: { r1: [string, string]; r2: [string, string]; ans: [string, string] }[] = [
  { r1: ['brother', 'भाई'], r2: ['mother', 'माँ'], ans: ['Maternal uncle (mama)', 'मामा'] },
  { r1: ['sister', 'बहन'], r2: ['mother', 'माँ'], ans: ['Maternal aunt (mausi)', 'मौसी'] },
  { r1: ['brother', 'भाई'], r2: ['father', 'पिता'], ans: ['Paternal uncle (chacha / tau)', 'चाचा / ताऊ'] },
  { r1: ['sister', 'बहन'], r2: ['father', 'पिता'], ans: ['Paternal aunt (bua)', 'बुआ'] },
  { r1: ['father', 'पिता'], r2: ['father', 'पिता'], ans: ['Paternal grandfather (dada)', 'दादा'] },
  { r1: ['mother', 'माँ'], r2: ['father', 'पिता'], ans: ['Paternal grandmother (dadi)', 'दादी'] },
  { r1: ['father', 'पिता'], r2: ['mother', 'माँ'], ans: ['Maternal grandfather (nana)', 'नाना'] },
  { r1: ['mother', 'माँ'], r2: ['mother', 'माँ'], ans: ['Maternal grandmother (nani)', 'नानी'] },
  { r1: ['wife', 'पत्नी'], r2: ['son', 'पुत्र'], ans: ['Daughter-in-law (bahu)', 'बहू'] },
  { r1: ['husband', 'पति'], r2: ['daughter', 'पुत्री'], ans: ['Son-in-law (damad)', 'दामाद'] },
];
function blood(rng: Rng): Q {
  const r = pick(rng, REL);
  const [A, B, C] = shuffle(rng, ['A', 'B', 'C', 'P', 'Q', 'R', 'X', 'Y']);
  const opts = shuffle(rng, [r.ans[0], ...shuffle(rng, REL.filter((o) => o.ans[0] !== r.ans[0]).map((o) => o.ans[0])).slice(0, 3)]);
  return { en: `${A} is the ${r.r1[0]} of ${B}. ${B} is the ${r.r2[0]} of ${C}. How is ${A} related to ${C}?`, hi: `${A}, ${B} का/की ${r.r1[1]} है। ${B}, ${C} का/की ${r.r2[1]} है। ${A} का ${C} से क्या संबंध है?`, opts, optsHi: opts.map((o) => REL.find((x) => x.ans[0] === o)!.ans[1]), ans: opts.indexOf(r.ans[0]), exEn: `${C}'s ${r.r2[0]} is ${B}; ${B}'s ${r.r1[0]} is ${A}. So ${A} is ${C}'s ${r.ans[0].toLowerCase()}.`, exHi: `${C} के ${r.r2[1]} = ${B}; ${B} के ${r.r1[1]} = ${A}। इसलिए ${A}, ${C} के/की ${r.ans[1]} हैं।` };
}

/* ───────── 8. ranking ───────── */
function ranking(rng: Rng): Q {
  const left = randInt(rng, 5, 20);
  const right = randInt(rng, 5, 20);
  const total = left + right - 1;
  const [name, nameHi] = pick(rng, NAMES);
  if (rng() < 0.5) {
    return { en: `In a row, ${name} is ${ord(left)} from the left and ${ord(right)} from the right. How many students are in the row?`, hi: `एक पंक्ति में ${nameHi} बाएँ से ${left}वें और दाएँ से ${right}वें स्थान पर है। पंक्ति में कुल कितने विद्यार्थी हैं?`, ...numOpts(rng, total, [1, 2, 3]), exEn: `Total = ${left} + ${right} − 1 = ${total}`, exHi: `कुल = ${left} + ${right} − 1 = ${total}` };
  }
  return { en: `In a row of ${total} students, ${name} is ${ord(left)} from the left. What is ${name}'s position from the right?`, hi: `${total} विद्यार्थियों की पंक्ति में ${nameHi} बाएँ से ${left}वें स्थान पर है। दाएँ से उसका स्थान क्या है?`, ...numOpts(rng, right, [1, 2, 3]), exEn: `Position from right = ${total} − ${left} + 1 = ${right}`, exHi: `दाएँ से स्थान = ${total} − ${left} + 1 = ${right}` };
}

/* ───────── 9. clock ───────── */
const two = (n: number) => `${n}`.padStart(2, '0');
function clock(rng: Rng): Q {
  if (rng() < 0.5) {
    const h = randInt(rng, 1, 11);
    const m = pick(rng, [0, 10, 20, 30, 40, 50]);
    const raw = Math.abs(30 * h - 5.5 * m);
    const ans = Math.min(raw, 360 - raw);
    const o = numOpts(rng, ans, [5, 10, 15, 30, 55]);
    return { en: `What is the angle between the hands of a clock at ${h}:${two(m)}?`, hi: `${h}:${two(m)} बजे घड़ी की सुइयों के बीच कितना कोण होता है?`, opts: o.opts.map((s) => `${s}°`), ans: o.ans, exEn: `Angle = |30H − 5.5M| = |${30 * h} − ${5.5 * m}| = ${raw}°${raw > 180 ? `, and 360° − ${raw}° = ${ans}°` : ''}`, exHi: `कोण = |30H − 5.5M| = |${30 * h} − ${5.5 * m}| = ${raw}°${raw > 180 ? `, और 360° − ${raw}° = ${ans}°` : ''}`, vis: { t: 'clock', h, m } };
  }
  const h = randInt(rng, 1, 10);
  const m = pick(rng, [5, 10, 15, 20, 25, 35, 40, 45, 50, 55]);
  const ah = 11 - h === 0 ? 12 : 11 - h;
  const am = 60 - m;
  const fmt = (x: number, y: number) => `${x}:${two(y)}`;
  const ans = fmt(ah, am);
  return { en: 'This is how a clock looks in a mirror. What is the real time?', hi: 'दर्पण में घड़ी ऐसी दिखती है। वास्तविक समय क्या है?', ...strOpts(rng, ans, [fmt(h, m), fmt(12 - h, am), fmt(ah, m), fmt(ah === 12 ? 1 : ah + 1, am)]), exEn: `The mirror shows ${fmt(h, m)}. Real time = 11:60 − ${fmt(h, m)} = ${ans}`, exHi: `दर्पण में ${fmt(h, m)} दिखता है। वास्तविक समय = 11:60 − ${fmt(h, m)} = ${ans}`, vis: { t: 'clock', h, m } };
}

/* ───────── 10. calendar ───────── */
const DAYS: [string, string][] = [['Sunday', 'रविवार'], ['Monday', 'सोमवार'], ['Tuesday', 'मंगलवार'], ['Wednesday', 'बुधवार'], ['Thursday', 'गुरुवार'], ['Friday', 'शुक्रवार'], ['Saturday', 'शनिवार']];
function calendar(rng: Rng): Q {
  if (rng() < 0.7) {
    const start = randInt(rng, 0, 6);
    const n = randInt(rng, 9, 100);
    const ans = DAYS[(start + n) % 7];
    const opts = shuffle(rng, [ans[0], ...shuffle(rng, DAYS.filter((d) => d[0] !== ans[0]).map((d) => d[0])).slice(0, 3)]);
    return { en: `If today is ${DAYS[start][0]}, what day will it be after ${n} days?`, hi: `यदि आज ${DAYS[start][1]} है, तो ${n} दिन बाद कौन-सा दिन होगा?`, opts, optsHi: opts.map((o) => DAYS.find((d) => d[0] === o)![1]), ans: opts.indexOf(ans[0]), exEn: `${n} ÷ 7 leaves remainder ${n % 7}. Count ${n % 7} day(s) after ${DAYS[start][0]}: ${ans[0]}`, exHi: `${n} ÷ 7 का शेषफल ${n % 7} है। ${DAYS[start][1]} के बाद ${n % 7} दिन गिनें: ${ans[1]}` };
  }
  const leap = pick(rng, [1996, 2004, 2008, 2012, 2016, 2020, 2024, 2000]);
  const not = shuffle(rng, [1900, 2100, 2002, 2010, 2018, 2022, 2026, 1998]).slice(0, 3);
  const opts = shuffle(rng, [leap, ...not]).map(String);
  return { en: 'Which of these is a leap year?', hi: 'इनमें से कौन-सा लीप वर्ष है?', opts, ans: opts.indexOf(String(leap)), exEn: `A leap year is divisible by 4; a century year must be divisible by 400. ${leap} is a leap year.`, exHi: `लीप वर्ष 4 से विभाज्य होता है; शताब्दी वर्ष 400 से विभाज्य होना चाहिए। ${leap} लीप वर्ष है।` };
}

/* ───────── 11. mirror and water images ───────── */
const IMG_WORDS = ['FLAG', 'BRICK', 'PLANET', 'RJ45', 'QUERY', 'STUDY', 'GLOBE', 'L4S', 'FORK', 'BADGE'];
function mirrorImage(rng: Rng): Q {
  const w = pick(rng, IMG_WORDS);
  const water = rng() < 0.35;
  const all: Vis[] = [
    { t: 'text', s: w, flip: 'x' },
    { t: 'text', s: w, flip: 'y' },
    { t: 'text', s: w, flip: 'none', rev: true },
    { t: 'text', s: w, flip: 'y', rev: true },
  ];
  const correct = water ? 1 : 0;
  const order = shuffle(rng, [0, 1, 2, 3]);
  return { en: water ? `Which is the water image of "${w}"?` : `Which is the mirror image of "${w}" (mirror placed on the right)?`, hi: water ? `"${w}" का जल प्रतिबिंब कौन-सा है?` : `"${w}" का दर्पण प्रतिबिंब कौन-सा है (दर्पण दाईं ओर)?`, opts: order.map((_, i) => `(${i + 1})`), optVis: order.map((k) => all[k]), ans: order.indexOf(correct), exEn: water ? 'In a water image, top and bottom are swapped but left and right stay the same.' : 'In a mirror image, left and right are swapped but top and bottom stay the same.', exHi: water ? 'जल प्रतिबिंब में ऊपर-नीचे बदलते हैं, पर बायाँ-दायाँ वही रहता है।' : 'दर्पण प्रतिबिंब में बायाँ-दायाँ बदलते हैं, पर ऊपर-नीचे वही रहता है।', vis: { t: 'text', s: w, flip: 'none' } };
}

/* ───────── 12. Venn diagrams ───────── */
type VennKind = Extract<Vis, { t: 'venn' }>['k'];
const VENN: { en: string; hi: string; k: VennKind }[] = [
  { en: 'Animals, Dogs, Cats', hi: 'पशु, कुत्ते, बिल्लियाँ', k: 'two-in-one' },
  { en: 'Fruits, Mangoes, Apples', hi: 'फल, आम, सेब', k: 'two-in-one' },
  { en: 'Country, State, District', hi: 'देश, राज्य, ज़िला', k: 'nested' },
  { en: 'Year, Month, Day', hi: 'वर्ष, महीना, दिन', k: 'nested' },
  { en: 'Doctors, Women, Mothers', hi: 'डॉक्टर, महिलाएँ, माताएँ', k: 'three-cross' },
  { en: 'Teachers, Graduates, Players', hi: 'शिक्षक, स्नातक, खिलाड़ी', k: 'three-cross' },
  { en: 'Stationery, Pens, Trees', hi: 'स्टेशनरी, पेन, पेड़', k: 'one-in-one-apart' },
  { en: 'Vehicles, Cars, Rivers', hi: 'वाहन, कारें, नदियाँ', k: 'one-in-one-apart' },
  { en: 'Students, Singers, Mountains', hi: 'विद्यार्थी, गायक, पर्वत', k: 'two-cross-apart' },
  { en: 'Doctors, Players, Chairs', hi: 'डॉक्टर, खिलाड़ी, कुर्सियाँ', k: 'two-cross-apart' },
  { en: 'Dogs, Books, Rivers', hi: 'कुत्ते, किताबें, नदियाँ', k: 'apart' },
  { en: 'Pens, Cows, Planets', hi: 'पेन, गायें, ग्रह', k: 'apart' },
];
const VENN_WHY: Record<VennKind, [string, string]> = {
  'two-in-one': ['Two separate groups, both inside the bigger group.', 'दो अलग समूह, दोनों बड़े समूह के अंदर।'],
  nested: ['Each group is completely inside the next bigger one.', 'हर समूह अगले बड़े समूह के पूरी तरह अंदर है।'],
  'three-cross': ['Some members can belong to any two or all three groups.', 'कुछ सदस्य किन्हीं दो या तीनों समूहों में हो सकते हैं।'],
  'one-in-one-apart': ['One group is inside another; the third has nothing in common.', 'एक समूह दूसरे के अंदर है; तीसरे का कोई संबंध नहीं।'],
  'two-cross-apart': ['Two groups share some members; the third has nothing in common.', 'दो समूहों के कुछ सदस्य साझा हैं; तीसरे का कोई संबंध नहीं।'],
  apart: ['The three groups have nothing in common.', 'तीनों समूहों में कुछ भी साझा नहीं।'],
};
function venn(rng: Rng): Q {
  const item = pick(rng, VENN);
  const kinds = shuffle(rng, [item.k, ...shuffle(rng, (Object.keys(VENN_WHY) as VennKind[]).filter((k) => k !== item.k)).slice(0, 3)]);
  return { en: `Which diagram best shows the relation between: ${item.en}?`, hi: `कौन-सा आरेख इनके बीच का संबंध सबसे अच्छी तरह दिखाता है: ${item.hi}?`, opts: kinds.map((_, i) => `(${i + 1})`), optVis: kinds.map((k) => ({ t: 'venn', k })), ans: kinds.indexOf(item.k), exEn: VENN_WHY[item.k][0], exHi: VENN_WHY[item.k][1], exVis: { t: 'venn', k: item.k } };
}

/* ───────── 13. counting figures ───────── */
function counting(rng: Rng): Q {
  if (rng() < 0.5) {
    const n = randInt(rng, 1, 4); // lines from the top vertex to the base
    const ans = ((n + 1) * (n + 2)) / 2;
    return { en: 'How many triangles are there in this figure?', hi: 'इस आकृति में कुल कितने त्रिभुज हैं?', ...numOpts(rng, ans, [1, 2, 3, 4]), exEn: `The base is cut into ${n + 1} parts. Triangles = ${n + 1} × ${n + 2} ÷ 2 = ${ans}`, exHi: `आधार ${n + 1} भागों में बँटा है। त्रिभुज = ${n + 1} × ${n + 2} ÷ 2 = ${ans}`, vis: { t: 'tri', n } };
  }
  const n = randInt(rng, 2, 4);
  if (rng() < 0.5) {
    const ans = (n * (n + 1) * (2 * n + 1)) / 6;
    return { en: 'How many squares (of all sizes) are there in this figure?', hi: 'इस आकृति में (हर आकार के) कुल कितने वर्ग हैं?', ...numOpts(rng, ans, [1, 2, 4, 5, n * n - ans || 3]), exEn: `For an ${n} × ${n} grid: ${Array.from({ length: n }, (_, i) => `${n - i}²`).join(' + ')} = ${ans}`, exHi: `${n} × ${n} ग्रिड के लिए: ${Array.from({ length: n }, (_, i) => `${n - i}²`).join(' + ')} = ${ans}`, vis: { t: 'grid', r: n, c: n } };
  }
  const c = n + 1;
  const ans = ((n * (n + 1)) / 2) * ((c * (c + 1)) / 2);
  return { en: 'How many rectangles (including squares) are there in this figure?', hi: 'इस आकृति में (वर्ग सहित) कुल कितने आयत हैं?', ...numOpts(rng, ans, [2, 4, 6, 10, 12]), exEn: `Rectangles = (${n} × ${n + 1} ÷ 2) × (${c} × ${c + 1} ÷ 2) = ${ans}`, exHi: `आयत = (${n} × ${n + 1} ÷ 2) × (${c} × ${c + 1} ÷ 2) = ${ans}`, vis: { t: 'grid', r: n, c } };
}

/* ───────── 14. dice and alphabet ───────── */
function diceAlpha(rng: Rng): Q {
  if (rng() < 0.4) {
    const f = randInt(rng, 1, 6);
    return { en: `On a standard dice, which number is opposite ${f}?`, hi: `एक मानक पासे पर ${f} के सामने (विपरीत) कौन-सी संख्या होती है?`, ...strOpts(rng, String(7 - f), ['1', '2', '3', '4', '5', '6'].filter((x) => x !== String(f))), exEn: `Opposite faces of a standard dice add up to 7. So ${f} is opposite ${7 - f}.`, exHi: `मानक पासे के विपरीत फलकों का योग 7 होता है। इसलिए ${f} के सामने ${7 - f} है।` };
  }
  const from = randInt(rng, 3, 10);
  const step = randInt(rng, 3, 8);
  const ans = letter(from - 1 + step);
  return { en: `In the English alphabet, which letter is ${ord(step)} to the right of the ${ord(from)} letter from the left?`, hi: `अंग्रेज़ी वर्णमाला में बाएँ से ${from}वें अक्षर के दाईं ओर ${step}वाँ अक्षर कौन-सा है?`, ...strOpts(rng, ans, [letter(from + step), letter(from + step - 2), letter(from + step + 1), letter(from - 1 - step)]), exEn: `${from} + ${step} = ${from + step}. The ${ord(from + step)} letter is ${ans}.`, exHi: `${from} + ${step} = ${from + step}। ${from + step}वाँ अक्षर ${ans} है।` };
}

export const REASON_TOPICS: { id: string; en: string; hi: string; icon: string; make: (rng: Rng) => Q }[] = [
  { id: 'series', en: 'Number series', hi: 'संख्या श्रृंखला', icon: '1·2·3', make: numberSeries },
  { id: 'letters', en: 'Letter series', hi: 'अक्षर श्रृंखला', icon: 'A·C·E', make: letterSeries },
  { id: 'analogy', en: 'Analogy', hi: 'सादृश्यता', icon: '::', make: analogy },
  { id: 'odd', en: 'Odd one out', hi: 'विषम चुनिए', icon: '≠', make: oddOne },
  { id: 'coding', en: 'Coding-decoding', hi: 'कूटलेखन-कूटवाचन', icon: '#A', make: coding },
  { id: 'direction', en: 'Direction and distance', hi: 'दिशा और दूरी', icon: '↗', make: direction },
  { id: 'blood', en: 'Blood relations', hi: 'रक्त संबंध', icon: '👪', make: blood },
  { id: 'ranking', en: 'Ranking and order', hi: 'क्रम और रैंकिंग', icon: '1st', make: ranking },
  { id: 'clock', en: 'Clock', hi: 'घड़ी', icon: '🕒', make: clock },
  { id: 'calendar', en: 'Calendar', hi: 'कैलेंडर', icon: '📅', make: calendar },
  { id: 'mirror', en: 'Mirror and water images', hi: 'दर्पण और जल प्रतिबिंब', icon: '🪞', make: mirrorImage },
  { id: 'venn', en: 'Venn diagrams', hi: 'वेन आरेख', icon: '◎', make: venn },
  { id: 'counting', en: 'Counting figures', hi: 'आकृतियों की गिनती', icon: '△', make: counting },
  { id: 'dice', en: 'Dice and alphabet', hi: 'पासा और वर्णमाला', icon: '⚄', make: diceAlpha },
];

export function reasoningQ(rng: Rng, topicIds?: string[]): Question {
  const pool = topicIds?.length ? REASON_TOPICS.filter((t) => topicIds.includes(t.id)) : REASON_TOPICS;
  return { id: '', ch: 'reason', ...pick(rng, pool).make(rng) };
}

export function buildReasoningQuiz(n: number, seed: number, topicIds?: string[]): Question[] {
  const rng = makeRng(seed);
  const out: Question[] = [];
  const seen = new Set<string>();
  let guard = 0;
  while (out.length < n && guard++ < n * 30) {
    const q = reasoningQ(rng, topicIds);
    if (q.ans < 0 || new Set(q.opts).size !== q.opts.length) continue;
    const sig = q.en + (q.vis ? JSON.stringify(q.vis) : '');
    if (seen.has(sig) && guard < n * 20) continue;
    seen.add(sig);
    out.push({ ...q, id: `q${out.length}` });
  }
  return out;
}
