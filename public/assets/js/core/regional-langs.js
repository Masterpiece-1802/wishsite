/**
 * WishSite v13 — public/assets/js/core/regional-langs.js
 * Expands WishSite beyond EN + HI with regional Indian quick-packs:
 * Marathi (mr), Gujarati (gu), Bengali (bn), Punjabi (pa), Tamil (ta) & Urdu (ur, RTL).
 */

export const REGIONAL_LANGS = [
  { code: 'en', label: 'English', native: 'EN', dir: 'ltr', greeting: 'Crafted with love for', cta: 'Create a WishSite →', openHint: 'Press & hold to open' },
  { code: 'hi', label: 'Hindi', native: 'हिं', dir: 'ltr', greeting: 'ढेर सारे प्यार के साथ', cta: 'कहानी बनाएँ →', openHint: 'खोलने के लिए दबाएँ' },
  { code: 'mr', label: 'Marathi', native: 'मराठी', dir: 'ltr', greeting: 'मनापासून शुभेच्छा व प्रेम', cta: 'कथा तयार करा →', openHint: 'उघडण्यासाठी टॅप करा' },
  { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી', dir: 'ltr', greeting: 'હૃદયપૂર્વક શુભેચ્છાઓ', cta: 'વાર્તા બનાવો →', openHint: 'ખોલવા માટે ટૅપ કરો' },
  { code: 'bn', label: 'Bengali', native: 'বাংলা', dir: 'ltr', greeting: 'ভালোবাসা ও শুভেচ্ছায়', cta: 'গল্প তৈরি করুন →', openHint: 'খুলতে ট্যাপ করুন' },
  { code: 'pa', label: 'Punjabi', native: 'ਪੰਜਾਬੀ', dir: 'ltr', greeting: 'ਢੇਰ ਸਾਰੇ ਪਿਆਰ ਨਾਲ', cta: 'ਕਹਾਣੀ ਬਣਾਓ →', openHint: 'ਖੋਲ੍ਹਣ ਲਈ ਟੈਪ ਕਰੋ' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்', dir: 'ltr', greeting: 'மனமார்ந்த வாழ்த்துக்களுடன்', cta: 'உருவாக்கவும் →', openHint: 'திறக்க தட்டவும்' },
  { code: 'ur', label: 'Urdu (RTL)', native: 'اردو', dir: 'rtl', greeting: 'ڈھیر ساری محبت کے ساتھ', cta: 'کہانی بنائیں ←', openHint: 'کھولنے کے لیے ٹیپ کریں' },
];

const KEY = 'wishsite-regional-lang';

export function getRegionalPack(code) {
  return REGIONAL_LANGS.find((l) => l.code === code) || REGIONAL_LANGS[0];
}

export function getActiveRegionalCode() {
  try {
    return localStorage.getItem(KEY) || localStorage.getItem('wishsite-lang') || 'en';
  } catch (_) {
    return 'en';
  }
}

export function applyRegionalDirection(code) {
  const pack = getRegionalPack(code);
  document.documentElement.dir = pack.dir;
  document.documentElement.dataset.regional = pack.code;
  try { localStorage.setItem(KEY, pack.code); } catch (_) {}
  return pack;
}
