/** English and Hindi text for the error codes the API returns. */
const MESSAGES: Record<string, [string, string]> = {
  invalid_phone: ['Enter a 10-digit mobile number.', '10 अंकों का मोबाइल नंबर डालें।'],
  invalid_credentials: ['Mobile number or password is wrong.', 'मोबाइल नंबर या पासवर्ड गलत है।'],
  locked: ['Too many wrong tries. Please wait 15 minutes and try again.', 'बहुत बार गलत प्रयास। 15 मिनट रुककर फिर कोशिश करें।'],
  account_inactive: ['This account is switched off. Please contact the library.', 'यह खाता बंद है। कृपया लाइब्रेरी से संपर्क करें।'],
  unauthorized: ['Please log in again.', 'कृपया फिर से लॉगिन करें।'],
  forbidden: ['You do not have access to this.', 'आपको इसकी अनुमति नहीं है।'],
  password_change_required: ['Please set your own password first.', 'पहले अपना पासवर्ड बनाइए।'],
  wrong_current_password: ['Current password is wrong.', 'मौजूदा पासवर्ड गलत है।'],
  password_too_short: ['Use at least 6 characters.', 'कम से कम 6 अक्षर/अंक रखें।'],
  password_too_long: ['Use at most 72 characters.', 'अधिकतम 72 अक्षर रखें।'],
  password_too_simple: ['That password is too easy to guess. Choose another.', 'यह पासवर्ड बहुत आसान है। कोई दूसरा चुनें।'],
  password_same_as_old: ['The new password must be different from the old one.', 'नया पासवर्ड पुराने से अलग होना चाहिए।'],
  in_use: ['It is in use, so it cannot be deleted. Switch it off instead.', 'यह उपयोग में है, इसलिए हटाया नहीं जा सकता। इसे बंद कर दें।'],
  seat_number_taken: ['That seat number already exists.', 'यह सीट नंबर पहले से है।'],
  unknown_zone: ['Add this zone in Settings first.', 'पहले सेटिंग्स में यह ज़ोन जोड़ें।'],
  unknown_shift: ['That shift no longer exists.', 'यह शिफ़्ट अब नहीं है।'],
  not_found: ['Not found. It may have been deleted.', 'नहीं मिला। शायद हटा दिया गया है।'],
  invalid: ['Please check the highlighted fields.', 'कृपया चिह्नित जानकारी जाँचें।'],
  offline: ['You are offline. Check the internet and try again.', 'आप ऑफ़लाइन हैं। इंटरनेट जाँचकर फिर कोशिश करें।'],
  server_error: ['Something went wrong on the server. Please try again.', 'सर्वर पर कुछ गड़बड़ हुई। कृपया फिर कोशिश करें।'],
};

export function errorText(code: string, lang: 'en' | 'hi'): string {
  const m = MESSAGES[code] ?? MESSAGES.server_error;
  return lang === 'hi' ? m[1] : m[0];
}
