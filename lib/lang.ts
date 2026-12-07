/** App language shared by the welcome page, Timetable Studio and the Study Hub. */
export type AppLang = 'en' | 'hi';
export const LANG_KEY = 'l4s-lang';
export const LANG_EVENT = 'l4s-lang-change';

export function getLang(): AppLang {
  try {
    return localStorage.getItem(LANG_KEY) === 'hi' ? 'hi' : 'en';
  } catch {
    return 'en';
  }
}

/** Save the language and tell every listener on this page. */
export function setLang(lang: AppLang) {
  try {
    if (localStorage.getItem(LANG_KEY) === lang) return;
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    /* private mode: language just will not be remembered */
  }
  window.dispatchEvent(new CustomEvent(LANG_EVENT, { detail: lang }));
}
