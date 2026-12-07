/**
 * Formula bank for SSC-level competitive maths.
 * To add a formula, add one line with f(...) (a formula that can be calculated) or s(...) (a rule or statement).
 * Every f(...) formula is checked by tests/formulas.test.ts, so run `npm test` after editing.
 */

export type ChapterId = 'phy' | 'm2d' | 'm3d' | 'lines' | 'tri' | 'circ' | 'quad' | 'coord' | 'trig' | 'alg' | 'num' | 'arith' | 'stat';

export interface Formula {
  id: string;
  ch: ChapterId;
  en: string;
  hi: string;
  /** symbol or expression shown before "=" */
  lhs?: string;
  /** right-hand side split into ordered pieces (can be evaluated) */
  parts?: string[];
  /** display-only formula (not evaluated) */
  show?: string;
  /** rule or statement text [English, Hindi] */
  note?: [string, string];
  /** lhs is itself an expression: lhs = rhs is verified automatically */
  idn?: boolean;
  fig?: string;
  /** sample values used for numeric questions and the solved example */
  sets?: Record<string, number>[];
  /** meaning of letters [English, Hindi] */
  leg?: [string, string];
  mistake?: [string, string];
  trick?: [string, string];
}

export const CHAPTERS: { id: ChapterId; en: string; hi: string; icon: string }[] = [
  { id: 'm2d', en: 'Mensuration 2D', hi: 'क्षेत्रमिति 2D', icon: '▱' },
  { id: 'm3d', en: 'Mensuration 3D', hi: 'क्षेत्रमिति 3D', icon: '⬢' },
  { id: 'lines', en: 'Lines & Angles', hi: 'रेखाएँ और कोण', icon: '∠' },
  { id: 'tri', en: 'Triangles', hi: 'त्रिभुज', icon: '△' },
  { id: 'circ', en: 'Circles', hi: 'वृत्त', icon: '◯' },
  { id: 'quad', en: 'Quadrilaterals & Polygons', hi: 'चतुर्भुज और बहुभुज', icon: '⬠' },
  { id: 'coord', en: 'Coordinate Geometry', hi: 'निर्देशांक ज्यामिति', icon: '⌖' },
  { id: 'trig', en: 'Trigonometry', hi: 'त्रिकोणमिति', icon: 'θ' },
  { id: 'alg', en: 'Algebra', hi: 'बीजगणित', icon: 'x²' },
  { id: 'num', en: 'Number System', hi: 'संख्या पद्धति', icon: '#' },
  { id: 'arith', en: 'Arithmetic', hi: 'अंकगणित', icon: '%' },
  { id: 'stat', en: 'Statistics & DI', hi: 'सांख्यिकी और DI', icon: '▥' },
  { id: 'phy', en: 'Physics formulas', hi: 'भौतिकी के सूत्र', icon: '⚛' },
];

type Extra = Partial<Pick<Formula, 'fig' | 'sets' | 'leg' | 'mistake' | 'trick' | 'idn'>>;

const list: Formula[] = [];
/** calculable formula: rhs pieces are separated by spaces; use ~ for a space inside one piece */
function f(ch: ChapterId, id: string, en: string, hi: string, lhs: string, rhs: string, extra: Extra = {}) {
  list.push({ id, ch, en, hi, lhs, parts: rhs.split(' ').map((p) => p.replace(/~/g, ' ')), ...extra });
}
/** rule / statement */
function s(ch: ChapterId, id: string, en: string, hi: string, show: string | null, note?: [string, string], extra: Extra = {}) {
  list.push({ id, ch, en, hi, ...(show ? { show } : {}), ...(note ? { note } : {}), ...extra });
}
/** every combination of the given values */
function grid(spec: Record<string, number[]>): Record<string, number>[] {
  let out: Record<string, number>[] = [{}];
  for (const [k, vals] of Object.entries(spec)) out = out.flatMap((o) => vals.map((v) => ({ ...o, [k]: v })));
  return out;
}

/* ───────────────────────── Mensuration 2D ───────────────────────── */
f('m2d', 'sq-area', 'Area of a square', 'वर्ग का क्षेत्रफल', 'A', 'a^2', { fig: 'square', sets: grid({ a: [6, 9, 12, 15, 25] }), trick: ['Area from diagonal: d²/2', 'विकर्ण से क्षेत्रफल: d²/2'] });
f('m2d', 'sq-peri', 'Perimeter of a square', 'वर्ग का परिमाप', 'P', '4 × a', { fig: 'square', sets: grid({ a: [7, 11, 13, 18] }) });
f('m2d', 'sq-diag', 'Diagonal of a square', 'वर्ग का विकर्ण', 'd', 'a × √2', { fig: 'square' });
f('m2d', 'rect-area', 'Area of a rectangle', 'आयत का क्षेत्रफल', 'A', 'l × b', { fig: 'rectangle', sets: grid({ l: [12, 15, 20], b: [5, 8, 9] }) });
f('m2d', 'rect-peri', 'Perimeter of a rectangle', 'आयत का परिमाप', 'P', '2 × (l+b)', { fig: 'rectangle', sets: grid({ l: [12, 15, 20], b: [5, 8, 9] }), mistake: ['Forgetting to multiply by 2', '2 से गुणा करना भूल जाना'] });
f('m2d', 'rect-diag', 'Diagonal of a rectangle', 'आयत का विकर्ण', 'd', '√( l^2 + b^2 )', { fig: 'rectangle', sets: [{ l: 4, b: 3 }, { l: 12, b: 5 }, { l: 8, b: 6 }, { l: 15, b: 8 }, { l: 24, b: 7 }] });
f('m2d', 'path-out', 'Area of a path outside a rectangle', 'आयत के बाहर रास्ते का क्षेत्रफल', 'A', '2 × w × (l+b+2w)', { leg: ['w = width of path', 'w = रास्ते की चौड़ाई'], sets: grid({ l: [20, 30], b: [10, 15], w: [2, 3] }) });
f('m2d', 'path-in', 'Area of a path inside a rectangle', 'आयत के अंदर रास्ते का क्षेत्रफल', 'A', '2 × w × (l+b−2w)', { leg: ['w = width of path', 'w = रास्ते की चौड़ाई'], sets: grid({ l: [20, 30], b: [10, 15], w: [2, 3] }) });
f('m2d', 'tri-area', 'Area of a triangle', 'त्रिभुज का क्षेत्रफल', 'A', '1/2 × b × h', { fig: 'triangle', sets: grid({ b: [10, 12, 16], h: [7, 9, 15] }), mistake: ['Using a slant side instead of the height', 'ऊँचाई की जगह तिरछी भुजा लेना'] });
f('m2d', 'tri-semi', 'Semi-perimeter of a triangle', 'त्रिभुज का अर्ध-परिमाप', 's', '(a+b+c) / 2', { fig: 'triangle', sets: [{ a: 3, b: 4, c: 5 }, { a: 13, b: 14, c: 15 }, { a: 7, b: 8, c: 9 }] });
f('m2d', 'tri-heron', "Heron's formula", 'हीरोन का सूत्र', 'A', '√( s (s−a) (s−b) (s−c) )', { fig: 'triangle', leg: ['s = (a+b+c)/2', 's = (a+b+c)/2'], sets: [{ a: 3, b: 4, c: 5, s: 6 }, { a: 5, b: 12, c: 13, s: 15 }, { a: 13, b: 14, c: 15, s: 21 }, { a: 9, b: 10, c: 17, s: 18 }] });
f('m2d', 'eq-area', 'Area of an equilateral triangle', 'समबाहु त्रिभुज का क्षेत्रफल', 'A', '√3 / 4 × a^2', { fig: 'equilateral' });
f('m2d', 'eq-height', 'Height of an equilateral triangle', 'समबाहु त्रिभुज की ऊँचाई', 'h', '√3 / 2 × a', { fig: 'equilateral' });
f('m2d', 'iso-area', 'Area of an isosceles triangle', 'समद्विबाहु त्रिभुज का क्षेत्रफल', 'A', 'b/4 × √( 4a^2 − b^2 )', { leg: ['a = equal side, b = base', 'a = बराबर भुजा, b = आधार'], sets: [{ a: 5, b: 6 }, { a: 5, b: 8 }, { a: 13, b: 10 }, { a: 10, b: 12 }] });
f('m2d', 'circ-area', 'Area of a circle', 'वृत्त का क्षेत्रफल', 'A', 'π × r^2', { fig: 'circle', sets: grid({ r: [7, 14, 21, 3.5, 10.5] }), mistake: ['Using the diameter in place of the radius', 'त्रिज्या की जगह व्यास रख देना'] });
f('m2d', 'circ-circum', 'Circumference of a circle', 'वृत्त की परिधि', 'C', '2 × π × r', { fig: 'circle', sets: grid({ r: [7, 14, 21, 3.5, 10.5] }) });
f('m2d', 'semi-area', 'Area of a semicircle', 'अर्धवृत्त का क्षेत्रफल', 'A', '1/2 × π × r^2', { fig: 'semicircle', sets: grid({ r: [7, 14, 21] }) });
f('m2d', 'semi-peri', 'Perimeter of a semicircle', 'अर्धवृत्त का परिमाप', 'P', 'r × (π+2)', { fig: 'semicircle', sets: grid({ r: [7, 14, 21] }), mistake: ['Leaving out the diameter (2r)', 'व्यास (2r) जोड़ना भूल जाना'] });
f('m2d', 'sector-area', 'Area of a sector', 'त्रिज्यखंड का क्षेत्रफल', 'A', 'θ/360 × π × r^2', { fig: 'sector', sets: grid({ r: [7, 14, 21], θ: [60, 90, 120] }) });
f('m2d', 'arc-len', 'Length of an arc', 'चाप की लंबाई', 'L', 'θ/360 × 2 × π × r', { fig: 'sector', sets: grid({ r: [7, 14, 21], θ: [60, 90, 180] }) });
f('m2d', 'ring-area', 'Area of a ring', 'वलय का क्षेत्रफल', 'A', 'π × ( R^2 − r^2 )', { fig: 'ring', sets: [{ R: 14, r: 7 }, { R: 21, r: 14 }, { R: 10.5, r: 3.5 }] });
f('m2d', 'para-area', 'Area of a parallelogram', 'समांतर चतुर्भुज का क्षेत्रफल', 'A', 'b × h', { fig: 'parallelogram', sets: grid({ b: [12, 15], h: [6, 8] }) });
f('m2d', 'rhom-area', 'Area of a rhombus', 'समचतुर्भुज का क्षेत्रफल', 'A', '1/2 × d1 × d2', { fig: 'rhombus', sets: [{ d1: 10, d2: 24 }, { d1: 12, d2: 16 }, { d1: 6, d2: 8 }, { d1: 30, d2: 16 }] });
f('m2d', 'rhom-side', 'Side of a rhombus', 'समचतुर्भुज की भुजा', 'a', '1/2 × √( d1^2 + d2^2 )', { fig: 'rhombus', sets: [{ d1: 10, d2: 24 }, { d1: 12, d2: 16 }, { d1: 6, d2: 8 }, { d1: 30, d2: 16 }] });
f('m2d', 'trap-area', 'Area of a trapezium', 'समलंब चतुर्भुज का क्षेत्रफल', 'A', '1/2 × (a+b) × h', { fig: 'trapezium', leg: ['a, b = parallel sides', 'a, b = समांतर भुजाएँ'], sets: grid({ a: [10, 14], b: [6, 8], h: [5, 9] }) });
f('m2d', 'hex-area', 'Area of a regular hexagon', 'सम षट्भुज का क्षेत्रफल', 'A', '3√3 / 2 × a^2', { fig: 'hexagon', trick: ['A regular hexagon is 6 equilateral triangles', 'सम षट्भुज = 6 समबाहु त्रिभुज'] });
f('m2d', 'quad-area', 'Area of a quadrilateral', 'चतुर्भुज का क्षेत्रफल', 'A', '1/2 × d × (p+q)', { leg: ['d = diagonal, p and q = perpendiculars on it', 'd = विकर्ण, p और q = उस पर लंब'], sets: grid({ d: [20, 24], p: [5, 7], q: [9, 11] }) });

