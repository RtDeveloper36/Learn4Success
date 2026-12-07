/**
 * Subject packs: facts stored as PAIRS (left → right) or as ORDERED lists.
 * One set automatically becomes a lesson, flashcards, a match game, a quiz and (for ordered lists)
 * a put-in-order game and a memory walk.
 *
 * To add facts: add a row to a set, or add a new P(...) / O(...) block.
 * Row format for pairs:   'left | right | left in Hindi | right in Hindi'   (Hindi parts are optional)
 * Row format for ordered: 'item | item in Hindi | note'
 *
 * IMPORTANT: these facts were drafted for revision. Ask a subject teacher to check a set before students rely on it.
 */
export type SubjectId = 'maths' | 'reason' | 'gk' | 'science' | 'hindi' | 'english' | 'computer' | 'cdp' | 'law' | 'physics' | 'chemistry' | 'biology';

export interface PairItem {
  a: string;
  b: string;
  aHi: string;
  bHi: string;
}
export interface OrderItem {
  en: string;
  hi: string;
  note: string;
}
interface Base {
  id: string;
  /** subjects this set belongs to (the first one is used for progress) */
  subj: SubjectId[];
  en: string;
  hi: string;
}
export interface PairSet extends Base {
  kind: 'pairs';
  /** question template, {x} is replaced by the left side */
  q: [string, string];
  /** reverse question template ({x} = right side); omit when the right side repeats */
  qr?: [string, string];
  left: [string, string];
  right: [string, string];
  items: PairItem[];
}
export interface OrderSet extends Base {
  kind: 'order';
  items: OrderItem[];
}
export type FactSet = PairSet | OrderSet;

const list: FactSet[] = [];
type S = SubjectId | SubjectId[];
const arr = (s: S) => (Array.isArray(s) ? s : [s]);

function P(subj: S, id: string, name: [string, string], cols: [[string, string], [string, string]], q: [string, string], qr: [string, string] | null, rows: string[]) {
  list.push({
    kind: 'pairs',
    id,
    subj: arr(subj),
    en: name[0],
    hi: name[1],
    left: cols[0],
    right: cols[1],
    q,
    ...(qr ? { qr } : {}),
    items: rows.map((r) => {
      const [a, b, aHi, bHi] = r.split('|').map((x) => x.trim());
      return { a, b, aHi: aHi || a, bHi: bHi || b };
    }),
  });
}
function O(subj: S, id: string, name: [string, string], rows: string[]) {
  list.push({
    kind: 'order',
    id,
    subj: arr(subj),
    en: name[0],
    hi: name[1],
    items: rows.map((r) => {
      const [en, hi, note] = r.split('|').map((x) => x.trim());
      return { en, hi: hi || en, note: note || '' };
    }),
  });
}

