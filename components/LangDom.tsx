'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { HI_UI } from '@/content/hi-ui';
import { LANG_EVENT, LANG_KEY, getLang, setLang, type AppLang } from '@/lib/lang';
import { HUB_KEY } from '@/lib/hub/store';

/**
 * Shows the welcome page and Timetable Studio in Hindi.
 * Those screens are written in English; when Hindi is chosen this component swaps every piece of
 * on-screen text (and placeholders, tooltips, labels) for its Hindi line from content/hi-ui.ts.
 * Never touched: the L4S logo, the timetable poster (the student's own content) and anything typed by the student.
 */
const ATTRS = ['placeholder', 'title', 'aria-label'] as const;
const SKIP = '.poster, .hub, [data-no-i18n], script, style, textarea, [contenteditable="true"]';
const originals = new Map<Text, string>();
const originalAttrs = new Map<Element, Record<string, string>>();

const lookup = (raw: string): string | null => {
  const key = raw.replace(/\s+/g, ' ').trim();
  if (!key) return null;
  const hit = HI_UI[key];
  return hit ? raw.replace(raw.trim(), hit) : null;
};

function translateText(node: Text) {
  const parent = node.parentElement;
  if (!parent || parent.closest(SKIP)) return;
  const out = lookup(node.nodeValue ?? '');
  if (out === null) return;
  originals.set(node, node.nodeValue ?? '');
  node.nodeValue = out;
}

function translateAttrs(el: Element) {
  if (el.closest(SKIP)) return;
  for (const a of ATTRS) {
    const v = el.getAttribute(a);
    if (!v) continue;
    const out = lookup(v);
    if (out === null) continue;
    const saved = originalAttrs.get(el) ?? {};
    saved[a] = v;
    originalAttrs.set(el, saved);
    el.setAttribute(a, out);
  }
}

function translateTree(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) return translateText(root as Text);
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  const el = root as Element;
  if (el.closest(SKIP)) return;
  translateAttrs(el);
  el.querySelectorAll('[placeholder],[title],[aria-label]').forEach(translateAttrs);
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let n: Node | null;
  while ((n = walker.nextNode())) translateText(n as Text);
}

function restoreAll() {
  originals.forEach((text, node) => {
    if (node.isConnected) node.nodeValue = text;
  });
  originals.clear();
  originalAttrs.forEach((attrs, el) => {
    for (const [a, v] of Object.entries(attrs)) el.setAttribute(a, v);
  });
  originalAttrs.clear();
}

function subscribe(cb: () => void) {
  const onStorage = (e: StorageEvent) => e.key === LANG_KEY && cb();
  window.addEventListener(LANG_EVENT, cb);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(LANG_EVENT, cb);
    window.removeEventListener('storage', onStorage);
  };
}

/** Current app language, for the few places that build their text word by word. */
export const useAppLang = () => useSyncExternalStore(subscribe, getLang, () => 'en' as AppLang);

export function LangDom() {
  const path = usePathname();
  const lang = useSyncExternalStore(subscribe, getLang, () => 'en' as AppLang);

  useEffect(() => {
    if (lang !== 'hi') return;
    document.documentElement.lang = 'hi';
    translateTree(document.body);
    const obs = new MutationObserver((records) => {
      for (const r of records) {
        if (r.type === 'characterData') translateTree(r.target);
        else if (r.type === 'attributes') translateAttrs(r.target as Element);
        else r.addedNodes.forEach(translateTree);
      }
    });
    obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATTRS] });
    return () => {
      obs.disconnect();
      restoreAll();
      document.documentElement.lang = 'en';
    };
  }, [lang]);

  // The Study Hub has its own language switch in its header and settings.
  const inHub = /^\/(home|subjects|formulas|practice|speed|todo|progress|settings|member|about|tests|notes)\/?$/.test(path ?? '');
  if (inHub) return null;
  const studio = (path ?? '').startsWith('/studio');

  const choose = (l: AppLang) => {
    setLang(l);
    // keep the active Study Hub profile in the same language
    try {
      const raw = JSON.parse(localStorage.getItem(HUB_KEY) ?? 'null');
      const p = raw?.state?.profiles?.[raw.state.activeId];
      if (p?.settings) {
        p.settings.lang = l;
        localStorage.setItem(HUB_KEY, JSON.stringify(raw));
      }
    } catch {
      /* no hub profile yet */
    }
  };

  return (
    <div data-no-i18n className={`fixed z-[80] flex overflow-hidden rounded-full border border-white/20 bg-black/80 text-[12px] font-bold text-white shadow-lg backdrop-blur print:hidden ${studio ? 'bottom-20 left-3 lg:bottom-3 lg:left-auto lg:right-3' : 'right-3 top-3'}`} role="group" aria-label="Language / भाषा">
      {(['en', 'hi'] as AppLang[]).map((l) => (
        <button key={l} type="button" onClick={() => choose(l)} aria-pressed={lang === l} className="px-3 py-1.5" style={lang === l ? { background: '#9AFF01', color: '#0a0a0a' } : undefined}>
          {l === 'en' ? 'EN' : 'हिन्दी'}
        </button>
      ))}
    </div>
  );
}