/* ───────────────────────── Mensuration 3D ───────────────────────── */
f('m3d', 'cube-vol', 'Volume of a cube', 'घन का आयतन', 'V', 'a^3', { fig: 'cube', sets: grid({ a: [4, 5, 6, 9, 12] }) });
f('m3d', 'cube-tsa', 'Total surface area of a cube', 'घन का संपूर्ण पृष्ठीय क्षेत्रफल', 'TSA', '6 × a^2', { fig: 'cube', sets: grid({ a: [4, 5, 7, 10] }) });
f('m3d', 'cube-lsa', 'Lateral surface area of a cube', 'घन का पार्श्व पृष्ठीय क्षेत्रफल', 'LSA', '4 × a^2', { fig: 'cube', sets: grid({ a: [4, 5, 7, 10] }) });
f('m3d', 'cube-diag', 'Diagonal of a cube', 'घन का विकर्ण', 'd', 'a × √3', { fig: 'cube' });
f('m3d', 'cuboid-vol', 'Volume of a cuboid', 'घनाभ का आयतन', 'V', 'l × b × h', { fig: 'cuboid', sets: grid({ l: [10, 12], b: [6, 8], h: [4, 5] }) });
f('m3d', 'cuboid-tsa', 'Total surface area of a cuboid', 'घनाभ का संपूर्ण पृष्ठीय क्षेत्रफल', 'TSA', '2 × ( lb + bh + hl )', { fig: 'cuboid', sets: grid({ l: [10, 12], b: [6, 8], h: [4, 5] }) });
f('m3d', 'cuboid-lsa', 'Lateral surface area of a cuboid (4 walls)', 'घनाभ का पार्श्व पृष्ठीय क्षेत्रफल (चार दीवारें)', 'LSA', '2 × h × (l+b)', { fig: 'cuboid', sets: grid({ l: [10, 12], b: [6, 8], h: [4, 5] }) });
f('m3d', 'cuboid-diag', 'Diagonal of a cuboid', 'घनाभ का विकर्ण', 'd', '√( l^2 + b^2 + h^2 )', { fig: 'cuboid', sets: [{ l: 2, b: 3, h: 6 }, { l: 12, b: 4, h: 3 }, { l: 8, b: 4, h: 1 }] });
f('m3d', 'cyl-vol', 'Volume of a cylinder', 'बेलन का आयतन', 'V', 'π × r^2 × h', { fig: 'cylinder', sets: grid({ r: [7, 14, 3.5], h: [10, 12, 20] }) });
f('m3d', 'cyl-csa', 'Curved surface area of a cylinder', 'बेलन का वक्र पृष्ठीय क्षेत्रफल', 'CSA', '2 × π × r × h', { fig: 'cylinder', sets: grid({ r: [7, 14, 3.5], h: [10, 12, 20] }) });
f('m3d', 'cyl-tsa', 'Total surface area of a cylinder', 'बेलन का संपूर्ण पृष्ठीय क्षेत्रफल', 'TSA', '2 × π × r × (r+h)', { fig: 'cylinder', sets: grid({ r: [7, 14], h: [10, 13, 20] }), mistake: ['Adding only one circular end', 'केवल एक वृत्ताकार सिरा जोड़ना'] });
f('m3d', 'hcyl-vol', 'Volume of a hollow cylinder', 'खोखले बेलन का आयतन', 'V', 'π × h × ( R^2 − r^2 )', { sets: [{ R: 14, r: 7, h: 10 }, { R: 7, r: 3.5, h: 20 }, { R: 21, r: 14, h: 4 }] });
f('m3d', 'cone-vol', 'Volume of a cone', 'शंकु का आयतन', 'V', '1/3 × π × r^2 × h', { fig: 'cone', sets: [{ r: 7, h: 24 }, { r: 7, h: 12 }, { r: 14, h: 9 }, { r: 21, h: 20 }, { r: 3.5, h: 12 }], trick: ['A cone is one-third of a cylinder with the same base and height', 'शंकु = समान आधार व ऊँचाई वाले बेलन का एक-तिहाई'] });
f('m3d', 'cone-slant', 'Slant height of a cone', 'शंकु की तिर्यक ऊँचाई', 'l', '√( r^2 + h^2 )', { fig: 'cone', sets: [{ r: 7, h: 24 }, { r: 3, h: 4 }, { r: 5, h: 12 }, { r: 8, h: 15 }, { r: 20, h: 21 }] });
f('m3d', 'cone-csa', 'Curved surface area of a cone', 'शंकु का वक्र पृष्ठीय क्षेत्रफल', 'CSA', 'π × r × l', { fig: 'cone', leg: ['l = slant height', 'l = तिर्यक ऊँचाई'], sets: [{ r: 7, l: 25 }, { r: 14, l: 50 }, { r: 21, l: 29 }], mistake: ['Using height h instead of slant height l', 'तिर्यक ऊँचाई l की जगह ऊँचाई h रखना'] });
f('m3d', 'cone-tsa', 'Total surface area of a cone', 'शंकु का संपूर्ण पृष्ठीय क्षेत्रफल', 'TSA', 'π × r × (l+r)', { fig: 'cone', leg: ['l = slant height', 'l = तिर्यक ऊँचाई'], sets: [{ r: 7, l: 25 }, { r: 14, l: 50 }, { r: 21, l: 29 }] });
f('m3d', 'frus-vol', 'Volume of a frustum', 'छिन्नक का आयतन', 'V', '1/3 × π × h × ( R^2 + r^2 + Rr )', { fig: 'frustum', sets: [{ R: 14, r: 7, h: 6 }, { R: 21, r: 7, h: 3 }, { R: 7, r: 3.5, h: 12 }] });
f('m3d', 'frus-csa', 'Curved surface area of a frustum', 'छिन्नक का वक्र पृष्ठीय क्षेत्रफल', 'CSA', 'π × l × (R+r)', { fig: 'frustum', leg: ['l = slant height', 'l = तिर्यक ऊँचाई'], sets: [{ R: 14, r: 7, l: 10 }, { R: 21, r: 14, l: 5 }] });
f('m3d', 'sph-vol', 'Volume of a sphere', 'गोले का आयतन', 'V', '4/3 × π × r^3', { fig: 'sphere', sets: grid({ r: [7, 21, 3.5, 10.5] }), mistake: ['Writing 4/3 as 3/4, or r² in place of r³', '4/3 की जगह 3/4 या r³ की जगह r² लिखना'] });
f('m3d', 'sph-sa', 'Surface area of a sphere', 'गोले का पृष्ठीय क्षेत्रफल', 'SA', '4 × π × r^2', { fig: 'sphere', sets: grid({ r: [7, 14, 21, 3.5] }) });
f('m3d', 'hemi-vol', 'Volume of a hemisphere', 'अर्धगोले का आयतन', 'V', '2/3 × π × r^3', { fig: 'hemisphere', sets: grid({ r: [7, 21, 3.5, 10.5] }) });
f('m3d', 'hemi-csa', 'Curved surface area of a hemisphere', 'अर्धगोले का वक्र पृष्ठीय क्षेत्रफल', 'CSA', '2 × π × r^2', { fig: 'hemisphere', sets: grid({ r: [7, 14, 21] }) });
f('m3d', 'hemi-tsa', 'Total surface area of a hemisphere', 'अर्धगोले का संपूर्ण पृष्ठीय क्षेत्रफल', 'TSA', '3 × π × r^2', { fig: 'hemisphere', sets: grid({ r: [7, 14, 21] }), mistake: ['Writing 2πr² (that is only the curved part)', '2πr² लिखना (वह केवल वक्र भाग है)'] });
f('m3d', 'shell-vol', 'Volume of a spherical shell', 'गोलीय खोल का आयतन', 'V', '4/3 × π × ( R^3 − r^3 )', { sets: [{ R: 7, r: 3.5 }, { R: 10.5, r: 7 }] });
f('m3d', 'prism-vol', 'Volume of a prism', 'प्रिज़्म का आयतन', 'V', 'B × h', { leg: ['B = area of base', 'B = आधार का क्षेत्रफल'], sets: grid({ B: [24, 30, 45], h: [8, 10] }) });
f('m3d', 'prism-lsa', 'Lateral surface area of a prism', 'प्रिज़्म का पार्श्व पृष्ठीय क्षेत्रफल', 'LSA', 'P × h', { leg: ['P = perimeter of base', 'P = आधार का परिमाप'], sets: grid({ P: [18, 24, 36], h: [8, 10] }) });
f('m3d', 'pyr-vol', 'Volume of a pyramid', 'पिरामिड का आयतन', 'V', '1/3 × B × h', { fig: 'pyramid', leg: ['B = area of base', 'B = आधार का क्षेत्रफल'], sets: grid({ B: [36, 48, 75], h: [9, 12] }) });
f('m3d', 'pyr-lsa', 'Lateral surface area of a pyramid', 'पिरामिड का पार्श्व पृष्ठीय क्षेत्रफल', 'LSA', '1/2 × P × l', { fig: 'pyramid', leg: ['P = perimeter of base, l = slant height', 'P = आधार का परिमाप, l = तिर्यक ऊँचाई'], sets: grid({ P: [24, 40], l: [10, 13] }) });
f('m3d', 'tetra-vol', 'Volume of a regular tetrahedron', 'सम चतुष्फलक का आयतन', 'V', 'a^3 / (6√2)');
f('m3d', 'tetra-tsa', 'Total surface area of a regular tetrahedron', 'सम चतुष्फलक का संपूर्ण पृष्ठीय क्षेत्रफल', 'TSA', '√3 × a^2');

