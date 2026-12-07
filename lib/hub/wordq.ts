/**
 * Arithmetic word problems made by code, in the style of competitive-exam papers.
 * Every question is original: numbers are picked so the answer is clean, and the explanation shows the steps.
 * Each generator also returns `val`, the correct number, so tests can check it against a hand calculation.
 */
import type { Question } from './types';
import { fmtNum } from './expr';
import { type Rng, makeRng, pick, randInt, shuffle } from './rng';

export type WQ = Omit<Question, 'id' | 'ch'> & { val: number };

/** Four different options around the answer. `u` is a unit put after each number. */
function opts(rng: Rng, ans: number, u = '', uHi = u): { opts: string[]; optsHi: string[]; ans: number } {
  const set = new Set<number>([ans]);
  const step = ans >= 1000 ? Math.max(10, Math.round(ans / 20 / 10) * 10) : ans >= 100 ? 5 : Number.isInteger(ans) ? 1 : 0.5;
  const cands = [ans * 1.1, ans * 0.9, ans * 1.2, ans * 0.8, ans + step, ans - step, ans + 2 * step, ans - 2 * step, ans * 1.25, ans * 0.75, ans + 3 * step, ans * 2, ans / 2];
  for (const c of shuffle(rng, cands)) {
    if (set.size >= 4) break;
    const v = Math.round(c * 100) / 100;
    if (v > 0 && fmtNum(v) !== fmtNum(ans) && ![...set].some((x) => fmtNum(x) === fmtNum(v))) set.add(v);
  }
  let k = 4;
  while (set.size < 4) set.add(ans + step * k++);
  const order = shuffle(rng, [...set]);
  const f = (v: number, unit: string) => `${fmtNum(v)}${unit ? ` ${unit}` : ''}`.replace('−', '-');
  return { opts: order.map((v) => f(v, u)), optsHi: order.map((v) => f(v, uHi)), ans: order.indexOf(ans) };
}

const q = (rng: Rng, en: string, hi: string, val: number, exEn: string, exHi: string, u = '', uHi = u): WQ => ({ en, hi, val, exEn, exHi, ...opts(rng, val, u, uHi) });
const n = fmtNum;

/* ───────── generators ───────── */

function percentage(rng: Rng): WQ {
  const k = randInt(rng, 0, 2);
  if (k === 0) {
    const p = pick(rng, [5, 10, 12, 15, 20, 25, 30, 40, 60, 75]);
    const N = pick(rng, [200, 300, 400, 500, 600, 800, 1200, 1500]);
    const a = (p * N) / 100;
    return q(rng, `What is ${p}% of ${N}?`, `${N} का ${p}% कितना है?`, a, `${p}% of ${N} = ${p} × ${N} ÷ 100 = ${n(a)}.`, `${N} का ${p}% = ${p} × ${N} ÷ 100 = ${n(a)}।`);
  }
  if (k === 1) {
    const p = pick(rng, [10, 20, 25, 50]);
    const x = pick(rng, [200, 400, 600, 800, 1000, 1200]);
    const m = x + (x * p) / 100;
    return q(rng, `A number becomes ${n(m)} when it is increased by ${p}%. Find the number.`, `एक संख्या ${p}% बढ़ाने पर ${n(m)} हो जाती है। संख्या ज्ञात कीजिए।`, x, `Number × ${100 + p}/100 = ${n(m)}, so number = ${n(m)} × 100 ÷ ${100 + p} = ${x}.`, `संख्या × ${100 + p}/100 = ${n(m)}, अतः संख्या = ${n(m)} × 100 ÷ ${100 + p} = ${x}।`);
  }
  const [p, a] = pick(rng, [[25, 20], [100, 50], [150, 60], [300, 75], [400, 80]] as const);
  return q(rng, `The price of sugar rises by ${p}%. By what percent must a family cut its use so that the spending stays the same?`, `चीनी का मूल्य ${p}% बढ़ जाता है। खर्च समान रखने के लिए परिवार को खपत कितने प्रतिशत घटानी होगी?`, a, `Cut = p ÷ (100 + p) × 100 = ${p} ÷ ${100 + p} × 100 = ${a}%.`, `कमी = p ÷ (100 + p) × 100 = ${p} ÷ ${100 + p} × 100 = ${a}%।`, '%');
}

