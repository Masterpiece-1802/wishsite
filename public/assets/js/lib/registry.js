// =========================================================
// Step 23 — public/assets/js/lib/registry.js
// Single source of truth for occasions, relationships, and all 12 live templates.
// Imported by both frontend ES modules and Cloudflare Pages Functions.
// =========================================================

export const OCCASIONS = [
  { id: 'birthday',    emoji: '🎂', order: 1, label: { en: 'Birthday',        hi: 'जन्मदिन' } },
  { id: 'anniversary', emoji: '💍', order: 2, label: { en: 'Anniversary',     hi: 'सालगिरह' } },
  { id: 'valentines',  emoji: '❤️', order: 3, label: { en: "Valentine's Day", hi: 'वैलेंटाइन डे' } },
  { id: 'new-year',    emoji: '🎉', order: 4, label: { en: 'New Year',        hi: 'नया साल' } },
  { id: 'mothers-day', emoji: '🌷', order: 5, label: { en: "Mother's Day",    hi: 'मातृ दिवस' } },
  { id: 'fathers-day', emoji: '👔', order: 6, label: { en: "Father's Day",    hi: 'पितृ दिवस' } },
  { id: 'festivals',   emoji: '🪔', order: 7, label: { en: 'Festivals',       hi: 'त्योहार' } },
];

export const RELATIONSHIPS = [
  { id: 'girlfriend',  emoji: '💕', label: { en: 'Girlfriend',      hi: 'गर्लफ्रेंड' } },
  { id: 'boyfriend',   emoji: '💙', label: { en: 'Boyfriend',       hi: 'बॉयफ्रेंड' } },
  { id: 'wife',        emoji: '💐', label: { en: 'Wife',            hi: 'पत्नी' } },
  { id: 'husband',     emoji: '💐', label: { en: 'Husband',         hi: 'पति' } },
  { id: 'mum',         emoji: '🌷', label: { en: 'Mum',             hi: 'माँ' } },
  { id: 'dad',         emoji: '👔', label: { en: 'Dad',             hi: 'पापा' } },
  { id: 'best-friend', emoji: '🤝', label: { en: 'Best Friend',     hi: 'बेस्ट फ्रेंड' } },
  { id: 'sister',      emoji: '👭', label: { en: 'Sister',          hi: 'बहन' } },
  { id: 'brother',     emoji: '👬', label: { en: 'Brother',         hi: 'भाई' } },
  { id: 'grandma',     emoji: '👵', label: { en: 'Grandma',         hi: 'दादी / नानी' } },
  { id: 'grandpa',     emoji: '👴', label: { en: 'Grandpa',         hi: 'दादा / नाना' } },
  { id: 'daughter',    emoji: '👧', label: { en: 'Daughter',        hi: 'बेटी' } },
  { id: 'son',         emoji: '👦', label: { en: 'Son',             hi: 'बेटा' } },
  { id: 'someone-far', emoji: '✈️', label: { en: 'Someone Far Away', hi: 'दूर कोई अपना' } },
];