/* ═══════════════════════ GENERAL KNOWLEDGE ═══════════════════════ */
P('gk', 'gk-capitals', ['States and capitals', 'राज्य और राजधानियाँ'], [['State', 'राज्य'], ['Capital', 'राजधानी']], ['What is the capital of {x}?', '{x} की राजधानी क्या है?'], null, [
  'Andhra Pradesh|Amaravati|आंध्र प्रदेश|अमरावती',
  'Arunachal Pradesh|Itanagar|अरुणाचल प्रदेश|ईटानगर',
  'Assam|Dispur|असम|दिसपुर',
  'Bihar|Patna|बिहार|पटना',
  'Chhattisgarh|Raipur|छत्तीसगढ़|रायपुर',
  'Goa|Panaji|गोवा|पणजी',
  'Gujarat|Gandhinagar|गुजरात|गांधीनगर',
  'Haryana|Chandigarh|हरियाणा|चंडीगढ़',
  'Himachal Pradesh|Shimla|हिमाचल प्रदेश|शिमला',
  'Jharkhand|Ranchi|झारखंड|राँची',
  'Karnataka|Bengaluru|कर्नाटक|बेंगलुरु',
  'Kerala|Thiruvananthapuram|केरल|तिरुवनंतपुरम',
  'Madhya Pradesh|Bhopal|मध्य प्रदेश|भोपाल',
  'Maharashtra|Mumbai|महाराष्ट्र|मुंबई',
  'Manipur|Imphal|मणिपुर|इंफाल',
  'Meghalaya|Shillong|मेघालय|शिलांग',
  'Mizoram|Aizawl|मिज़ोरम|आइज़ोल',
  'Nagaland|Kohima|नागालैंड|कोहिमा',
  'Odisha|Bhubaneswar|ओडिशा|भुवनेश्वर',
  'Rajasthan|Jaipur|राजस्थान|जयपुर',
  'Sikkim|Gangtok|सिक्किम|गंगटोक',
  'Tamil Nadu|Chennai|तमिलनाडु|चेन्नई',
  'Telangana|Hyderabad|तेलंगाना|हैदराबाद',
  'Tripura|Agartala|त्रिपुरा|अगरतला',
  'Uttar Pradesh|Lucknow|उत्तर प्रदेश|लखनऊ',
  'Uttarakhand|Dehradun|उत्तराखंड|देहरादून',
  'West Bengal|Kolkata|पश्चिम बंगाल|कोलकाता',
]);
P('gk', 'gk-parks', ['National parks', 'राष्ट्रीय उद्यान'], [['National park', 'राष्ट्रीय उद्यान'], ['State / UT', 'राज्य / केंद्र शासित प्रदेश']], ['{x} National Park is in which state?', '{x} राष्ट्रीय उद्यान किस राज्य में है?'], null, [
  'Jim Corbett|Uttarakhand|जिम कॉर्बेट|उत्तराखंड',
  'Kaziranga|Assam|काज़ीरंगा|असम',
  'Gir|Gujarat|गिर|गुजरात',
  'Kanha|Madhya Pradesh|कान्हा|मध्य प्रदेश',
  'Ranthambore|Rajasthan|रणथंभौर|राजस्थान',
  'Sundarbans|West Bengal|सुंदरबन|पश्चिम बंगाल',
  'Periyar|Kerala|पेरियार|केरल',
  'Bandipur|Karnataka|बांदीपुर|कर्नाटक',
  'Dudhwa|Uttar Pradesh|दुधवा|उत्तर प्रदेश',
  'Keoladeo (Bharatpur)|Rajasthan|केवलादेव (भरतपुर)|राजस्थान',
  'Silent Valley|Kerala|साइलेंट वैली|केरल',
  'Manas|Assam|मानस|असम',
  'Hemis|Ladakh|हेमिस|लद्दाख',
  'Tadoba|Maharashtra|ताडोबा|महाराष्ट्र',
  'Simlipal|Odisha|सिमलीपाल|ओडिशा',
]);
P('gk', 'gk-dams', ['Dams and rivers', 'बाँध और नदियाँ'], [['Dam', 'बाँध'], ['River', 'नदी']], ['{x} Dam is built on which river?', '{x} बाँध किस नदी पर बना है?'], null, [
  'Bhakra Nangal|Sutlej|भाखड़ा नांगल|सतलुज',
  'Hirakud|Mahanadi|हीराकुंड|महानदी',
  'Tehri|Bhagirathi|टिहरी|भागीरथी',
  'Sardar Sarovar|Narmada|सरदार सरोवर|नर्मदा',
  'Nagarjuna Sagar|Krishna|नागार्जुन सागर|कृष्णा',
  'Farakka Barrage|Ganga|फरक्का बैराज|गंगा',
  'Mettur|Kaveri|मेट्टूर|कावेरी',
  'Idukki|Periyar|इडुक्की|पेरियार',
  'Gandhi Sagar|Chambal|गांधी सागर|चंबल',
  'Ukai|Tapi|उकाई|तापी',
  'Indira Sagar|Narmada|इंदिरा सागर|नर्मदा',
  'Srisailam|Krishna|श्रीशैलम|कृष्णा',
]);
P('gk', 'gk-dances', ['Dances and states', 'नृत्य और राज्य'], [['Dance', 'नृत्य'], ['State', 'राज्य']], ['{x} is a dance of which state?', '{x} किस राज्य का नृत्य है?'], null, [
  'Bharatanatyam|Tamil Nadu|भरतनाट्यम|तमिलनाडु',
  'Kathak|Uttar Pradesh|कथक|उत्तर प्रदेश',
  'Kathakali|Kerala|कथकली|केरल',
  'Kuchipudi|Andhra Pradesh|कुचिपुड़ी|आंध्र प्रदेश',
  'Odissi|Odisha|ओडिसी|ओडिशा',
  'Manipuri|Manipur|मणिपुरी|मणिपुर',
  'Mohiniyattam|Kerala|मोहिनीअट्टम|केरल',
  'Sattriya|Assam|सत्रिया|असम',
  'Garba|Gujarat|गरबा|गुजरात',
  'Bhangra|Punjab|भांगड़ा|पंजाब',
  'Bihu|Assam|बिहू|असम',
  'Ghoomar|Rajasthan|घूमर|राजस्थान',
  'Lavani|Maharashtra|लावणी|महाराष्ट्र',
]);
P('gk', 'gk-first', ['First in India', 'भारत में प्रथम'], [['Post / achievement', 'पद / उपलब्धि'], ['Person', 'व्यक्ति']], ['Who was the {x}?', '{x} कौन थे/थीं?'], ['{x} is known as the first …?', '{x} किस रूप में प्रथम हैं?'], [
  'first President of India|Dr Rajendra Prasad|भारत के प्रथम राष्ट्रपति|डॉ. राजेंद्र प्रसाद',
  'first Prime Minister of India|Jawaharlal Nehru|भारत के प्रथम प्रधानमंत्री|जवाहरलाल नेहरू',
  'first woman Prime Minister of India|Indira Gandhi|भारत की प्रथम महिला प्रधानमंत्री|इंदिरा गांधी',
  'first woman President of India|Pratibha Patil|भारत की प्रथम महिला राष्ट्रपति|प्रतिभा पाटिल',
  'first Governor-General of independent India|Lord Mountbatten|स्वतंत्र भारत के प्रथम गवर्नर-जनरल|लॉर्ड माउंटबेटन',
  'first Indian Governor-General|C. Rajagopalachari|प्रथम भारतीय गवर्नर-जनरल|सी. राजगोपालाचारी',
  'first Indian in space|Rakesh Sharma|अंतरिक्ष में जाने वाले प्रथम भारतीय|राकेश शर्मा',
  'first woman IPS officer|Kiran Bedi|प्रथम महिला IPS अधिकारी|किरण बेदी',
  'first Indian Nobel laureate|Rabindranath Tagore|प्रथम भारतीय नोबेल पुरस्कार विजेता|रवींद्रनाथ टैगोर',
  'first Chief Justice of India|H. J. Kania|भारत के प्रथम मुख्य न्यायाधीश|एच. जे. कानिया',
  'first Speaker of the Lok Sabha|G. V. Mavalankar|लोकसभा के प्रथम अध्यक्ष|जी. वी. मावलंकर',
  'first Chief Election Commissioner|Sukumar Sen|प्रथम मुख्य चुनाव आयुक्त|सुकुमार सेन',
  'first Field Marshal of India|Sam Manekshaw|भारत के प्रथम फील्ड मार्शल|सैम मानेकशॉ',
]);
P('gk', 'gk-books', ['Books and authors', 'पुस्तकें और लेखक'], [['Book', 'पुस्तक'], ['Author', 'लेखक']], ['Who wrote "{x}"?', '"{x}" के लेखक कौन हैं?'], ['Which book was written by {x}?', '{x} ने कौन-सी पुस्तक लिखी?'], [
  'The Discovery of India|Jawaharlal Nehru|डिस्कवरी ऑफ इंडिया|जवाहरलाल नेहरू',
  'Gitanjali|Rabindranath Tagore|गीतांजलि|रवींद्रनाथ टैगोर',
  'Anandamath|Bankim Chandra Chattopadhyay|आनंदमठ|बंकिम चंद्र चट्टोपाध्याय',
  'Arthashastra|Kautilya (Chanakya)|अर्थशास्त्र|कौटिल्य (चाणक्य)',
  'Wings of Fire|A. P. J. Abdul Kalam|विंग्स ऑफ फायर|ए. पी. जे. अब्दुल कलाम',
  'My Experiments with Truth|Mahatma Gandhi|सत्य के प्रयोग|महात्मा गांधी',
  'Godan|Munshi Premchand|गोदान|मुंशी प्रेमचंद',
  'Ramcharitmanas|Tulsidas|रामचरितमानस|तुलसीदास',
  'Akbarnama|Abul Fazl|अकबरनामा|अबुल फज़ल',
  'Indica|Megasthenes|इंडिका|मेगस्थनीज़',
  'Rajatarangini|Kalhana|राजतरंगिणी|कल्हण',
  'Geet Govind|Jayadeva|गीत गोविंद|जयदेव',
  'Meghadoot|Kalidasa|मेघदूत|कालिदास',
  'India Wins Freedom|Maulana Abul Kalam Azad|इंडिया विन्स फ्रीडम|मौलाना अबुल कलाम आज़ाद',
]);
P('gk', 'gk-days', ['Important days', 'महत्वपूर्ण दिवस'], [['Day', 'दिवस'], ['Date', 'तिथि']], ['When is {x} observed?', '{x} कब मनाया जाता है?'], ['Which day is observed on {x}?', '{x} को कौन-सा दिवस मनाया जाता है?'], [
  'National Youth Day|12 January|राष्ट्रीय युवा दिवस|12 जनवरी',
  'Republic Day|26 January|गणतंत्र दिवस|26 जनवरी',
  'National Science Day|28 February|राष्ट्रीय विज्ञान दिवस|28 फरवरी',
  "International Women's Day|8 March|अंतरराष्ट्रीय महिला दिवस|8 मार्च",
  'World Water Day|22 March|विश्व जल दिवस|22 मार्च',
  'World Health Day|7 April|विश्व स्वास्थ्य दिवस|7 अप्रैल',
  'Earth Day|22 April|पृथ्वी दिवस|22 अप्रैल',
  'World Environment Day|5 June|विश्व पर्यावरण दिवस|5 जून',
  'International Day of Yoga|21 June|अंतरराष्ट्रीय योग दिवस|21 जून',
  'World Population Day|11 July|विश्व जनसंख्या दिवस|11 जुलाई',
  'National Sports Day|29 August|राष्ट्रीय खेल दिवस|29 अगस्त',
  "Teachers' Day|5 September|शिक्षक दिवस|5 सितंबर",
  'Hindi Diwas|14 September|हिंदी दिवस|14 सितंबर',
  'Gandhi Jayanti|2 October|गांधी जयंती|2 अक्टूबर',
  "Children's Day|14 November|बाल दिवस|14 नवंबर",
  'Constitution Day|26 November|संविधान दिवस|26 नवंबर',
  'World AIDS Day|1 December|विश्व एड्स दिवस|1 दिसंबर',
  'Human Rights Day|10 December|मानवाधिकार दिवस|10 दिसंबर',
]);
P('gk', 'gk-up', ['Uttar Pradesh at a glance', 'उत्तर प्रदेश: एक नज़र'], [['About UP', 'उत्तर प्रदेश के बारे में'], ['Answer', 'उत्तर']], ['Uttar Pradesh: {x}?', 'उत्तर प्रदेश: {x}?'], null, [
  'Capital|Lucknow|राजधानी|लखनऊ',
  'Seat of the High Court|Prayagraj|उच्च न्यायालय का मुख्यालय|प्रयागराज',
  'State animal|Barasingha (swamp deer)|राज्य पशु|बारहसिंगा',
  'State bird|Sarus crane|राज्य पक्षी|सारस',
  'State tree|Ashoka|राज्य वृक्ष|अशोक',
  'State flower|Palash|राज्य पुष्प|पलाश',
  'Number of districts|75|ज़िलों की संख्या|75',
  'Lok Sabha seats|80|लोकसभा सीटें|80',
  'Rajya Sabha seats|31|राज्यसभा सीटें|31',
  'Vidhan Sabha seats|403|विधानसभा सीटें|403',
  'Vidhan Parishad seats|100|विधान परिषद सीटें|100',
  'UP Diwas (foundation day)|24 January|उत्तर प्रदेश दिवस (स्थापना दिवस)|24 जनवरी',
]);
O('gk', 'gk-timeline', ['Indian history timeline', 'भारतीय इतिहास की समयरेखा'], [
  'First Battle of Panipat|पानीपत का प्रथम युद्ध|1526',
  'Second Battle of Panipat|पानीपत का द्वितीय युद्ध|1556',
  'Battle of Haldighati|हल्दीघाटी का युद्ध|1576',
  'East India Company founded|ईस्ट इंडिया कंपनी की स्थापना|1600',
  'Battle of Plassey|प्लासी का युद्ध|1757',
  'Battle of Buxar|बक्सर का युद्ध|1764',
  'Revolt of 1857|1857 का विद्रोह|1857',
  'Indian National Congress founded|भारतीय राष्ट्रीय कांग्रेस की स्थापना|1885',
  'Partition of Bengal|बंगाल विभाजन|1905',
  'Jallianwala Bagh massacre|जलियाँवाला बाग हत्याकांड|1919',
  'Non-Cooperation Movement begins|असहयोग आंदोलन शुरू|1920',
  'Dandi March (Civil Disobedience)|दांडी मार्च (सविनय अवज्ञा)|1930',
  'Quit India Movement|भारत छोड़ो आंदोलन|1942',
  'Independence of India|भारत की स्वतंत्रता|1947',
  'Constitution comes into force|संविधान लागू हुआ|1950',
]);
O('gk', 'gk-mughals', ['Mughal emperors in order', 'मुग़ल बादशाह क्रम से'], ['Babur|बाबर|1526–1530', 'Humayun|हुमायूँ|1530–1540, 1555–1556', 'Akbar|अकबर|1556–1605', 'Jahangir|जहाँगीर|1605–1627', 'Shah Jahan|शाहजहाँ|1628–1658', 'Aurangzeb|औरंगज़ेब|1658–1707']);