function profit(rng: Rng): WQ {
  const k = randInt(rng, 0, 2);
  const cp = pick(rng, [200, 400, 500, 800, 1200, 1500, 2000]);
  const p = pick(rng, [5, 10, 15, 20, 25]);
  const sp = cp + (cp * p) / 100;
  if (k === 0) return q(rng, `An article bought for ₹${cp} is sold at a profit of ${p}%. Find the selling price.`, `₹${cp} में खरीदी गई वस्तु ${p}% लाभ पर बेची जाती है। विक्रय मूल्य ज्ञात कीजिए।`, sp, `SP = CP × (100 + P) ÷ 100 = ${cp} × ${100 + p} ÷ 100 = ₹${n(sp)}.`, `विक्रय मूल्य = क्रय मूल्य × (100 + लाभ%) ÷ 100 = ${cp} × ${100 + p} ÷ 100 = ₹${n(sp)}।`);
  if (k === 1) return q(rng, `An article bought for ₹${cp} is sold for ₹${n(sp)}. Find the profit percent.`, `₹${cp} में खरीदी गई वस्तु ₹${n(sp)} में बेची जाती है। लाभ प्रतिशत ज्ञात कीजिए।`, p, `Profit = ${n(sp)} − ${cp} = ${n(sp - cp)}. Profit% = ${n(sp - cp)} ÷ ${cp} × 100 = ${p}%.`, `लाभ = ${n(sp)} − ${cp} = ${n(sp - cp)}। लाभ% = ${n(sp - cp)} ÷ ${cp} × 100 = ${p}%।`, '%');
  return q(rng, `By selling an article for ₹${n(sp)}, a shopkeeper gains ${p}%. Find the cost price.`, `एक वस्तु ₹${n(sp)} में बेचने पर दुकानदार को ${p}% लाभ होता है। क्रय मूल्य ज्ञात कीजिए।`, cp, `CP = SP × 100 ÷ (100 + P) = ${n(sp)} × 100 ÷ ${100 + p} = ₹${cp}.`, `क्रय मूल्य = विक्रय मूल्य × 100 ÷ (100 + लाभ%) = ${n(sp)} × 100 ÷ ${100 + p} = ₹${cp}।`);
}

function discount(rng: Rng): WQ {
  if (rng() < 0.5) {
    const mp = pick(rng, [400, 500, 800, 1000, 1200, 2000, 2500]);
    const d = pick(rng, [5, 10, 15, 20, 25, 30]);
    const sp = mp - (mp * d) / 100;
    return q(rng, `The marked price of a shirt is ₹${mp}. It is sold at a discount of ${d}%. Find the selling price.`, `एक कमीज़ का अंकित मूल्य ₹${mp} है। उसे ${d}% छूट पर बेचा जाता है। विक्रय मूल्य ज्ञात कीजिए।`, sp, `SP = MP × (100 − D) ÷ 100 = ${mp} × ${100 - d} ÷ 100 = ₹${n(sp)}.`, `विक्रय मूल्य = अंकित मूल्य × (100 − छूट%) ÷ 100 = ${mp} × ${100 - d} ÷ 100 = ₹${n(sp)}।`);
  }
  const a = pick(rng, [10, 20, 25, 30]);
  const b = pick(rng, [10, 20]);
  const e = a + b - (a * b) / 100;
  return q(rng, `Two successive discounts of ${a}% and ${b}% are equal to a single discount of how much percent?`, `${a}% और ${b}% की दो क्रमिक छूट, कितने प्रतिशत की एक छूट के बराबर हैं?`, e, `Single discount = a + b − ab/100 = ${a} + ${b} − ${n((a * b) / 100)} = ${n(e)}%.`, `एकल छूट = a + b − ab/100 = ${a} + ${b} − ${n((a * b) / 100)} = ${n(e)}%।`, '%');
}

