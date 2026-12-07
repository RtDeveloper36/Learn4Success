'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, BookOpenText, ChevronRight, CloudDownload, Columns2, Download, FileText, Minus, Moon, Plus, Sun } from 'lucide-react';
import { NOTES, type Note } from '@/content/notes-data';
import { withBase } from '@/lib/base';
import { useP, useT, useUp } from '@/lib/hub/store';
import { PageTitle, toast } from '@/components/hub/ui';

const ZOOMS = [80, 100, 120, 140, 170, 200, 250];
/** Width (page px) of a normal column. At 100% text size a column fills the reading width. */
const COL = 660;
const src = (n: Note, page: number, k: number) => withBase(`/notes/${n.id}/${page}-${k}.webp`);

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

export default function NotesPage() {
  const p = useP();
  const t = useT();
  const hi = p.settings.lang === 'hi';
  const [open, setOpen] = useState<string | null>(null);
  const note = NOTES.find((n) => n.id === open);
  if (note) return <Reader note={note} onBack={() => setOpen(null)} />;

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle title={t('Hindi grammar notes', 'हिंदी व्याकरण नोट्स')} sub={t('Exam notes for सामान्य हिंदी. Make the text bigger, read column by column, and download the PDF.', 'सामान्य हिंदी के परीक्षा नोट्स। अक्षर बड़े करें, कॉलम-दर-कॉलम पढ़ें, और PDF डाउनलोड करें।')} />
      <div className="grid gap-3 sm:grid-cols-2" data-note-list>
        {NOTES.map((n, i) => {
          const r = p.reading[n.id];
          const seen = r ? new Set(r.seen).size : 0;
          return (
            <div key={n.id} className="h-card flex flex-col gap-3">
              <button className="flex items-start gap-3 text-left" onClick={() => setOpen(n.id)} data-note-open={n.id}>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--acc-soft)] text-sm font-extrabold text-[var(--acc)]">{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-extrabold leading-snug">{n.hi}</span>
                  <span className="h-sub block text-xs">{hi ? n.sub : n.en} · {t(`${n.pages.length} pages`, `${n.pages.length} पेज`)}</span>
                </span>
                <ChevronRight size={18} className="mt-2 shrink-0 text-[var(--ht2)]" />
              </button>
              <div className="h-1.5 overflow-hidden rounded-full bg-[var(--hs2)]"><div className="h-full rounded-full bg-[var(--acc)]" style={{ width: `${(seen / n.pages.length) * 100}%` }} /></div>
              <div className="flex items-center gap-2">
                <button className="h-btn sm flex-1" onClick={() => setOpen(n.id)}><BookOpenText size={16} /> {r ? t(`Continue, page ${r.page}`, `जारी रखें, पेज ${r.page}`) : t('Read', 'पढ़ें')}</button>
                <a className="h-btn ghost sm" href={withBase(`/notes/pdf/${n.pdf}`)} download={n.pdf} data-note-pdf={n.id}><Download size={16} /> PDF · {n.kb > 1000 ? `${(n.kb / 1024).toFixed(1)} MB` : `${n.kb} KB`}</a>
              </div>
            </div>
          );
        })}
      </div>
      <p className="h-sub mt-4 text-xs">{t('Pages appear exactly as in the original notes, so every spelling stays correct.', 'पेज बिल्कुल मूल नोट्स जैसे दिखते हैं, इसलिए हर वर्तनी सही रहती है।')}</p>
    </div>
  );
}