/* ─── Constitution and polity (GK + UP SI law) ─── */
P(['gk', 'law'], 'pol-articles', ['Important articles', 'महत्वपूर्ण अनुच्छेद'], [['Article', 'अनुच्छेद'], ['Subject', 'विषय']], ['Article {x} of the Constitution deals with?', 'संविधान का अनुच्छेद {x} किससे संबंधित है?'], ['Which article deals with: {x}?', 'कौन-सा अनुच्छेद इससे संबंधित है: {x}?'], [
  '14|Equality before law|14|विधि के समक्ष समता',
  '15|Prohibition of discrimination|15|भेदभाव का निषेध',
  '16|Equality of opportunity in public employment|16|लोक नियोजन में अवसर की समता',
  '17|Abolition of untouchability|17|अस्पृश्यता का अंत',
  '19|Six freedoms, including freedom of speech|19|वाक् स्वतंत्रता सहित छह स्वतंत्रताएँ',
  '21|Protection of life and personal liberty|21|प्राण और दैहिक स्वतंत्रता का संरक्षण',
  '21A|Right to education|21A|शिक्षा का अधिकार',
  '32|Right to constitutional remedies|32|संवैधानिक उपचारों का अधिकार',
  '40|Organisation of village panchayats|40|ग्राम पंचायतों का गठन',
  '44|Uniform civil code|44|समान नागरिक संहिता',
  '51A|Fundamental duties|51A|मौलिक कर्तव्य',
  '61|Impeachment of the President|61|राष्ट्रपति पर महाभियोग',
  '72|Pardoning power of the President|72|राष्ट्रपति की क्षमादान शक्ति',
  '76|Attorney General of India|76|भारत का महान्यायवादी',
  '110|Definition of Money Bill|110|धन विधेयक की परिभाषा',
  '112|Annual financial statement (Budget)|112|वार्षिक वित्तीय विवरण (बजट)',
  '123|Ordinance power of the President|123|राष्ट्रपति की अध्यादेश शक्ति',
  '148|Comptroller and Auditor General|148|नियंत्रक एवं महालेखा परीक्षक',
  '280|Finance Commission|280|वित्त आयोग',
  '324|Election Commission|324|निर्वाचन आयोग',
  '352|National emergency|352|राष्ट्रीय आपातकाल',
  '356|President\'s rule in a state|356|राज्य में राष्ट्रपति शासन',
  '360|Financial emergency|360|वित्तीय आपातकाल',
  '368|Amendment of the Constitution|368|संविधान संशोधन',
]);
P(['gk', 'law'], 'pol-borrowed', ['Features borrowed from other countries', 'अन्य देशों से लिए गए प्रावधान'], [['Feature', 'प्रावधान'], ['Country', 'देश']], ['From which country was this taken: {x}?', 'यह किस देश से लिया गया: {x}?'], null, [
  'Fundamental Rights|USA|मौलिक अधिकार|अमेरिका',
  'Directive Principles of State Policy|Ireland|राज्य के नीति निदेशक तत्व|आयरलैंड',
  'Parliamentary system|Britain|संसदीय प्रणाली|ब्रिटेन',
  'Fundamental Duties|USSR (Russia)|मौलिक कर्तव्य|सोवियत संघ (रूस)',
  'Suspension of Fundamental Rights during emergency|Germany|आपातकाल में मौलिक अधिकारों का निलंबन|जर्मनी',
  'Concurrent List|Australia|समवर्ती सूची|ऑस्ट्रेलिया',
  'Procedure for amendment|South Africa|संशोधन की प्रक्रिया|दक्षिण अफ्रीका',
  'Federation with a strong Centre|Canada|सशक्त केंद्र वाला संघ|कनाडा',
  'Judicial review|USA|न्यायिक पुनरावलोकन|अमेरिका',
  'Liberty, equality and fraternity|France|स्वतंत्रता, समता और बंधुत्व|फ्रांस',
]);
P(['law', 'gk'], 'pol-parts', ['Parts of the Constitution', 'संविधान के भाग'], [['Part', 'भाग'], ['Subject', 'विषय']], ['Part {x} of the Constitution deals with?', 'संविधान का भाग {x} किससे संबंधित है?'], ['Which Part deals with: {x}?', 'कौन-सा भाग इससे संबंधित है: {x}?'], [
  'I|The Union and its territory|I|संघ और उसका राज्यक्षेत्र',
  'II|Citizenship|II|नागरिकता',
  'III|Fundamental Rights|III|मौलिक अधिकार',
  'IV|Directive Principles of State Policy|IV|राज्य के नीति निदेशक तत्व',
  'IV-A|Fundamental Duties|IV-A|मौलिक कर्तव्य',
  'V|The Union government|V|संघ सरकार',
  'VI|The State governments|VI|राज्य सरकारें',
  'IX|Panchayats|IX|पंचायतें',
  'IX-A|Municipalities|IX-A|नगरपालिकाएँ',
  'XVIII|Emergency provisions|XVIII|आपात उपबंध',
  'XX|Amendment of the Constitution|XX|संविधान का संशोधन',
]);
P(['law', 'gk'], 'pol-amend', ['Important amendments', 'महत्वपूर्ण संविधान संशोधन'], [['Amendment', 'संशोधन'], ['What it did', 'क्या किया']], ['What did the {x} Amendment do?', '{x} संशोधन ने क्या किया?'], ['Which Amendment did this: {x}?', 'किस संशोधन ने यह किया: {x}?'], [
  '1st (1951)|Added the Ninth Schedule|पहला (1951)|नौवीं अनुसूची जोड़ी',
  '42nd (1976)|Added "Socialist", "Secular" and "Integrity" to the Preamble|42वाँ (1976)|प्रस्तावना में "समाजवादी", "पंथनिरपेक्ष" और "अखंडता" जोड़े',
  '44th (1978)|Removed the right to property from Fundamental Rights|44वाँ (1978)|संपत्ति का अधिकार मौलिक अधिकारों से हटाया',
  '52nd (1985)|Anti-defection law (Tenth Schedule)|52वाँ (1985)|दल-बदल विरोधी कानून (दसवीं अनुसूची)',
  '61st (1989)|Reduced the voting age from 21 to 18|61वाँ (1989)|मतदान की आयु 21 से 18 वर्ष की',
  '73rd (1992)|Constitutional status to Panchayati Raj|73वाँ (1992)|पंचायती राज को संवैधानिक दर्जा',
  '74th (1992)|Constitutional status to municipalities|74वाँ (1992)|नगरपालिकाओं को संवैधानिक दर्जा',
  '86th (2002)|Made education a Fundamental Right (Article 21A)|86वाँ (2002)|शिक्षा को मौलिक अधिकार बनाया (अनुच्छेद 21A)',
  '101st (2016)|Introduced the Goods and Services Tax (GST)|101वाँ (2016)|वस्तु एवं सेवा कर (GST) लागू किया',
  '103rd (2019)|10% reservation for economically weaker sections|103वाँ (2019)|आर्थिक रूप से कमज़ोर वर्गों को 10% आरक्षण',
]);
P('law', 'law-writs', ['Writs', 'रिट (याचिकाएँ)'], [['Writ', 'रिट'], ['Meaning and use', 'अर्थ और उपयोग']], ['What does the writ of {x} mean?', '{x} रिट का क्या अर्थ है?'], ['Which writ is this: {x}?', 'यह कौन-सी रिट है: {x}?'], [
  'Habeas Corpus|"To have the body": produce a detained person before the court|बंदी प्रत्यक्षीकरण|"शरीर को प्रस्तुत करो": हिरासत में लिए व्यक्ति को न्यायालय में पेश करना',
  'Mandamus|"We command": orders a public official to do their duty|परमादेश|"हम आदेश देते हैं": लोक अधिकारी को कर्तव्य पालन का आदेश',
  'Prohibition|Stops a lower court from going beyond its jurisdiction|प्रतिषेध|निचली अदालत को अधिकार क्षेत्र से बाहर जाने से रोकना',
  'Certiorari|"To be certified": quashes the order of a lower court|उत्प्रेषण|"प्रमाणित होना": निचली अदालत का आदेश रद्द करना',
  'Quo Warranto|"By what authority": questions a person\'s right to hold a public office|अधिकार पृच्छा|"किस अधिकार से": किसी के लोक पद पर बने रहने के अधिकार की जाँच',
]);
P('law', 'law-rights', ['Fundamental Rights and their articles', 'मौलिक अधिकार और उनके अनुच्छेद'], [['Right', 'अधिकार'], ['Articles', 'अनुच्छेद']], ['Which articles cover the {x}?', '{x} किन अनुच्छेदों में है?'], ['Which right is in Articles {x}?', 'अनुच्छेद {x} में कौन-सा अधिकार है?'], [
  'Right to Equality|14–18|समता का अधिकार|14–18',
  'Right to Freedom|19–22|स्वतंत्रता का अधिकार|19–22',
  'Right against Exploitation|23–24|शोषण के विरुद्ध अधिकार|23–24',
  'Right to Freedom of Religion|25–28|धार्मिक स्वतंत्रता का अधिकार|25–28',
  'Cultural and Educational Rights|29–30|संस्कृति और शिक्षा संबंधी अधिकार|29–30',
  'Right to Constitutional Remedies|32|संवैधानिक उपचारों का अधिकार|32',
]);
O(['gk', 'law'], 'pol-schedules', ['The 12 Schedules in order', '12 अनुसूचियाँ क्रम से'], [
  'States and Union Territories|राज्य और केंद्र शासित प्रदेश|1st',
  'Salaries and allowances|वेतन और भत्ते|2nd',
  'Oaths and affirmations|शपथ और प्रतिज्ञान|3rd',
  'Seats in the Rajya Sabha|राज्यसभा में सीटें|4th',
  'Scheduled areas and tribes|अनुसूचित क्षेत्र और जनजातियाँ|5th',
  'Tribal areas of Assam, Meghalaya, Tripura, Mizoram|असम, मेघालय, त्रिपुरा, मिज़ोरम के जनजातीय क्षेत्र|6th',
  'Union, State and Concurrent Lists|संघ, राज्य और समवर्ती सूची|7th',
  'Official languages|राजभाषाएँ|8th',
  'Land reform laws|भूमि सुधार कानून|9th',
  'Anti-defection|दल-बदल विरोधी|10th',
  'Panchayats|पंचायतें|11th',
  'Municipalities|नगरपालिकाएँ|12th',
]);

