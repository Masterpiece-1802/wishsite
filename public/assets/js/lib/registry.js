// =========================================================
// Step 24 — public/assets/js/lib/registry.js
// Single source of truth: 20 occasions, 18 relationships, 10 soundtracks & 24 LIVE chapter templates.
// Developed by Rupraj (rupraj.co.in) — surpassing all 9 competitors combined.
// =========================================================

export const OCCASIONS = [
  { id: 'new-year',    emoji: '🎆', order: 1,  featured: true, label: { en: 'New Year 2027',       hi: 'नया साल 2027' },     music: 'newyear-countdown' },
  { id: 'birthday',    emoji: '🎂', order: 2,  label: { en: 'Birthday',              hi: 'जन्मदिन' },          music: 'birthday-sparkle' },
  { id: 'anniversary', emoji: '💍', order: 3,  label: { en: 'Anniversary',           hi: 'सालगिरह' },           music: 'romantic-piano' },
  { id: 'proposal',    emoji: '💘', order: 4,  label: { en: 'Proposal / Ask',        hi: 'प्रपोज़ल' },          music: 'romantic-piano' },
  { id: 'valentines',  emoji: '❤️', order: 5,  label: { en: "Valentine's Day",       hi: 'वैलेंटाइन डे' },      music: 'romantic-piano' },
  { id: 'sorry',       emoji: '🥺', order: 6,  label: { en: 'Sorry / Apology',       hi: 'माफ़ी' },             music: 'apology-rain' },
  { id: 'friendship',  emoji: '🤝', order: 7,  label: { en: 'Best Friend',           hi: 'बेस्ट फ्रेंड' },      music: 'friendship-upbeat' },
  { id: 'wedding',     emoji: '💒', order: 8,  label: { en: 'Wedding & Engagement',  hi: 'शादी व सगाई' },      music: 'festive-glow' },
  { id: 'miss-you',    emoji: '✈️', order: 9,  label: { en: 'Long Distance',         hi: 'लॉन्ग डिस्टेंस' },    music: 'farewell-warm' },
  { id: 'mothers-day', emoji: '🌷', order: 10, label: { en: "Mother's Day",          hi: 'मातृ दिवस' },         music: 'nostalgic-musicbox' },
  { id: 'fathers-day', emoji: '👔', order: 11, label: { en: "Father's Day",          hi: 'पितृ दिवस' },         music: 'nostalgic-musicbox' },
  { id: 'siblings',    emoji: '🎀', order: 12, label: { en: 'Siblings / Rakhi',      hi: 'भाई-बहन / राखी' },   music: 'friendship-upbeat' },
  { id: 'graduation',  emoji: '🎓', order: 13, label: { en: 'Graduation & Success',  hi: 'सफलता व ग्रेजुएशन' }, music: 'birthday-sparkle' },
  { id: 'farewell',    emoji: '👋', order: 14, label: { en: 'Farewell / Goodbye',    hi: 'विदाई' },             music: 'farewell-warm' },
  { id: 'thank-you',   emoji: '🙏', order: 15, label: { en: 'Thank You',             hi: 'शुक्रिया' },           music: 'nostalgic-musicbox' },
  { id: 'get-well',    emoji: '🌻', order: 16, label: { en: 'Get Well Soon',         hi: 'जल्द ठीक हों' },      music: 'apology-rain' },
  { id: 'festivals',   emoji: '🪔', order: 17, label: { en: 'Festivals / Diwali',    hi: 'त्योहार / दिवाली' },  music: 'festive-glow' },
  { id: 'milestones',  emoji: '🧸', order: 18, label: { en: 'Baby & Kids',           hi: 'बच्चों के पल' },      music: 'nostalgic-musicbox' },
  { id: 'teachers-day',emoji: '📚', order: 19, label: { en: "Teacher's Day",         hi: 'शिक्षक दिवस' },       music: 'nostalgic-musicbox' },
  { id: 'just-because',emoji: '✨', order: 20, label: { en: 'Just Because',          hi: 'बस यूँ ही प्यार से' }, music: 'lofi-chill' },
];

