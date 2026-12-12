// =========================================================
// WishSite — Central Registry
// Single source of truth for occasions, relationships, templates.
// Imported by both frontend (bundled) and backend (functions/).
// =========================================================

// ---------------------------------------------------------
// OCCASIONS — the primary navigation
// ---------------------------------------------------------
export const OCCASIONS = [
  { id: 'birthday',    emoji: '🎂', order: 1, label: { en: 'Birthday',       hi: 'जन्मदिन' } },
  { id: 'anniversary', emoji: '💍', order: 2, label: { en: 'Anniversary',    hi: 'सालगिरह' } },
  { id: 'valentines',  emoji: '❤️', order: 3, label: { en: "Valentine's Day", hi: 'वैलेंटाइन डे' } },
  { id: 'new-year',    emoji: '🎉', order: 4, label: { en: 'New Year',       hi: 'नया साल' } },
  { id: 'mothers-day', emoji: '🌷', order: 5, label: { en: "Mother's Day",   hi: 'मातृ दिवस' } },
  { id: 'fathers-day', emoji: '👔', order: 6, label: { en: "Father's Day",   hi: 'पितृ दिवस' } },
  { id: 'festivals',   emoji: '🪔', order: 7, label: { en: 'Festivals',      hi: 'त्योहार' } },
];

// ---------------------------------------------------------
// RELATIONSHIPS — metadata field (used for pre-filled suggestions)
// ---------------------------------------------------------
export const RELATIONSHIPS = [
  { id: 'girlfriend',  emoji: '💕', label: { en: 'Girlfriend',        hi: 'गर्लफ्रेंड' } },
  { id: 'boyfriend',   emoji: '💙', label: { en: 'Boyfriend',         hi: 'बॉयफ्रेंड' } },
  { id: 'wife',        emoji: '💐', label: { en: 'Wife',              hi: 'पत्नी' } },
  { id: 'husband',     emoji: '💐', label: { en: 'Husband',           hi: 'पति' } },
  { id: 'mum',         emoji: '🌷', label: { en: 'Mum',               hi: 'माँ' } },
  { id: 'dad',         emoji: '👔', label: { en: 'Dad',               hi: 'पापा' } },
  { id: 'best-friend', emoji: '🤝', label: { en: 'Best Friend',       hi: 'बेस्ट फ्रेंड' } },
  { id: 'sister',      emoji: '👭', label: { en: 'Sister',            hi: 'बहन' } },
  { id: 'brother',     emoji: '👬', label: { en: 'Brother',           hi: 'भाई' } },
  { id: 'grandma',     emoji: '👵', label: { en: 'Grandma',           hi: 'दादी / नानी' } },
  { id: 'grandpa',     emoji: '👴', label: { en: 'Grandpa',           hi: 'दादा / नाना' } },
  { id: 'daughter',    emoji: '👧', label: { en: 'Daughter',          hi: 'बेटी' } },
  { id: 'son',         emoji: '👦', label: { en: 'Son',               hi: 'बेटा' } },
  { id: 'someone-far', emoji: '✈️', label: { en: 'Someone Far Away',   hi: 'दूर कोई अपना' } },
];