/* ═══════════════════════ GENERAL SCIENCE ═══════════════════════ */
P(['science', 'biology'], 'sc-vitamins', ['Vitamins and deficiency diseases', 'विटामिन और कमी से होने वाले रोग'], [['Vitamin', 'विटामिन'], ['Deficiency disease', 'कमी से रोग']], ['Lack of Vitamin {x} causes?', 'विटामिन {x} की कमी से कौन-सा रोग होता है?'], ['Which vitamin deficiency causes {x}?', '{x} किस विटामिन की कमी से होता है?'], [
  'A|Night blindness|A|रतौंधी',
  'B1|Beriberi|B1|बेरी-बेरी',
  'B3|Pellagra|B3|पेलाग्रा',
  'B12|Pernicious anaemia|B12|पर्निशियस एनीमिया',
  'C|Scurvy|C|स्कर्वी',
  'D|Rickets|D|रिकेट्स (सूखा रोग)',
  'K|Delayed blood clotting|K|रक्त का थक्का देर से जमना',
]);
P(['science', 'biology', 'chemistry'], 'sc-vitnames', ['Chemical names of vitamins', 'विटामिनों के रासायनिक नाम'], [['Vitamin', 'विटामिन'], ['Chemical name', 'रासायनिक नाम']], ['Chemical name of Vitamin {x}?', 'विटामिन {x} का रासायनिक नाम?'], ['{x} is which vitamin?', '{x} कौन-सा विटामिन है?'], [
  'A|Retinol|A|रेटिनॉल',
  'B1|Thiamine|B1|थायमिन',
  'B2|Riboflavin|B2|राइबोफ्लेविन',
  'C|Ascorbic acid|C|एस्कॉर्बिक अम्ल',
  'D|Calciferol|D|कैल्सीफेरॉल',
  'E|Tocopherol|E|टोकोफेरॉल',
  'K|Phylloquinone|K|फिलोक्विनोन',
]);
P(['science', 'physics'], 'sc-units', ['SI units', 'SI मात्रक'], [['Quantity', 'राशि'], ['SI unit', 'SI मात्रक']], ['SI unit of {x}?', '{x} का SI मात्रक?'], ['{x} is the SI unit of?', '{x} किसका SI मात्रक है?'], [
  'Force|Newton|बल|न्यूटन',
  'Work and energy|Joule|कार्य और ऊर्जा|जूल',
  'Power|Watt|शक्ति|वाट',
  'Pressure|Pascal|दाब|पास्कल',
  'Electric current|Ampere|विद्युत धारा|एम्पियर',
  'Resistance|Ohm|प्रतिरोध|ओम',
  'Potential difference|Volt|विभवांतर|वोल्ट',
  'Electric charge|Coulomb|विद्युत आवेश|कूलॉम',
  'Frequency|Hertz|आवृत्ति|हर्ट्ज़',
  'Temperature|Kelvin|ताप|केल्विन',
  'Luminous intensity|Candela|ज्योति तीव्रता|कैंडेला',
  'Amount of substance|Mole|पदार्थ की मात्रा|मोल',
  'Capacitance|Farad|धारिता|फैराड',
  'Magnetic flux|Weber|चुंबकीय फ्लक्स|वेबर',
  'Power of a lens|Dioptre|लेंस की क्षमता|डायोप्टर',
]);
P(['science', 'physics'], 'sc-instruments', ['Scientific instruments', 'वैज्ञानिक उपकरण'], [['Instrument', 'उपकरण'], ['Measures', 'क्या मापता है']], ['What does a {x} measure?', '{x} क्या मापता है?'], ['Which instrument measures {x}?', '{x} किस उपकरण से मापते हैं?'], [
  'Barometer|Atmospheric pressure|बैरोमीटर|वायुमंडलीय दाब',
  'Thermometer|Temperature|थर्मामीटर|ताप',
  'Hygrometer|Humidity|हाइग्रोमीटर|आर्द्रता',
  'Anemometer|Wind speed|एनीमोमीटर|वायु की गति',
  'Seismograph|Earthquake intensity|सिस्मोग्राफ|भूकंप की तीव्रता',
  'Ammeter|Electric current|अमीटर|विद्युत धारा',
  'Voltmeter|Potential difference|वोल्टमीटर|विभवांतर',
  'Lactometer|Purity of milk|लैक्टोमीटर|दूध की शुद्धता',
  'Odometer|Distance travelled by a vehicle|ओडोमीटर|वाहन द्वारा तय की गई दूरी',
  'Sphygmomanometer|Blood pressure|स्फिग्मोमैनोमीटर|रक्तचाप',
  'Hydrometer|Relative density of liquids|हाइड्रोमीटर|द्रवों का आपेक्षिक घनत्व',
  'Altimeter|Altitude|अल्टीमीटर|ऊँचाई',
  'Rain gauge|Rainfall|वर्षामापी|वर्षा',
]);
P(['science', 'chemistry'], 'sc-common', ['Common names and chemical formulas', 'सामान्य नाम और रासायनिक सूत्र'], [['Common name', 'सामान्य नाम'], ['Formula', 'सूत्र']], ['Chemical formula of {x}?', '{x} का रासायनिक सूत्र?'], ['{x} is the formula of?', '{x} किसका सूत्र है?'], [
  'Common salt|NaCl|साधारण नमक|NaCl',
  'Baking soda|NaHCO₃|बेकिंग सोडा (खाने का सोडा)|NaHCO₃',
  'Washing soda|Na₂CO₃·10H₂O|धोने का सोडा|Na₂CO₃·10H₂O',
  'Bleaching powder|CaOCl₂|विरंजक चूर्ण|CaOCl₂',
  'Plaster of Paris|CaSO₄·½H₂O|प्लास्टर ऑफ पेरिस|CaSO₄·½H₂O',
  'Gypsum|CaSO₄·2H₂O|जिप्सम|CaSO₄·2H₂O',
  'Quicklime|CaO|बिना बुझा चूना|CaO',
  'Slaked lime|Ca(OH)₂|बुझा चूना|Ca(OH)₂',
  'Limestone / marble|CaCO₃|चूना पत्थर / संगमरमर|CaCO₃',
  'Caustic soda|NaOH|कास्टिक सोडा|NaOH',
  'Vinegar (acetic acid)|CH₃COOH|सिरका (एसीटिक अम्ल)|CH₃COOH',
  'Laughing gas|N₂O|हास्य गैस|N₂O',
  'Dry ice|Solid CO₂|शुष्क बर्फ|ठोस CO₂',
  'Blue vitriol|CuSO₄·5H₂O|नीला थोथा|CuSO₄·5H₂O',
]);
P(['science', 'physics'], 'sc-inventions', ['Inventions and discoveries', 'आविष्कार और खोज'], [['Invention / discovery', 'आविष्कार / खोज'], ['Scientist', 'वैज्ञानिक']], ['Who invented or discovered the {x}?', '{x} का आविष्कार या खोज किसने की?'], ['{x} is known for?', '{x} किसके लिए जाने जाते हैं?'], [
  'Telephone|Alexander Graham Bell|टेलीफोन|अलेक्ज़ेंडर ग्राहम बेल',
  'Electric bulb|Thomas Edison|विद्युत बल्ब|थॉमस एडिसन',
  'Radio|Marconi|रेडियो|मार्कोनी',
  'Steam engine|James Watt|भाप इंजन|जेम्स वाट',
  'Penicillin|Alexander Fleming|पेनिसिलिन|अलेक्ज़ेंडर फ्लेमिंग',
  'Dynamite|Alfred Nobel|डायनामाइट|अल्फ्रेड नोबेल',
  'X-rays|Roentgen|एक्स-किरणें|रॉन्टजन',
  'Printing press|Gutenberg|छापाखाना|गुटेनबर्ग',
  'Aeroplane|Wright brothers|हवाई जहाज़|राइट बंधु',
  'Television|John Logie Baird|टेलीविज़न|जॉन लोगी बेयर्ड',
  'Radioactivity|Henri Becquerel|रेडियोधर्मिता|हेनरी बेकरेल',
  'Electron|J. J. Thomson|इलेक्ट्रॉन|जे. जे. थॉमसन',
  'Neutron|James Chadwick|न्यूट्रॉन|जेम्स चैडविक',
  'Proton|Rutherford|प्रोटॉन|रदरफोर्ड',
  'Smallpox vaccine|Edward Jenner|चेचक का टीका|एडवर्ड जेनर',
]);
P(['science', 'biology'], 'sc-body', ['Human body facts', 'मानव शरीर के तथ्य'], [['Fact', 'तथ्य'], ['Answer', 'उत्तर']], ['Human body: {x}?', 'मानव शरीर: {x}?'], null, [
  'Largest gland|Liver|सबसे बड़ी ग्रंथि|यकृत (लिवर)',
  'Largest organ|Skin|सबसे बड़ा अंग|त्वचा',
  'Smallest bone|Stapes (in the ear)|सबसे छोटी हड्डी|स्टेपीज़ (कान में)',
  'Longest bone|Femur (thigh bone)|सबसे लंबी हड्डी|फीमर (जाँघ की हड्डी)',
  'Number of bones in an adult|206|वयस्क में हड्डियों की संख्या|206',
  'Normal body temperature|37 °C (98.6 °F)|सामान्य शारीरिक ताप|37 °C (98.6 °F)',
  'pH of blood|About 7.4|रक्त का pH|लगभग 7.4',
  'Universal donor blood group|O|सर्वदाता रक्त समूह|O',
  'Universal recipient blood group|AB|सर्वग्राही रक्त समूह|AB',
  'Number of chromosomes|46 (23 pairs)|गुणसूत्रों की संख्या|46 (23 जोड़े)',
  'Master gland|Pituitary|मास्टर ग्रंथि|पीयूष (पिट्यूटरी)',
  'Organ that secretes insulin|Pancreas|इंसुलिन स्रावित करने वाला अंग|अग्न्याशय',
  'Organ that filters blood|Kidney|रक्त छानने वाला अंग|वृक्क (किडनी)',
  'Number of chambers in the heart|4|हृदय में कक्षों की संख्या|4',
  'Life span of a red blood cell|About 120 days|लाल रक्त कोशिका का जीवनकाल|लगभग 120 दिन',
]);
P(['science', 'biology'], 'sc-diseases', ['Diseases and their cause', 'रोग और उनके कारक'], [['Disease', 'रोग'], ['Caused by', 'कारक']], ['{x} is caused by a?', '{x} किससे होता है?'], null, [
  'Malaria|Protozoa|मलेरिया|प्रोटोज़ोआ',
  'Tuberculosis|Bacteria|क्षय रोग (टी.बी.)|जीवाणु',
  'Cholera|Bacteria|हैजा|जीवाणु',
  'Typhoid|Bacteria|टाइफॉइड|जीवाणु',
  'Tetanus|Bacteria|टिटनेस|जीवाणु',
  'Dengue|Virus|डेंगू|विषाणु',
  'AIDS|Virus|एड्स|विषाणु',
  'Polio|Virus|पोलियो|विषाणु',
  'Rabies|Virus|रेबीज़|विषाणु',
  'Measles|Virus|खसरा|विषाणु',
  'Ringworm|Fungus|दाद|कवक',
  'Kala-azar|Protozoa|कालाज़ार|प्रोटोज़ोआ',
]);
P(['science', 'chemistry'], 'sc-symbols', ['Elements and symbols', 'तत्व और प्रतीक'], [['Element', 'तत्व'], ['Symbol', 'प्रतीक']], ['Symbol of {x}?', '{x} का प्रतीक?'], ['{x} is the symbol of?', '{x} किस तत्व का प्रतीक है?'], [
  'Sodium|Na|सोडियम|Na',
  'Potassium|K|पोटैशियम|K',
  'Iron|Fe|लोहा|Fe',
  'Gold|Au|सोना|Au',
  'Silver|Ag|चाँदी|Ag',
  'Copper|Cu|ताँबा|Cu',
  'Lead|Pb|सीसा|Pb',
  'Tin|Sn|टिन|Sn',
  'Mercury|Hg|पारा|Hg',
  'Tungsten|W|टंगस्टन|W',
  'Zinc|Zn|जस्ता|Zn',
  'Calcium|Ca|कैल्शियम|Ca',
  'Magnesium|Mg|मैग्नीशियम|Mg',
  'Chlorine|Cl|क्लोरीन|Cl',
  'Helium|He|हीलियम|He',
]);
P('chemistry', 'ch-groups', ['Groups of the periodic table', 'आवर्त सारणी के समूह'], [['Group', 'समूह'], ['Name', 'नाम']], ['Group {x} elements are called?', 'समूह {x} के तत्व क्या कहलाते हैं?'], ['{x} belong to which group?', '{x} किस समूह में हैं?'], ['1|Alkali metals|1|क्षार धातुएँ', '2|Alkaline earth metals|2|क्षारीय मृदा धातुएँ', '16|Chalcogens|16|कैल्कोजन', '17|Halogens|17|हैलोजन', '18|Noble gases|18|अक्रिय गैसें']);
O(['chemistry', 'science'], 'ch-first20', ['First 20 elements by atomic number', 'परमाणु क्रमांक के अनुसार पहले 20 तत्व'], [
  'Hydrogen (H)|हाइड्रोजन (H)|1', 'Helium (He)|हीलियम (He)|2', 'Lithium (Li)|लिथियम (Li)|3', 'Beryllium (Be)|बेरिलियम (Be)|4', 'Boron (B)|बोरॉन (B)|5',
  'Carbon (C)|कार्बन (C)|6', 'Nitrogen (N)|नाइट्रोजन (N)|7', 'Oxygen (O)|ऑक्सीजन (O)|8', 'Fluorine (F)|फ्लोरीन (F)|9', 'Neon (Ne)|नियॉन (Ne)|10',
  'Sodium (Na)|सोडियम (Na)|11', 'Magnesium (Mg)|मैग्नीशियम (Mg)|12', 'Aluminium (Al)|एल्युमिनियम (Al)|13', 'Silicon (Si)|सिलिकॉन (Si)|14', 'Phosphorus (P)|फॉस्फोरस (P)|15',
  'Sulphur (S)|सल्फर (S)|16', 'Chlorine (Cl)|क्लोरीन (Cl)|17', 'Argon (Ar)|आर्गन (Ar)|18', 'Potassium (K)|पोटैशियम (K)|19', 'Calcium (Ca)|कैल्शियम (Ca)|20',
]);
O(['science', 'gk'], 'sc-planets', ['Planets in order from the Sun', 'सूर्य से दूरी के क्रम में ग्रह'], ['Mercury|बुध|smallest planet', 'Venus|शुक्र|hottest planet', 'Earth|पृथ्वी|', 'Mars|मंगल|the red planet', 'Jupiter|बृहस्पति|largest planet', 'Saturn|शनि|has rings', 'Uranus|अरुण|', 'Neptune|वरुण|farthest planet']);