export const RELATIONSHIPS = [
  { id: 'girlfriend',  emoji: '💕', label: { en: 'Girlfriend',        hi: 'गर्लफ्रेंड' } },
  { id: 'boyfriend',   emoji: '💙', label: { en: 'Boyfriend',         hi: 'बॉयफ्रेंड' } },
  { id: 'wife',        emoji: '💐', label: { en: 'Wife',              hi: 'पत्नी' } },
  { id: 'husband',     emoji: '💐', label: { en: 'Husband',           hi: 'पति' } },
  { id: 'fiance',      emoji: '💍', label: { en: 'Fiancé / Fiancée',  hi: 'मंगेतर' } },
  { id: 'crush',       emoji: '🦋', label: { en: 'Crush',             hi: 'क्रश' } },
  { id: 'mum',         emoji: '🌷', label: { en: 'Mum',               hi: 'माँ' } },
  { id: 'dad',         emoji: '👔', label: { en: 'Dad',               hi: 'पापा' } },
  { id: 'best-friend', emoji: '🤝', label: { en: 'Best Friend',       hi: 'बेस्ट फ्रेंड' } },
  { id: 'sister',      emoji: '👭', label: { en: 'Sister',            hi: 'बहन' } },
  { id: 'brother',     emoji: '👬', label: { en: 'Brother',           hi: 'भाई' } },
  { id: 'kid',         emoji: '🧸', label: { en: 'Son / Daughter',    hi: 'बेटा / बेटी' } },
  { id: 'grandparent', emoji: '👵', label: { en: 'Grandparents',      hi: 'दादा-दादी / नाना-नानी' } },
  { id: 'new-parents', emoji: '👶', label: { en: 'New Parents',       hi: 'नए माता-पिता' } },
  { id: 'teacher',     emoji: '📚', label: { en: 'Teacher / Mentor',  hi: 'गुरु / मेंटर' } },
  { id: 'someone-far', emoji: '✈️', label: { en: 'Someone Far Away',  hi: 'दूर कोई अपना' } },
  { id: 'boss',        emoji: '💼', label: { en: 'Boss / Senior',     hi: 'बॉस / सीनियर' } },
  { id: 'colleague',   emoji: '🌟', label: { en: 'Friend / Team',     hi: 'दोस्त / टीम' } },
];

export const PALETTES = [
  { id: 'default',       label: { en: 'Signature',      hi: 'सिग्नेचर' },     swatch: 'linear-gradient(135deg,#c8135b,#f59e0b)' },
  { id: 'royal-rose',    label: { en: 'Royal Rose',     hi: 'रॉयल रोज़' },     swatch: 'linear-gradient(135deg,#9f1239,#fb7185)' },
  { id: 'midnight-gold', label: { en: 'Midnight Gold',  hi: 'मिडनाइट गोल्ड' }, swatch: 'linear-gradient(135deg,#1e1b4b,#eab308)' },
  { id: 'emerald-dream', label: { en: 'Velvet Emerald', hi: 'पन्ना' },          swatch: 'linear-gradient(135deg,#065f46,#34d399)' },
  { id: 'sunset-peach',  label: { en: 'Sunset Peach',   hi: 'सनसेट' },         swatch: 'linear-gradient(135deg,#ea580c,#fda4af)' },
  { id: 'lavender-sky',  label: { en: 'Lavender Sky',   hi: 'लैवेंडर' },        swatch: 'linear-gradient(135deg,#6d28d9,#38bdf8)' },
];