/* ───────────────────────── Lines & angles ───────────────────────── */
s('lines', 'ln-types', 'Types of angles', 'कोणों के प्रकार', null, ['Acute < 90°, right = 90°, obtuse between 90° and 180°, straight = 180°, reflex between 180° and 360°.', 'न्यून कोण < 90°, समकोण = 90°, अधिक कोण 90° से 180° के बीच, ऋजु कोण = 180°, वृहत् कोण 180° से 360° के बीच।']);
s('lines', 'ln-comp', 'Complementary and supplementary angles', 'पूरक और संपूरक कोण', 'x + y = 90°   |   x + y = 180°', ['Complementary angles add up to 90°. Supplementary angles add up to 180°.', 'पूरक कोणों का योग 90° और संपूरक कोणों का योग 180° होता है।']);
s('lines', 'ln-linear', 'Linear pair and vertically opposite angles', 'रैखिक युग्म और शीर्षाभिमुख कोण', null, ['A linear pair adds up to 180°. Vertically opposite angles are equal.', 'रैखिक युग्म का योग 180° होता है। शीर्षाभिमुख कोण बराबर होते हैं।']);
s('lines', 'ln-parallel', 'Parallel lines cut by a transversal', 'समांतर रेखाएँ और तिर्यक रेखा', null, ['Corresponding angles are equal, alternate angles are equal, and co-interior angles add up to 180°.', 'संगत कोण बराबर, एकांतर कोण बराबर, और अंतः कोणों (एक ही ओर के) का योग 180° होता है।']);
s('lines', 'ln-point', 'Angles around a point', 'एक बिंदु के चारों ओर कोण', 'Sum = 360°', ['All angles around a point add up to 360°.', 'एक बिंदु के चारों ओर के कोणों का योग 360° होता है।']);
s('lines', 'ln-clock', 'Angle between clock hands', 'घड़ी की सुइयों के बीच कोण', 'θ = | 30H − (11/2) M |', ['H = hours, M = minutes. If the answer is more than 180°, subtract it from 360°.', 'H = घंटे, M = मिनट। उत्तर 180° से अधिक हो तो 360° में से घटाएँ।']);

/* ───────────────────────── Triangles ───────────────────────── */
s('tri', 'tr-sum', 'Angle sum of a triangle', 'त्रिभुज के कोणों का योग', '∠A + ∠B + ∠C = 180°', ['An exterior angle equals the sum of the two opposite interior angles.', 'बाह्य कोण = दोनों सम्मुख अंतः कोणों का योग।']);
s('tri', 'tr-ineq', 'Triangle inequality', 'त्रिभुज असमिका', 'a + b > c   and   | a − b | < c', ['The sum of any two sides is greater than the third side.', 'किन्हीं दो भुजाओं का योग तीसरी भुजा से बड़ा होता है।']);
f('tri', 'tr-pyth', 'Pythagoras theorem (hypotenuse)', 'पाइथागोरस प्रमेय (कर्ण)', 'h', '√( p^2 + b^2 )', { fig: 'right', leg: ['p = perpendicular, b = base, h = hypotenuse', 'p = लंब, b = आधार, h = कर्ण'], sets: [{ p: 3, b: 4 }, { p: 5, b: 12 }, { p: 8, b: 15 }, { p: 7, b: 24 }, { p: 20, b: 21 }, { p: 9, b: 40 }] });
s('tri', 'tr-triplets', 'Pythagorean triplets', 'पाइथागोरस त्रिक', '(3,4,5) (5,12,13) (7,24,25) (8,15,17) (9,40,41) (11,60,61) (12,35,37) (20,21,29)', ['Any multiple of a triplet is also a triplet, for example (6,8,10).', 'किसी त्रिक का गुणज भी त्रिक होता है, जैसे (6,8,10)।']);
s('tri', 'tr-cong', 'Congruence rules', 'सर्वांगसमता के नियम', 'SSS · SAS · ASA · AAS · RHS', ['Congruent triangles have equal sides and equal angles.', 'सर्वांगसम त्रिभुजों की भुजाएँ और कोण बराबर होते हैं।']);
s('tri', 'tr-sim', 'Similarity rules', 'समरूपता के नियम', 'AA · SSS · SAS', ['In similar triangles: ratio of areas = (ratio of sides)². Ratio of perimeters, heights and medians = ratio of sides.', 'समरूप त्रिभुजों में: क्षेत्रफलों का अनुपात = (भुजाओं का अनुपात)²। परिमाप, ऊँचाई और माध्यिका का अनुपात = भुजाओं का अनुपात।']);
s('tri', 'tr-bpt', 'Basic proportionality theorem (Thales)', 'आधारभूत समानुपातिकता प्रमेय (थेल्स)', 'AD / DB = AE / EC', ['A line parallel to one side divides the other two sides in the same ratio.', 'एक भुजा के समांतर रेखा शेष दो भुजाओं को समान अनुपात में बाँटती है।']);
s('tri', 'tr-mid', 'Mid-point theorem', 'मध्य-बिंदु प्रमेय', 'DE ∥ BC   and   DE = BC / 2', ['The line joining the mid-points of two sides is parallel to the third side and half of it.', 'दो भुजाओं के मध्य-बिंदुओं को मिलाने वाली रेखा तीसरी भुजा के समांतर और उसकी आधी होती है।']);
s('tri', 'tr-bis', 'Angle bisector theorem', 'कोण समद्विभाजक प्रमेय', 'BD / DC = AB / AC', ['The bisector of an angle divides the opposite side in the ratio of the other two sides.', 'कोण का समद्विभाजक सम्मुख भुजा को शेष दो भुजाओं के अनुपात में बाँटता है।']);
s('tri', 'tr-apol', 'Apollonius theorem', 'अपोलोनियस प्रमेय', 'AB² + AC² = 2 ( AD² + BD² )', ['AD is the median to side BC.', 'AD भुजा BC पर माध्यिका है।']);
s('tri', 'tr-centroid', 'Centroid', 'केंद्रक', 'AG : GD = 2 : 1', ['Meeting point of the medians. It divides each median in the ratio 2 : 1 from the vertex.', 'माध्यिकाओं का मिलन बिंदु। यह हर माध्यिका को शीर्ष से 2 : 1 में बाँटता है।']);
s('tri', 'tr-incentre', 'Incentre', 'अंतःकेंद्र', '∠BIC = 90° + ∠A / 2', ['Meeting point of the angle bisectors. It is at the same distance from all three sides.', 'कोण समद्विभाजकों का मिलन बिंदु। यह तीनों भुजाओं से समान दूरी पर होता है।']);
s('tri', 'tr-circum', 'Circumcentre', 'परिकेंद्र', '∠BOC = 2 ∠A', ['Meeting point of the perpendicular bisectors of the sides. It is at the same distance from all three vertices.', 'भुजाओं के लंब समद्विभाजकों का मिलन बिंदु। यह तीनों शीर्षों से समान दूरी पर होता है।']);
s('tri', 'tr-ortho', 'Orthocentre', 'लंबकेंद्र', '∠BHC = 180° − ∠A', ['Meeting point of the altitudes. In a right triangle it is at the right-angle vertex.', 'शीर्षलंबों का मिलन बिंदु। समकोण त्रिभुज में यह समकोण वाले शीर्ष पर होता है।']);
f('tri', 'tr-inr', 'Inradius of a triangle', 'त्रिभुज की अंतःत्रिज्या', 'r', 'Δ / s', { leg: ['Δ = area, s = semi-perimeter', 'Δ = क्षेत्रफल, s = अर्ध-परिमाप'], sets: [{ Δ: 6, s: 6 }, { Δ: 30, s: 15 }, { Δ: 84, s: 21 }] });
f('tri', 'tr-circr', 'Circumradius of a triangle', 'त्रिभुज की परित्रिज्या', 'R', 'a × b × c / (4Δ)', { leg: ['Δ = area', 'Δ = क्षेत्रफल'], sets: [{ a: 3, b: 4, c: 5, Δ: 6 }, { a: 5, b: 12, c: 13, Δ: 30 }] });
f('tri', 'tr-eq-inr', 'Inradius of an equilateral triangle', 'समबाहु त्रिभुज की अंतःत्रिज्या', 'r', 'a / (2√3)', { fig: 'equilateral' });
f('tri', 'tr-eq-circr', 'Circumradius of an equilateral triangle', 'समबाहु त्रिभुज की परित्रिज्या', 'R', 'a / √3', { fig: 'equilateral', trick: ['Circumradius = 2 × inradius', 'परित्रिज्या = 2 × अंतःत्रिज्या'] });
f('tri', 'tr-rt-inr', 'Inradius of a right triangle', 'समकोण त्रिभुज की अंतःत्रिज्या', 'r', '(p+b−h) / 2', { fig: 'right', leg: ['p = perpendicular, b = base, h = hypotenuse', 'p = लंब, b = आधार, h = कर्ण'], sets: [{ p: 3, b: 4, h: 5 }, { p: 5, b: 12, h: 13 }, { p: 8, b: 15, h: 17 }, { p: 7, b: 24, h: 25 }] });
f('tri', 'tr-rt-circr', 'Circumradius of a right triangle', 'समकोण त्रिभुज की परित्रिज्या', 'R', 'h / 2', { fig: 'right', leg: ['h = hypotenuse', 'h = कर्ण'], sets: grid({ h: [10, 13, 17, 25] }) });