function simpleInterest(rng: Rng): WQ {
  const P = pick(rng, [1000, 2000, 2500, 4000, 5000, 8000]);
  const R = pick(rng, [4, 5, 6, 8, 10, 12]);
  const T = pick(rng, [2, 3, 4, 5]);
  const si = (P * R * T) / 100;
  if (rng() < 0.6) return q(rng, `Find the simple interest on ₹${P} at ${R}% per year for ${T} years.`, `₹${P} पर ${R}% वार्षिक दर से ${T} वर्ष का साधारण ब्याज ज्ञात कीजिए।`, si, `SI = P × R × T ÷ 100 = ${P} × ${R} × ${T} ÷ 100 = ₹${n(si)}.`, `साधारण ब्याज = P × R × T ÷ 100 = ${P} × ${R} × ${T} ÷ 100 = ₹${n(si)}।`);
  return q(rng, `At what rate percent per year will ₹${P} earn a simple interest of ₹${n(si)} in ${T} years?`, `किस वार्षिक दर से ₹${P} पर ${T} वर्ष में ₹${n(si)} साधारण ब्याज मिलेगा?`, R, `R = SI × 100 ÷ (P × T) = ${n(si)} × 100 ÷ (${P} × ${T}) = ${R}%.`, `दर = ब्याज × 100 ÷ (P × T) = ${n(si)} × 100 ÷ (${P} × ${T}) = ${R}%।`, '%');
}

function compoundInterest(rng: Rng): WQ {
  const P = pick(rng, [2000, 4000, 8000, 10000, 12000, 20000]);
  const R = pick(rng, [5, 10, 20]);
  const diff = (P * R * R) / 10000;
  const ci = (P * (100 + R) * (100 + R)) / 10000 - P;
  if (rng() < 0.5) return q(rng, `Find the compound interest on ₹${P} at ${R}% per year for 2 years, compounded yearly.`, `₹${P} पर ${R}% वार्षिक दर से 2 वर्ष का चक्रवृद्धि ब्याज (वार्षिक संयोजन) ज्ञात कीजिए।`, ci, `Amount = P × (1 + R/100)² = ${P} × (${100 + R}/100)² = ₹${n(P + ci)}. CI = ${n(P + ci)} − ${P} = ₹${n(ci)}.`, `मिश्रधन = P × (1 + R/100)² = ${P} × (${100 + R}/100)² = ₹${n(P + ci)}। चक्रवृद्धि ब्याज = ${n(P + ci)} − ${P} = ₹${n(ci)}।`);
  return q(rng, `Find the difference between compound interest and simple interest on ₹${P} at ${R}% per year for 2 years.`, `₹${P} पर ${R}% वार्षिक दर से 2 वर्ष के चक्रवृद्धि और साधारण ब्याज का अंतर ज्ञात कीजिए।`, diff, `For 2 years, difference = P × (R/100)² = ${P} × (${R}/100)² = ₹${n(diff)}.`, `2 वर्ष के लिए अंतर = P × (R/100)² = ${P} × (${R}/100)² = ₹${n(diff)}।`);
}

function ratio(rng: Rng): WQ {
  const [a, b] = pick(rng, [[2, 3], [3, 5], [4, 5], [3, 7], [5, 7], [1, 4], [2, 7]] as const);
  const k = pick(rng, [20, 30, 40, 50, 60, 100]);
  const total = (a + b) * k;
  return q(rng, `₹${total} is divided between A and B in the ratio ${a} : ${b}. Find B's share.`, `₹${total} को A और B में ${a} : ${b} के अनुपात में बाँटा जाता है। B का हिस्सा ज्ञात कीजिए।`, b * k, `Total parts = ${a} + ${b} = ${a + b}. One part = ${total} ÷ ${a + b} = ${k}. B's share = ${b} × ${k} = ₹${b * k}.`, `कुल भाग = ${a} + ${b} = ${a + b}। एक भाग = ${total} ÷ ${a + b} = ${k}। B का हिस्सा = ${b} × ${k} = ₹${b * k}।`);
}