// ---------------------------------------------------------
// TEMPLATES — the heart of the product
// status: 'live' | 'coming-soon'
// theme:  'light' | 'dark'
// tier:   'basic' (₹49) | 'standard' (₹99) | 'premium' (₹199)
// price:  in PAISE (₹49 = 4900)
// ---------------------------------------------------------
export const TEMPLATES = [
  {
    id: 'blow-candle',
    name: { en: 'Blow the Candle', hi: 'दीया बुझाओ' },
    description: {
      en: 'Tap the candle or blow into your mic — it extinguishes and reveals your message.',
      hi: 'दीये को टैप करें या माइक में फूँक मारें — संदेश खुद खुल जाएगा।',
    },
    occasion: ['birthday'],
    theme: 'light',
    mechanic: 'blow-or-tap',
    tier: 'basic',
    price: 4900,
    thumbnail: '/assets/images/templates/blow-candle.jpg',
    status: 'live',
  },
  {
    id: 'pop-balloons',
    name: { en: 'Pop the Balloons', hi: 'गुब्बारे फोड़ो' },
    description: {
      en: 'Tap balloons one by one — each pops open to reveal a photo or message.',
      hi: 'हर गुब्बारे को टैप करें — हर एक फोटो या संदेश दिखाता है।',
    },
    occasion: ['birthday'],
    theme: 'light',
    mechanic: 'tap-pop',
    tier: 'basic',
    price: 4900,
    thumbnail: '/assets/images/templates/pop-balloons.jpg',
    status: 'coming-soon',
  },
  {
    id: 'roast',
    name: { en: 'The Roast', hi: 'रोस्ट' },
    description: {
      en: 'A mock "Performance Review" card — tap lines to reveal funny, loving roasts.',
      hi: 'मज़ाकिया "परफॉर्मेंस रिव्यू" कार्ड — लाइनों को टैप करें।',
    },
    occasion: ['birthday'],
    theme: 'light',
    mechanic: 'tap-reveal',
    tier: 'standard',
    price: 9900,
    thumbnail: '/assets/images/templates/roast.jpg',
    status: 'coming-soon',
  },
  {
    id: 'mystery-box',
    name: { en: 'Mystery Box', hi: 'रहस्य बॉक्स' },
    description: {
      en: 'Scratch and drag to unlock layers — each layer reveals a surprise.',
      hi: 'खरोंचकर परतें खोलें — हर परत एक सरप्राइज़।',
    },
    occasion: ['birthday', 'anniversary', 'festivals'],
    theme: 'dark',
    mechanic: 'scratch-reveal',
    tier: 'premium',
    price: 19900,
    thumbnail: '/assets/images/templates/mystery-box.jpg',
    status: 'coming-soon',
  },
  {
    id: 'cinematic-trailer',
    name: { en: 'Cinematic Trailer', hi: 'सिनेमैटिक ट्रेलर' },
    description: {
      en: 'An auto-playing title sequence with dramatic photo reveals.',
      hi: 'फोटो रिवील के साथ सिनेमैटिक ट्रेलर।',
    },
    occasion: ['anniversary', 'valentines'],
    theme: 'dark',
    mechanic: 'auto-play',
    tier: 'premium',
    price: 19900,
    thumbnail: '/assets/images/templates/cinematic-trailer.jpg',
    status: 'coming-soon',
  },
  {
    id: 'letter',
    name: { en: 'The Letter', hi: 'खत' },
    description: {
      en: 'A heartfelt letter, revealed page by page — swipe to continue.',
      hi: 'दिल से लिखा खत, एक-एक पन्ना — स्वाइप करके आगे बढ़ें।',
    },
    occasion: ['mothers-day', 'fathers-day', 'birthday', 'valentines'],
    theme: 'light',
    mechanic: 'swipe-pages',
    tier: 'standard',
    price: 9900,
    thumbnail: '/assets/images/templates/letter.jpg',
    status: 'coming-soon',
  },
  {
    id: 'countdown-reveal',
    name: { en: 'Countdown Reveal', hi: 'काउंटडाउन रिवील' },
    description: {
      en: 'A countdown timer — at zero, the page transforms into the full wish.',
      hi: 'काउंटडाउन टाइमर — शून्य पर पूरा संदेश खुल जाता है।',
    },
    occasion: ['new-year', 'birthday'],
    theme: 'dark',
    mechanic: 'timed-reveal',
    tier: 'premium',
    price: 19900,
    thumbnail: '/assets/images/templates/countdown-reveal.jpg',
    status: 'coming-soon',
  },
  {
    id: 'guestbook',
    name: { en: 'The Guestbook', hi: 'गेस्टबुक' },
    description: {
      en: 'A live wall where friends add wishes in real time.',
      hi: 'लाइव दीवार जहाँ दोस्त wishes जोड़ते हैं।',
    },
    occasion: ['birthday', 'anniversary', 'festivals'],
    theme: 'light',
    mechanic: 'live-feed',
    tier: 'premium',
    price: 19900,
    thumbnail: '/assets/images/templates/guestbook.jpg',
    status: 'coming-soon',
  },
  {
    id: 'puzzle-path',
    name: { en: 'Puzzle Path', hi: 'पहेली पथ' },
    description: {
      en: 'Solve 2–3 tiny puzzles to unlock the final message.',
      hi: '2–3 छोटी पहेलियाँ सुलझाकर अंतिम संदेश खोलें।',
    },
    occasion: ['birthday', 'valentines'],
    theme: 'dark',
    mechanic: 'puzzle-unlock',
    tier: 'premium',
    price: 19900,
    thumbnail: '/assets/images/templates/puzzle-path.jpg',
    status: 'coming-soon',
  },
  {
    id: 'memory-lane',
    name: { en: 'Memory Lane', hi: 'यादों की गली' },
    description: {
      en: 'A photo timeline with captions — swipe through years of memories.',
      hi: 'कैप्शन के साथ फोटो टाइमलाइन — सालों की यादें।',
    },
    occasion: ['anniversary', 'mothers-day', 'fathers-day'],
    theme: 'light',
    mechanic: 'swipe-timeline',
    tier: 'standard',
    price: 9900,
    thumbnail: '/assets/images/templates/memory-lane.jpg',
    status: 'coming-soon',
  },
  {
    id: 'fortune-card',
    name: { en: 'Fortune Card', hi: 'भाग्य कार्ड' },
    description: {
      en: 'Tap a card — it flips to reveal a personalised fortune or wish.',
      hi: 'कार्ड टैप करें — पलटकर व्यक्तिगत भाग्य या शुभकामना दिखाता है।',
    },
    occasion: ['new-year', 'festivals'],
    theme: 'dark',
    mechanic: 'flip-card',
    tier: 'basic',
    price: 4900,
    thumbnail: '/assets/images/templates/fortune-card.jpg',
    status: 'coming-soon',
  },
  {
    id: 'balloon-release',
    name: { en: 'Balloon Release', hi: 'गुब्बारा छोड़ो' },
    description: {
      en: 'Write a wish, release a balloon — it floats away with the message.',
      hi: 'इच्छा लिखें, गुब्बारा छोड़ें — संदेश के साथ उड़ जाता है।',
    },
    occasion: ['birthday', 'festivals'],
    theme: 'light',
    mechanic: 'write-release',
    tier: 'standard',
    price: 9900,
    thumbnail: '/assets/images/templates/balloon-release.jpg',
    status: 'coming-soon',
  },
];

// ---------------------------------------------------------
// HELPERS — small functions used everywhere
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

/**
 * Return templates for a given occasion.
 * By default hides 'coming-soon' templates. Pass { includeComingSoon: true }
 * for the admin panel or the "coming soon" section.
 */
export function getTemplatesForOccasion(occasionId, opts = {}) {
  const list = TEMPLATES.filter((t) => t.occasion.includes(occasionId));
  return opts.includeComingSoon ? list : list.filter((t) => t.status === 'live');
}

export function getLiveTemplates() {
  return TEMPLATES.filter((t) => t.status === 'live');
}

export function formatPrice(paise, locale = 'en-IN') {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(paise / 100);
}