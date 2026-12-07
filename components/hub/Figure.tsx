/** Labelled line drawings of shapes, in brand colours. Each one draws itself on first view. */
const T = ({ x, y, children }: { x: number; y: number; children: string }) => (
  <text x={x} y={y} fontSize="9" fontWeight="700" fill="var(--ht2)" stroke="none" textAnchor="middle" style={{ fontFamily: 'var(--font-grotesk)' }}>
    {children}
  </text>
);
const dash = { stroke: 'var(--ht2)', strokeDasharray: '3 3', strokeWidth: 1, className: 'd' } as const;

const SHAPES: Record<string, React.ReactNode> = {
  square: (
    <>
      <rect x="35" y="15" width="60" height="60" />
      <line x1="35" y1="75" x2="95" y2="15" {...dash} />
      <T x={65} y={87}>a</T>
      <T x={103} y={48}>a</T>
      <T x={58} y={43}>d</T>
    </>
  ),
  rectangle: (
    <>
      <rect x="20" y="22" width="90" height="48" />
      <line x1="20" y1="70" x2="110" y2="22" {...dash} />
      <T x={65} y={83}>l</T>
      <T x={117} y={49}>b</T>
    </>
  ),
  triangle: (
    <>
      <polygon points="20,75 110,75 78,15" />
      <line x1="78" y1="15" x2="78" y2="75" {...dash} />
      <T x={65} y={87}>b</T>
      <T x={85} y={50}>h</T>
    </>
  ),
  right: (
    <>
      <polygon points="25,75 105,75 25,15" />
      <rect x="25" y="67" width="8" height="8" strokeWidth="1" />
      <T x={65} y={87}>b</T>
      <T x={17} y={48}>p</T>
      <T x={72} y={40}>h</T>
    </>
  ),
  equilateral: (
    <>
      <polygon points="25,76 105,76 65,8" />
      <line x1="65" y1="8" x2="65" y2="76" {...dash} />
      <T x={65} y={88}>a</T>
      <T x={38} y={40}>a</T>
      <T x={72} y={52}>h</T>
    </>
  ),
  circle: (
    <>
      <circle cx="65" cy="45" r="34" />
      <line x1="65" y1="45" x2="99" y2="45" {...dash} />
      <T x={82} y={41}>r</T>
    </>
  ),
  semicircle: (
    <>
      <path d="M25 65 A40 40 0 0 1 105 65 Z" />
      <line x1="65" y1="65" x2="65" y2="25" {...dash} />
      <T x={72} y={48}>r</T>
    </>
  ),
  sector: (
    <>
      <path d="M40 75 L100 75 A60 60 0 0 0 70 23 Z" />
      <path d="M56 75 A16 16 0 0 0 48 61" strokeWidth="1" />
      <T x={62} y={67}>θ</T>
      <T x={72} y={86}>r</T>
    </>
  ),
  ring: (
    <>
      <circle cx="65" cy="45" r="36" />
      <circle cx="65" cy="45" r="18" />
      <line x1="65" y1="45" x2="101" y2="45" {...dash} />
      <T x={92} y={41}>R</T>
      <T x={74} y={41}>r</T>
    </>
  ),
  parallelogram: (
    <>
      <polygon points="20,72 90,72 110,22 40,22" />
      <line x1="40" y1="22" x2="40" y2="72" {...dash} />
      <T x={55} y={85}>b</T>
      <T x={47} y={50}>h</T>
    </>
  ),
  rhombus: (
    <>
      <polygon points="65,8 108,45 65,82 22,45" />
      <line x1="22" y1="45" x2="108" y2="45" {...dash} />
      <line x1="65" y1="8" x2="65" y2="82" {...dash} />
      <T x={88} y={41}>d1</T>
      <T x={73} y={66}>d2</T>
    </>
  ),
  trapezium: (
    <>
      <polygon points="15,72 115,72 90,22 40,22" />
      <line x1="40" y1="22" x2="40" y2="72" {...dash} />
      <T x={65} y={17}>a</T>
      <T x={65} y={85}>b</T>
      <T x={47} y={50}>h</T>
    </>
  ),
  hexagon: (
    <>
      <polygon points="45,12 85,12 105,45 85,78 45,78 25,45" />
      <T x={65} y={88}>a</T>
    </>
  ),
  cube: (
    <>
      <rect x="28" y="30" width="48" height="48" />
      <path d="M28 30 L46 12 L94 12 L76 30 M94 12 L94 60 L76 78" />
      <T x={52} y={88}>a</T>
    </>
  ),
  cuboid: (
    <>
      <rect x="15" y="38" width="70" height="38" />
      <path d="M15 38 L35 18 L105 18 L85 38 M105 18 L105 56 L85 76" />
      <T x={50} y={87}>l</T>
      <T x={102} y={72}>b</T>
      <T x={112} y={40}>h</T>
    </>
  ),
  cylinder: (
    <>
      <ellipse cx="65" cy="18" rx="30" ry="9" />
      <path d="M35 18 L35 70 A30 9 0 0 0 95 70 L95 18" />
      <line x1="65" y1="18" x2="95" y2="18" {...dash} />
      <T x={80} y={15}>r</T>
      <T x={103} y={48}>h</T>
    </>
  ),
  cone: (
    <>
      <path d="M33 70 L65 8 L97 70" />
      <ellipse cx="65" cy="70" rx="32" ry="9" />
      <line x1="65" y1="8" x2="65" y2="70" {...dash} />
      <line x1="65" y1="70" x2="97" y2="70" {...dash} />
      <T x={59} y={46}>h</T>
      <T x={80} y={67}>r</T>
      <T x={90} y={38}>l</T>
    </>
  ),
  frustum: (
    <>
      <ellipse cx="65" cy="20" rx="18" ry="6" />
      <path d="M47 20 L30 70 A35 9 0 0 0 100 70 L83 20" />
      <line x1="65" y1="20" x2="65" y2="70" {...dash} />
      <T x={75} y={16}>r</T>
      <T x={82} y={68}>R</T>
      <T x={59} y={50}>h</T>
    </>
  ),
  sphere: (
    <>
      <circle cx="65" cy="45" r="34" />
      <ellipse cx="65" cy="45" rx="34" ry="10" strokeWidth="1" />
      <line x1="65" y1="45" x2="99" y2="45" {...dash} />
      <T x={82} y={41}>r</T>
    </>
  ),
  hemisphere: (
    <>
      <path d="M25 35 A40 40 0 0 0 105 35" />
      <ellipse cx="65" cy="35" rx="40" ry="10" />
      <line x1="65" y1="35" x2="105" y2="35" {...dash} />
      <T x={85} y={31}>r</T>
    </>
  ),
  pyramid: (
    <>
      <path d="M22 68 L80 78 L108 60 L65 8 Z M65 8 L80 78" />
      <path d="M22 68 L52 54 L108 60" {...dash} />
      <line x1="65" y1="8" x2="65" y2="65" {...dash} />
      <T x={59} y={45}>h</T>
    </>
  ),
};

export const hasFigure = (id?: string) => !!id && id in SHAPES;

export function Figure({ id, size = 120 }: { id: string; size?: number }) {
  if (!hasFigure(id)) return null;
  return (
    <svg viewBox="0 0 130 92" width={size} height={(size * 92) / 130} className="h-fig shrink-0" fill="var(--acc-soft)" stroke="var(--acc)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
      {SHAPES[id]}
    </svg>
  );
}
