import type { Vis } from '@/lib/hub/types';

const S = { stroke: 'var(--acc)', fill: 'var(--acc-soft)', strokeWidth: 2 } as const;
const DIRS: Record<string, [number, number]> = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };

/** Small drawings for reasoning questions: paths, clocks, mirror images, Venn diagrams and figures to count. */
export function QVis({ v, size = 150 }: { v: Vis; size?: number }) {
  if (v.t === 'text') {
    const s = v.rev ? [...v.s].reverse().join('') : v.s;
    return (
      <span className="inline-block select-none font-mono text-2xl font-black tracking-widest" style={{ transform: v.flip === 'x' ? 'scaleX(-1)' : v.flip === 'y' ? 'scaleY(-1)' : undefined }} aria-hidden>
        {s}
      </span>
    );
  }
  if (v.t === 'clock') {
    const ha = ((v.h % 12) + v.m / 60) * 30;
    const ma = v.m * 6;
    const pt = (deg: number, r: number): [number, number] => [50 + r * Math.sin((deg * Math.PI) / 180), 50 - r * Math.cos((deg * Math.PI) / 180)];
    const [hx, hy] = pt(ha, 24);
    const [mx, my] = pt(ma, 36);
    return (
      <svg viewBox="0 0 100 100" width={size * 0.8} height={size * 0.8} aria-hidden>
        <circle cx="50" cy="50" r="46" {...S} />
        {Array.from({ length: 12 }, (_, i) => {
          const [x1, y1] = pt(i * 30, i % 3 === 0 ? 37 : 41);
          const [x2, y2] = pt(i * 30, 45);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--ht2)" strokeWidth={i % 3 === 0 ? 2.5 : 1.2} />;
        })}
        <line x1="50" y1="50" x2={hx} y2={hy} stroke="var(--ht)" strokeWidth="4" strokeLinecap="round" />
        <line x1="50" y1="50" x2={mx} y2={my} stroke="var(--acc)" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="50" cy="50" r="3" fill="var(--ht)" />
      </svg>
    );
  }
  if (v.t === 'path') {
    const pts: [number, number][] = [[0, 0]];
    for (const [d, k] of v.moves) {
      const [x, y] = pts[pts.length - 1];
      pts.push([x + DIRS[d][0] * k, y + DIRS[d][1] * k]);
    }
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const minX = Math.min(...xs);
    const minY = Math.min(...ys);
    const span = Math.max(Math.max(...xs) - minX, Math.max(...ys) - minY, 1);
    const sc = 110 / span;
    const P = pts.map(([x, y]) => [20 + (x - minX) * sc, 20 + (y - minY) * sc] as [number, number]);
    const end = P[P.length - 1];
    return (
      <svg viewBox="0 0 170 150" width={size * 1.1} height={size} aria-hidden>
        <polyline points={P.map((p) => p.join(',')).join(' ')} fill="none" stroke="var(--acc)" strokeWidth="2.5" strokeLinejoin="round" />
        <line x1={P[0][0]} y1={P[0][1]} x2={end[0]} y2={end[1]} stroke="var(--warn)" strokeWidth="2" strokeDasharray="5 4" />
        {v.moves.map(([, k], i) => (
          <text key={i} x={(P[i][0] + P[i + 1][0]) / 2 + 5} y={(P[i][1] + P[i + 1][1]) / 2 - 4} fontSize="10" fontWeight="700" fill="var(--ht2)">{k}</text>
        ))}
        <circle cx={P[0][0]} cy={P[0][1]} r="5" fill="var(--ht)" />
        <circle cx={end[0]} cy={end[1]} r="5" fill="var(--warn)" />
        <text x="150" y="26" fontSize="11" fontWeight="800" fill="var(--ht2)" textAnchor="middle">N</text>
        <path d="M150 52 L150 32 M145 39 L150 31 L155 39" stroke="var(--ht2)" strokeWidth="1.8" fill="none" />
      </svg>
    );
  }
  if (v.t === 'venn') {
    const c = (cx: number, cy: number, r: number, key: number) => <circle key={key} cx={cx} cy={cy} r={r} {...S} fillOpacity={0.6} />;
    const shapes: Record<typeof v.k, React.ReactNode[]> = {
      nested: [c(60, 45, 40, 1), c(60, 48, 27, 2), c(60, 51, 14, 3)],
      'two-in-one': [c(60, 45, 40, 1), c(43, 45, 15, 2), c(77, 45, 15, 3)],
      'three-cross': [c(47, 36, 24, 1), c(73, 36, 24, 2), c(60, 58, 24, 3)],
      'one-in-one-apart': [c(42, 45, 32, 1), c(42, 48, 16, 2), c(98, 45, 18, 3)],
      'two-cross-apart': [c(34, 45, 22, 1), c(58, 45, 22, 2), c(101, 45, 16, 3)],
      apart: [c(22, 45, 17, 1), c(60, 45, 17, 2), c(98, 45, 17, 3)],
    };
    return (
      <svg viewBox="0 0 120 90" width={size * 0.8} height={size * 0.6} aria-hidden>
        {shapes[v.k]}
      </svg>
    );
  }
  if (v.t === 'tri') {
    const parts = v.n + 1;
    return (
      <svg viewBox="0 0 140 110" width={size} height={size * 0.78} aria-hidden>
        <polygon points="70,8 10,100 130,100" {...S} strokeLinejoin="round" />
        {Array.from({ length: v.n }, (_, i) => (
          <line key={i} x1="70" y1="8" x2={10 + (120 * (i + 1)) / parts} y2="100" stroke="var(--acc)" strokeWidth="2" />
        ))}
      </svg>
    );
  }
  const cell = Math.min(110 / v.c, 90 / v.r);
  const w = cell * v.c;
  const h = cell * v.r;
  return (
    <svg viewBox={`0 0 ${w + 8} ${h + 8}`} width={(size * (w + 8)) / 100} height={(size * (h + 8)) / 100} aria-hidden>
      <rect x="4" y="4" width={w} height={h} {...S} />
      {Array.from({ length: v.c - 1 }, (_, i) => <line key={`c${i}`} x1={4 + cell * (i + 1)} y1="4" x2={4 + cell * (i + 1)} y2={4 + h} stroke="var(--acc)" strokeWidth="2" />)}
      {Array.from({ length: v.r - 1 }, (_, i) => <line key={`r${i}`} x1="4" y1={4 + cell * (i + 1)} x2={4 + w} y2={4 + cell * (i + 1)} stroke="var(--acc)" strokeWidth="2" />)}
    </svg>
  );
}