/* ───────────────────────── Circles ───────────────────────── */
s('circ', 'ci-centre', 'Angle at the centre', 'केंद्र पर बना कोण', '∠AOB = 2 ∠ACB', ['The angle made by an arc at the centre is double the angle it makes on the remaining circle.', 'चाप द्वारा केंद्र पर बना कोण, वृत्त के शेष भाग पर बने कोण का दुगुना होता है।']);
s('circ', 'ci-semi', 'Angle in a semicircle', 'अर्धवृत्त में बना कोण', '= 90°', ['Angles in the same segment are equal.', 'एक ही वृत्तखंड के कोण बराबर होते हैं।']);
s('circ', 'ci-cyclic', 'Cyclic quadrilateral', 'चक्रीय चतुर्भुज', '∠A + ∠C = 180°   and   ∠B + ∠D = 180°', ['Opposite angles add up to 180°. An exterior angle equals the interior opposite angle.', 'सम्मुख कोणों का योग 180° होता है। बाह्य कोण = सम्मुख अंतः कोण।']);
s('circ', 'ci-chord', 'Perpendicular from centre to a chord', 'केंद्र से जीवा पर लंब', 'Chord = 2 √( r² − d² )', ['The perpendicular from the centre bisects the chord. Equal chords are at the same distance from the centre.', 'केंद्र से डाला गया लंब जीवा को समद्विभाजित करता है। बराबर जीवाएँ केंद्र से समान दूरी पर होती हैं।']);
s('circ', 'ci-tangent', 'Tangent properties', 'स्पर्श रेखा के गुण', 'OT ⊥ PT   and   PA = PB', ['A tangent is perpendicular to the radius at the point of contact. Tangents from an outside point are equal.', 'स्पर्श रेखा संपर्क बिंदु पर त्रिज्या के लंबवत होती है। बाहरी बिंदु से खींची गई स्पर्श रेखाएँ बराबर होती हैं।']);
f('circ', 'ci-tanlen', 'Length of a tangent from an outside point', 'बाहरी बिंदु से स्पर्श रेखा की लंबाई', 'PT', '√( d^2 − r^2 )', { leg: ['d = distance of the point from the centre', 'd = बिंदु की केंद्र से दूरी'], sets: [{ d: 5, r: 3 }, { d: 13, r: 5 }, { d: 17, r: 8 }, { d: 25, r: 7 }] });
s('circ', 'ci-chords', 'Intersecting chords', 'प्रतिच्छेदी जीवाएँ', 'PA × PB = PC × PD', ['True when the chords meet inside or outside the circle.', 'जीवाएँ वृत्त के अंदर मिलें या बाहर, दोनों में सही है।']);
s('circ', 'ci-tansec', 'Tangent and secant', 'स्पर्श रेखा और छेदक रेखा', 'PT² = PA × PB', ['PT is the tangent and PAB is the secant from the same point P.', 'PT स्पर्श रेखा है और PAB उसी बिंदु P से छेदक रेखा है।']);
s('circ', 'ci-alt', 'Alternate segment theorem', 'एकांतर वृत्तखंड प्रमेय', null, ['The angle between a tangent and a chord equals the angle in the alternate segment.', 'स्पर्श रेखा और जीवा के बीच का कोण, एकांतर वृत्तखंड में बने कोण के बराबर होता है।']);
f('circ', 'ci-dct', 'Length of direct common tangent', 'उभयनिष्ठ अनुस्पर्श रेखा की लंबाई', 'L', '√( d^2 − (R−r)^2 )', { leg: ['d = distance between centres', 'd = केंद्रों के बीच की दूरी'], sets: [{ d: 13, R: 8, r: 3 }, { d: 10, R: 9, r: 3 }, { d: 17, R: 10, r: 2 }] });
f('circ', 'ci-tct', 'Length of transverse common tangent', 'उभयनिष्ठ तिर्यक स्पर्श रेखा की लंबाई', 'L', '√( d^2 − (R+r)^2 )', { leg: ['d = distance between centres', 'd = केंद्रों के बीच की दूरी'], sets: [{ d: 13, R: 3, r: 2 }, { d: 10, R: 4, r: 2 }, { d: 17, R: 5, r: 3 }] });

/* ───────────────────────── Quadrilaterals & polygons ───────────────────────── */
s('quad', 'qd-props', 'Properties of quadrilaterals', 'चतुर्भुजों के गुण', null, ['Parallelogram: diagonals bisect each other. Rectangle: diagonals are equal. Rhombus: diagonals bisect at 90°. Square: diagonals are equal and bisect at 90°.', 'समांतर चतुर्भुज: विकर्ण एक-दूसरे को समद्विभाजित करते हैं। आयत: विकर्ण बराबर। समचतुर्भुज: विकर्ण 90° पर समद्विभाजित करते हैं। वर्ग: विकर्ण बराबर और 90° पर समद्विभाजित।']);
s('quad', 'qd-para', 'Parallelogram sides and diagonals', 'समांतर चतुर्भुज की भुजाएँ और विकर्ण', 'd1² + d2² = 2 ( a² + b² )', ['Sum of squares of the diagonals = sum of squares of all four sides.', 'विकर्णों के वर्गों का योग = चारों भुजाओं के वर्गों का योग।']);
f('quad', 'pg-sum', 'Sum of interior angles of a polygon', 'बहुभुज के अंतः कोणों का योग', 'S', '(n−2) × 180', { leg: ['n = number of sides', 'n = भुजाओं की संख्या'], sets: grid({ n: [5, 6, 8, 9, 10, 12] }) });
f('quad', 'pg-int', 'Each interior angle of a regular polygon', 'सम बहुभुज का प्रत्येक अंतः कोण', 'θ', '(n−2) × 180 / n', { leg: ['n = number of sides', 'n = भुजाओं की संख्या'], sets: grid({ n: [5, 6, 8, 9, 10, 12] }) });
f('quad', 'pg-ext', 'Each exterior angle of a regular polygon', 'सम बहुभुज का प्रत्येक बाह्य कोण', 'θ', '360 / n', { leg: ['n = number of sides', 'n = भुजाओं की संख्या'], sets: grid({ n: [5, 6, 8, 9, 10, 12] }), trick: ['Sum of all exterior angles is always 360°', 'सभी बाह्य कोणों का योग हमेशा 360° होता है'] });
f('quad', 'pg-diag', 'Number of diagonals of a polygon', 'बहुभुज के विकर्णों की संख्या', 'D', 'n × (n−3) / 2', { leg: ['n = number of sides', 'n = भुजाओं की संख्या'], sets: grid({ n: [5, 6, 7, 8, 10, 12] }) });