function Reader({ note, onBack }: { note: Note; onBack: () => void }) {
  const p = useP();
  const up = useUp();
  const t = useT();
  const v = p.noteView;
  const [box, cw] = useWidth<HTMLDivElement>();
  const [page, setPage] = useState(() => p.reading[note.id]?.page ?? 1);
  const pageRefs = useRef<(HTMLElement | null)[]>([]);
  const zi = Math.max(0, ZOOMS.indexOf(v.zoom));
  const z = (ZOOMS[zi] ?? 100) / 100;

  const setView = (patch: Partial<typeof v>) => up((d) => { d.noteView = { ...d.noteView, ...patch }; });

  // go back to the page the student was on
  useEffect(() => {
    const start = p.reading[note.id]?.page ?? 1;
    if (start > 1) setTimeout(() => pageRefs.current[start - 1]?.scrollIntoView({ block: 'start' }), 300);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [note.id]);

  // remember the page in view, and which pages have been seen
  useEffect(() => {
    const io = new IntersectionObserver((es) => {
      for (const e of es) {
        if (!e.isIntersecting) continue;
        const n = Number((e.target as HTMLElement).dataset.page);
        setPage(n);
        up((d) => {
          const r = d.reading[note.id] ?? { page: 1, seen: [] };
          r.page = n;
          if (!r.seen.includes(n)) r.seen = [...r.seen, n];
          d.reading[note.id] = r;
        });
      }
    }, { rootMargin: '-45% 0px -50% 0px' });
    pageRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [note.id, up, v.mode]);

  const saveOffline = async () => {
    const urls = note.pages.flatMap((pg, i) => pg.p.map((_, k) => src(note, i + 1, k + 1)));
    try {
      await Promise.all(urls.map((u) => fetch(u).then((r) => { if (!r.ok) throw new Error(); })));
      toast(t('Saved. These notes now open without internet.', 'सेव हो गया। ये नोट्स अब बिना इंटरनेट के खुलेंगे।'));
    } catch {
      toast(t('Could not save. Check the internet and try again.', 'सेव नहीं हुआ। इंटरनेट देखें और फिर कोशिश करें।'));
    }
  };

  const night = v.night ? { filter: 'invert(0.9) hue-rotate(180deg)' } : undefined;
  const paper = v.night ? '#151515' : '#ffffff';
  // column mode: a normal column fills the reading width at 100%; wide parts (titles, tables) shrink to fit at 100%
  const s = (cw * z) / COL;

  return (
    <div className="mx-auto max-w-4xl" data-reader={note.id}>
      <div className="sticky top-14 z-20 -mx-4 mb-3 border-b border-[var(--hl)] bg-[var(--hb)]/95 px-4 py-2 backdrop-blur lg:top-0">
        <div className="flex items-center gap-2">
          <button className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--hs2)]" onClick={onBack} aria-label={t('Back to notes', 'नोट्स पर वापस')}><ArrowLeft size={18} /></button>
          <div className="min-w-0 flex-1">
            <p className="truncate font-extrabold leading-tight">{note.hi}</p>
            <p className="h-sub text-xs">{t(`Page ${page} of ${note.pages.length}`, `पेज ${page} / ${note.pages.length}`)}</p>
          </div>
          <a className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--hs2)]" href={withBase(`/notes/pdf/${note.pdf}`)} download={note.pdf} aria-label={t('Download PDF', 'PDF डाउनलोड करें')} title={t('Download PDF', 'PDF डाउनलोड करें')}><Download size={18} /></a>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <div className="flex items-center overflow-hidden rounded-full border border-[var(--hl)]" role="group" aria-label={t('Text size', 'अक्षरों का आकार')} data-zoom>
            <button className="grid h-9 w-10 place-items-center disabled:opacity-40" onClick={() => setView({ zoom: ZOOMS[Math.max(0, zi - 1)] })} disabled={zi === 0} aria-label={t('Smaller text', 'छोटे अक्षर')}><Minus size={16} /></button>
            <span className="min-w-14 text-center text-sm font-extrabold">A {ZOOMS[zi]}%</span>
            <button className="grid h-9 w-10 place-items-center disabled:opacity-40" onClick={() => setView({ zoom: ZOOMS[Math.min(ZOOMS.length - 1, zi + 1)] })} disabled={zi === ZOOMS.length - 1} aria-label={t('Bigger text', 'बड़े अक्षर')}><Plus size={16} /></button>
          </div>
          <div className="flex overflow-hidden rounded-full border border-[var(--hl)] text-xs font-bold" role="group" aria-label={t('Layout', 'लेआउट')}>
            <button className="flex min-h-9 items-center gap-1 px-3" style={v.mode === 'cols' ? { background: 'var(--acc)', color: 'var(--acc-ink)' } : undefined} aria-pressed={v.mode === 'cols'} onClick={() => setView({ mode: 'cols' })} data-mode-cols><Columns2 size={15} /> {t('Columns', 'कॉलम')}</button>
            <button className="flex min-h-9 items-center gap-1 px-3" style={v.mode === 'page' ? { background: 'var(--acc)', color: 'var(--acc-ink)' } : undefined} aria-pressed={v.mode === 'page'} onClick={() => setView({ mode: 'page' })} data-mode-page><FileText size={15} /> {t('Full page', 'पूरा पेज')}</button>
          </div>
          <button className="grid h-9 w-9 place-items-center rounded-full border border-[var(--hl)]" onClick={() => setView({ night: !v.night })} aria-pressed={v.night} aria-label={t('Night reading', 'रात में पढ़ना')}>{v.night ? <Sun size={16} /> : <Moon size={16} />}</button>
          <button className="ml-auto flex min-h-9 items-center gap-1.5 rounded-full border border-[var(--hl)] px-3 text-xs font-bold" onClick={() => void saveOffline()} data-save-offline><CloudDownload size={15} /> {t('Save offline', 'ऑफ़लाइन सेव')}</button>
        </div>
      </div>

      <div ref={box} className="w-full">
        {cw > 0 && note.pages.map((pg, i) => (
          <section key={i} ref={(el) => { pageRefs.current[i] = el; }} data-page={i + 1} className="mb-5 scroll-mt-36">
            <p className="h-label mb-2 text-center">{t(`Page ${i + 1}`, `पेज ${i + 1}`)}</p>
            {v.mode === 'cols' ? (
              <div className="grid gap-2">
                {pg.p.map(([, , w, h], k) => {
                  const dw = Math.min(w * s, cw * Math.max(1, z));
                  return (
                    <div key={k} className="overflow-x-auto rounded-xl" style={{ background: paper }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src(note, i + 1, k + 1)} alt={`${note.hi}, ${t('page', 'पेज')} ${i + 1}, ${t('part', 'भाग')} ${k + 1}`} width={w} height={h} loading={i < 1 ? 'eager' : 'lazy'} decoding="async"
                        className="mx-auto block max-w-none" style={{ width: dw, height: 'auto', ...night }} />
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl" style={{ background: paper }}>
                <div className="relative mx-auto" style={{ width: cw * z, aspectRatio: `${pg.w} / ${pg.h}` }}>
                  {pg.p.map(([x, y, w, h], k) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={k} src={src(note, i + 1, k + 1)} alt={`${note.hi}, ${t('page', 'पेज')} ${i + 1}, ${t('part', 'भाग')} ${k + 1}`} width={w} height={h} loading={i < 1 ? 'eager' : 'lazy'} decoding="async"
                      className="absolute" style={{ left: `${(x / pg.w) * 100}%`, top: `${(y / pg.h) * 100}%`, width: `${(w / pg.w) * 100}%`, height: 'auto', ...night }} />
                  ))}
                </div>
              </div>
            )}
          </section>
        ))}
      </div>
      <div className="mb-6 grid gap-2 sm:grid-cols-2">
        <a className="h-btn" href={withBase(`/notes/pdf/${note.pdf}`)} download={note.pdf}><Download size={17} /> {t('Download this PDF', 'यह PDF डाउनलोड करें')}</a>
        <button className="h-btn ghost" onClick={onBack}><ArrowLeft size={17} /> {t('All notes', 'सभी नोट्स')}</button>
      </div>
    </div>
  );
}
