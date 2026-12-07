/**
 * WhatsApp, the free way: every message is a wa.me link that opens WhatsApp with the text already
 * written. A person always taps Send. No WhatsApp Business API, no automation.
 */
import { normalizeMobile } from './phone';

/** https://wa.me/91XXXXXXXXXX?text=… (number may be typed in any common Indian format). */
export function waLink(phone: string, text: string): string | null {
  const d = normalizeMobile(phone);
  if (!d) return null;
  return `https://wa.me/91${d}?text=${encodeURIComponent(text)}`;
}

/** Fills {name}, {amount}, … placeholders. Unknown placeholders are left as they are. */
export function fillTemplate(tpl: string, values: Record<string, string>): string {
  return tpl.replace(/\{(\w+)\}/g, (all, key: string) => (key in values ? values[key] : all));
}