/* ───────────────────────── Coordinate geometry ───────────────────────── */
f('coord', 'cg-dist', 'Distance between two points', 'दो बिंदुओं के बीच की दूरी', 'd', '√( (x2−x1)^2 + (y2−y1)^2 )', { sets: [{ x1: 1, y1: 2, x2: 4, y2: 6 }, { x1: 0, y1: 0, x2: 5, y2: 12 }, { x1: 2, y1: 3, x2: 10, y2: 18 }] });
s('coord', 'cg-mid', 'Mid-point formula', 'मध्य-बिंदु सूत्र', '( (x1+x2)/2 , (y1+y2)/2 )');
s('coord', 'cg-section', 'Section formula (internal, ratio m : n)', 'विभाजन सूत्र (अंतः, अनुपात m : n)', '( (m x2 + n x1)/(m+n) , (m y2 + n y1)/(m+n) )');
s('coord', 'cg-centroid', 'Centroid of a triangle', 'त्रिभुज का केंद्रक', '( (x1+x2+x3)/3 , (y1+y2+y3)/3 )');
f('coord', 'cg-slope', 'Slope of a line', 'रेखा की प्रवणता (ढाल)', 'm', '(y2−y1) / (x2−x1)', { sets: [{ x1: 1, y1: 2, x2: 3, y2: 8 }, { x1: 0, y1: 1, x2: 4, y2: 9 }, { x1: 2, y1: 5, x2: 6, y2: 7 }] });
s('coord', 'cg-line', 'Forms of the equation of a line', 'रेखा के समीकरण के रूप', 'y = mx + c   |   y − y1 = m (x − x1)   |   x/a + y/b = 1', ['Parallel lines: m1 = m2. Perpendicular lines: m1 × m2 = −1.', 'समांतर रेखाएँ: m1 = m2। लंब रेखाएँ: m1 × m2 = −1।']);
s('coord', 'cg-area', 'Area of a triangle from vertices', 'शीर्षों से त्रिभुज का क्षेत्रफल', '½ | x1(y2−y3) + x2(y3−y1) + x3(y1−y2) |', ['If the area is 0, the three points are on one line.', 'क्षेत्रफल 0 हो तो तीनों बिंदु एक ही रेखा पर हैं।']);

/* ───────────────────────── Trigonometry ───────────────────────── */
s('trig', 'tg-ratios', 'Trigonometric ratios', 'त्रिकोणमितीय अनुपात', 'sin θ = P/H   cos θ = B/H   tan θ = P/B', ['P = perpendicular, B = base, H = hypotenuse. cosec, sec and cot are the reciprocals of sin, cos and tan.', 'P = लंब, B = आधार, H = कर्ण। cosec, sec और cot क्रमशः sin, cos और tan के व्युत्क्रम हैं।'], { trick: ['Remember: "Pandit Badri Prasad, Har Har Bole"', 'याद रखें: "पंडित बद्री प्रसाद, हर हर बोले"'] });
f('trig', 'tg-id1', 'Identity: sin² + cos²', 'सर्वसमिका: sin² + cos²', 'sin^2 θ + cos^2 θ', '1', { idn: true });
f('trig', 'tg-id2', 'Identity: 1 + tan²', 'सर्वसमिका: 1 + tan²', '1 + tan^2 θ', 'sec^2~θ', { idn: true });
f('trig', 'tg-id3', 'Identity: 1 + cot²', 'सर्वसमिका: 1 + cot²', '1 + cot^2 θ', 'cosec^2~θ', { idn: true });
s('trig', 'tg-comp', 'Complementary angles', 'पूरक कोण', 'sin(90°−θ) = cos θ   tan(90°−θ) = cot θ   sec(90°−θ) = cosec θ', ['If A + B = 90°, then sin A = cos B and tan A × tan B = 1.', 'यदि A + B = 90° हो, तो sin A = cos B और tan A × tan B = 1।']);
f('trig', 'tg-sinab', 'sin (A + B)', 'sin (A + B)', 'sin(A+B)', 'sin~A cos~B + cos~A sin~B', { idn: true });
f('trig', 'tg-sinamb', 'sin (A − B)', 'sin (A − B)', 'sin(A−B)', 'sin~A cos~B − cos~A sin~B', { idn: true });
f('trig', 'tg-cosab', 'cos (A + B)', 'cos (A + B)', 'cos(A+B)', 'cos~A cos~B − sin~A sin~B', { idn: true, mistake: ['Sign is opposite: cos(A+B) has a minus', 'चिह्न उल्टा होता है: cos(A+B) में ऋण आता है'] });
f('trig', 'tg-cosamb', 'cos (A − B)', 'cos (A − B)', 'cos(A−B)', 'cos~A cos~B + sin~A sin~B', { idn: true });
f('trig', 'tg-tanab', 'tan (A + B)', 'tan (A + B)', 'tan(A+B)', '( tan~A + tan~B ) / ( 1 − tan~A tan~B )', { idn: true });
f('trig', 'tg-tanamb', 'tan (A − B)', 'tan (A − B)', 'tan(A−B)', '( tan~A − tan~B ) / ( 1 + tan~A tan~B )', { idn: true });
f('trig', 'tg-sin2', 'sin 2A', 'sin 2A', 'sin 2A', '2 sin~A cos~A', { idn: true });
f('trig', 'tg-cos2a', 'cos 2A (first form)', 'cos 2A (पहला रूप)', 'cos 2A', 'cos^2~A − sin^2~A', { idn: true });
f('trig', 'tg-cos2b', 'cos 2A (in sin)', 'cos 2A (sin में)', 'cos 2A', '1 − 2 sin^2~A', { idn: true });
f('trig', 'tg-cos2c', 'cos 2A (in cos)', 'cos 2A (cos में)', 'cos 2A', '2 cos^2~A − 1', { idn: true });
f('trig', 'tg-tan2', 'tan 2A', 'tan 2A', 'tan 2A', '2 tan~A / ( 1 − tan^2~A )', { idn: true });
f('trig', 'tg-sin3', 'sin 3A', 'sin 3A', 'sin 3A', '3 sin~A − 4 sin^3~A', { idn: true });
f('trig', 'tg-cos3', 'cos 3A', 'cos 3A', 'cos 3A', '4 cos^3~A − 3 cos~A', { idn: true });
f('trig', 'tg-prod', '2 sin A cos B', '2 sin A cos B', '2 sin A cos B', 'sin(A+B) + sin(A−B)', { idn: true });
f('trig', 'tg-sumsin', 'sin C + sin D', 'sin C + sin D', 'sin C + sin D', '2 sin((C+D)/2) cos((C−D)/2)', { idn: true });
f('trig', 'tg-max', 'Maximum value of a sin θ + b cos θ', 'a sin θ + b cos θ का अधिकतम मान', 'Max', '√( a^2 + b^2 )', { sets: [{ a: 3, b: 4 }, { a: 5, b: 12 }, { a: 8, b: 15 }], trick: ['Minimum value is −√(a² + b²)', 'न्यूनतम मान −√(a² + b²) होता है'] });
s('trig', 'tg-minmax', 'Minimum of a tan²θ + b cot²θ', 'a tan²θ + b cot²θ का न्यूनतम मान', 'Min = 2 √(ab)', ['The same rule works for a sec²θ + b cos²θ and a sin²θ + b cosec²θ when a ≥ b.', 'यही नियम a sec²θ + b cos²θ और a sin²θ + b cosec²θ पर लागू होता है, जब a ≥ b हो।']);
s('trig', 'tg-height', 'Heights and distances', 'ऊँचाई और दूरी', 'tan θ = height / distance', ['Ratios of sides: 30°–60°–90° triangle = 1 : √3 : 2, and 45°–45°–90° triangle = 1 : 1 : √2.', 'भुजाओं का अनुपात: 30°–60°–90° त्रिभुज = 1 : √3 : 2, और 45°–45°–90° त्रिभुज = 1 : 1 : √2।']);