/* ═══════════════════════ BIOLOGY (NEET starter) ═══════════════════════ */
P(['biology', 'science'], 'bio-organelles', ['Cell organelles and functions', 'कोशिकांग और उनके कार्य'], [['Organelle', 'कोशिकांग'], ['Main function', 'मुख्य कार्य']], ['Main function of the {x}?', '{x} का मुख्य कार्य?'], ['Which organelle does this: {x}?', 'यह कार्य कौन-सा कोशिकांग करता है: {x}?'], [
  'Mitochondria|Energy (ATP) production|माइटोकॉन्ड्रिया|ऊर्जा (ATP) उत्पादन',
  'Ribosome|Protein synthesis|राइबोसोम|प्रोटीन संश्लेषण',
  'Lysosome|Digestion inside the cell|लाइसोसोम|कोशिका के अंदर पाचन',
  'Golgi apparatus|Packaging and secretion|गॉल्जी उपकरण|पैकेजिंग और स्रवण',
  'Chloroplast|Photosynthesis|हरित लवक (क्लोरोप्लास्ट)|प्रकाश संश्लेषण',
  'Nucleus|Controls the cell and holds genetic material|केंद्रक|कोशिका का नियंत्रण, आनुवंशिक पदार्थ रखता है',
  'Smooth endoplasmic reticulum|Lipid synthesis|चिकनी अंतर्द्रव्यी जालिका|लिपिड संश्लेषण',
  'Cell wall|Shape and protection in plant cells|कोशिका भित्ति|पादप कोशिका को आकार और सुरक्षा',
  'Vacuole|Storage|रिक्तिका|भंडारण',
  'Centrosome|Spindle formation in cell division|तारककाय (सेंट्रोसोम)|कोशिका विभाजन में तर्कु निर्माण',
]);
P(['biology', 'science'], 'bio-hormones', ['Hormones and glands', 'हार्मोन और ग्रंथियाँ'], [['Hormone', 'हार्मोन'], ['Gland', 'ग्रंथि']], ['{x} is secreted by which gland?', '{x} किस ग्रंथि से स्रावित होता है?'], null, [
  'Insulin|Pancreas|इंसुलिन|अग्न्याशय',
  'Glucagon|Pancreas|ग्लूकागॉन|अग्न्याशय',
  'Thyroxine|Thyroid|थायरॉक्सिन|थायरॉइड',
  'Adrenaline|Adrenal|एड्रीनलीन|अधिवृक्क (एड्रीनल)',
  'Growth hormone|Pituitary|वृद्धि हार्मोन|पीयूष (पिट्यूटरी)',
  'Melatonin|Pineal|मेलाटोनिन|पीनियल',
  'Testosterone|Testes|टेस्टोस्टेरॉन|वृषण',
  'Estrogen|Ovary|एस्ट्रोजन|अंडाशय',
  'Parathormone|Parathyroid|पैराथॉर्मोन|पैराथायरॉइड',
  'Thymosin|Thymus|थाइमोसिन|थाइमस',
]);
P(['biology', 'science'], 'bio-scientists', ['Biology: who discovered what', 'जीव विज्ञान: किसने क्या खोजा'], [['Discovery', 'खोज'], ['Scientist', 'वैज्ञानिक']], ['Who is credited with: {x}?', 'इसका श्रेय किसे है: {x}?'], ['{x} is known for?', '{x} किसके लिए जाने जाते हैं?'], [
  'Discovery of the cell|Robert Hooke|कोशिका की खोज|रॉबर्ट हुक',
  'Discovery of the nucleus|Robert Brown|केंद्रक की खोज|रॉबर्ट ब्राउन',
  'Cell theory|Schleiden and Schwann|कोशिका सिद्धांत|श्लाइडेन और श्वान',
  'Double-helix model of DNA|Watson and Crick|DNA का द्विकुंडली मॉडल|वॉटसन और क्रिक',
  'Laws of inheritance|Gregor Mendel|आनुवंशिकता के नियम|ग्रेगर मेंडल',
  'Theory of natural selection|Charles Darwin|प्राकृतिक वरण का सिद्धांत|चार्ल्स डार्विन',
  'Circulation of blood|William Harvey|रक्त परिसंचरण|विलियम हार्वे',
  'Blood groups|Karl Landsteiner|रक्त समूह|कार्ल लैंडस्टीनर',
  'Binomial nomenclature|Carl Linnaeus|द्विनाम पद्धति|कार्ल लीनियस',
  'Five-kingdom classification|R. H. Whittaker|पाँच जगत वर्गीकरण|आर. एच. व्हिटेकर',
]);
O('biology', 'bio-taxonomy', ['Taxonomic hierarchy (broad to narrow)', 'वर्गिकी पदानुक्रम (बड़े से छोटे)'], ['Kingdom|जगत|', 'Phylum|संघ|', 'Class|वर्ग|', 'Order|गण|', 'Family|कुल|', 'Genus|वंश|', 'Species|जाति|']);
O('biology', 'bio-mitosis', ['Stages of mitosis', 'समसूत्री विभाजन की अवस्थाएँ'], ['Prophase|प्रोफेज़ (पूर्वावस्था)|chromosomes condense', 'Metaphase|मेटाफेज़ (मध्यावस्था)|chromosomes line up at the centre', 'Anaphase|एनाफेज़ (पश्चावस्था)|chromatids move apart', 'Telophase|टीलोफेज़ (अंत्यावस्था)|two nuclei form']);