function average(rng: Rng): WQ {
  const cnt = pick(rng, [4, 5, 6, 8, 9]);
  const A = randInt(rng, 20, 50);
  const B = A + pick(rng, [1, 2, 3]);
  const x = B * (cnt + 1) - A * cnt;
  return q(rng, `The average of ${cnt} numbers is ${A}. When one more number is included, the average becomes ${B}. Find the new number.`, `${cnt} संख्याओं का औसत ${A} है। एक और संख्या शामिल करने पर औसत ${B} हो जाता है। नई संख्या ज्ञात कीजिए।`, x, `Old total = ${cnt} × ${A} = ${cnt * A}. New total = ${cnt + 1} × ${B} = ${(cnt + 1) * B}. New number = ${(cnt + 1) * B} − ${cnt * A} = ${x}.`, `पुराना योग = ${cnt} × ${A} = ${cnt * A}। नया योग = ${cnt + 1} × ${B} = ${(cnt + 1) * B}। नई संख्या = ${(cnt + 1) * B} − ${cnt * A} = ${x}।`);
}

function ages(rng: Rng): WQ {
  const k = pick(rng, [3, 4, 5]);
  const son = randInt(rng, 6, 12);
  const y = pick(rng, [4, 5, 6, 10]);
  const S = (k + 1) * son + 2 * y;
  return q(rng, `A father is ${k} times as old as his son. After ${y} years, the sum of their ages will be ${S} years. Find the son's present age.`, `एक पिता की आयु अपने पुत्र की आयु की ${k} गुनी है। ${y} वर्ष बाद उनकी आयु का योग ${S} वर्ष होगा। पुत्र की वर्तमान आयु ज्ञात कीजिए।`, son, `Let the son be x. Then (x + ${y}) + (${k}x + ${y}) = ${S}, so ${k + 1}x = ${S - 2 * y} and x = ${son} years.`, `माना पुत्र की आयु x है। तब (x + ${y}) + (${k}x + ${y}) = ${S}, अतः ${k + 1}x = ${S - 2 * y} और x = ${son} वर्ष।`, 'years', 'वर्ष');
}

const PAIRS = [[10, 15, 6], [12, 24, 8], [20, 30, 12], [6, 12, 4], [15, 30, 10], [20, 5, 4], [18, 9, 6], [24, 8, 6], [30, 6, 5], [10, 40, 8], [12, 4, 3]] as const;

function work(rng: Rng): WQ {
  const [a, b, t] = pick(rng, PAIRS);
  if (rng() < 0.6) return q(rng, `A can finish a work in ${a} days and B in ${b} days. In how many days will they finish it together?`, `A एक काम ${a} दिन में और B ${b} दिन में पूरा कर सकता है। दोनों मिलकर कितने दिन में पूरा करेंगे?`, t, `Together = (a × b) ÷ (a + b) = (${a} × ${b}) ÷ ${a + b} = ${t} days.`, `मिलकर = (a × b) ÷ (a + b) = (${a} × ${b}) ÷ ${a + b} = ${t} दिन।`, 'days', 'दिन');
  return q(rng, `A and B together finish a work in ${t} days. A alone can finish it in ${a} days. In how many days can B alone finish it?`, `A और B मिलकर एक काम ${t} दिन में पूरा करते हैं। A अकेला उसे ${a} दिन में कर सकता है। B अकेला कितने दिन में करेगा?`, b, `B's one-day work = 1/${t} − 1/${a} = 1/${b}. So B takes ${b} days.`, `B का एक दिन का काम = 1/${t} − 1/${a} = 1/${b}। अतः B को ${b} दिन लगेंगे।`, 'days', 'दिन');
}