export const MUSIC_MOODS = [
  { id: 'newyear-countdown',  label: { en: '🎆 New Year Midnight Shimmer', hi: '🎆 नया साल मिडनाइट धुन' } },
  { id: 'birthday-sparkle',   label: { en: '🎂 Birthday Celesta Sparkle',  hi: '🎂 जन्मदिन सेलेस्टा धुन' } },
  { id: 'romantic-piano',     label: { en: '🎹 Romantic Candlelight Piano',hi: '🎹 रोमांटिक कैंडल पियानो' } },
  { id: 'apology-rain',       label: { en: '🌧️ Gentle Rain & Soft Piano',  hi: '🌧️ धीमी बारिश और पियानो' } },
  { id: 'friendship-upbeat',  label: { en: '🎧 Warm Best-Friend Rhodes',   hi: '🎧 दोस्ती वाइब लो-फ़ाई' } },
  { id: 'nostalgic-musicbox', label: { en: '🎵 Nostalgic Music Box',       hi: '🎵 यादों का म्यूज़िक बॉक्स' } },
  { id: 'festive-glow',       label: { en: '🪔 Golden Festive Sitar Glow', hi: '🪔 त्योहारी सुनहरी धुन' } },
  { id: 'farewell-warm',      label: { en: '✈️ Warm Farewell Strings',     hi: '✈️ विदाई व दूरियों की धुन' } },
  { id: 'lofi-chill',         label: { en: '🌙 Dreamy Late-Night Lo-Fi',   hi: '🌙 सुकून भरी लो-फ़ाई' } },
  { id: 'none',               label: { en: '🔇 Silent / FX only',          hi: '🔇 सिर्फ़ साउंड FX' } },
];