/* ═══════════════════════ HINDI ═══════════════════════ */
P('hindi', 'hi-paryay', ['Synonyms (पर्यायवाची)', 'पर्यायवाची शब्द'], [['शब्द', 'शब्द'], ['पर्यायवाची', 'पर्यायवाची']], ['"{x}" का पर्यायवाची?', '"{x}" का पर्यायवाची?'], null, [
  'अग्नि|पावक, अनल', 'कमल|पंकज, नीरज', 'सूर्य|रवि, दिनकर', 'चंद्रमा|शशि, राकेश', 'पानी|नीर, वारि', 'पृथ्वी|धरा, वसुधा', 'आकाश|नभ, गगन', 'हवा|पवन, समीर',
  'रात|निशा, रजनी', 'नदी|सरिता, तटिनी', 'पहाड़|गिरि, शैल', 'समुद्र|सागर, जलधि', 'घर|गृह, सदन', 'फूल|पुष्प, सुमन', 'आँख|नेत्र, लोचन', 'हाथी|गज, कुंजर',
  'राजा|नृप, भूपति', 'पेड़|वृक्ष, तरु', 'बादल|मेघ, जलद', 'माता|जननी, अंबा',
]);
P('hindi', 'hi-vilom', ['Antonyms (विलोम)', 'विलोम शब्द'], [['शब्द', 'शब्द'], ['विलोम', 'विलोम']], ['"{x}" का विलोम?', '"{x}" का विलोम?'], ['"{x}" किसका विलोम है?', '"{x}" किसका विलोम है?'], [
  'आदि|अंत', 'उदय|अस्त', 'आय|व्यय', 'लाभ|हानि', 'जय|पराजय', 'आकाश|पाताल', 'अमृत|विष', 'प्राचीन|नवीन', 'उन्नति|अवनति', 'आदान|प्रदान', 'स्वतंत्र|परतंत्र',
  'सजीव|निर्जीव', 'अनुकूल|प्रतिकूल', 'आस्तिक|नास्तिक', 'उत्थान|पतन', 'कृतज्ञ|कृतघ्न', 'अपेक्षा|उपेक्षा', 'आरोह|अवरोह', 'सम्मान|अपमान', 'ज्ञान|अज्ञान',
]);
P('hindi', 'hi-tatsam', ['तत्सम और तद्भव', 'तत्सम और तद्भव'], [['तत्सम', 'तत्सम'], ['तद्भव', 'तद्भव']], ['"{x}" का तद्भव रूप?', '"{x}" का तद्भव रूप?'], ['"{x}" का तत्सम रूप?', '"{x}" का तत्सम रूप?'], [
  'अग्नि|आग', 'दुग्ध|दूध', 'हस्त|हाथ', 'कर्ण|कान', 'सूर्य|सूरज', 'रात्रि|रात', 'क्षेत्र|खेत', 'ग्राम|गाँव', 'मयूर|मोर', 'सर्प|साँप', 'दंत|दाँत', 'अश्रु|आँसू',
  'कर्म|काम', 'घृत|घी', 'अक्षि|आँख', 'चंद्र|चाँद', 'पत्र|पत्ता', 'मुख|मुँह', 'वानर|बंदर', 'उष्ट्र|ऊँट',
]);
P('hindi', 'hi-muhavare', ['मुहावरे और उनके अर्थ', 'मुहावरे और उनके अर्थ'], [['मुहावरा', 'मुहावरा'], ['अर्थ', 'अर्थ']], ['"{x}" का अर्थ?', '"{x}" का अर्थ?'], ['किस मुहावरे का अर्थ है: {x}?', 'किस मुहावरे का अर्थ है: {x}?'], [
  'आँखों का तारा|बहुत प्यारा', 'नौ दो ग्यारह होना|भाग जाना', 'अँगूठा दिखाना|साफ़ मना कर देना', 'आग बबूला होना|बहुत क्रोधित होना', 'ईद का चाँद होना|बहुत कम दिखाई देना',
  'नाक में दम करना|बहुत परेशान करना', 'दाँत खट्टे करना|बुरी तरह हराना', 'हाथ मलना|पछताना', 'पानी-पानी होना|बहुत लज्जित होना', 'घी के दीये जलाना|खुशियाँ मनाना',
  'अक्ल का दुश्मन|मूर्ख', 'कमर कसना|तैयार होना', 'लोहे के चने चबाना|बहुत कठिन काम करना', 'आस्तीन का साँप|कपटी मित्र', 'श्रीगणेश करना|शुरुआत करना', 'टेढ़ी खीर|कठिन काम', 'खून-पसीना एक करना|कड़ी मेहनत करना',
]);
P('hindi', 'hi-ekshabd', ['अनेक शब्दों के लिए एक शब्द', 'अनेक शब्दों के लिए एक शब्द'], [['वाक्यांश', 'वाक्यांश'], ['एक शब्द', 'एक शब्द']], ['एक शब्द बताइए: {x}', 'एक शब्द बताइए: {x}'], ['"{x}" का अर्थ?', '"{x}" का अर्थ?'], [
  'जो कभी न मरे|अमर', 'जिसका कोई शत्रु न हो|अजातशत्रु', 'जो ईश्वर में विश्वास रखता हो|आस्तिक', 'जो ईश्वर में विश्वास न रखता हो|नास्तिक', 'जो सब कुछ जानता हो|सर्वज्ञ',
  'जिसकी कोई उपमा न हो|अनुपम', 'जो कम बोलता हो|मितभाषी', 'जो दूसरों का भला करे|परोपकारी', 'जिसे क्षमा न किया जा सके|अक्षम्य', 'जो पहले कभी न हुआ हो|अभूतपूर्व',
  'जिसका कोई आकार न हो|निराकार', 'जो देखने योग्य हो|दर्शनीय', 'जो किए गए उपकार को माने|कृतज्ञ', 'जिसके माता-पिता न हों|अनाथ', 'जो दूर की सोचता हो|दूरदर्शी', 'जो पढ़ा-लिखा न हो|निरक्षर', 'सप्ताह में एक बार होने वाला|साप्ताहिक',
]);
P('hindi', 'hi-sandhi', ['संधि विच्छेद', 'संधि विच्छेद'], [['शब्द', 'शब्द'], ['संधि विच्छेद', 'संधि विच्छेद']], ['"{x}" का संधि विच्छेद?', '"{x}" का संधि विच्छेद?'], ['{x} की संधि से कौन-सा शब्द बनता है?', '{x} की संधि से कौन-सा शब्द बनता है?'], [
  'विद्यालय|विद्या + आलय', 'हिमालय|हिम + आलय', 'सूर्योदय|सूर्य + उदय', 'महेश|महा + ईश', 'देवेंद्र|देव + इंद्र', 'नरेश|नर + ईश', 'इत्यादि|इति + आदि', 'स्वागत|सु + आगत',
  'पवन|पो + अन', 'नयन|ने + अन', 'सदैव|सदा + एव', 'महोत्सव|महा + उत्सव', 'परोपकार|पर + उपकार', 'गिरीश|गिरि + ईश', 'रवींद्र|रवि + इंद्र', 'जगदीश|जगत् + ईश', 'सज्जन|सत् + जन', 'मनोहर|मनः + हर',
]);
P('hindi', 'hi-sandhitype', ['संधि के भेद', 'संधि के भेद'], [['शब्द', 'शब्द'], ['संधि का भेद', 'संधि का भेद']], ['"{x}" में कौन-सी संधि है?', '"{x}" में कौन-सी संधि है?'], null, [
  'विद्यालय|दीर्घ संधि', 'हिमालय|दीर्घ संधि', 'गिरीश|दीर्घ संधि', 'सूर्योदय|गुण संधि', 'महेश|गुण संधि', 'देवेंद्र|गुण संधि', 'सदैव|वृद्धि संधि', 'महौषधि|वृद्धि संधि',
  'इत्यादि|यण संधि', 'स्वागत|यण संधि', 'पवन|अयादि संधि', 'नयन|अयादि संधि', 'जगदीश|व्यंजन संधि', 'सज्जन|व्यंजन संधि', 'मनोहर|विसर्ग संधि', 'निराशा|विसर्ग संधि',
]);
P('hindi', 'hi-samas', ['समास के भेद', 'समास के भेद'], [['शब्द', 'शब्द'], ['समास', 'समास']], ['"{x}" में कौन-सा समास है?', '"{x}" में कौन-सा समास है?'], null, [
  'राजपुत्र|तत्पुरुष', 'देशभक्ति|तत्पुरुष', 'रसोईघर|तत्पुरुष', 'नीलकमल|कर्मधारय', 'महात्मा|कर्मधारय', 'चंद्रमुख|कर्मधारय', 'चौराहा|द्विगु', 'त्रिभुज|द्विगु', 'नवरत्न|द्विगु',
  'माता-पिता|द्वंद्व', 'दिन-रात|द्वंद्व', 'राजा-रानी|द्वंद्व', 'यथाशक्ति|अव्ययीभाव', 'प्रतिदिन|अव्ययीभाव', 'आजन्म|अव्ययीभाव', 'दशानन|बहुव्रीहि', 'लंबोदर|बहुव्रीहि', 'पीतांबर|बहुव्रीहि',
]);