function pipes(rng: Rng): WQ {
  if (rng() < 0.5) {
    const [a, b, t] = pick(rng, PAIRS);
    return q(rng, `Pipe A fills a tank in ${a} hours and pipe B in ${b} hours. If both are opened together, in how many hours will the tank be full?`, `पाइप A एक टंकी को ${a} घंटे में और पाइप B ${b} घंटे में भरता है। दोनों एक साथ खोलने पर टंकी कितने घंटे में भरेगी?`, t, `Together = (a × b) ÷ (a + b) = (${a} × ${b}) ÷ ${a + b} = ${t} hours.`, `मिलकर = (a × b) ÷ (a + b) = (${a} × ${b}) ÷ ${a + b} = ${t} घंटे।`, 'hours', 'घंटे');
  }
  const [a, b, t] = pick(rng, [[6, 12, 12], [10, 15, 30], [8, 24, 12], [12, 36, 18], [4, 12, 6]] as const);
  return q(rng, `A pipe fills a tank in ${a} hours, but a leak can empty the full tank in ${b} hours. With the leak, in how many hours will the tank be full?`, `एक पाइप टंकी को ${a} घंटे में भरता है, लेकिन एक रिसाव भरी टंकी को ${b} घंटे में खाली कर देता है। रिसाव के साथ टंकी कितने घंटे में भरेगी?`, t, `Net work in one hour = 1/${a} − 1/${b} = 1/${t}. So the tank fills in ${t} hours.`, `एक घंटे का शुद्ध काम = 1/${a} − 1/${b} = 1/${t}। अतः टंकी ${t} घंटे में भरेगी।`, 'hours', 'घंटे');
}

function speed(rng: Rng): WQ {
  const k = randInt(rng, 0, 2);
  if (k === 0) {
    const s = pick(rng, [18, 36, 54, 72, 90, 108]);
    return q(rng, `Change ${s} km/h into metres per second.`, `${s} किमी/घंटा को मीटर/सेकंड में बदलिए।`, (s * 5) / 18, `Multiply by 5/18: ${s} × 5 ÷ 18 = ${(s * 5) / 18} m/s.`, `5/18 से गुणा करें: ${s} × 5 ÷ 18 = ${(s * 5) / 18} मी/से।`, 'm/s', 'मी/से');
  }
  if (k === 1) {
    const [a, b, v] = pick(rng, [[40, 60, 48], [30, 60, 40], [20, 30, 24], [60, 120, 80], [45, 90, 60]] as const);
    return q(rng, `A man goes to his office at ${a} km/h and returns by the same road at ${b} km/h. Find his average speed for the whole journey.`, `एक व्यक्ति ${a} किमी/घंटा की चाल से कार्यालय जाता है और उसी रास्ते से ${b} किमी/घंटा की चाल से लौटता है। पूरी यात्रा की औसत चाल ज्ञात कीजिए।`, v, `For equal distances, average speed = 2ab ÷ (a + b) = 2 × ${a} × ${b} ÷ ${a + b} = ${v} km/h.`, `समान दूरी के लिए औसत चाल = 2ab ÷ (a + b) = 2 × ${a} × ${b} ÷ ${a + b} = ${v} किमी/घंटा।`, 'km/h', 'किमी/घंटा');
  }
  const s = pick(rng, [40, 45, 50, 60, 75]);
  const t = pick(rng, [2, 3, 4, 5]);
  return q(rng, `A car covers ${s * t} km in ${t} hours. Find its speed.`, `एक कार ${t} घंटे में ${s * t} किमी चलती है। उसकी चाल ज्ञात कीजिए।`, s, `Speed = distance ÷ time = ${s * t} ÷ ${t} = ${s} km/h.`, `चाल = दूरी ÷ समय = ${s * t} ÷ ${t} = ${s} किमी/घंटा।`, 'km/h', 'किमी/घंटा');
}

function trains(rng: Rng): WQ {
  const v = pick(rng, [10, 15, 20, 25, 30]);
  const kmh = (v * 18) / 5;
  if (rng() < 0.5) {
    const t = pick(rng, [6, 8, 10, 12, 15]);
    return q(rng, `A train running at ${kmh} km/h crosses a pole in ${t} seconds. Find the length of the train.`, `${kmh} किमी/घंटा की चाल से चल रही एक रेलगाड़ी एक खंभे को ${t} सेकंड में पार करती है। रेलगाड़ी की लंबाई ज्ञात कीजिए।`, v * t, `Speed = ${kmh} × 5/18 = ${v} m/s. Length = speed × time = ${v} × ${t} = ${v * t} m.`, `चाल = ${kmh} × 5/18 = ${v} मी/से। लंबाई = चाल × समय = ${v} × ${t} = ${v * t} मी।`, 'm', 'मी');
  }
  const t = pick(rng, [12, 15, 18, 20, 24]);
  const total = v * t;
  const L = Math.round((total * pick(rng, [0.4, 0.5, 0.6])) / 10) * 10;
  const P = total - L;
  return q(rng, `A train ${L} m long runs at ${kmh} km/h. In how many seconds will it cross a platform ${P} m long?`, `${L} मी लंबी एक रेलगाड़ी ${kmh} किमी/घंटा की चाल से चल रही है। वह ${P} मी लंबे प्लेटफ़ॉर्म को कितने सेकंड में पार करेगी?`, t, `Speed = ${kmh} × 5/18 = ${v} m/s. Distance = ${L} + ${P} = ${total} m. Time = ${total} ÷ ${v} = ${t} seconds.`, `चाल = ${kmh} × 5/18 = ${v} मी/से। दूरी = ${L} + ${P} = ${total} मी। समय = ${total} ÷ ${v} = ${t} सेकंड।`, 'seconds', 'सेकंड');
}

