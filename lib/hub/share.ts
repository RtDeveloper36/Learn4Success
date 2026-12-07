/** Draws a score card with the L4S seal and shares it (or downloads it) as a PNG. */
import { BRAND } from '@/lib/brand';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function shareScoreCard(opts: { name: string; title: string; score: string; line: string }) {
  const S = 1080;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d');
  if (!g) return;
  g.fillStyle = '#0a0a0a';
  g.fillRect(0, 0, S, S);
  const grad = g.createRadialGradient(S / 2, 330, 40, S / 2, 330, 620);
  grad.addColorStop(0, 'rgba(154,255,1,0.22)');
  grad.addColorStop(1, 'rgba(154,255,1,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);
  const seal = await loadImage(BRAND.seal);
  if (seal) g.drawImage(seal, S / 2 - 130, 70, 260, 260);
  g.textAlign = 'center';
  g.fillStyle = '#ffffff';
  g.font = '700 46px system-ui, sans-serif';
  g.fillText(opts.title, S / 2, 430);
  g.fillStyle = '#9AFF01';
  g.font = '800 210px system-ui, sans-serif';
  g.fillText(opts.score, S / 2, 670);
  g.fillStyle = '#d4d4d8';
  g.font = '600 44px system-ui, sans-serif';
  g.fillText(opts.line, S / 2, 770);
  g.fillStyle = '#ffffff';
  g.font = '800 54px system-ui, sans-serif';
  g.fillText(opts.name, S / 2, 880);
  g.fillStyle = '#a1a1aa';
  g.font = '600 34px system-ui, sans-serif';
  g.fillText(`${BRAND.name} · ${BRAND.tagline}`, S / 2, 990);

  const blob: Blob | null = await new Promise((r) => c.toBlob(r, 'image/png'));
  if (!blob) return;
  const file = new File([blob], 'L4S-score.png', { type: 'image/png' });
  try {
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: opts.title });
      return;
    }
  } catch {
    /* fall through to download */
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'L4S-score.png';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