// ---------------------------------------------------------
// TEMPLATES — All 12 interactive experiences (all LIVE!)
// price: in PAISE (₹49 = 4900, ₹99 = 9900, ₹199 = 19900)
// ---------------------------------------------------------
export const TEMPLATES = [
  {
    id: 'blow-candle',
    emoji: '🎂',
    name: { en: 'Blow the Candle', hi: 'दीया बुझाओ' },
    description: {
      en: 'Blow into your mic or tap candles — flames flicker out with smoke, confetti, and your hidden wish.',
      hi: 'माइक में फूँक मारें या मोमबत्तियों को टैप करें — धुएँ, कन्फ़ेटी और आपके संदेश के साथ खुलता है।',
    },
    occasion: ['birthday'],
    theme: 'dark',
    mechanic: 'blow-or-tap',
    tier: 'basic',
    price: 4900,
    maxPhotos: 5,
    accent: '#ff9d2e',
    gradient: 'linear-gradient(135deg, #2a1050 0%, #6b1457 60%, #ff9d2e 100%)',
    module: '/assets/js/themes/blow-candle.js',
    css: '/assets/themes/blow-candle/theme.css',
    status: 'live',
    customMode: 'candles',
  },
  {
    id: 'pop-balloons',
    emoji: '🎈',
    name: { en: 'Pop the Balloons', hi: 'गुब्बारे फोड़ो' },
    description: {
      en: 'Tap glossy floating balloons to pop them — each burst reveals a hidden memory and unlocks the finale.',
      hi: 'चमकीले गुब्बारों को टैप करके फोड़ें — हर गुब्बारा एक याद और संदेश खोलता है।',
    },
    occasion: ['birthday', 'new-year'],
    theme: 'light',
    mechanic: 'tap-pop',
    tier: 'basic',
    price: 4900,
    maxPhotos: 5,
    accent: '#e11d6b',
    gradient: 'linear-gradient(135deg, #ffe4ef 0%, #fff0c9 55%, #ffd6ec 100%)',
    module: '/assets/js/themes/pop-balloons.js',
    css: '/assets/themes/pop-balloons/theme.css',
    status: 'live',
    customMode: 'lines',
  },
  {
    id: 'fortune-card',
    emoji: '🔮',
    name: { en: 'Fortune Card', hi: 'भाग्य कार्ड' },
    description: {
      en: 'Starlit tarot-style cards flip in 3D to reveal personalized blessings, lucky vibes, and your heartfelt wish.',
      hi: 'सितारों से सजे कार्ड 3D में पलटकर व्यक्तिगत आशीर्वाद, भाग्य और शुभकामना दिखाते हैं।',
    },
    occasion: ['new-year', 'festivals', 'birthday'],
    theme: 'dark',
    mechanic: 'flip-card',
    tier: 'basic',
    price: 4900,
    maxPhotos: 5,
    accent: '#ffd06b',
    gradient: 'linear-gradient(135deg, #0d1333 0%, #3a1959 60%, #7d4a1e 100%)',
    module: '/assets/js/themes/fortune-card.js',
    css: '/assets/themes/fortune-card/theme.css',
    status: 'live',
    customMode: 'lines',
  },
  {
    id: 'roast',
    emoji: '😅',
    name: { en: 'The Roast', hi: 'रोस्ट कार्ड' },
    description: {
      en: 'A mock "Annual Performance Review" with hilarious tap-to-unseal burns, ratings, and a sweet twist ending.',
      hi: 'मज़ाकिया "परफॉर्मेंस रिव्यू" — टैप करके रोस्ट पढ़ें, फिर प्यार भरा सरप्राइज़ अंत देखें।',
    },
    occasion: ['birthday', 'new-year'],
    theme: 'light',
    mechanic: 'tap-reveal',
    tier: 'standard',
    price: 9900,
    maxPhotos: 10,
    accent: '#e11d48',
    gradient: 'linear-gradient(135deg, #fff5eb 0%, #ffe0e6 55%, #fef3c7 100%)',
    module: '/assets/js/themes/roast.js',
    css: '/assets/themes/roast/theme.css',
    status: 'live',
    customMode: 'lines',
  },
  {
    id: 'letter',
    emoji: '💌',
    name: { en: 'The Letter', hi: 'खत' },
    description: {
      en: 'Break the wax seal on a luxury envelope to unfold a heartfelt, swipeable page-by-page keepsake letter.',
      hi: 'मोम की मुहर तोड़कर शाही लिफ़ाफ़ा खोलें और पन्ना-दर-पन्ना दिल से लिखा खत पढ़ें।',
    },
    occasion: ['mothers-day', 'fathers-day', 'birthday', 'valentines', 'anniversary'],
    theme: 'light',
    mechanic: 'swipe-pages',
    tier: 'standard',
    price: 9900,
    maxPhotos: 10,
    accent: '#9f1239',
    gradient: 'linear-gradient(135deg, #fbf4ea 0%, #f4e2d8 55%, #eed0ca 100%)',
    module: '/assets/js/themes/letter.js',
    css: '/assets/themes/letter/theme.css',
    status: 'live',
    customMode: 'letter',
  },
  {
    id: 'memory-lane',
    emoji: '📸',
    name: { en: 'Memory Lane', hi: 'यादों की गली' },
    description: {
      en: 'A warm scrapbook timeline of moments, dates, and polaroids you swipe through down memory lane.',
      hi: 'तारीखों, कैप्शन और पोलारॉइड फोटो के साथ यादों का खूबसूरत सफ़र।',
    },
    occasion: ['anniversary', 'mothers-day', 'fathers-day', 'valentines', 'birthday'],
    theme: 'light',
    mechanic: 'swipe-timeline',
    tier: 'standard',
    price: 9900,
    maxPhotos: 10,
    accent: '#b45309',
    gradient: 'linear-gradient(135deg, #fff8ed 0%, #fde8cf 55%, #f3d6c4 100%)',
    module: '/assets/js/themes/memory-lane.js',
    css: '/assets/themes/memory-lane/theme.css',
    status: 'live',
    customMode: 'timeline',
  },
  {
    id: 'balloon-release',
    emoji: '🏮',
    name: { en: 'Balloon Release', hi: 'आकाश लालटेन' },
    description: {
      en: 'Write a secret wish on a glowing sky lantern and release it into a drifting twilight aurora sky.',
      hi: 'चमकते लालटेन पर अपनी इच्छा लिखें और उसे तारों भरे आकाश में उड़ता देखें।',
    },
    occasion: ['birthday', 'festivals', 'new-year'],
    theme: 'dark',
    mechanic: 'write-release',
    tier: 'standard',
    price: 9900,
    maxPhotos: 10,
    accent: '#fbbf24',
    gradient: 'linear-gradient(135deg, #0b1636 0%, #273264 55%, #a14c70 100%)',
    module: '/assets/js/themes/balloon-release.js',
    css: '/assets/themes/balloon-release/theme.css',
    status: 'live',
    customMode: 'lines',
  },
  {
    id: 'mystery-box',
    emoji: '🎁',
    name: { en: 'Mystery Box', hi: 'रहस्य बॉक्स' },
    description: {
      en: 'Real finger-scratch gold foil cards unlock 3 hidden surprises before bursting open the gift box.',
      hi: 'सोने की फ़ॉइल खरोंचकर 3 छिपे हुए सरप्राइज़ और मुख्य उपहार बॉक्स खोलें।',
    },
    occasion: ['birthday', 'anniversary', 'festivals', 'valentines'],
    theme: 'dark',
    mechanic: 'scratch-reveal',
    tier: 'premium',
    price: 19900,
    maxPhotos: 10,
    accent: '#f5b942',
    gradient: 'linear-gradient(135deg, #1a0f2e 0%, #4b1248 55%, #9d5014 100%)',
    module: '/assets/js/themes/mystery-box.js',
    css: '/assets/themes/mystery-box/theme.css',
    status: 'live',
    customMode: 'lines',
  },
  {
    id: 'cinematic-trailer',
    emoji: '🎬',
    name: { en: 'Cinematic Trailer', hi: 'सिनेमैटिक ट्रेलर' },
    description: {
      en: 'An auto-playing widescreen movie trailer with Ken Burns photos, dramatic titles, and end credits.',
      hi: 'केन बर्न्स फोटो, ड्रामाटिक टाइटल्स और एंड क्रेडिट्स के साथ फ़िल्म जैसा ट्रेलर।',
    },
    occasion: ['anniversary', 'valentines', 'birthday'],
    theme: 'dark',
    mechanic: 'auto-play',
    tier: 'premium',
    price: 19900,
    maxPhotos: 10,
    accent: '#f4c76c',
    gradient: 'linear-gradient(135deg, #09090d 0%, #2b0f21 60%, #5c2a12 100%)',
    module: '/assets/js/themes/cinematic-trailer.js',
    css: '/assets/themes/cinematic-trailer/theme.css',
    status: 'live',
    customMode: 'lines',
  },
  {
    id: 'countdown-reveal',
    emoji: '🎆',
    name: { en: 'Countdown Reveal', hi: 'काउंटडाउन रिवील' },
    description: {
      en: 'A thrilling live countdown culminating in a dazzling canvas fireworks finale and your full celebration.',
      hi: 'रोमांचक काउंटडाउन और शून्य पर रंग-बिरंगी आतिशबाज़ी के साथ संदेश का खुलापन।',
    },
    occasion: ['new-year', 'birthday', 'anniversary', 'festivals'],
    theme: 'dark',
    mechanic: 'timed-reveal',
    tier: 'premium',
    price: 19900,
    maxPhotos: 10,
    accent: '#ffd166',
    gradient: 'linear-gradient(135deg, #090b1d 0%, #21134a 55%, #7c1c5a 100%)',
    module: '/assets/js/themes/countdown-reveal.js',
    css: '/assets/themes/countdown-reveal/theme.css',
    status: 'live',
    customMode: 'countdown',
  },
  {
    id: 'guestbook',
    emoji: '📖',
    name: { en: 'The Guestbook', hi: 'गेस्टबुक' },
    description: {
      en: 'A live celebratory wish wall where friends & family post real-time wishes, reactions, and blessings.',
      hi: 'लाइव दीवार जहाँ दोस्त और परिवार तुरंत शुभकामनाएँ और आशीर्वाद जोड़ सकते हैं।',
    },
    occasion: ['birthday', 'anniversary', 'festivals', 'mothers-day', 'fathers-day'],
    theme: 'light',
    mechanic: 'live-feed',
    tier: 'premium',
    price: 19900,
    maxPhotos: 10,
    accent: '#c026d3',
    gradient: 'linear-gradient(135deg, #fdf2ff 0%, #ffe8ee 55%, #fff5d6 100%)',
    module: '/assets/js/themes/guestbook.js',
    css: '/assets/themes/guestbook/theme.css',
    status: 'live',
    customMode: 'guestbook',
  },
  {
    id: 'puzzle-path',
    emoji: '🧩',
    name: { en: 'Puzzle Path', hi: 'पहेली पथ' },
    description: {
      en: 'Solve 3 playful mini-challenges and unlock the glowing secret vault hiding your final message.',
      hi: '3 मज़ेदार छोटी पहेलियाँ सुलझाएँ और अपने अंतिम संदेश का रहस्यमयी वॉल्ट खोलें।',
    },
    occasion: ['birthday', 'valentines', 'anniversary'],
    theme: 'dark',
    mechanic: 'puzzle-unlock',
    tier: 'premium',
    price: 19900,
    maxPhotos: 10,
    accent: '#6ee7b7',
    gradient: 'linear-gradient(135deg, #0b1e23 0%, #17274d 55%, #4f1d5c 100%)',
    module: '/assets/js/themes/puzzle-path.js',
    css: '/assets/themes/puzzle-path/theme.css',
    status: 'live',
    customMode: 'puzzle',
  },
];