// ---------------------------------------------------------
// ALL 24 LIVE INTERACTIVE TEMPLATES
// ---------------------------------------------------------
export const TEMPLATES = [
  // === TIER 1: BASIC (₹49, 5 photos) ===
  {
    id: 'blow-candle',
    emoji: '🎂',
    badge: 'BESTSELLER',
    name: { en: 'Blow the Candle', hi: 'दीया बुझाओ' },
    description: {
      en: 'Real mic blow detection or tap candles — smoke curls, confetti bursts, typewriter wish.',
      hi: 'माइक में फूँक मारें या मोमबत्तियों को टैप करें — धुआँ, कन्फ़ेटी और टाइपराइटर संदेश।',
    },
    occasion: ['birthday', 'milestones'],
    theme: 'dark',
    tier: 'basic',
    price: 4900,
    maxPhotos: 5,
    gradient: 'linear-gradient(135deg, #2a1050 0%, #6b1457 60%, #ff9d2e 100%)',
    module: '/assets/js/themes/blow-candle.js',
    css: '/assets/themes/blow-candle/theme.css',
    status: 'live',
    customMode: 'candles',
  },
  {
    id: 'runaway-proposal',
    emoji: '💍',
    badge: 'VIRAL',
    name: { en: 'Runaway "No" Button', hi: 'भागता "नहीं" बटन' },
    description: {
      en: 'The viral ask-out & proposal card — "No" runs away from taps while "Yes" grows bigger!',
      hi: 'वायरल प्रपोज़ल कार्ड — "नहीं" बटन भागता है और "हाँ" बड़ा होता जाता है!',
    },
    occasion: ['proposal', 'valentines', 'sorry', 'anniversary'],
    theme: 'light',
    tier: 'basic',
    price: 4900,
    maxPhotos: 5,
    gradient: 'linear-gradient(135deg, #ffe4ec 0%, #fbcfe8 55%, #fef3c7 100%)',
    module: '/assets/js/themes/runaway-proposal.js',
    css: '/assets/themes/runaway-proposal/theme.css',
    status: 'live',
    customMode: 'proposal',
  },
  {
    id: 'digital-bouquet',
    emoji: '💐',
    badge: 'NEW',
    name: { en: 'Digital Bouquet', hi: 'डिजिटल गुलदस्ता' },
    description: {
      en: 'Send a blooming wrapped bouquet — tap every flower to pluck a sweet hidden note!',
      hi: 'डिजिटल फूलों का गुलदस्ता — हर फूल को टैप करके छिपा हुआ प्यारा संदेश पढ़ें।',
    },
    occasion: ['valentines', 'mothers-day', 'anniversary', 'sorry', 'miss-you', 'birthday'],
    theme: 'light',
    tier: 'basic',
    price: 4900,
    maxPhotos: 5,
    gradient: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 50%, #dcfce7 100%)',
    module: '/assets/js/themes/digital-bouquet.js',
    css: '/assets/themes/digital-bouquet/theme.css',
    status: 'live',
    customMode: 'lines',
  },
  {
    id: 'reasons-why',
    emoji: '💝',
    badge: 'COZY',
    name: { en: 'Reasons Why', hi: 'तुम ख़ास क्यों हो' },
    description: {
      en: 'Floating glowing hearts burst into handwritten reasons why they mean the world to you.',
      hi: 'तैरते दिल टैप करने पर खुलते हैं — लिखें कि वे आपकी ज़िंदगी में क्यों ख़ास हैं।',
    },
    occasion: ['valentines', 'anniversary', 'mothers-day', 'fathers-day', 'friendship', 'miss-you'],
    theme: 'light',
    tier: 'basic',
    price: 4900,
    maxPhotos: 5,
    gradient: 'linear-gradient(135deg, #fff1f2 0%, #ffe4e6 55%, #f5d0fe 100%)',
    module: '/assets/js/themes/reasons-why.js',
    css: '/assets/themes/reasons-why/theme.css',
    status: 'live',
    customMode: 'lines',
  },
  {
    id: 'pop-balloons',
    emoji: '🎈',
    badge: 'POPULAR',
    name: { en: 'Pop the Balloons', hi: 'गुब्बारे फोड़ो' },
    description: {
      en: 'Tap glossy floating balloons to pop them — each burst reveals a photo memory & note.',
      hi: 'चमकीले गुब्बारे फोड़ें — हर गुब्बारा एक याद और संदेश खोलता है।',
    },
    occasion: ['birthday', 'new-year', 'milestones'],
    theme: 'light',
    tier: 'basic',
    price: 4900,
    maxPhotos: 5,
    gradient: 'linear-gradient(135deg, #ffe4ef 0%, #fff0c9 55%, #ffd6ec 100%)',
    module: '/assets/js/themes/pop-balloons.js',
    css: '/assets/themes/pop-balloons/theme.css',
    status: 'live',
    customMode: 'lines',
  },
  {
    id: 'fortune-card',
    emoji: '🔮',
    badge: 'MYSTIC',
    name: { en: 'Fortune Card', hi: 'भाग्य कार्ड' },
    description: {
      en: 'Starlit 3D flipping tarot cards reveal personalized blessings, luck, and your wish.',
      hi: 'सितारों से सजे 3D कार्ड पलटकर व्यक्तिगत आशीर्वाद और शुभकामना दिखाते हैं।',
    },
    occasion: ['new-year', 'festivals', 'birthday'],
    theme: 'dark',
    tier: 'basic',
    price: 4900,
    maxPhotos: 5,
    gradient: 'linear-gradient(135deg, #0d1333 0%, #3a1959 60%, #7d4a1e 100%)',
    module: '/assets/js/themes/fortune-card.js',
    css: '/assets/themes/fortune-card/theme.css',
    status: 'live',
    customMode: 'lines',
  },

  // === TIER 2: STANDARD (₹99, 10 photos) ===
  {
    id: 'letter',
    emoji: '💌',
    badge: 'CLASSIC',
    name: { en: 'The Wax-Seal Letter', hi: 'शाही खत' },
    description: {
      en: 'Break the wax seal on a luxury envelope to unfold a swipeable keepsake letter.',
      hi: 'मोम की मुहर तोड़कर लिफ़ाफ़ा खोलें और पन्ना-दर-पन्ना दिल से लिखा खत पढ़ें।',
    },
    occasion: ['mothers-day', 'fathers-day', 'birthday', 'valentines', 'anniversary', 'miss-you', 'sorry'],
    theme: 'light',
    tier: 'standard',
    price: 9900,
    maxPhotos: 10,
    gradient: 'linear-gradient(135deg, #fbf4ea 0%, #f4e2d8 55%, #eed0ca 100%)',
    module: '/assets/js/themes/letter.js',
    css: '/assets/themes/letter/theme.css',
    status: 'live',
    customMode: 'letter',
  },
  {
    id: 'rain-apology',
    emoji: '🌧️',
    badge: 'EMOTIONAL',
    name: { en: 'Wipe the Rain Sorry', hi: 'बारिश पोंछकर माफ़ी' },
    description: {
      en: 'Real animated rain on glass — drag your finger to wipe raindrops and reveal your apology.',
      hi: 'काँच पर बहती बारिश — उंगली से बूँदें पोंछें और दिल की माफ़ी पढ़ें।',
    },
    occasion: ['sorry', 'miss-you', 'valentines'],
    theme: 'dark',
    tier: 'standard',
    price: 9900,
    maxPhotos: 10,
    gradient: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 55%, #475569 100%)',
    module: '/assets/js/themes/rain-apology.js',
    css: '/assets/themes/rain-apology/theme.css',
    status: 'live',
    customMode: 'lines',
  },
  {
    id: 'photo-jigsaw',
    emoji: '🖼️',
    badge: 'GAME',
    name: { en: 'Photo Jigsaw Puzzle', hi: 'फोटो पहेली' },
    description: {
      en: 'Interactive 3×3 swap puzzle built from your REAL uploaded photo to unlock the wish!',
      hi: 'आपकी अपनी असली फ़ोटो से बनी 3×3 पहेली सुलझाकर संदेश खोलें!',
    },
    occasion: ['birthday', 'anniversary', 'friendship', 'valentines', 'miss-you'],
    theme: 'dark',
    tier: 'standard',
    price: 9900,
    maxPhotos: 10,
    gradient: 'linear-gradient(135deg, #1e1b4b 0%, #581c87 60%, #be185d 100%)',
    module: '/assets/js/themes/photo-jigsaw.js',
    css: '/assets/themes/photo-jigsaw/theme.css',
    status: 'live',
    customMode: '',
  },
  {
    id: 'friendship-contract',
    emoji: '🤝',
    badge: 'FUN',
    name: { en: 'Signable Contract', hi: 'पक्का कॉन्ट्रैक्ट' },
    description: {
      en: 'Funny promises checklist + live finger-signature pad to seal your bond forever!',
      hi: 'मज़ेदार वादों की सूची + उंगली से साइन करने का पैड और सर्टिफ़िकेट!',
    },
    occasion: ['friendship', 'anniversary', 'proposal', 'valentines'],
    theme: 'light',
    tier: 'standard',
    price: 9900,
    maxPhotos: 10,
    gradient: 'linear-gradient(135deg, #fef9c3 0%, #fde68a 50%, #fed7aa 100%)',
    module: '/assets/js/themes/friendship-contract.js',
    css: '/assets/themes/friendship-contract/theme.css',
    status: 'live',
    customMode: 'lines',
  },
  {
    id: 'roast',
    emoji: '😅',
    badge: 'HILARIOUS',
    name: { en: 'The Roast Review', hi: 'रोस्ट कार्ड' },
    description: {
      en: 'Mock "Annual Performance Review" with red seals, savage burns, and a sweet twist ending.',
      hi: 'मज़ाकिया परफॉर्मेंस रिव्यू — रोस्ट के बाद प्यार भरा सरप्राइज़ अंत।',
    },
    occasion: ['birthday', 'friendship'],
    theme: 'light',
    tier: 'standard',
    price: 9900,
    maxPhotos: 10,
    gradient: 'linear-gradient(135deg, #fff5eb 0%, #ffe0e6 55%, #fef3c7 100%)',
    module: '/assets/js/themes/roast.js',
    css: '/assets/themes/roast/theme.css',
    status: 'live',
    customMode: 'lines',
  },
  {
    id: 'memory-lane',
    emoji: '📸',
    badge: 'TIMELINE',
    name: { en: 'Memory Lane', hi: 'यादों की गली' },
    description: {
      en: 'Warm scrapbook timeline with year badges, polaroids, and heartfelt captions.',
      hi: 'सालों, कैप्शन और पोलारॉइड फ़ोटो के साथ यादों का खूबसूरत सफ़र।',
    },
    occasion: ['anniversary', 'mothers-day', 'fathers-day', 'valentines', 'birthday', 'milestones'],
    theme: 'light',
    tier: 'standard',
    price: 9900,
    maxPhotos: 10,
    gradient: 'linear-gradient(135deg, #fff8ed 0%, #fde8cf 55%, #f3d6c4 100%)',
    module: '/assets/js/themes/memory-lane.js',
    css: '/assets/themes/memory-lane/theme.css',
    status: 'live',
    customMode: 'timeline',
  },
  {
    id: 'jar-of-firsts',
    emoji: '🧸',
    badge: 'FAMILY',
    name: { en: 'Jar of Memories', hi: 'यादों का जार' },
    description: {
      en: 'Tap the glowing glass jar to pull folded wishes + a mini fridge doodle pad to draw back!',
      hi: 'काँच के जार से मीठी यादें निकालें + नीचे डूडल बोर्ड पर कुछ बनाकर भेजें!',
    },
    occasion: ['milestones', 'mothers-day', 'fathers-day', 'birthday', 'friendship'],
    theme: 'light',
    tier: 'standard',
    price: 9900,
    maxPhotos: 10,
    gradient: 'linear-gradient(135deg, #fefce8 0%, #e0f2fe 55%, #fce7f3 100%)',
    module: '/assets/js/themes/jar-of-firsts.js',
    css: '/assets/themes/jar-of-firsts/theme.css',
    status: 'live',
    customMode: 'lines',
  },
  {
    id: 'balloon-release',
    emoji: '🏮',
    badge: 'FESTIVE',
    name: { en: 'Sky Lantern Release', hi: 'आकाश लालटेन' },
    description: {
      en: 'Write a secret wish on a glowing lantern and release it into a drifting aurora sky.',
      hi: 'चमकते लालटेन पर अपनी इच्छा लिखें और उसे तारों भरे आकाश में उड़ता देखें।',
    },
    occasion: ['festivals', 'new-year', 'birthday', 'miss-you'],
    theme: 'dark',
    tier: 'standard',
    price: 9900,
    maxPhotos: 10,
    gradient: 'linear-gradient(135deg, #0b1636 0%, #273264 55%, #a14c70 100%)',
    module: '/assets/js/themes/balloon-release.js',
    css: '/assets/themes/balloon-release/theme.css',
    status: 'live',
    customMode: 'lines',
  },

  // === TIER 3: PREMIUM (₹149–₹199, 12 photos) ===
  {
    id: 'loveflix',
    emoji: '📺',
    badge: 'TRENDING',
    name: { en: 'LoveFlix Original', hi: 'लवफ़्लिक्स शो' },
    description: {
      en: 'Netflix-style streaming page starring the two of you — episodes, 99% Match & trailer modal!',
      hi: 'नेटफ़्लिक्स स्टाइल सीरीज़ जिसमें हीरो आप दोनों हैं — एपिसोड्स और ट्रेलर!',
    },
    occasion: ['anniversary', 'valentines', 'birthday', 'friendship', 'proposal'],
    theme: 'dark',
    tier: 'premium',
    price: 14900,
    maxPhotos: 12,
    gradient: 'linear-gradient(135deg, #09090b 0%, #7f1d1d 60%, #dc2626 100%)',
    module: '/assets/js/themes/loveflix.js',
    css: '/assets/themes/loveflix/theme.css',
    status: 'live',
    customMode: 'loveflix',
  },
  {
    id: 'celestial-moon',
    emoji: '🌙',
    badge: 'ICONIC',
    name: { en: 'Celestial Moon & Clock', hi: 'चाँद और वक़्त' },
    description: {
      en: 'Exact astronomical moon phase from your special date + live ticking "Time Together" clock!',
      hi: 'आपकी ख़ास तारीख़ का असली चाँद + साथ बिताए हर सेकंड की लाइव घड़ी!',
    },
    occasion: ['anniversary', 'valentines', 'miss-you', 'proposal', 'milestones'],
    theme: 'dark',
    tier: 'premium',
    price: 14900,
    maxPhotos: 12,
    gradient: 'linear-gradient(135deg, #020617 0%, #1e1b4b 55%, #312e81 100%)',
    module: '/assets/js/themes/celestial-moon.js',
    css: '/assets/themes/celestial-moon/theme.css',
    status: 'live',
    customMode: 'date',
  },
  {
    id: 'our-wrapped',
    emoji: '📊',
    badge: 'WRAPPED',
    name: { en: 'Our Year Wrapped', hi: 'हमारी यादों का रैप्ड' },
    description: {
      en: 'Spotify-Wrapped-style tap-through story deck with animated stats, top vibes & photos!',
      hi: 'स्पॉटिफ़ाई रैप्ड स्टाइल स्टोरी — आंकड़े, टॉप वाइब्स और खूबसूरत फ़ोटो स्लाइड्स!',
    },
    occasion: ['anniversary', 'friendship', 'new-year', 'birthday', 'valentines'],
    theme: 'dark',
    tier: 'premium',
    price: 14900,
    maxPhotos: 12,
    gradient: 'linear-gradient(135deg, #111827 0%, #4c1d95 45%, #db2777 100%)',
    module: '/assets/js/themes/our-wrapped.js',
    css: '/assets/themes/our-wrapped/theme.css',
    status: 'live',
    customMode: 'lines',
  },
  {
    id: 'neon-arcade',
    emoji: '🌃',
    badge: 'CYBER',
    name: { en: 'Neon Love Arcade', hi: 'नियॉन आर्केड' },
    description: {
      en: 'Electric retro-neon night theme with interactive Love Meter Gauge, flip tiles & synth glow.',
      hi: 'चमकता नियॉन थीम — लव मीटर गेज, फ्लिप कार्ड्स और रेट्रो वाइब।',
    },
    occasion: ['birthday', 'valentines', 'friendship', 'new-year'],
    theme: 'dark',
    tier: 'premium',
    price: 14900,
    maxPhotos: 12,
    gradient: 'linear-gradient(135deg, #09031f 0%, #4a044e 55%, #0891b2 100%)',
    module: '/assets/js/themes/neon-arcade.js',
    css: '/assets/themes/neon-arcade/theme.css',
    status: 'live',
    customMode: 'lines',
  },
  {
    id: 'museum-of-us',
    emoji: '🏛️',
    badge: '3D GALLERY',
    name: { en: '3D Museum of Us', hi: 'हमारा 3D म्यूज़ियम' },
    description: {
      en: 'Walk through spotlighted 3D framed memory exhibits with curator plaques & final promise.',
      hi: 'स्पॉटलाइट वाली 3D गैलरी में घूमिए — हर फ़ोटो एक अनमोल कलाकृति की तरह।',
    },
    occasion: ['anniversary', 'valentines', 'friendship', 'mothers-day', 'fathers-day', 'milestones'],
    theme: 'dark',
    tier: 'premium',
    price: 19900,
    maxPhotos: 12,
    gradient: 'linear-gradient(135deg, #18181b 0%, #3f2e1f 55%, #78350f 100%)',
    module: '/assets/js/themes/museum-of-us.js',
    css: '/assets/themes/museum-of-us/theme.css',
    status: 'live',
    customMode: 'timeline',
  },
  {
    id: 'mystery-box',
    emoji: '🎁',
    badge: 'INTERACTIVE',
    name: { en: 'Gold Scratch Box', hi: 'गोल्ड स्क्रैच बॉक्स' },
    description: {
      en: 'Real finger-scratch gold foil cards unlock 3 hidden surprises before bursting open the gift.',
      hi: 'सोने की फ़ॉइल खरोंचकर 3 छिपे सरप्राइज़ और मुख्य उपहार बॉक्स खोलें।',
    },
    occasion: ['birthday', 'anniversary', 'festivals', 'valentines', 'proposal'],
    theme: 'dark',
    tier: 'premium',
    price: 19900,
    maxPhotos: 12,
    gradient: 'linear-gradient(135deg, #1a0f2e 0%, #4b1248 55%, #9d5014 100%)',
    module: '/assets/js/themes/mystery-box.js',
    css: '/assets/themes/mystery-box/theme.css',
    status: 'live',
    customMode: 'lines',
  },
  {
    id: 'cinematic-trailer',
    emoji: '🎬',
    badge: 'CINEMATIC',
    name: { en: 'Cinematic Trailer', hi: 'सिनेमैटिक ट्रेलर' },
    description: {
      en: 'Auto-playing widescreen movie trailer with Ken Burns photos, titles & rolling credits.',
      hi: 'केन बर्न्स फ़ोटो, ड्रामाटिक टाइटल्स और एंड क्रेडिट्स के साथ फ़िल्मी ट्रेलर।',
    },
    occasion: ['anniversary', 'valentines', 'birthday', 'proposal'],
    theme: 'dark',
    tier: 'premium',
    price: 19900,
    maxPhotos: 12,
    gradient: 'linear-gradient(135deg, #09090d 0%, #2b0f21 60%, #5c2a12 100%)',
    module: '/assets/js/themes/cinematic-trailer.js',
    css: '/assets/themes/cinematic-trailer/theme.css',
    status: 'live',
    customMode: 'lines',
  },
  {
    id: 'countdown-reveal',
    emoji: '🎆',
    badge: 'FIREWORKS',
    name: { en: 'Countdown Fireworks', hi: 'काउंटडाउन आतिशबाज़ी' },
    description: {
      en: 'Live midnight countdown culminating in a dazzling canvas fireworks show & wish reveal.',
      hi: 'रोमांचक काउंटडाउन और शून्य पर रंग-बिरंगी आतिशबाज़ी के साथ संदेश।',
    },
    occasion: ['new-year', 'birthday', 'anniversary', 'festivals'],
    theme: 'dark',
    tier: 'premium',
    price: 19900,
    maxPhotos: 12,
    gradient: 'linear-gradient(135deg, #090b1d 0%, #21134a 55%, #7c1c5a 100%)',
    module: '/assets/js/themes/countdown-reveal.js',
    css: '/assets/themes/countdown-reveal/theme.css',
    status: 'live',
    customMode: 'countdown',
  },
  {
    id: 'guestbook',
    emoji: '📖',
    badge: 'GROUP GIFT',
    name: { en: 'Live Guestbook Wall', hi: 'लाइव गेस्टबुक' },
    description: {
      en: 'Real-time wish wall where friends & family post blessings, emojis & notes forever.',
      hi: 'लाइव दीवार जहाँ दोस्त और परिवार तुरंत शुभकामनाएँ जोड़ सकते हैं।',
    },
    occasion: ['birthday', 'anniversary', 'festivals', 'mothers-day', 'fathers-day', 'milestones'],
    theme: 'light',
    tier: 'premium',
    price: 19900,
    maxPhotos: 12,
    gradient: 'linear-gradient(135deg, #fdf2ff 0%, #ffe8ee 55%, #fff5d6 100%)',
    module: '/assets/js/themes/guestbook.js',
    css: '/assets/themes/guestbook/theme.css',
    status: 'live',
    customMode: 'guestbook',
  },
  {
    id: 'puzzle-path',
    emoji: '🧩',
    badge: 'VAULT',
    name: { en: 'Secret Puzzle Vault', hi: 'पहेली वॉल्ट' },
    description: {
      en: 'Solve 3 playful mini-puzzles to unlock the glowing vault hiding your final message.',
      hi: '3 मज़ेदार पहेलियाँ सुलझाकर अपने अंतिम संदेश का रहस्यमयी वॉल्ट खोलें।',
    },
    occasion: ['birthday', 'valentines', 'anniversary', 'friendship'],
    theme: 'dark',
    tier: 'premium',
    price: 19900,
    maxPhotos: 12,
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
  if (list.length === 0) return TEMPLATES.slice(0, 8);
  return opts.includeComingSoon ? list : list.filter((t) => t.status === 'live');
}

export function getLiveTemplates() {
  return TEMPLATES.filter((t) => t.status === 'live');
}

export function getTemplateMaxPhotos(idOrObj) {
  const tpl = typeof idOrObj === 'string' ? getTemplateById(idOrObj) : idOrObj;
  if (!tpl) return 10;
  return Number.isInteger(tpl.maxPhotos) ? tpl.maxPhotos : tpl.tier === 'basic' ? 5 : 12;
}

export function getPriceByChapterCount(chapterCount = 4) {
  const n = Math.max(1, Number.parseInt(chapterCount, 10) || 4);
  if (n <= 4) return { amount: 4900, tier: 'mini', label: 'Mini (1–4 Ch)' };
  if (n <= 6) return { amount: 9900, tier: 'signature', label: 'Signature (5–6 Ch)' };
  if (n <= 8) return { amount: 14900, tier: 'deluxe', label: 'Deluxe (7–8 Ch)' };
  return { amount: 19900, tier: 'grand', label: 'Grand Edition (9–10 Ch)' };
}

export function getRecommendedMusicForOccasion(occasionId) {
  const occ = getOccasionById(occasionId);
  return (occ && occ.music) || 'romantic-piano';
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