/* ───────────────────────── Algebra ───────────────────────── */
f('alg', 'al-1', '(a + b)²', '(a + b)²', '(a+b)^2', 'a^2 + 2ab + b^2', { idn: true });
f('alg', 'al-2', '(a − b)²', '(a − b)²', '(a−b)^2', 'a^2 − 2ab + b^2', { idn: true });
f('alg', 'al-3', 'a² − b²', 'a² − b²', 'a^2 − b^2', '(a+b) (a−b)', { idn: true });
f('alg', 'al-4', '(a + b)³', '(a + b)³', '(a+b)^3', 'a^3 + b^3 + 3ab (a+b)', { idn: true });
f('alg', 'al-5', '(a − b)³', '(a − b)³', '(a−b)^3', 'a^3 − b^3 − 3ab (a−b)', { idn: true });
f('alg', 'al-6', 'a³ + b³', 'a³ + b³', 'a^3 + b^3', '(a+b) ( a^2 − ab + b^2 )', { idn: true, mistake: ['The middle sign is opposite to the first bracket', 'बीच का चिह्न पहले कोष्ठक से उल्टा होता है'] });
f('alg', 'al-7', 'a³ − b³', 'a³ − b³', 'a^3 − b^3', '(a−b) ( a^2 + ab + b^2 )', { idn: true });
f('alg', 'al-8', '(a + b + c)²', '(a + b + c)²', '(a+b+c)^2', 'a^2 + b^2 + c^2 + 2 (ab+bc+ca)', { idn: true });
f('alg', 'al-9', 'a³ + b³ + c³ − 3abc', 'a³ + b³ + c³ − 3abc', 'a^3 + b^3 + c^3 − 3abc', '(a+b+c) ( a^2 + b^2 + c^2 − ab − bc − ca )', { idn: true, trick: ['If a + b + c = 0, then a³ + b³ + c³ = 3abc', 'यदि a + b + c = 0 हो, तो a³ + b³ + c³ = 3abc'] });
f('alg', 'al-10', '(a + b)² − (a − b)²', '(a + b)² − (a − b)²', '(a+b)^2 − (a−b)^2', '4 a b', { idn: true });
f('alg', 'al-11', '(a + b)² + (a − b)²', '(a + b)² + (a − b)²', '(a+b)^2 + (a−b)^2', '2 ( a^2 + b^2 )', { idn: true });
f('alg', 'al-12', '(x + 1/x)²', '(x + 1/x)²', '(x + 1/x)^2', 'x^2 + 1/x^2 + 2', { idn: true, trick: ['If x + 1/x = k, then x² + 1/x² = k² − 2', 'यदि x + 1/x = k हो, तो x² + 1/x² = k² − 2'] });
f('alg', 'al-13', '(x − 1/x)²', '(x − 1/x)²', '(x − 1/x)^2', 'x^2 + 1/x^2 − 2', { idn: true });
f('alg', 'al-14', '(x + 1/x)³', '(x + 1/x)³', '(x + 1/x)^3', 'x^3 + 1/x^3 + 3 (x+1/x)', { idn: true, trick: ['If x + 1/x = k, then x³ + 1/x³ = k³ − 3k', 'यदि x + 1/x = k हो, तो x³ + 1/x³ = k³ − 3k'] });
s('alg', 'al-quad', 'Roots of a quadratic equation', 'द्विघात समीकरण के मूल', 'x = ( −b ± √(b² − 4ac) ) / 2a', ['For ax² + bx + c = 0. D = b² − 4ac: D > 0 gives two different real roots, D = 0 equal roots, D < 0 no real root.', 'ax² + bx + c = 0 के लिए। D = b² − 4ac: D > 0 पर दो भिन्न वास्तविक मूल, D = 0 पर बराबर मूल, D < 0 पर कोई वास्तविक मूल नहीं।']);
f('alg', 'al-sumr', 'Sum of roots', 'मूलों का योग', 'α + β', '−b / a', { sets: [{ a: 1, b: -5 }, { a: 2, b: 6 }, { a: 1, b: 7 }] });
f('alg', 'al-prodr', 'Product of roots', 'मूलों का गुणनफल', 'α β', 'c / a', { sets: [{ a: 1, c: 6 }, { a: 2, c: 10 }, { a: 3, c: -12 }] });
s('alg', 'al-ind', 'Laws of indices', 'घातांक के नियम', 'aᵐ × aⁿ = aᵐ⁺ⁿ   aᵐ ÷ aⁿ = aᵐ⁻ⁿ   (aᵐ)ⁿ = aᵐⁿ   a⁰ = 1   a⁻ⁿ = 1/aⁿ', ['Also (ab)ⁿ = aⁿ bⁿ and a^(1/n) = ⁿ√a.', 'साथ ही (ab)ⁿ = aⁿ bⁿ और a^(1/n) = ⁿ√a।']);
f('alg', 'al-apn', 'nth term of an AP', 'समांतर श्रेढ़ी का nवाँ पद', 'Tn', 'a + (n−1) d', { leg: ['a = first term, d = common difference', 'a = पहला पद, d = सार्व अंतर'], sets: grid({ a: [3, 7], d: [4, 5], n: [10, 15, 20] }) });
f('alg', 'al-aps', 'Sum of n terms of an AP', 'समांतर श्रेढ़ी के n पदों का योग', 'Sn', 'n/2 × ( 2a + (n−1) d )', { leg: ['a = first term, d = common difference', 'a = पहला पद, d = सार्व अंतर'], sets: grid({ a: [3, 7], d: [4, 5], n: [10, 20] }) });
f('alg', 'al-gpn', 'nth term of a GP', 'गुणोत्तर श्रेढ़ी का nवाँ पद', 'Tn', 'a × r^(n−1)', { leg: ['a = first term, r = common ratio', 'a = पहला पद, r = सार्व अनुपात'], sets: grid({ a: [2, 3], r: [2, 3], n: [4, 5, 6] }) });
f('alg', 'al-gps', 'Sum of n terms of a GP', 'गुणोत्तर श्रेढ़ी के n पदों का योग', 'Sn', 'a × ( r^n − 1 ) / (r−1)', { leg: ['a = first term, r = common ratio (r > 1)', 'a = पहला पद, r = सार्व अनुपात (r > 1)'], sets: grid({ a: [2, 3], r: [2, 3], n: [4, 5] }) });
f('alg', 'al-gpinf', 'Sum of an infinite GP', 'अनंत गुणोत्तर श्रेढ़ी का योग', 'S', 'a / (1−r)', { leg: ['Only when |r| < 1', 'केवल जब |r| < 1 हो'], sets: [{ a: 6, r: 0.5 }, { a: 9, r: 0.25 }, { a: 4, r: 0.2 }] });

/* ───────────────────────── Number system ───────────────────────── */
f('num', 'nm-sumn', 'Sum of first n natural numbers', 'प्रथम n प्राकृत संख्याओं का योग', 'S', 'n × (n+1) / 2', { sets: grid({ n: [10, 20, 25, 50, 100] }) });
f('num', 'nm-sumsq', 'Sum of squares of first n natural numbers', 'प्रथम n प्राकृत संख्याओं के वर्गों का योग', 'S', 'n × (n+1) × (2n+1) / 6', { sets: grid({ n: [5, 10, 12, 20] }) });
f('num', 'nm-sumcb', 'Sum of cubes of first n natural numbers', 'प्रथम n प्राकृत संख्याओं के घनों का योग', 'S', '( n × (n+1) / 2 )^2', { sets: grid({ n: [4, 5, 10] }) });
f('num', 'nm-odd', 'Sum of first n odd numbers', 'प्रथम n विषम संख्याओं का योग', 'S', 'n^2', { sets: grid({ n: [8, 12, 15, 20] }) });
f('num', 'nm-even', 'Sum of first n even numbers', 'प्रथम n सम संख्याओं का योग', 'S', 'n × (n+1)', { sets: grid({ n: [8, 12, 15, 20] }) });
s('num', 'nm-lcm', 'LCM and HCF of two numbers', 'दो संख्याओं का LCM और HCF', 'LCM × HCF = a × b', ['For fractions: LCM = LCM of numerators / HCF of denominators, and HCF = HCF of numerators / LCM of denominators.', 'भिन्नों के लिए: LCM = अंशों का LCM / हरों का HCF, और HCF = अंशों का HCF / हरों का LCM।']);
s('num', 'nm-factors', 'Number of factors', 'गुणनखंडों की संख्या', 'N = aᵖ × bᵠ × cʳ  →  (p+1)(q+1)(r+1)', ['Write the number as a product of prime powers first.', 'पहले संख्या को अभाज्य घातों के गुणनफल के रूप में लिखें।']);
s('num', 'nm-div1', 'Divisibility by 2, 3, 4, 5, 6', '2, 3, 4, 5, 6 से विभाज्यता', null, ['2: last digit even. 3: digit sum divisible by 3. 4: last two digits divisible by 4. 5: last digit 0 or 5. 6: divisible by both 2 and 3.', '2: अंतिम अंक सम। 3: अंकों का योग 3 से विभाज्य। 4: अंतिम दो अंक 4 से विभाज्य। 5: अंतिम अंक 0 या 5। 6: 2 और 3 दोनों से विभाज्य।']);
s('num', 'nm-div2', 'Divisibility by 8, 9, 11', '8, 9, 11 से विभाज्यता', null, ['8: last three digits divisible by 8. 9: digit sum divisible by 9. 11: (sum of digits at odd places) − (sum at even places) is 0 or a multiple of 11.', '8: अंतिम तीन अंक 8 से विभाज्य। 9: अंकों का योग 9 से विभाज्य। 11: (विषम स्थानों के अंकों का योग) − (सम स्थानों के अंकों का योग) 0 या 11 का गुणज।']);
s('num', 'nm-unit', 'Unit digit cycles', 'इकाई अंक का चक्र', '2 → 2,4,8,6   3 → 3,9,7,1   7 → 7,9,3,1   8 → 8,4,2,6', ['Digits 0, 1, 5, 6 always give the same unit digit. 4 and 9 repeat every 2 powers. Divide the power by 4 and use the remainder.', '0, 1, 5, 6 का इकाई अंक हमेशा वही रहता है। 4 और 9 हर 2 घात पर दोहराते हैं। घात को 4 से भाग देकर शेषफल का उपयोग करें।']);

