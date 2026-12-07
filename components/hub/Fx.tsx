import type { ReactNode } from 'react';

/** Renders a formula string: ^2 or ^(n−1) become superscripts, ▢ becomes an empty box. */
export function Fx({ children, className = '' }: { children: string; className?: string }) {
  return <span className={`h-math ${className}`}>{render(children)}</span>;
}

function render(s: string): ReactNode[] {
  const out: ReactNode[] = [];
  let buf = '';
  let i = 0;
  let k = 0;
  const flush = () => {
    if (buf) out.push(buf);
    buf = '';
  };
  while (i < s.length) {
    const c = s[i];
    if (c === '^') {
      flush();
      let inner = '';
      if (s[i + 1] === '(') {
        let depth = 0;
        let j = i + 1;
        for (; j < s.length; j++) {
          if (s[j] === '(') depth++;
          if (s[j] === ')') depth--;
          if (depth === 0) break;
        }
        inner = s.slice(i + 2, j);
        i = j + 1;
      } else {
        const m = /^[A-Za-z0-9]+/.exec(s.slice(i + 1));
        inner = m ? m[0] : '';
        i += 1 + inner.length;
      }
      out.push(<sup key={k++}>{render(inner)}</sup>);
      continue;
    }
    if (c === '▢') {
      flush();
      out.push(
        <span key={k++} className="mx-1 inline-block h-[1.2em] w-[2em] rounded-md border-2 border-dashed border-[var(--acc)] align-middle" aria-label="blank" />,
      );
      i++;
      continue;
    }
    buf += c;
    i++;
  }
  flush();
  return out;
}
