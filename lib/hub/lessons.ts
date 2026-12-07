/** Short mental-maths lessons. Each one teaches a trick in a few steps, then gives a five-question drill. */
import type { Question } from './types';
import { type Rng, makeRng, pick, randInt, shuffle } from './rng';

type T = [en: string, hi: string];
export interface Lesson {
  id: string;
  title: T;
  steps: T[];
  example: T;
  make: (rng: Rng) => { en: string; hi: string; val: number; exEn: string; exHi: string };
}

export const LESSONS: Lesson[] = [
  {
    id: 'x11',
    title: ['Multiply a two-digit number by 11', 'दो अंकों की संख्या को 11 से गुणा'],
    steps: [
      ['Write the first digit and the last digit with a gap between them.', 'पहला और आखिरी अंक बीच में जगह छोड़कर लिखें।'],
      ['Add the two digits and put the sum in the gap.', 'दोनों अंकों को जोड़ें और योग बीच में लिखें।'],
      ['If the sum is 10 or more, carry 1 to the first digit.', 'यदि योग 10 या अधिक हो, तो 1 हासिल पहले अंक में जोड़ें।'],
    ],
    example: ['43 × 11: 4 _ 3, and 4 + 3 = 7, so 473.  78 × 11: 7 + 8 = 15, write 5 and carry 1, so 858.', '43 × 11: 4 _ 3, और 4 + 3 = 7, अतः 473।  78 × 11: 7 + 8 = 15, 5 लिखें और 1 हासिल, अतः 858।'],
    make: (rng) => {
      const a = randInt(rng, 12, 98);
      const s = Math.floor(a / 10) + (a % 10);
      return { en: `${a} × 11 = ?`, hi: `${a} × 11 = ?`, val: a * 11, exEn: `Digits add to ${s}. Put it in the middle${s >= 10 ? ' and carry 1' : ''}: ${a * 11}.`, exHi: `अंकों का योग ${s}। इसे बीच में रखें${s >= 10 ? ' और 1 हासिल लें' : ''}: ${a * 11}।` };
    },
  },
  {
    id: 'sq5',
    title: ['Square a number ending in 5', '5 पर समाप्त होने वाली संख्या का वर्ग'],
    steps: [
      ['Take the part before 5. Call it n.', '5 से पहले का भाग लें। इसे n कहें।'],
      ['Multiply n by the next number, n + 1.', 'n को अगली संख्या n + 1 से गुणा करें।'],
      ['Write 25 after the result.', 'परिणाम के बाद 25 लिखें।'],
    ],
    example: ['65²: 6 × 7 = 42, then 25, so 4225.', '65²: 6 × 7 = 42, फिर 25, अतः 4225।'],
    make: (rng) => {
      const k = randInt(rng, 1, 11);
      const a = k * 10 + 5;
      return { en: `${a}² = ?`, hi: `${a}² = ?`, val: a * a, exEn: `${k} × ${k + 1} = ${k * (k + 1)}, then write 25: ${a * a}.`, exHi: `${k} × ${k + 1} = ${k * (k + 1)}, फिर 25 लिखें: ${a * a}।` };
    },
  },
  {
    id: 'near100',
    title: ['Square a number close to 100', '100 के पास की संख्या का वर्ग'],
    steps: [
      ['Find how far the number is from 100. Call it d (below 100 means minus).', 'देखें संख्या 100 से कितनी दूर है। इसे d कहें (100 से कम हो तो ऋण)।'],
      ['First part: the number plus d.', 'पहला भाग: संख्या + d।'],
      ['Last part: d × d, written with two digits.', 'आखिरी भाग: d × d, दो अंकों में।'],
    ],
    example: ['97²: d = −3. 97 − 3 = 94, and 3 × 3 = 09, so 9409.  104²: 104 + 4 = 108, 4 × 4 = 16, so 10816.', '97²: d = −3। 97 − 3 = 94, और 3 × 3 = 09, अतः 9409।  104²: 104 + 4 = 108, 4 × 4 = 16, अतः 10816।'],
    make: (rng) => {
      const d = pick(rng, [-9, -8, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9]);
      const a = 100 + d;
      return { en: `${a}² = ?`, hi: `${a}² = ?`, val: a * a, exEn: `${a} ${d < 0 ? '−' : '+'} ${Math.abs(d)} = ${a + d}, and ${Math.abs(d)}² = ${`${d * d}`.padStart(2, '0')}: ${a * a}.`, exHi: `${a} ${d < 0 ? '−' : '+'} ${Math.abs(d)} = ${a + d}, और ${Math.abs(d)}² = ${`${d * d}`.padStart(2, '0')}: ${a * a}।` };
    },
  },
  {
    id: 'near50',
    title: ['Square a number close to 50', '50 के पास की संख्या का वर्ग'],
    steps: [
      ['Find how far the number is from 50. Call it d.', 'देखें संख्या 50 से कितनी दूर है। इसे d कहें।'],
      ['First part: 25 plus d.', 'पहला भाग: 25 + d।'],
      ['Last part: d × d, written with two digits.', 'आखिरी भाग: d × d, दो अंकों में।'],
    ],
    example: ['54²: d = 4. 25 + 4 = 29, and 4 × 4 = 16, so 2916.  47²: d = −3. 25 − 3 = 22, 09, so 2209.', '54²: d = 4। 25 + 4 = 29, और 4 × 4 = 16, अतः 2916।  47²: d = −3। 25 − 3 = 22, 09, अतः 2209।'],
    make: (rng) => {
      const d = pick(rng, [-9, -8, -7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
      const a = 50 + d;
      return { en: `${a}² = ?`, hi: `${a}² = ?`, val: a * a, exEn: `25 ${d < 0 ? '−' : '+'} ${Math.abs(d)} = ${25 + d}, and ${Math.abs(d)}² = ${`${d * d}`.padStart(2, '0')}: ${a * a}.`, exHi: `25 ${d < 0 ? '−' : '+'} ${Math.abs(d)} = ${25 + d}, और ${Math.abs(d)}² = ${`${d * d}`.padStart(2, '0')}: ${a * a}।` };
    },
  },
  {
    id: 'pctfrac',
    title: ['Percentage through fractions', 'भिन्न से प्रतिशत'],
    steps: [
      ['Remember: 50% = 1/2, 25% = 1/4, 20% = 1/5, 12.5% = 1/8, 10% = 1/10.', 'याद रखें: 50% = 1/2, 25% = 1/4, 20% = 1/5, 12.5% = 1/8, 10% = 1/10।'],
      ['Also: 33⅓% = 1/3, 16⅔% = 1/6, 75% = 3/4.', 'साथ ही: 33⅓% = 1/3, 16⅔% = 1/6, 75% = 3/4।'],
      ['Divide by the bottom number instead of multiplying by the percent.', 'प्रतिशत से गुणा करने के बजाय हर से भाग दें।'],
    ],
    example: ['12.5% of 640 = 640 ÷ 8 = 80.  75% of 480 = 480 ÷ 4 × 3 = 360.', '640 का 12.5% = 640 ÷ 8 = 80।  480 का 75% = 480 ÷ 4 × 3 = 360।'],
    make: (rng) => {
      const [p, den, num] = pick(rng, [[50, 2, 1], [25, 4, 1], [20, 5, 1], [12.5, 8, 1], [10, 10, 1], [75, 4, 3]] as const);
      const N = den * pick(rng, [20, 30, 40, 60, 80, 120]);
      const a = (N / den) * num;
      return { en: `${p}% of ${N} = ?`, hi: `${N} का ${p}% = ?`, val: a, exEn: `${p}% = ${num}/${den}. ${N} ÷ ${den}${num > 1 ? ` × ${num}` : ''} = ${a}.`, exHi: `${p}% = ${num}/${den}। ${N} ÷ ${den}${num > 1 ? ` × ${num}` : ''} = ${a}।` };
    },
  },
  {
    id: 'succ',
    title: ['Two percentage changes one after another', 'एक के बाद एक दो प्रतिशत परिवर्तन'],
    steps: [
      ['For changes of a% and b%, the net change is a + b + ab/100.', 'a% और b% के परिवर्तन के लिए कुल परिवर्तन = a + b + ab/100।'],
      ['Use a minus sign for a decrease.', 'कमी के लिए ऋण चिह्न लगाएँ।'],
      ['A plus answer is a net increase; a minus answer is a net decrease.', 'धन उत्तर कुल वृद्धि है; ऋण उत्तर कुल कमी है।'],
    ],
    example: ['+20% then +10%: 20 + 10 + 2 = 32% increase.  +20% then −20%: 20 − 20 − 4 = 4% decrease.', '+20% फिर +10%: 20 + 10 + 2 = 32% वृद्धि।  +20% फिर −20%: 20 − 20 − 4 = 4% कमी।'],
    make: (rng) => {
      const a = pick(rng, [10, 20, 25, 30, 40, 50]);
      const b = pick(rng, [10, 20]);
      const net = a + b + (a * b) / 100;
      return { en: `A price rises by ${a}% and then by ${b}%. Net increase in percent = ?`, hi: `एक मूल्य ${a}% और फिर ${b}% बढ़ता है। कुल प्रतिशत वृद्धि = ?`, val: net, exEn: `${a} + ${b} + (${a} × ${b}) ÷ 100 = ${net}%.`, exHi: `${a} + ${b} + (${a} × ${b}) ÷ 100 = ${net}%।` };
    },
  },
];

export function buildLessonDrill(lessonId: string, count: number, seed: number): Question[] {
  const lesson = LESSONS.find((l) => l.id === lessonId);
  if (!lesson) return [];
  const rng = makeRng(seed);
  const out: Question[] = [];
  const seen = new Set<string>();
  let guard = 0;
  while (out.length < count && guard++ < 200) {
    const x = lesson.make(rng);
    if (seen.has(x.en)) continue;
    seen.add(x.en);
    const set = new Set<number>([x.val]);
    for (const c of shuffle(rng, [x.val + 10, x.val - 10, x.val + 100, x.val - 100, x.val + 1, x.val - 1, x.val + 20, x.val + 2, x.val - 2, x.val + 5])) {
      if (set.size >= 4) break;
      if (c > 0) set.add(c);
    }
    const order = shuffle(rng, [...set]);
    out.push({ id: `q${out.length}`, ch: 'speed', en: x.en, hi: x.hi, opts: order.map(String), ans: order.indexOf(x.val), exEn: x.exEn, exHi: x.exHi });
  }
  return out;
}