/* ───────────────────────── Arithmetic ───────────────────────── */
s('arith', 'ar-pct', 'Percentage change', 'प्रतिशत परिवर्तन', '(new − old) / old × 100', ['x% of y = y% of x. Use the fraction table: 1/8 = 12.5%, 1/6 = 16.67%, 1/7 = 14.28%.', 'y का x% = x का y%। भिन्न तालिका का उपयोग करें: 1/8 = 12.5%, 1/6 = 16.67%, 1/7 = 14.28%।']);
f('arith', 'ar-succ', 'Net effect of two successive changes', 'दो क्रमिक परिवर्तनों का कुल प्रभाव', 'Net %', 'a + b + ab/100', { leg: ['Put a minus sign for a decrease', 'कमी के लिए ऋण चिह्न लगाएँ'], sets: [{ a: 10, b: 20 }, { a: 20, b: 25 }, { a: 10, b: 10 }, { a: 20, b: -20 }, { a: 25, b: -20 }, { a: 30, b: -10 }] });
f('arith', 'ar-profit', 'Profit percent', 'लाभ प्रतिशत', 'P %', '(S−C) / C × 100', { leg: ['S = selling price, C = cost price', 'S = विक्रय मूल्य, C = क्रय मूल्य'], sets: [{ S: 600, C: 500 }, { S: 750, C: 600 }, { S: 1320, C: 1100 }, { S: 90, C: 75 }], mistake: ['Profit % is always on cost price, not selling price', 'लाभ % हमेशा क्रय मूल्य पर निकलता है, विक्रय मूल्य पर नहीं'] });
f('arith', 'ar-sp', 'Selling price from profit percent', 'लाभ प्रतिशत से विक्रय मूल्य', 'S', 'C × (100+p) / 100', { leg: ['C = cost price, p = profit %', 'C = क्रय मूल्य, p = लाभ %'], sets: grid({ C: [400, 500, 1200], p: [10, 20, 25] }) });
f('arith', 'ar-disc', 'Discount percent', 'छूट प्रतिशत', 'D %', '(M−S) / M × 100', { leg: ['M = marked price, S = selling price', 'M = अंकित मूल्य, S = विक्रय मूल्य'], sets: [{ M: 800, S: 680 }, { M: 1000, S: 850 }, { M: 500, S: 400 }, { M: 1200, S: 1080 }] });
f('arith', 'ar-sdisc', 'Single discount equal to two discounts', 'दो छूटों के बराबर एकल छूट', 'D %', 'a + b − ab/100', { sets: [{ a: 10, b: 20 }, { a: 20, b: 25 }, { a: 10, b: 10 }, { a: 30, b: 20 }, { a: 40, b: 25 }] });
f('arith', 'ar-si', 'Simple interest', 'साधारण ब्याज', 'SI', 'P × R × T / 100', { leg: ['P = principal, R = rate %, T = time in years', 'P = मूलधन, R = दर %, T = समय (वर्ष)'], sets: grid({ P: [2000, 5000, 8000], R: [5, 8, 10], T: [2, 3] }) });
f('arith', 'ar-ci', 'Amount in compound interest', 'चक्रवृद्धि ब्याज में मिश्रधन', 'A', 'P × (1+R/100)^T', { leg: ['P = principal, R = rate %, T = time in years', 'P = मूलधन, R = दर %, T = समय (वर्ष)'], sets: grid({ P: [1000, 5000, 8000], R: [10, 20], T: [2, 3] }), trick: ['CI = Amount − Principal', 'चक्रवृद्धि ब्याज = मिश्रधन − मूलधन'] });
f('arith', 'ar-cisi2', 'CI − SI for 2 years', '2 वर्ष के लिए CI − SI', 'Diff', 'P × (R/100)^2', { sets: grid({ P: [1000, 5000, 8000], R: [5, 10, 20] }) });
f('arith', 'ar-cisi3', 'CI − SI for 3 years', '3 वर्ष के लिए CI − SI', 'Diff', 'P × (R/100)^2 × (3+R/100)', { sets: grid({ P: [1000, 8000], R: [5, 10] }) });
s('arith', 'ar-avg', 'Average', 'औसत', 'Average = Sum / Number', ['Average of first n natural numbers = (n + 1)/2. Average of equally spaced numbers = (first + last)/2.', 'प्रथम n प्राकृत संख्याओं का औसत = (n + 1)/2। समान अंतर वाली संख्याओं का औसत = (पहली + अंतिम)/2।']);
f('arith', 'ar-avgspeed', 'Average speed for equal distances', 'समान दूरी के लिए औसत चाल', 'Avg', '2 × x × y / (x+y)', { leg: ['x, y = the two speeds', 'x, y = दोनों चालें'], sets: [{ x: 40, y: 60 }, { x: 30, y: 60 }, { x: 20, y: 30 }, { x: 60, y: 90 }], mistake: ['Taking (x + y)/2 is wrong here', 'यहाँ (x + y)/2 लेना गलत है'] });
f('arith', 'ar-work', 'Time taken together (time and work)', 'साथ मिलकर लगा समय (समय और कार्य)', 'T', 'x × y / (x+y)', { leg: ['A takes x days and B takes y days alone', 'A अकेले x दिन और B अकेले y दिन लेता है'], sets: [{ x: 10, y: 15 }, { x: 12, y: 24 }, { x: 20, y: 30 }, { x: 6, y: 12 }, { x: 15, y: 30 }], trick: ['The same formula works for two pipes filling a tank', 'यही सूत्र टंकी भरने वाले दो नलों पर भी लागू होता है'] });
s('arith', 'ar-tsd', 'Speed, distance and time', 'चाल, दूरी और समय', 'Distance = Speed × Time', ['km/h to m/s: multiply by 5/18. m/s to km/h: multiply by 18/5.', 'km/h से m/s: 5/18 से गुणा करें। m/s से km/h: 18/5 से गुणा करें।']);
f('arith', 'ar-train', 'Time for two trains to cross (opposite directions)', 'दो रेलगाड़ियों को पार करने में समय (विपरीत दिशा)', 'T', '(a+b) / (u+v)', { leg: ['a, b = lengths of trains; u, v = speeds. Same direction: divide by (u − v).', 'a, b = गाड़ियों की लंबाई; u, v = चाल। समान दिशा में: (u − v) से भाग दें।'], sets: [{ a: 120, b: 180, u: 10, v: 20 }, { a: 150, b: 250, u: 15, v: 25 }, { a: 100, b: 140, u: 8, v: 12 }] });
f('arith', 'ar-boat', 'Speed of boat in still water', 'शांत जल में नाव की चाल', 'B', '(d+u) / 2', { leg: ['d = downstream speed, u = upstream speed', 'd = धारा के अनुकूल चाल, u = धारा के प्रतिकूल चाल'], sets: [{ d: 18, u: 12 }, { d: 20, u: 10 }, { d: 15, u: 9 }] });
f('arith', 'ar-stream', 'Speed of the stream', 'धारा की चाल', 'S', '(d−u) / 2', { leg: ['d = downstream speed, u = upstream speed', 'd = धारा के अनुकूल चाल, u = धारा के प्रतिकूल चाल'], sets: [{ d: 18, u: 12 }, { d: 20, u: 10 }, { d: 15, u: 9 }] });
s('arith', 'ar-allig', 'Rule of alligation', 'मिश्रण (एलिगेशन) का नियम', 'Cheaper : Dearer = (d − m) : (m − c)', ['c = cheaper price, d = dearer price, m = mean price.', 'c = सस्ते का मूल्य, d = महँगे का मूल्य, m = औसत मूल्य।']);
s('arith', 'ar-partner', 'Partnership', 'साझेदारी', 'Profit ratio = (C1 × T1) : (C2 × T2)', ['Profit is shared in the ratio of capital × time.', 'लाभ, पूँजी × समय के अनुपात में बँटता है।']);
f('arith', 'ar-meanp', 'Mean proportional of a and b', 'a और b का मध्यानुपाती', 'x', '√( a × b )', { sets: [{ a: 4, b: 9 }, { a: 2, b: 32 }, { a: 5, b: 45 }, { a: 3, b: 27 }] });

/* ───────────────────────── Statistics & DI ───────────────────────── */
s('stat', 'st-mean', 'Mean', 'माध्य', 'Mean = Σx / n', ['Add all values and divide by how many there are.', 'सभी मानों का योग करके उनकी संख्या से भाग दें।']);
s('stat', 'st-median', 'Median', 'माध्यिका', 'n odd: ((n+1)/2)th value   |   n even: average of (n/2)th and (n/2+1)th values', ['Arrange the values in increasing order first.', 'पहले मानों को बढ़ते क्रम में लगाएँ।']);
s('stat', 'st-mode', 'Mode and the empirical relation', 'बहुलक और अनुभवजन्य संबंध', 'Mode = 3 Median − 2 Mean', ['Mode is the value that comes most often.', 'बहुलक वह मान है जो सबसे अधिक बार आता है।']);
s('stat', 'st-range', 'Range', 'परिसर', 'Range = Highest − Lowest');
s('stat', 'st-pie', 'Pie chart', 'पाई चार्ट', 'Angle = (value / total) × 360°', ['1% of a pie chart = 3.6°.', 'पाई चार्ट का 1% = 3.6°।']);
s('stat', 'st-di', 'Data interpretation shortcuts', 'DI के शॉर्टकट', '% change = (difference / old value) × 100', ['Read the units and headings first. Compare with ratios and approximation instead of full calculation.', 'पहले इकाई और शीर्षक पढ़ें। पूरी गणना की जगह अनुपात और सन्निकटन से तुलना करें।']);