function boats(rng: Rng): WQ {
  const s = pick(rng, [2, 3, 4, 5]);
  const b = s + pick(rng, [4, 6, 8, 10, 12]);
  const d = b + s;
  const u = b - s;
  const k = randInt(rng, 0, 2);
  if (k === 0) return q(rng, `A boat goes ${d} km/h downstream and ${u} km/h upstream. Find the speed of the boat in still water.`, `एक नाव धारा के साथ ${d} किमी/घंटा और धारा के विपरीत ${u} किमी/घंटा चलती है। शांत जल में नाव की चाल ज्ञात कीजिए।`, b, `Boat speed = (downstream + upstream) ÷ 2 = (${d} + ${u}) ÷ 2 = ${b} km/h.`, `नाव की चाल = (धारा के साथ + धारा के विपरीत) ÷ 2 = (${d} + ${u}) ÷ 2 = ${b} किमी/घंटा।`, 'km/h', 'किमी/घंटा');
  if (k === 1) return q(rng, `A boat goes ${d} km/h downstream and ${u} km/h upstream. Find the speed of the stream.`, `एक नाव धारा के साथ ${d} किमी/घंटा और धारा के विपरीत ${u} किमी/घंटा चलती है। धारा की चाल ज्ञात कीजिए।`, s, `Stream speed = (downstream − upstream) ÷ 2 = (${d} − ${u}) ÷ 2 = ${s} km/h.`, `धारा की चाल = (धारा के साथ − धारा के विपरीत) ÷ 2 = (${d} − ${u}) ÷ 2 = ${s} किमी/घंटा।`, 'km/h', 'किमी/घंटा');
  const t = pick(rng, [2, 3, 4]);
  return q(rng, `A boat's speed in still water is ${b} km/h and the stream flows at ${s} km/h. How far will the boat go downstream in ${t} hours?`, `शांत जल में एक नाव की चाल ${b} किमी/घंटा है और धारा की चाल ${s} किमी/घंटा है। नाव ${t} घंटे में धारा के साथ कितनी दूर जाएगी?`, d * t, `Downstream speed = ${b} + ${s} = ${d} km/h. Distance = ${d} × ${t} = ${d * t} km.`, `धारा के साथ चाल = ${b} + ${s} = ${d} किमी/घंटा। दूरी = ${d} × ${t} = ${d * t} किमी।`, 'km', 'किमी');
}

function mixture(rng: Rng): WQ {
  const [a, b] = pick(rng, [[2, 1], [3, 1], [3, 2], [4, 1], [5, 3], [7, 3]] as const);
  const k = pick(rng, [4, 5, 6, 8, 10]);
  const total = (a + b) * k;
  const add = (a - b) * k;
  return q(rng, `A ${total}-litre mixture has milk and water in the ratio ${a} : ${b}. How much water must be added to make the ratio 1 : 1?`, `${total} लीटर मिश्रण में दूध और पानी का अनुपात ${a} : ${b} है। अनुपात 1 : 1 करने के लिए कितना पानी मिलाना होगा?`, add, `Milk = ${a * k} L, water = ${b * k} L. For 1 : 1 the water must also be ${a * k} L, so add ${a * k} − ${b * k} = ${add} L.`, `दूध = ${a * k} ली, पानी = ${b * k} ली। 1 : 1 के लिए पानी भी ${a * k} ली होना चाहिए, अतः ${a * k} − ${b * k} = ${add} ली मिलाएँ।`, 'L', 'ली');
}