// ---------------------------------------------------------
// HELPERS
// ---------------------------------------------------------

export function getOccasionById(id) {
  return OCCASIONS.find((o) => o.id === id) || null;
}

export function getRelationshipById(id) {
  return RELATIONSHIPS.find((r) => r.id === id) || null;
}

export function getTemplateById(id) {
  return TEMPLATES.find((t) => t.id === id) || null;
}

export function getTemplatesForOccasion(occasionId, opts = {}) {
  const list = TEMPLATES.filter(
    (t) => Array.isArray(t.occasion) && t.occasion.includes(occasionId)
  );
  // Ensure every occasion always shows relevant live templates even for smaller categories
  if (list.length === 0) return TEMPLATES.slice(0, 6);
  return opts.includeComingSoon ? list : list.filter((t) => t.status === 'live');
}

export function getLiveTemplates() {
  return TEMPLATES.filter((t) => t.status === 'live');
}

export function getTemplateMaxPhotos(idOrObj) {
  const tpl = typeof idOrObj === 'string' ? getTemplateById(idOrObj) : idOrObj;
  if (!tpl) return 10;
  return Number.isInteger(tpl.maxPhotos) ? tpl.maxPhotos : tpl.tier === 'basic' ? 5 : 10;
}

export function formatPrice(paise, locale = 'en-IN') {
  try {
    return new Intl.NumberFormat(locale === 'hi' ? 'hi-IN' : 'en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format((Number(paise) || 0) / 100);
  } catch (_) {
    return `₹${Math.round((Number(paise) || 0) / 100)}`;
  }
}