/* ───────────────────────── Physics (General Science, NEET starter) ───────────────────────── */
f('phy', 'ph-speed', 'Speed', 'चाल', 'v', 'd / t', { leg: ['d = distance, t = time', 'd = दूरी, t = समय'], sets: [{ d: 150, t: 3 }, { d: 240, t: 4 }, { d: 90, t: 2 }] });
f('phy', 'ph-acc', 'Acceleration', 'त्वरण', 'a', '(v−u) / t', { leg: ['u = initial velocity, v = final velocity, t = time', 'u = प्रारंभिक वेग, v = अंतिम वेग, t = समय'], sets: [{ v: 30, u: 10, t: 4 }, { v: 25, u: 5, t: 5 }, { v: 40, u: 0, t: 8 }] });
f('phy', 'ph-eq1', 'First equation of motion', 'गति का पहला समीकरण', 'v', 'u + a × t', { leg: ['u = initial velocity, a = acceleration, t = time', 'u = प्रारंभिक वेग, a = त्वरण, t = समय'], sets: [{ u: 5, a: 2, t: 10 }, { u: 0, a: 4, t: 6 }, { u: 10, a: 3, t: 5 }] });
f('phy', 'ph-eq2', 'Second equation of motion', 'गति का दूसरा समीकरण', 's', 'u × t + 1/2 × a × t^2', { leg: ['s = distance covered', 's = तय की गई दूरी'], sets: [{ u: 5, a: 2, t: 10 }, { u: 0, a: 4, t: 6 }, { u: 10, a: 2, t: 4 }] });
f('phy', 'ph-eq3', 'Third equation of motion', 'गति का तीसरा समीकरण', 'v²', 'u^2 + 2 × a × s', { sets: [{ u: 0, a: 5, s: 10 }, { u: 4, a: 2, s: 12 }] });
f('phy', 'ph-force', "Force (Newton's second law)", 'बल (न्यूटन का दूसरा नियम)', 'F', 'm × a', { leg: ['m = mass, a = acceleration', 'm = द्रव्यमान, a = त्वरण'], sets: [{ m: 5, a: 4 }, { m: 12, a: 3 }, { m: 50, a: 2 }] });
f('phy', 'ph-momentum', 'Momentum', 'संवेग', 'p', 'm × v', { leg: ['m = mass, v = velocity', 'm = द्रव्यमान, v = वेग'], sets: [{ m: 5, v: 4 }, { m: 2, v: 15 }] });
f('phy', 'ph-weight', 'Weight', 'भार', 'W', 'm × g', { leg: ['g = acceleration due to gravity (about 9.8 m/s²)', 'g = गुरुत्वीय त्वरण (लगभग 9.8 m/s²)'], sets: [{ m: 5, g: 10 }, { m: 60, g: 10 }] });
f('phy', 'ph-work', 'Work done', 'किया गया कार्य', 'W', 'F × s', { leg: ['F = force, s = displacement in the direction of force', 'F = बल, s = बल की दिशा में विस्थापन'], sets: [{ F: 20, s: 5 }, { F: 50, s: 8 }] });
f('phy', 'ph-ke', 'Kinetic energy', 'गतिज ऊर्जा', 'KE', '1/2 × m × v^2', { sets: [{ m: 4, v: 10 }, { m: 2, v: 6 }, { m: 10, v: 4 }], mistake: ['Forgetting to square the velocity', 'वेग का वर्ग करना भूल जाना'] });
f('phy', 'ph-pe', 'Potential energy', 'स्थितिज ऊर्जा', 'PE', 'm × g × h', { sets: [{ m: 5, g: 10, h: 4 }, { m: 2, g: 10, h: 15 }] });
f('phy', 'ph-power', 'Power', 'शक्ति', 'P', 'W / t', { leg: ['W = work done, t = time', 'W = किया गया कार्य, t = समय'], sets: [{ W: 600, t: 12 }, { W: 1000, t: 20 }] });
f('phy', 'ph-pressure', 'Pressure', 'दाब', 'P', 'F / A', { leg: ['F = force, A = area', 'F = बल, A = क्षेत्रफल'], sets: [{ F: 200, A: 4 }, { F: 90, A: 3 }] });
f('phy', 'ph-density', 'Density', 'घनत्व', 'ρ', 'm / V', { leg: ['m = mass, V = volume', 'm = द्रव्यमान, V = आयतन'], sets: [{ m: 200, V: 25 }, { m: 540, V: 200 }] });
f('phy', 'ph-grav', "Newton's law of gravitation", 'न्यूटन का गुरुत्वाकर्षण नियम', 'F', 'G × m1 × m2 / r^2', { leg: ['G = gravitational constant, r = distance between the masses', 'G = गुरुत्वाकर्षण नियतांक, r = द्रव्यमानों के बीच की दूरी'] });
f('phy', 'ph-ohm', "Ohm's law", 'ओम का नियम', 'V', 'I × R', { leg: ['I = current, R = resistance', 'I = धारा, R = प्रतिरोध'], sets: [{ I: 2, R: 6 }, { I: 0.5, R: 40 }, { I: 3, R: 15 }] });
f('phy', 'ph-epower', 'Electric power', 'विद्युत शक्ति', 'P', 'V × I', { sets: [{ V: 220, I: 5 }, { V: 12, I: 2 }] });
f('phy', 'ph-heat', "Heat produced (Joule's law)", 'उत्पन्न ऊष्मा (जूल का नियम)', 'H', 'I^2 × R × t', { sets: [{ I: 2, R: 10, t: 5 }, { I: 3, R: 4, t: 10 }] });
f('phy', 'ph-series', 'Resistances in series', 'श्रेणीक्रम में प्रतिरोध', 'R', 'R1 + R2', { sets: [{ R1: 4, R2: 6 }, { R1: 10, R2: 15 }] });
f('phy', 'ph-parallel', 'Two resistances in parallel', 'समांतर क्रम में दो प्रतिरोध', 'R', 'R1 × R2 / (R1+R2)', { sets: [{ R1: 6, R2: 3 }, { R1: 10, R2: 15 }, { R1: 4, R2: 12 }], mistake: ['Adding them like a series connection', 'श्रेणीक्रम की तरह जोड़ देना'] });
f('phy', 'ph-charge', 'Electric charge', 'विद्युत आवेश', 'Q', 'I × t', { sets: [{ I: 2, t: 30 }, { I: 0.5, t: 120 }] });
f('phy', 'ph-wave', 'Wave speed', 'तरंग की चाल', 'v', 'f × λ', { leg: ['f = frequency, λ = wavelength', 'f = आवृत्ति, λ = तरंगदैर्ध्य'], sets: [{ f: 50, λ: 4 }, { f: 200, λ: 1.7 }] });
f('phy', 'ph-freq', 'Frequency and time period', 'आवृत्ति और आवर्तकाल', 'f', '1 / T', { leg: ['T = time period', 'T = आवर्तकाल'], sets: [{ T: 0.02 }, { T: 0.5 }, { T: 0.25 }] });
f('phy', 'ph-pendulum', 'Time period of a simple pendulum', 'सरल लोलक का आवर्तकाल', 'T', '2 × π × √(l/g)', { leg: ['l = length of the pendulum', 'l = लोलक की लंबाई'], trick: ['It does not depend on the mass of the bob', 'यह गोलक के द्रव्यमान पर निर्भर नहीं करता'] });
f('phy', 'ph-lenspower', 'Power of a lens', 'लेंस की क्षमता', 'P', '1 / f', { leg: ['f = focal length in metres; P is in dioptre', 'f = फोकस दूरी (मीटर में); P डायोप्टर में'], sets: [{ f: 0.5 }, { f: 0.25 }, { f: 2 }] });
f('phy', 'ph-refr', 'Refractive index', 'अपवर्तनांक', 'n', 'c / v', { leg: ['c = speed of light in vacuum, v = speed of light in the medium', 'c = निर्वात में प्रकाश की चाल, v = माध्यम में प्रकाश की चाल'] });
f('phy', 'ph-emc', 'Mass–energy relation', 'द्रव्यमान–ऊर्जा संबंध', 'E', 'm × c^2', { leg: ['c = speed of light', 'c = प्रकाश की चाल'] });
s('phy', 'ph-mirror', 'Mirror formula and lens formula', 'दर्पण सूत्र और लेंस सूत्र', 'Mirror: 1/f = 1/v + 1/u   |   Lens: 1/f = 1/v − 1/u', ['f = focal length, u = object distance, v = image distance. Magnification of a mirror m = −v/u, of a lens m = v/u.', 'f = फोकस दूरी, u = वस्तु की दूरी, v = प्रतिबिंब की दूरी। दर्पण का आवर्धन m = −v/u, लेंस का m = v/u।']);
s('phy', 'ph-newton', "Newton's laws of motion", 'न्यूटन के गति के नियम', null, ['First: a body stays at rest or in uniform motion unless a force acts (inertia). Second: F = ma. Third: every action has an equal and opposite reaction.', 'पहला: जब तक बल न लगे, वस्तु विराम या एकसमान गति में रहती है (जड़त्व)। दूसरा: F = ma। तीसरा: प्रत्येक क्रिया की बराबर और विपरीत प्रतिक्रिया होती है।']);

export const FORMULAS: readonly Formula[] = list;
export const FORMULA_BY_ID: Record<string, Formula> = Object.fromEntries(list.map((x) => [x.id, x]));
export const chapterOf = (id: ChapterId) => CHAPTERS.find((c) => c.id === id)!;

/** Meaning of common letters, used when a formula has no legend of its own. */
export const LETTERS: Record<string, [string, string]> = {
  r: ['radius', 'त्रिज्या'],
  R: ['outer / bigger radius', 'बाहरी / बड़ी त्रिज्या'],
  h: ['height', 'ऊँचाई'],
  l: ['length', 'लंबाई'],
  b: ['breadth / base', 'चौड़ाई / आधार'],
  a: ['side', 'भुजा'],
  d1: ['diagonal 1', 'विकर्ण 1'],
  d2: ['diagonal 2', 'विकर्ण 2'],
  θ: ['angle in degrees', 'कोण (अंश में)'],
  n: ['number of terms', 'पदों की संख्या'],
};