function lcmHcf(rng: Rng): WQ {
  const h = pick(rng, [3, 4, 5, 6, 8, 12]);
  const [x, y] = pick(rng, [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 7]] as const);
  const A = h * x;
  const B = h * y;
  const l = h * x * y;
  if (rng() < 0.5) return q(rng, `The HCF of two numbers is ${h} and their LCM is ${l}. If one number is ${A}, find the other.`, `दो संख्याओं का म.स. ${h} और ल.स. ${l} है। यदि एक संख्या ${A} है, तो दूसरी ज्ञात कीजिए।`, B, `Product of two numbers = HCF × LCM. Other number = ${h} × ${l} ÷ ${A} = ${B}.`, `दो संख्याओं का गुणनफल = म.स. × ल.स.। दूसरी संख्या = ${h} × ${l} ÷ ${A} = ${B}।`);
  return q(rng, `Find the LCM of ${A} and ${B}.`, `${A} और ${B} का ल.स. ज्ञात कीजिए।`, l, `HCF of ${A} and ${B} is ${h}. LCM = ${A} × ${B} ÷ ${h} = ${l}.`, `${A} और ${B} का म.स. ${h} है। ल.स. = ${A} × ${B} ÷ ${h} = ${l}।`);
}

export const WORD_TOPICS: { id: string; en: string; hi: string; icon: string; make: (rng: Rng) => WQ }[] = [
  { id: 'pct', en: 'Percentage', hi: 'प्रतिशत', icon: '%', make: percentage },
  { id: 'pl', en: 'Profit and loss', hi: 'लाभ और हानि', icon: '₹↑', make: profit },
  { id: 'disc', en: 'Discount', hi: 'छूट', icon: '−%', make: discount },
  { id: 'si', en: 'Simple interest', hi: 'साधारण ब्याज', icon: 'SI', make: simpleInterest },
  { id: 'ci', en: 'Compound interest', hi: 'चक्रवृद्धि ब्याज', icon: 'CI', make: compoundInterest },
  { id: 'ratio', en: 'Ratio and proportion', hi: 'अनुपात और समानुपात', icon: 'a:b', make: ratio },
  { id: 'avg', en: 'Average', hi: 'औसत', icon: 'x̄', make: average },
  { id: 'age', en: 'Ages', hi: 'आयु', icon: '👪', make: ages },
  { id: 'work', en: 'Time and work', hi: 'समय और कार्य', icon: '⚒', make: work },
  { id: 'pipe', en: 'Pipes and cisterns', hi: 'पाइप और टंकी', icon: '🚰', make: pipes },
  { id: 'speed', en: 'Speed, time and distance', hi: 'चाल, समय और दूरी', icon: 'km', make: speed },
  { id: 'train', en: 'Trains', hi: 'रेलगाड़ी', icon: '🚆', make: trains },
  { id: 'boat', en: 'Boats and streams', hi: 'नाव और धारा', icon: '⛵', make: boats },
  { id: 'mix', en: 'Mixtures', hi: 'मिश्रण', icon: '🥛', make: mixture },
  { id: 'lcm', en: 'LCM and HCF', hi: 'ल.स. और म.स.', icon: 'LCM', make: lcmHcf },
];

/** Topic chapter ids look like "w:pct", so results can be grouped by topic. */
export function buildWordQuiz(count: number, seed: number, topicIds?: string[]): Question[] {
  const rng = makeRng(seed);
  const pool = topicIds?.length ? WORD_TOPICS.filter((t) => topicIds.includes(t.id)) : WORD_TOPICS;
  const out: Question[] = [];
  const seen = new Set<string>();
  let guard = 0;
  while (out.length < count && guard++ < count * 30) {
    const t = pool[(out.length + Math.floor(rng() * pool.length)) % pool.length];
    const { val: _val, ...rest } = t.make(rng);
    void _val;
    if (seen.has(rest.en)) continue;
    seen.add(rest.en);
    out.push({ ...rest, id: `q${out.length}`, ch: `w:${t.id}` });
  }
  return out;
}
