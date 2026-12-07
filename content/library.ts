/**
 * Everything the home page says about the library. EDIT THIS FILE with your real details.
 *
 * While `sample` is true, the page shows a "sample content" bar, and every student card carries a SAMPLE stamp.
 * When your real details are in, set `sample: false`. For student stories, set `sample: false` on each real
 * student (only with their written consent); real cards get the SELECTED stamp, sample cards are then hidden.
 */
type T = [en: string, hi: string];

export const LIBRARY = {
  sample: true,
  /** WhatsApp number with country code and no plus sign, e.g. '919876543210'. Empty hides the WhatsApp buttons. */
  whatsapp: '',
  phone: '',
  address: ['Your library address goes here', 'आपकी लाइब्रेरी का पता यहाँ आएगा'] as T,
  mapsUrl: '',
  stats: [
    { value: 120, suffix: '+', label: ['study seats', 'स्टडी सीटें'] as T },
    { value: 24, suffix: '×7', label: ['open, every day', 'हर दिन खुला'] as T },
    { value: 500, suffix: '+', label: ['students so far', 'अब तक विद्यार्थी'] as T },
    { value: 5, suffix: '', label: ['years of trust', 'वर्षों का भरोसा'] as T },
  ],
  facilities: [
    { icon: 'snow', title: ['Fully air-conditioned', 'पूरी तरह वातानुकूलित'] as T, text: ['Cool and comfortable in every season.', 'हर मौसम में ठंडा और आरामदायक।'] as T },
    { icon: 'wifi', title: ['High-speed Wi-Fi', 'हाई-स्पीड वाई-फ़ाई'] as T, text: ['For online classes and mock tests.', 'ऑनलाइन क्लास और मॉक टेस्ट के लिए।'] as T },
    { icon: 'seat', title: ['Your own desk', 'आपकी अपनी डेस्क'] as T, text: ['A separate cabin-style seat with a lamp.', 'लैंप के साथ अलग केबिन जैसी सीट।'] as T },
    { icon: 'plug', title: ['Charging at every seat', 'हर सीट पर चार्जिंग'] as T, text: ['Keep your phone and laptop powered.', 'फ़ोन और लैपटॉप हमेशा चार्ज रखें।'] as T },
    { icon: 'quiet', title: ['Silent study zone', 'शांत अध्ययन क्षेत्र'] as T, text: ['No calls, no noise. Only focus.', 'न कॉल, न शोर। केवल एकाग्रता।'] as T },
    { icon: 'cam', title: ['CCTV security', 'CCTV सुरक्षा'] as T, text: ['Safe for early mornings and late nights.', 'सुबह जल्दी और देर रात के लिए सुरक्षित।'] as T },
    { icon: 'water', title: ['RO drinking water', 'RO पेयजल'] as T, text: ['Cold and clean water, always available.', 'ठंडा और साफ़ पानी, हमेशा उपलब्ध।'] as T },
    { icon: 'power', title: ['Power backup', 'पावर बैकअप'] as T, text: ['Study does not stop when the light goes.', 'बिजली जाने पर भी पढ़ाई नहीं रुकती।'] as T },
  ],
  /** "A day at L4S": what the library looks like through the day */
  day: [
    { time: '5:00 AM', title: ['The early birds arrive', 'सुबह के पंछी आ जाते हैं'] as T, text: ['The quietest hours. Students finish their hardest subject before the world wakes up.', 'सबसे शांत समय। दुनिया के जागने से पहले विद्यार्थी अपना सबसे कठिन विषय निपटा लेते हैं।'] as T },
    { time: '10:00 AM', title: ['Every seat in focus', 'हर सीट पर एकाग्रता'] as T, text: ['Timetables on desks, phones on silent. Maths and reasoning practice in full flow.', 'डेस्क पर टाइमटेबल, फ़ोन साइलेंट। गणित और रीज़निंग का अभ्यास पूरे ज़ोर पर।'] as T },
    { time: '2:00 PM', title: ['Cool air, calm minds', 'ठंडी हवा, शांत मन'] as T, text: ['While it is hot outside, the hall stays cool. Mock tests and revision time.', 'बाहर गर्मी हो तब भी हॉल ठंडा रहता है। मॉक टेस्ट और रिवीज़न का समय।'] as T },
    { time: '8:00 PM', title: ['The evening shift', 'शाम की शिफ़्ट'] as T, text: ['Working students join after their jobs. The lamps come on, one desk at a time.', 'नौकरी करने वाले विद्यार्थी काम के बाद आते हैं। एक-एक डेस्क पर लैंप जल उठते हैं।'] as T },
    { time: '1:00 AM', title: ['Still open. Still studying.', 'अब भी खुला। अब भी पढ़ाई।'] as T, text: ['Night owls keep going. That is what 24×7 really means.', 'रात में पढ़ने वाले जुटे रहते हैं। 24×7 का असली मतलब यही है।'] as T },
  ],
  /**
   * Student stories. These 12 are SAMPLES for layout only: they are not real students.
   * Replace each with a real student: { name, exam, year, quote, photo: '/brand/students/ravi.jpg', sample: false }.
   */
  stories: [
    { name: 'Sample Student 1', exam: 'SSC CGL', year: '2025', quote: ['The silent hall and a fixed seat changed my routine completely.', 'शांत हॉल और तय सीट ने मेरी दिनचर्या पूरी तरह बदल दी।'] as T, photo: '', sample: true },
    { name: 'Sample Student 2', exam: 'UP Police Constable', year: '2025', quote: ['I studied the night shift after work. It was always open.', 'मैं काम के बाद रात की शिफ़्ट में पढ़ता था। लाइब्रेरी हमेशा खुली मिली।'] as T, photo: '', sample: true },
    { name: 'Sample Student 3', exam: 'RRB NTPC', year: '2025', quote: ['Same seat, same hours, every day for eight months. That routine got me through.', 'आठ महीने रोज़ वही सीट, वही समय। इसी दिनचर्या ने मुझे पार लगाया।'] as T, photo: '', sample: true },
    { name: 'Sample Student 4', exam: 'SSC CHSL', year: '2024', quote: ['Daily speed-maths drills made calculation my strongest part.', 'रोज़ की स्पीड-मैथ्स ड्रिल से कैलकुलेशन मेरी सबसे बड़ी ताकत बन गई।'] as T, photo: '', sample: true },
    { name: 'Sample Student 5', exam: 'UPTET', year: '2025', quote: ['Ten focused hours a day became normal here.', 'यहाँ रोज़ दस घंटे की एकाग्र पढ़ाई सामान्य बात हो गई।'] as T, photo: '', sample: true },
    { name: 'Sample Student 6', exam: 'IBPS PO', year: '2024', quote: ['Wi-Fi for mock tests and no disturbance. Exactly what I needed.', 'मॉक टेस्ट के लिए वाई-फ़ाई और कोई व्यवधान नहीं। मुझे यही चाहिए था।'] as T, photo: '', sample: true },
    { name: 'Sample Student 7', exam: 'RRB Group D', year: '2025', quote: ['Seeing everyone study pushed me to sit longer.', 'सबको पढ़ते देखकर मैं भी ज़्यादा देर बैठने लगा।'] as T, photo: '', sample: true },
    { name: 'Sample Student 8', exam: 'UP Police SI', year: '2024', quote: ['Safe even at 2 AM. My family never worried.', 'रात 2 बजे भी सुरक्षित। मेरे परिवार को कभी चिंता नहीं हुई।'] as T, photo: '', sample: true },
    { name: 'Sample Student 9', exam: 'SSC CGL', year: '2024', quote: ['Formula revision on the app every morning, then straight to practice.', 'हर सुबह ऐप पर सूत्रों का रिवीज़न, फिर सीधे अभ्यास।'] as T, photo: '', sample: true },
    { name: 'Sample Student 10', exam: 'NEET UG', year: '2025', quote: ['Two years at the same desk. It became my second home.', 'दो साल एक ही डेस्क पर। यह मेरा दूसरा घर बन गया।'] as T, photo: '', sample: true },
    { name: 'Sample Student 11', exam: 'SSC MTS', year: '2025', quote: ['I started with four hours a day and reached nine.', 'मैंने रोज़ चार घंटे से शुरू किया और नौ तक पहुँचा।'] as T, photo: '', sample: true },
    { name: 'Sample Student 12', exam: 'CTET', year: '2024', quote: ['Calm, clean and disciplined. Worth every rupee.', 'शांत, साफ़ और अनुशासित। हर रुपये की कीमत वसूल।'] as T, photo: '', sample: true },
  ],
  plans: [
    { name: ['Morning shift', 'सुबह की शिफ़्ट'] as T, time: '6 AM – 2 PM', price: '₹600', per: ['per month', 'प्रति माह'] as T, points: [['Fixed seat', 'तय सीट'], ['Wi-Fi and charging', 'वाई-फ़ाई और चार्जिंग'], ['Free Study Hub app', 'निःशुल्क Study Hub ऐप']] as T[], best: false },
    { name: ['Full day', 'पूरा दिन'] as T, time: '6 AM – 10 PM', price: '₹1,000', per: ['per month', 'प्रति माह'] as T, points: [['Fixed seat with locker', 'लॉकर के साथ तय सीट'], ['Wi-Fi and charging', 'वाई-फ़ाई और चार्जिंग'], ['Free Study Hub app', 'निःशुल्क Study Hub ऐप']] as T[], best: true },
    { name: ['24 × 7 pass', '24 × 7 पास'] as T, time: ['Any time, day or night', 'किसी भी समय, दिन हो या रात'] as T, price: '₹1,500', per: ['per month', 'प्रति माह'] as T, points: [['Reserved premium seat', 'आरक्षित प्रीमियम सीट'], ['Locker and night access', 'लॉकर और रात में प्रवेश'], ['Everything in Full day', 'पूरे दिन वाली सभी सुविधाएँ']] as T[], best: false },
  ],
  faq: [
    { q: ['Is the library really open 24 hours?', 'क्या लाइब्रेरी सच में 24 घंटे खुली रहती है?'] as T, a: ['Yes. Students with the 24×7 pass can come at any hour, every day of the year.', 'हाँ। 24×7 पास वाले विद्यार्थी साल के हर दिन, किसी भी समय आ सकते हैं।'] as T },
    { q: ['Can I see the library before joining?', 'क्या मैं जुड़ने से पहले लाइब्रेरी देख सकता हूँ?'] as T, a: ['Of course. Visit any time, or ask for a free one-day trial.', 'बिल्कुल। किसी भी समय आएँ, या एक दिन का निःशुल्क ट्रायल माँगें।'] as T },
    { q: ['Do I get the same seat every day?', 'क्या मुझे रोज़ वही सीट मिलेगी?'] as T, a: ['Yes. Your seat is fixed for the whole month.', 'हाँ। आपकी सीट पूरे महीने के लिए तय रहती है।'] as T },
    { q: ['Is the Study Hub app free?', 'क्या Study Hub ऐप निःशुल्क है?'] as T, a: ['Yes. Formulas, quizzes, speed maths and a to-do list, free for every student. It also works without internet after the first visit.', 'हाँ। सूत्र, क्विज़, स्पीड मैथ्स और टू-डू सूची, हर विद्यार्थी के लिए निःशुल्क। पहली बार खोलने के बाद यह बिना इंटरनेट भी चलता है।'] as T },
    { q: ['Is it safe for girls and for night study?', 'क्या यह लड़कियों और रात की पढ़ाई के लिए सुरक्षित है?'] as T, a: ['The hall is covered by CCTV and staff are present in every shift.', 'पूरे हॉल में CCTV है और हर शिफ़्ट में स्टाफ़ मौजूद रहता है।'] as T },
  ],
};

export type Story = (typeof LIBRARY.stories)[number];
