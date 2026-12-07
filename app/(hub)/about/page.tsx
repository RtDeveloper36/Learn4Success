'use client';

import { LIBRARY } from '@/content/library';
import { BRAND } from '@/lib/brand';
import { useP, useT } from '@/lib/hub/store';
import { PageTitle } from '@/components/hub/ui';
import { useOfflineReady } from '@/lib/hub/offline';

export default function AboutPage() {
  const p = useP();
  const t = useT();
  const L = p.settings.lang === 'hi' ? 1 : 0;
  const offline = useOfflineReady();
  const rows: [string, string][] = [
    [t('What this app is', 'यह ऐप क्या है'), t(`A free study tool from ${BRAND.name} for its students: formulas, quizzes, mock tests in your exam pattern, speed maths, a to-do list and a study timetable.`, `${BRAND.name} की ओर से अपने विद्यार्थियों के लिए एक मुफ़्त अध्ययन टूल: सूत्र, क्विज़, आपकी परीक्षा के पैटर्न में मॉक टेस्ट, स्पीड मैथ्स, टू-डू सूची और अध्ययन टाइमटेबल।`)],
    [t('Your data and privacy', 'आपका डेटा और गोपनीयता'), t('There is no login. Your name, progress, tasks and library card details are saved only in this browser on this device. Nothing is sent to any server. If you clear the browser data, it is gone, so download a backup from Settings now and then.', 'कोई लॉगिन नहीं है। आपका नाम, प्रगति, कार्य और लाइब्रेरी कार्ड का विवरण केवल इसी डिवाइस के इसी ब्राउज़र में सेव होता है। कुछ भी किसी सर्वर पर नहीं भेजा जाता। ब्राउज़र का डेटा मिटाने पर यह चला जाएगा, इसलिए समय-समय पर सेटिंग्स से बैकअप डाउनलोड करें।')],
    [t('About the questions', 'प्रश्नों के बारे में'), t('Maths, reasoning and word problems are made by the app and checked by tests. Fact questions (GK, science, Hindi, English, law) are being reviewed by teachers. If you find a mistake, tap "Report a mistake" under the question.', 'गणित, रीज़निंग और शब्द समस्याएँ ऐप खुद बनाता है और परीक्षणों से जाँची जाती हैं। तथ्य वाले प्रश्न (सामान्य ज्ञान, विज्ञान, हिंदी, अंग्रेज़ी, कानून) शिक्षकों द्वारा जाँचे जा रहे हैं। कोई गलती मिले तो प्रश्न के नीचे "गलती बताएँ" दबाएँ।')],
    [t('Exam patterns', 'परीक्षा पैटर्न'), t('Patterns change with each notification. Always check the latest official notification of your exam.', 'पैटर्न हर विज्ञप्ति के साथ बदल सकते हैं। अपनी परीक्षा की नवीनतम आधिकारिक विज्ञप्ति ज़रूर देखें।')],
    [t('Works offline', 'ऑफ़लाइन चलता है'), t('After the first visit, the Study Hub opens without internet. Add it to your home screen from the browser menu.', 'पहली बार खोलने के बाद Study Hub बिना इंटरनेट के खुलता है। ब्राउज़र मेनू से इसे होम स्क्रीन पर जोड़ें।')],
  ];
  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle title={t('About and privacy', 'परिचय और गोपनीयता')} sub={`${BRAND.name} · ${BRAND.tagline}`} />
      <p className="h-chip mb-3" style={offline ? { color: 'var(--ok)', borderColor: 'var(--ok)' } : undefined} data-offline-badge>
        {offline ? t('✓ Available offline on this device', '✓ इस डिवाइस पर ऑफ़लाइन उपलब्ध') : t('Offline copy not ready yet (open once with internet)', 'ऑफ़लाइन कॉपी अभी तैयार नहीं (एक बार इंटरनेट के साथ खोलें)')}
      </p>
      <div className="grid gap-3">
        {rows.map(([h, b]) => <div key={h} className="h-card"><p className="font-extrabold">{h}</p><p className="mt-1 text-sm leading-relaxed text-[var(--ht2)]">{b}</p></div>)}
        <div className="h-card">
          <p className="font-extrabold">{t('Contact the library', 'लाइब्रेरी से संपर्क')}</p>
          <p className="mt-1 text-sm text-[var(--ht2)]">{LIBRARY.address[L]}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {LIBRARY.whatsapp && <a className="h-btn sm" href={`https://wa.me/${LIBRARY.whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
            {LIBRARY.phone && <a className="h-btn ghost sm" href={`tel:${LIBRARY.phone}`}>{t('Call', 'कॉल करें')} {LIBRARY.phone}</a>}
            {!LIBRARY.whatsapp && !LIBRARY.phone && <p className="h-sub text-xs">{t('Ask at the library desk.', 'लाइब्रेरी डेस्क पर पूछें।')}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