/* ═══════════════════════ ENGLISH ═══════════════════════ */
P('english', 'en-syn', ['Synonyms', 'समानार्थी (Synonyms)'], [['Word', 'शब्द'], ['Synonym', 'समानार्थी']], ['Synonym of "{x}"?', '"{x}" का synonym?'], ['"{x}" is a synonym of?', '"{x}" किसका synonym है?'], [
  'Abandon|Forsake', 'Brave|Courageous', 'Candid|Frank', 'Diligent|Hardworking', 'Eager|Keen', 'Fragile|Delicate', 'Genuine|Authentic', 'Hostile|Unfriendly', 'Immense|Huge', 'Jovial|Cheerful',
  'Lethal|Deadly', 'Meagre|Scanty', 'Novice|Beginner', 'Obsolete|Outdated', 'Prudent|Wise', 'Rapid|Swift', 'Scarce|Rare', 'Tranquil|Calm', 'Vivid|Bright', 'Zeal|Enthusiasm',
]);
P('english', 'en-ant', ['Antonyms', 'विलोम (Antonyms)'], [['Word', 'शब्द'], ['Antonym', 'विलोम']], ['Antonym of "{x}"?', '"{x}" का antonym?'], ['"{x}" is the antonym of?', '"{x}" किसका antonym है?'], [
  'Accept|Reject', 'Ancient|Modern', 'Arrival|Departure', 'Barren|Fertile', 'Bold|Timid', 'Create|Destroy', 'Deep|Shallow', 'Expand|Contract', 'Famous|Obscure', 'Generous|Miserly',
  'Humble|Proud', 'Include|Exclude', 'Victory|Defeat', 'Optimist|Pessimist', 'Permanent|Temporary', 'Rigid|Flexible', 'Scarcity|Abundance', 'Transparent|Opaque', 'Vague|Clear', 'Wisdom|Folly',
]);
P('english', 'en-oneword', ['One-word substitution', 'One-word substitution'], [['Phrase', 'वाक्यांश'], ['One word', 'एक शब्द']], ['One word for: {x}', 'एक शब्द: {x}'], ['"{x}" means?', '"{x}" का अर्थ?'], [
  'One who knows many languages|Polyglot', 'The study of birds|Ornithology', 'Fear of water|Hydrophobia', 'One who does not believe in God|Atheist', 'The story of a life written by the person himself|Autobiography',
  'One who eats human flesh|Cannibal', 'A speech made without preparation|Extempore', 'Government by the people|Democracy', 'Handwriting that cannot be read|Illegible', 'One who loves books|Bibliophile',
  'A place where birds are kept|Aviary', 'One who walks on foot|Pedestrian', 'A remedy for all diseases|Panacea', 'Fear of heights|Acrophobia', 'One who can use both hands equally well|Ambidextrous',
  'The art of beautiful handwriting|Calligraphy', 'A person who is a hundred years old|Centenarian', 'One who looks at the bright side of things|Optimist',
]);
P('english', 'en-idioms', ['Idioms and phrases', 'Idioms and phrases'], [['Idiom', 'मुहावरा'], ['Meaning', 'अर्थ']], ['Meaning of "{x}"?', '"{x}" का अर्थ?'], ['Which idiom means: {x}?', 'किस idiom का अर्थ है: {x}?'], [
  'A piece of cake|Very easy', 'Once in a blue moon|Very rarely', 'Break the ice|Start a conversation', 'Hit the nail on the head|Say exactly the right thing', 'Burn the midnight oil|Work late into the night',
  'A blessing in disguise|Something good that seemed bad at first', 'Beat around the bush|Avoid the main topic', 'Cry over spilt milk|Regret what cannot be undone', 'Let the cat out of the bag|Reveal a secret',
  'Under the weather|Feeling ill', 'At the eleventh hour|At the last moment', 'Bury the hatchet|Make peace', 'In black and white|In writing', 'Smell a rat|Suspect that something is wrong', 'A bolt from the blue|A sudden shock',
]);

/* ═══════════════════════ COMPUTER ═══════════════════════ */
P('computer', 'cm-full', ['Full forms', 'फुल फॉर्म'], [['Short form', 'संक्षिप्त रूप'], ['Full form', 'पूरा रूप']], ['Full form of {x}?', '{x} का फुल फॉर्म?'], ['Short form of "{x}"?', '"{x}" का संक्षिप्त रूप?'], [
  'CPU|Central Processing Unit', 'RAM|Random Access Memory', 'ROM|Read Only Memory', 'URL|Uniform Resource Locator', 'HTTP|HyperText Transfer Protocol', 'HTML|HyperText Markup Language', 'WWW|World Wide Web',
  'USB|Universal Serial Bus', 'LAN|Local Area Network', 'WAN|Wide Area Network', 'PDF|Portable Document Format', 'OS|Operating System', 'IP|Internet Protocol', 'BIOS|Basic Input Output System',
  'GUI|Graphical User Interface', 'OTP|One Time Password', 'UPS|Uninterruptible Power Supply',
]);
P('computer', 'cm-keys', ['Keyboard shortcuts', 'कीबोर्ड शॉर्टकट'], [['Shortcut', 'शॉर्टकट'], ['Action', 'कार्य']], ['What does {x} do?', '{x} से क्या होता है?'], ['Shortcut for: {x}?', 'इसका शॉर्टकट: {x}?'], [
  'Ctrl + C|Copy|Ctrl + C|कॉपी', 'Ctrl + V|Paste|Ctrl + V|पेस्ट', 'Ctrl + X|Cut|Ctrl + X|कट', 'Ctrl + Z|Undo|Ctrl + Z|अनडू (पूर्ववत)', 'Ctrl + Y|Redo|Ctrl + Y|रीडू', 'Ctrl + S|Save|Ctrl + S|सेव',
  'Ctrl + P|Print|Ctrl + P|प्रिंट', 'Ctrl + A|Select all|Ctrl + A|सब चुनें', 'Ctrl + F|Find|Ctrl + F|खोजें', 'Ctrl + B|Bold|Ctrl + B|बोल्ड', 'Ctrl + N|New file|Ctrl + N|नई फ़ाइल', 'Ctrl + O|Open file|Ctrl + O|फ़ाइल खोलें',
  'Alt + F4|Close the window|Alt + F4|विंडो बंद करें', 'F5|Refresh|F5|रिफ्रेश', 'Alt + Tab|Switch between windows|Alt + Tab|विंडो बदलें', 'F2|Rename|F2|नाम बदलें',
]);

/* ═══════════════════════ CHILD DEVELOPMENT & PEDAGOGY (TET) ═══════════════════════ */
P('cdp', 'cdp-theorists', ['Psychologists and their theories', 'मनोवैज्ञानिक और उनके सिद्धांत'], [['Psychologist', 'मनोवैज्ञानिक'], ['Theory / idea', 'सिद्धांत / विचार']], ['{x} is known for?', '{x} किस सिद्धांत के लिए जाने जाते हैं?'], ['Who gave: {x}?', 'यह किसने दिया: {x}?'], [
  'Jean Piaget|Cognitive development theory|जीन पियाजे|संज्ञानात्मक विकास का सिद्धांत',
  'Lev Vygotsky|Sociocultural theory (zone of proximal development)|लेव वाइगोत्स्की|सामाजिक-सांस्कृतिक सिद्धांत (निकटवर्ती विकास का क्षेत्र)',
  'Lawrence Kohlberg|Moral development theory|लॉरेंस कोहलबर्ग|नैतिक विकास का सिद्धांत',
  'B. F. Skinner|Operant conditioning|बी. एफ. स्किनर|क्रियाप्रसूत अनुबंधन',
  'Ivan Pavlov|Classical conditioning|इवान पावलॉव|शास्त्रीय अनुबंधन',
  'E. L. Thorndike|Trial and error learning|ई. एल. थॉर्नडाइक|प्रयास और भूल का सिद्धांत',
  'Albert Bandura|Social (observational) learning|अल्बर्ट बंडूरा|सामाजिक (अवलोकन) अधिगम',
  'Jerome Bruner|Discovery learning|जेरोम ब्रूनर|खोज (अन्वेषण) अधिगम',
  'Howard Gardner|Multiple intelligences|हावर्ड गार्डनर|बहु-बुद्धि सिद्धांत',
  'Abraham Maslow|Hierarchy of needs|अब्राहम मास्लो|आवश्यकताओं का पदानुक्रम',
  'Erik Erikson|Psychosocial development|एरिक एरिक्सन|मनो-सामाजिक विकास',
  'Wolfgang Köhler|Insight learning|वोल्फगैंग कोहलर|अंतर्दृष्टि (सूझ) अधिगम',
  'Noam Chomsky|Language acquisition device|नोम चॉम्स्की|भाषा अर्जन यंत्र (LAD)',
  'Charles Spearman|Two-factor theory of intelligence|चार्ल्स स्पीयरमैन|बुद्धि का द्वि-कारक सिद्धांत',
  'J. P. Guilford|Structure of intellect model|जे. पी. गिलफोर्ड|बुद्धि संरचना मॉडल',
]);
O('cdp', 'cdp-piaget', ["Piaget's stages of cognitive development", 'पियाजे की संज्ञानात्मक विकास की अवस्थाएँ'], ['Sensorimotor|संवेदी-पेशीय अवस्था|birth to 2 years', 'Pre-operational|पूर्व-संक्रियात्मक अवस्था|2 to 7 years', 'Concrete operational|मूर्त संक्रियात्मक अवस्था|7 to 11 years', 'Formal operational|औपचारिक संक्रियात्मक अवस्था|11 years and above']);
O('cdp', 'cdp-kohlberg', ["Kohlberg's levels of moral development", 'कोहलबर्ग के नैतिक विकास के स्तर'], ['Pre-conventional|पूर्व-परंपरागत स्तर|punishment and reward', 'Conventional|परंपरागत स्तर|social approval and rules', 'Post-conventional|उत्तर-परंपरागत स्तर|universal principles']);
O('cdp', 'cdp-maslow', ["Maslow's hierarchy of needs (bottom to top)", 'मास्लो का आवश्यकता पदानुक्रम (नीचे से ऊपर)'], ['Physiological needs|शारीरिक आवश्यकताएँ|food, water, sleep', 'Safety needs|सुरक्षा की आवश्यकताएँ|', 'Love and belonging|प्रेम और अपनत्व|', 'Esteem|सम्मान|', 'Self-actualisation|आत्म-सिद्धि|']);
O('cdp', 'cdp-bloom', ["Bloom's revised taxonomy (lower to higher)", 'ब्लूम का संशोधित वर्गीकरण (निम्न से उच्च)'], ['Remember|स्मरण करना|', 'Understand|समझना|', 'Apply|प्रयोग करना|', 'Analyse|विश्लेषण करना|', 'Evaluate|मूल्यांकन करना|', 'Create|सृजन करना|']);

export const SETS: readonly FactSet[] = list;
export const SET_BY_ID: Record<string, FactSet> = Object.fromEntries(list.map((s) => [s.id, s]));
export const setsOf = (subj: SubjectId) => list.filter((s) => s.subj.includes(subj));
