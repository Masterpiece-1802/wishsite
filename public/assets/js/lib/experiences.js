/**
 * WishSite v5 — public/assets/js/lib/experiences.js
 * Occasion-wise & purpose-wise Story Experiences (4 to 10 chapters, ₹49–₹199).
 * Replaces raw single-template names with emotionally packaged journeys!
 */

import { getPriceByChapterCount } from '/assets/js/lib/registry.js?v=20.0';

const RAW_EXPERIENCES = [
  // === 🎆 FEATURED: NEW YEAR 2027 ===
  {
    id: 'ny-midnight-grand',
    featured: true,
    badge: '🎆 NY 2027 GRAND',
    occasions: ['new-year'],
    primaryTemplate: 'countdown-reveal',
    cover: '/assets/images/templates/countdown-reveal.webp',
    musicMood: 'newyear-countdown',
    palette: 'midnight-gold',
    title: { en: 'New Year 2027: Midnight Grand Edition', hi: 'नया साल 2027: ग्रैंड मिडनाइट जश्न' },
    tagline: {
      en: 'Countdown fireworks, Year Wrapped, sky lanterns, fortune cards, memory lane, guestbook & wax-seal finale.',
      hi: 'काउंटडाउन आतिशबाज़ी, 2026 रैप्ड, आकाश लालटेन, भाग्य कार्ड, यादें, गेस्टबुक और शाही खत।',
    },
    bestFor: { en: 'Best for Partner, Family & Best Friends', hi: 'पार्टनर, परिवार और दोस्तों के लिए' },
    chapters: ['countdown-reveal', 'balloon-release', 'fortune-card', 'our-wrapped', 'memory-lane', 'pop-balloons', 'mystery-box', 'guestbook', 'reasons-why', 'letter'],
  },
  {
    id: 'ny-2026-wrapped',
    featured: true,
    badge: 'TRENDING 2027',
    occasions: ['new-year', 'friendship', 'anniversary'],
    primaryTemplate: 'our-wrapped',
    cover: '/assets/images/templates/our-wrapped.webp',
    musicMood: 'celebratory-pop',
    palette: 'lavender-sky',
    title: { en: 'Our Year Wrapped — Year in Review', hi: 'हमारा 2026 रैप्ड — यादों का सफ़र' },
    tagline: {
      en: 'Turn your year together into a Spotify-style Wrapped deck, midnight fireworks, contract & 2027 wishes.',
      hi: 'अपने पूरे साल को स्पॉटिफ़ाई-स्टाइल रैप्ड, आतिशबाज़ी, वादों और 2027 शुभकामनाओं में बदलें।',
    },
    bestFor: { en: 'Best for Best Friends & Couples', hi: 'बेस्ट फ्रेंड और कपल्स के लिए' },
    chapters: ['our-wrapped', 'memory-lane', 'loveflix', 'fortune-card', 'balloon-release', 'countdown-reveal', 'letter'],
  },
  {
    id: 'ny-lantern-blessings',
    featured: true,
    badge: 'COZY 2027',
    occasions: ['new-year', 'festivals', 'thank-you'],
    primaryTemplate: 'balloon-release',
    cover: '/assets/images/templates/balloon-release.webp',
    musicMood: 'newyear-countdown',
    palette: 'midnight-gold',
    title: { en: 'Sky Lanterns & 2027 Blessings', hi: 'आकाश लालटेन और 2027 दुआएँ' },
    tagline: {
      en: 'Release a glowing wish lantern into 2027, reveal 3 tarot fortunes, fireworks & a heartfelt letter.',
      hi: '2027 के लिए आकाश में लालटेन छोड़ें, 3 भाग्य कार्ड, आतिशबाज़ी और दिल से लिखा संदेश पढ़ें।',
    },
    bestFor: { en: 'Best for Family, Mentors & Loved Ones', hi: 'परिवार, गुरु और अपनों के लिए' },
    chapters: ['balloon-release', 'fortune-card', 'countdown-reveal', 'jar-of-firsts', 'letter'],
  },

  // === 🎂 BIRTHDAY ===
  {
    id: 'bday-midnight-vault',
    badge: 'MOST LOVED',
    occasions: ['birthday'],
    primaryTemplate: 'blow-candle',
    cover: '/assets/images/templates/blow-candle.webp',
    musicMood: 'birthday-sparkle',
    palette: 'default',
    title: { en: 'The Complete Midnight Birthday Journey', hi: 'जन्मदिन का पूरा मिडनाइट जश्न' },
    tagline: {
      en: 'Mic-blown candles, balloon bursts, gold scratch box, photo puzzle, timeline museum, wish wall & voice letter.',
      hi: 'माइक से मोमबत्तियाँ बुझाएँ, गुब्बारे, स्क्रैच बॉक्स, पहेली, यादों का म्यूज़ियम और वॉइस लेटर।',
    },
    bestFor: { en: 'The flagship birthday gift for someone unforgettable', hi: 'सबसे ख़ास इंसान के लिए ग्रैंड जन्मदिन उपहार' },
    chapters: ['blow-candle', 'pop-balloons', 'mystery-box', 'photo-jigsaw', 'memory-lane', 'our-wrapped', 'reasons-why', 'guestbook', 'letter'],
  },
  {
    id: 'bday-quick-spark',
    badge: '₹49 STARTER',
    occasions: ['birthday', 'milestones'],
    primaryTemplate: 'blow-candle',
    cover: '/assets/images/templates/pop-balloons.webp',
    musicMood: 'birthday-sparkle',
    palette: 'sunset-peach',
    title: { en: 'Sweet Birthday Ritual (Mini)', hi: 'प्यारा जन्मदिन सरप्राइज़ (मिनी)' },
    tagline: {
      en: 'Blow out the candles, pop memory balloons, browse polaroids & open a sealed birthday note.',
      hi: 'मोमबत्तियाँ बुझाएँ, यादों वाले गुब्बारे फोड़ें, पोलारॉइड देखें और जन्मदिन खत खोलें।',
    },
    bestFor: { en: 'Quick, heartfelt & budget-friendly', hi: 'झटपट, प्यारा और किफ़ायती' },
    chapters: ['blow-candle', 'pop-balloons', 'memory-lane', 'letter'],
  },
  {
    id: 'bday-roast-edition',
    badge: 'HILARIOUS',
    occasions: ['birthday', 'friendship', 'siblings'],
    primaryTemplate: 'roast',
    cover: '/assets/images/templates/roast.webp',
    musicMood: 'celebratory-pop',
    palette: 'sunset-peach',
    title: { en: 'The Roast, Contract & Cake Edition', hi: 'रोस्ट, कॉन्ट्रैक्ट और केक जश्न' },
    tagline: {
      en: 'Annual human performance review, funny contract signature, arcade score, balloons & cake!',
      hi: 'मज़ाकिया परफॉर्मेंस रिव्यू, फ़नी कॉन्ट्रैक्ट साइन, आर्केड स्कोर, गुब्बारे और केक!',
    },
    bestFor: { en: 'Best for Siblings & Chaos-Loving Friends', hi: 'भाई-बहन और मस्तीख़ोर दोस्तों के लिए' },
    chapters: ['roast', 'friendship-contract', 'neon-arcade', 'pop-balloons', 'blow-candle', 'guestbook'],
  },

  // === 💍 ANNIVERSARY / ROMANCE / PROPOSAL ===
  {
    id: 'anniv-grand-museum',
    badge: '10-CH FLAGSHIP',
    occasions: ['anniversary', 'wedding', 'valentines'],
    primaryTemplate: 'museum-of-us',
    cover: '/assets/images/templates/museum-of-us.webp',
    musicMood: 'dreamy-orchestral',
    palette: 'midnight-gold',
    title: { en: 'Our Love Story: Complete 10-Chapter Museum', hi: 'हमारी प्रेम कहानी: 10-अध्याय म्यूज़ियम' },
    tagline: {
      en: 'Astronomical moon phase, 3D exhibition, LoveFlix series, cinematic trailer, puzzle vault, bouquet & wax letter.',
      hi: 'उस रात का चाँद, 3D म्यूज़ियम, लवफ़्लिक्स, ट्रेलर, पहेली, गुलदस्ता और शाही खत।',
    },
    bestFor: { en: 'Best for Anniversaries, Weddings & Forever Promises', hi: 'सालगिरह, शादी और ख़ास वादों के लिए' },
    chapters: ['celestial-moon', 'museum-of-us', 'loveflix', 'cinematic-trailer', 'puzzle-path', 'memory-lane', 'our-wrapped', 'digital-bouquet', 'reasons-why', 'letter'],
  },
  {
    id: 'anniv-loveflix-night',
    badge: 'PREMIERE',
    occasions: ['anniversary', 'valentines', 'just-because'],
    primaryTemplate: 'loveflix',
    cover: '/assets/images/templates/loveflix.webp',
    musicMood: 'violin-serenade',
    palette: 'royal-rose',
    title: { en: 'LoveFlix Premiere Night: Our Series', hi: 'लवफ़्लिक्स प्रीमियर नाइट: हमारी सीरीज़' },
    tagline: {
      en: 'Streaming show starring you two, exact night-sky moon phase, movie trailer, wrapped stats & letter.',
      hi: 'आप दोनों की अपनी सीरीज़, उस रात का चाँद, ट्रेलर, रैप्ड स्टैट्स और खत।',
    },
    bestFor: { en: 'Best for Girlfriend, Boyfriend, Wife & Husband', hi: 'गर्लफ्रेंड, बॉयफ्रेंड और जीवनसाथी के लिए' },
    chapters: ['loveflix', 'celestial-moon', 'cinematic-trailer', 'our-wrapped', 'reasons-why', 'digital-bouquet', 'letter'],
  },
  {
    id: 'proposal-forever',
    badge: 'VIRAL ASK',
    occasions: ['proposal', 'valentines', 'wedding'],
    primaryTemplate: 'runaway-proposal',
    cover: '/assets/images/templates/runaway-proposal.webp',
    musicMood: 'romantic-piano',
    palette: 'royal-rose',
    title: { en: 'Will You Be Mine? The Proposal Story', hi: 'क्या तुम मेरे बनोगे? प्रपोज़ल स्टोरी' },
    tagline: {
      en: 'Playful runaway "No" button, secret riddle vault, moon phase, reasons I love you, bouquet & vow letter.',
      hi: 'भागता हुआ "नहीं" बटन, पहेली, चाँद, प्यार की वजहें, गुलदस्ता और दिल का वादा।',
    },
    bestFor: { en: 'Best for Proposals, Crushes & Valentine’s Ask', hi: 'प्रपोज़ल, क्रश और वैलेंटाइन के लिए' },
    chapters: ['runaway-proposal', 'puzzle-path', 'celestial-moon', 'reasons-why', 'digital-bouquet', 'letter'],
  },
  {
    id: 'val-sweet-blooms',
    badge: '₹49 CLASSIC',
    occasions: ['valentines', 'just-because', 'thank-you'],
    primaryTemplate: 'digital-bouquet',
    cover: '/assets/images/templates/digital-bouquet.webp',
    musicMood: 'candlelight-guitar',
    palette: 'royal-rose',
    title: { en: 'Blooms & Hidden Love Notes', hi: 'गुलदस्ता और छिपे प्यार भरे नोट्स' },
    tagline: {
      en: 'Pluck petals for secret compliments, glowing reasons hearts, polaroid memory lane & sealed letter.',
      hi: 'फूलों के बीच छिपे प्यारे नोट्स, दिल की वजहें, पोलारॉइड यादें और मोम-मुहर खत।',
    },
    bestFor: { en: 'Sweet romantic gesture anytime', hi: 'किसी भी दिन प्यार जताने के लिए' },
    chapters: ['digital-bouquet', 'reasons-why', 'memory-lane', 'letter'],
  },

  // === 🥺 SORRY / GET WELL ===
  {
    id: 'sorry-rain-heart',
    badge: 'EMOTIONAL',
    occasions: ['sorry', 'get-well'],
    primaryTemplate: 'rain-apology',
    cover: '/assets/images/templates/rain-apology.webp',
    musicMood: 'apology-rain',
    palette: 'lavender-sky',
    title: { en: 'Forgive Me — Wipe the Rain Journey', hi: 'मुझे माफ़ कर दो — बारिश पोंछकर' },
    tagline: {
      en: 'Wipe misty raindrops to read your apology, pluck forgiving flowers, reasons you matter & vow letter.',
      hi: 'काँच से बारिश पोंछकर माफ़ी पढ़ें, फूलों का गुलदस्ता, वजहें और दिल की चिट्ठी।',
    },
    bestFor: { en: 'Heartfelt apologies & healing fights', hi: 'रूठे हुए अपने को मनाने के लिए' },
    chapters: ['rain-apology', 'digital-bouquet', 'reasons-why', 'memory-lane', 'friendship-contract', 'letter'],
  },
  {
    id: 'sorry-peace-offering',
    badge: 'GRAND APOLOGY',
    occasions: ['sorry'],
    primaryTemplate: 'rain-apology',
    cover: '/assets/images/templates/reasons-why.webp',
    musicMood: 'apology-rain',
    palette: 'royal-rose',
    title: { en: 'The Ultimate Peace Offering (9 Chapters)', hi: 'मनाने का सबसे प्यारा तरीक़ा (9 अध्याय)' },
    tagline: {
      en: 'Wipe the rain, runaway "Forgive me?", scratch reward coupon, jar of memories, bouquet & voice note.',
      hi: 'बारिश पोंछें, "माफ़ किया?", स्क्रैच ट्रीट कूपन, यादों का जार, गुलदस्ता और वॉइस नोट।',
    },
    bestFor: { en: 'When a simple "sorry" text just won’t cut it', hi: 'जब सिर्फ़ "सॉरी" काफ़ी न हो' },
    chapters: ['rain-apology', 'runaway-proposal', 'mystery-box', 'digital-bouquet', 'jar-of-firsts', 'memory-lane', 'reasons-why', 'balloon-release', 'letter'],
  },

  // === 🤝 FRIENDSHIP / FAREWELL / GRADUATION ===
  {
    id: 'bff-chaos-vault',
    badge: 'BEST FRIEND',
    occasions: ['friendship', 'siblings'],
    primaryTemplate: 'friendship-contract',
    cover: '/assets/images/templates/friendship-contract.webp',
    musicMood: 'friendship-upbeat',
    palette: 'emerald-dream',
    title: { en: 'Best Friend Chaos, Roast & Contract', hi: 'पक्की दोस्ती: रोस्ट और कॉन्ट्रैक्ट' },
    tagline: {
      en: 'Signable bestie agreement, funny roast report card, photo jigsaw, wrapped stats & live wish wall.',
      hi: 'साइन करने वाला कॉन्ट्रैक्ट, मज़ेदार रोस्ट, फोटो पज़ल, रैप्ड स्टैट्स और विश वॉल।',
    },
    bestFor: { en: 'Best Friends, College Squads & Siblings', hi: 'बेस्ट फ्रेंड्स, कॉलेज गैंग और भाई-बहन' },
    chapters: ['friendship-contract', 'roast', 'photo-jigsaw', 'our-wrapped', 'memory-lane', 'guestbook'],
  },
  {
    id: 'farewell-chapters',
    badge: 'FAREWELL',
    occasions: ['farewell', 'graduation', 'teachers-day'],
    primaryTemplate: 'memory-lane',
    cover: '/assets/images/templates/cinematic-trailer.webp',
    musicMood: 'farewell-warm',
    palette: 'sunset-peach',
    title: { en: 'Farewell & Thank You — Team Keepsake', hi: 'विदाई व शुक्रिया — यादों की किताब' },
    tagline: {
      en: '3D memory gallery, polaroid timeline, group guestbook wall, sky lanterns, wrapped highlights & letter.',
      hi: '3D गैलरी, पोलारॉइड यादें, ग्रुप विश वॉल, आकाश लालटेन, रैप्ड और दिल से लिखा खत।',
    },
    bestFor: { en: 'Colleagues, Seniors, Teachers & Graduates', hi: 'साथियों, टीचर्स और ग्रेजुएट्स के लिए' },
    chapters: ['museum-of-us', 'memory-lane', 'our-wrapped', 'jar-of-firsts', 'balloon-release', 'reasons-why', 'guestbook', 'letter'],
  },
  {
    id: 'grad-proud-edition',
    badge: 'CELEBRATE',
    occasions: ['graduation', 'thank-you', 'teachers-day'],
    primaryTemplate: 'our-wrapped',
    cover: '/assets/images/templates/guestbook.webp',
    musicMood: 'celebratory-pop',
    palette: 'midnight-gold',
    title: { en: 'So Proud of You — Milestone Story', hi: 'आप पर गर्व है — कामयाबी की कहानी' },
    tagline: {
      en: 'Highlight reel, fortune blessings for the next chapter, sky lantern wish, polaroids & proud letter.',
      hi: 'कामयाबी की झलकियाँ, नए सफ़र के लिए भाग्य कार्ड, आकाश लालटेन और दिल की बधाई।',
    },
    bestFor: { en: 'New jobs, Degrees, Exams & Promotions', hi: 'नई नौकरी, डिग्री, परीक्षा और सफलता के लिए' },
    chapters: ['our-wrapped', 'fortune-card', 'balloon-release', 'memory-lane', 'letter'],
  },

  // === 🌷 PARENTS / LONG DISTANCE / FESTIVALS / BABY ===
  {
    id: 'parents-keepsake',
    badge: 'FAMILY LOVE',
    occasions: ['mothers-day', 'fathers-day', 'milestones', 'thank-you'],
    primaryTemplate: 'letter',
    cover: '/assets/images/templates/letter.webp',
    musicMood: 'nostalgic-musicbox',
    palette: 'sunset-peach',
    title: { en: 'For Maa & Papa — Keepsake Museum', hi: 'माँ-पापा के नाम — यादों का तोहफ़ा' },
    tagline: {
      en: 'Bouquet, jar of gratitude moments, 3D family museum, timeline, reasons, guestbook & wax-seal letter.',
      hi: 'गुलदस्ता, आभार का जार, 3D पारिवारिक म्यूज़ियम, टाइमलाइन, विश वॉल और खत।',
    },
    bestFor: { en: 'Mother’s Day, Father’s Day & Grandparents', hi: 'माँ, पापा और दादा-दादी के लिए' },
    chapters: ['digital-bouquet', 'jar-of-firsts', 'museum-of-us', 'memory-lane', 'reasons-why', 'photo-jigsaw', 'guestbook', 'letter'],
  },
  {
    id: 'ldr-across-miles',
    badge: 'LONG DISTANCE',
    occasions: ['miss-you', 'just-because'],
    primaryTemplate: 'celestial-moon',
    cover: '/assets/images/templates/celestial-moon.webp',
    musicMood: 'farewell-warm',
    palette: 'lavender-sky',
    title: { en: 'Under the Same Moon — Long Distance', hi: 'एक ही चाँद के नीचे — लॉन्ग डिस्टेंस' },
    tagline: {
      en: 'Exact moon phase from your date, live ticking clock, rain note, sky lantern, jar, bouquet & voice letter.',
      hi: 'आपकी तारीख़ का चाँद, लाइव घड़ी, बारिश संदेश, लालटेन, यादों का जार और वॉइस लेटर।',
    },
    bestFor: { en: 'Partners & Family Living Cities Apart', hi: 'दूर रहने वाले अपने के लिए' },
    chapters: ['celestial-moon', 'rain-apology', 'balloon-release', 'jar-of-firsts', 'memory-lane', 'digital-bouquet', 'letter'],
  },
  {
    id: 'festive-diwali-edition',
    badge: 'FESTIVE',
    occasions: ['festivals', 'wedding'],
    primaryTemplate: 'balloon-release',
    cover: '/assets/images/templates/festival-lights.webp',
    musicMood: 'temple-bells',
    palette: 'midnight-gold',
    title: { en: 'Festival of Lights & Blessings', hi: 'रोशनी और खुशियों का त्योहार' },
    tagline: {
      en: 'Sky lanterns, gold scratch gift box, tarot blessings, fireworks, family wish wall & festive note.',
      hi: 'आकाश लालटेन, गोल्ड स्क्रैच बॉक्स, आशीर्वाद कार्ड, आतिशबाज़ी और फ़ैमिली विश वॉल।',
    },
    bestFor: { en: 'Diwali, Eid, Christmas, Holi & Weddings', hi: 'दिवाली, ईद, क्रिसमस, होली व शादी के लिए' },
    chapters: ['balloon-release', 'mystery-box', 'fortune-card', 'countdown-reveal', 'guestbook', 'letter'],
  },
  {
    id: 'just-because-sweet',
    badge: '₹49 QUICK',
    occasions: ['just-because', 'get-well', 'miss-you', 'milestones'],
    primaryTemplate: 'jar-of-firsts',
    cover: '/assets/images/templates/jar-of-firsts.webp',
    musicMood: 'candlelight-guitar',
    palette: 'emerald-dream',
    title: { en: 'Little Reminder I Love You', hi: 'प्यार भरा छोटा-सा सरप्राइज़' },
    tagline: {
      en: 'Jar of sweet notes, doodle fridge pad, blooming bouquet, polaroids & warm message.',
      hi: 'मीठे नोट्स का जार, डूडल बोर्ड, गुलदस्ता, पोलारॉइड और प्यारा संदेश।',
    },
    bestFor: { en: 'Random Tuesday smiles & quick pick-me-ups', hi: 'चेहरे पर तुरंत मुस्कान लाने के लिए' },
    chapters: ['jar-of-firsts', 'digital-bouquet', 'memory-lane', 'letter'],
  },
  // === 🪔 INDIAN CULTURE, WEDDING, MAGAZINE & OPEN-WHEN (v7) ===
  {
    id: 'diwali-royal-courtyard',
    badge: '🪔 DIWALI SPECIAL',
    occasions: ['festivals', 'thank-you'],
    primaryTemplate: 'diwali-diyas',
    cover: '/assets/images/templates/diwali-diyas.webp?v=20.6',
    musicMood: 'festive-dhol',
    palette: 'midnight-gold',
    title: { en: 'Diwali Courtyard, Diyas & Lanterns', hi: 'दीपावली आँगन, दीये और लालटेन' },
    tagline: {
      en: 'Light 7 clay diyas on a rangoli courtyard, release sky lanterns, tarot blessings, wish wall & festive note.',
      hi: 'रंगोली पर 7 दीये जलाएँ, आकाश लालटेन छोड़ें, आशीर्वाद कार्ड और पारिवारिक विश वॉल।',
    },
    bestFor: { en: 'Best for Family, Clients & Festive Greetings', hi: 'परिवार, दोस्तों और त्योहारों के लिए' },
    chapters: ['diwali-diyas', 'balloon-release', 'fortune-card', 'mystery-box', 'guestbook', 'letter'],
  },
  {
    id: 'karwa-chauth-eternal',
    badge: '🌙 KARWA CHAUTH',
    occasions: ['festivals', 'anniversary', 'valentines'],
    primaryTemplate: 'karwa-chauth-moon',
    cover: '/assets/images/templates/karwa-chauth.webp?v=20.6',
    musicMood: 'sitar-ambient',
    palette: 'royal-rose',
    title: { en: 'Karwa Chauth: Moon, Chalni & Promises', hi: 'करवा चौथ: चाँद, छलनी और वचन' },
    tagline: {
      en: 'Raise the golden chalni, light 3 sacred promise diyas, open "Open When…" letters & museum of us.',
      hi: 'सुनहरी छलनी से चाँद देखें, 3 वचनों के दीये जलाएँ और दिल के लिफ़ाफ़े खोलें।',
    },
    bestFor: { en: 'Best for Husband, Wife & Partners', hi: 'पति-पत्नी और जीवनसाथी के लिए' },
    chapters: ['karwa-chauth-moon', 'open-when', 'digital-bouquet', 'museum-of-us', 'loveflix', 'letter'],
  },
  {
    id: 'rakhi-shagun-pack',
    badge: '🎀 RAKHI SPECIAL',
    occasions: ['siblings', 'festivals'],
    primaryTemplate: 'rakhi-bond',
    cover: '/assets/images/templates/rakhi-bond.webp?v=20.6',
    musicMood: 'celebratory-pop',
    palette: 'sunset-peach',
    title: { en: 'Rakhi Knot, Roast & Shagun Pack', hi: 'राखी, मस्ती और शगुन कूपन' },
    tagline: {
      en: 'Tie the golden Rakhi thread, unlock a playful Shagun coupon, roast review & sibling memories.',
      hi: 'सुनहरी राखी बाँधें, शगुन कूपन खोलें, मज़ेदार रोस्ट और भाई-बहन की यादें।',
    },
    bestFor: { en: 'Best for Brothers & Sisters', hi: 'भाई और बहन के लिए' },
    chapters: ['rakhi-bond', 'roast', 'friendship-contract', 'memory-lane', 'letter'],
  },
  {
    id: 'shaadi-royal-edition',
    badge: '💒 ROYAL SHAADI',
    occasions: ['wedding', 'anniversary'],
    primaryTemplate: 'shaadi-invite',
    cover: '/assets/images/templates/shaadi-invite.webp?v=20.6',
    musicMood: 'shehnai-wedding',
    palette: 'midnight-gold',
    title: { en: 'Royal Wedding, Haldi & Sangeet Invite', hi: 'शाही शादी, हल्दी और संगीत आमंत्रण' },
    tagline: {
      en: 'Multi-event invite with WhatsApp RSVP, Our Edition Magazine, 3D museum, moon phase & family guestbook.',
      hi: 'WhatsApp RSVP, डिजिटल मैगज़ीन, 3D म्यूज़ियम, चाँद और फ़ैमिली विश वॉल।',
    },
    bestFor: { en: 'Best for Weddings, Engagements & Roka', hi: 'शादी, सगाई और रोका के लिए' },
    chapters: ['shaadi-invite', 'our-edition', 'celestial-moon', 'museum-of-us', 'diwali-diyas', 'memory-lane', 'guestbook', 'letter'],
  },
  {
    id: 'holi-gulal-pack',
    badge: '🎨 HOLI SPECIAL',
    occasions: ['festivals', 'friendship'],
    primaryTemplate: 'holi-splash',
    cover: '/assets/images/templates/holi-splash.webp?v=20.6',
    musicMood: 'festive-dhol',
    palette: 'sunset-peach',
    title: { en: 'Holi Gulal Splash & Memories', hi: 'होली गुलाल रंग और यादें' },
    tagline: {
      en: 'Interactive gulal color bursts, pop balloons, polaroid memories & joyful festive note.',
      hi: 'गुलाल उड़ाएँ, गुब्बारे फोड़ें, पोलारॉइड यादें और रंगीन शुभकामना संदेश।',
    },
    bestFor: { en: 'Best for Friends, Family & Squads', hi: 'दोस्तों और परिवार के लिए' },
    chapters: ['holi-splash', 'pop-balloons', 'memory-lane', 'letter'],
  },
  {
    id: 'our-edition-collector',
    badge: '📰 MAGAZINE',
    occasions: ['anniversary', 'valentines', 'birthday', 'farewell'],
    primaryTemplate: 'our-edition',
    cover: '/assets/images/templates/our-edition.webp',
    musicMood: 'dreamy-orchestral',
    palette: 'royal-rose',
    title: { en: 'Our Edition: Collector’s Magazine & Vault', hi: 'हमारा कलेक्टर मैगज़ीन और वॉल्ट' },
    tagline: {
      en: 'Vogue-style flipbook magazine, Museum After Dark flashlight tour, Open When letters, LoveFlix & bouquet.',
      hi: 'स्टाइलिश मैगज़ीन, फ़्लैशलाइट म्यूज़ियम, ओपन-व्हेन लिफ़ाफ़े, लवफ़्लिक्स और गुलदस्ता।',
    },
    bestFor: { en: 'Luxury editorial gift for your favorite person', hi: 'सबसे ख़ास इंसान के लिए लक्ज़री तोहफ़ा' },
    chapters: ['our-edition', 'museum-of-us', 'open-when', 'loveflix', 'digital-bouquet', 'celestial-moon', 'letter'],
  },
  {
    id: 'open-when-care-box',
    badge: '✉️ OPEN WHEN',
    occasions: ['miss-you', 'valentines', 'mothers-day', 'fathers-day', 'get-well', 'just-because'],
    primaryTemplate: 'open-when',
    cover: '/assets/images/templates/open-when.webp?v=20.6',
    musicMood: 'bansuri-flute',
    palette: 'lavender-sky',
    title: { en: 'Open When… Letters Care Box', hi: 'जब याद आए… दिल के लिफ़ाफ़े' },
    tagline: {
      en: '4 sealed mood envelopes, blooming flowers, glowing reasons, polaroid jar & personal letter.',
      hi: '4 सीलबंद लिफ़ाफ़े, गुलदस्ता, प्यार की वजहें, यादों का जार और आपका खत।',
    },
    bestFor: { en: 'Best for Long Distance, Parents & Healing Days', hi: 'लॉन्ग डिस्टेंस, माँ-पापा और अपनों के लिए' },
    chapters: ['open-when', 'digital-bouquet', 'reasons-why', 'jar-of-firsts', 'letter'],
  },
  {
    id: 'darkroom-promise-night',
    badge: '🎞️ TACTILE LAB',
    occasions: ['anniversary', 'valentines', 'sorry', 'proposal'],
    primaryTemplate: 'darkroom-pact',
    cover: '/assets/images/templates/darkroom-pact.webp?v=20.6',
    musicMood: 'candlelight-guitar',
    palette: 'royal-rose',
    title: { en: 'Darkroom Develop & Signed Pact', hi: 'डार्करूम यादें और पक्का वादा' },
    tagline: {
      en: 'Develop blank film photos under amber safelight, finger-sign your promise pact, coupons & flashlight museum.',
      hi: 'डार्करूम में फ़ोटो विकसित करें, उंगली से साइन किया वादा, कूपन और म्यूज़ियम।',
    },
    bestFor: { en: 'Best for Couples, Apologies & Milestones', hi: 'कपल्स और दिल के वादों के लिए' },
    chapters: ['darkroom-pact', 'museum-of-us', 'coupon-deck', 'loveflix', 'letter'],
  },
  {
    id: 'vip-coupon-date-pack',
    badge: '🎟️ COUPON DECK',
    occasions: ['birthday', 'siblings', 'friendship', 'just-because', 'valentines'],
    primaryTemplate: 'coupon-deck',
    cover: '/assets/images/templates/coupon-deck.webp?v=20.6',
    musicMood: 'celebratory-pop',
    palette: 'midnight-gold',
    title: { en: 'VIP Date & Shagun Coupon Pack', hi: 'VIP डेट और शगुन कूपन पैक' },
    tagline: {
      en: 'Redeemable gold vouchers (coffee run, movie pick, free sorry card), roast & warm memories.',
      hi: 'टैप करके रिडीम करें सुनहरे वाउचर, मज़ेदार रोस्ट और ख़ास यादें।',
    },
    bestFor: { en: 'Playful Gift for Partners, Siblings & Besties', hi: 'पार्टनर, भाई-बहन और दोस्तों के लिए' },
    chapters: ['coupon-deck', 'roast', 'memory-lane', 'letter'],
  },
  {
    id: 'dussehra-vijay-utsav',
    badge: '🏹 DUSSEHRA',
    occasions: ['festivals', 'thank-you'],
    primaryTemplate: 'dussehra-victory',
    cover: '/assets/images/templates/dussehra-victory.webp?v=20.6',
    musicMood: 'temple-bells',
    palette: 'sunset-peach',
    title: { en: 'Dussehra Victory & Ravan Dahan', hi: 'विजयादशमी और रावण दहन उत्सव' },
    tagline: {
      en: 'Fire the golden arrow to spark Ravan Dahan fireworks, marigold shower, diyas & blessings.',
      hi: 'सुनहरा बाण चलाकर रावण दहन करें, गेंदे के फूल बरसाएँ और आशीर्वाद बाँटें।',
    },
    bestFor: { en: 'Best for Family, Elders & Festive Greetings', hi: 'परिवार, बड़ों और त्योहारों के लिए' },
    chapters: ['dussehra-victory', 'diwali-diyas', 'fortune-card', 'balloon-release', 'letter'],
  },
  // === 🪁💘🗞️ NEW SEASONAL & FAMILY VIRAL STORIES (v12) ===
  {
    id: 'sankranti-patang-utsav',
    badge: '🪁 SANKRANTI',
    occasions: ['festivals', 'new-year', 'thank-you'],
    primaryTemplate: 'makar-sankranti',
    cover: '/assets/images/templates/makar-sankranti.webp',
    musicMood: 'festive-dhol',
    palette: 'sunset-peach',
    title: { en: 'Makar Sankranti: Patang & Til-Gul Sky', hi: 'मकर संक्रांति: पतंग और तिल-गुड़ उत्सव' },
    tagline: {
      en: 'Pull the firki to soar sky-high, spark Kai Po Che fireworks, release sky lanterns, fortune cards & warm letter.',
      hi: 'फ़िरकी खींचकर पतंग उड़ाएँ, काई पो चे आतिशबाज़ी, आकाश लालटेन, भाग्य कार्ड और मीठा संदेश।',
    },
    bestFor: { en: 'Best for Family, Friends & Uttarayan Greetings', hi: 'परिवार, दोस्तों और उत्तरायण शुभकामनाओं के लिए' },
    chapters: ['makar-sankranti', 'balloon-release', 'fortune-card', 'letter'],
  },
  {
    id: 'valentines-7-days',
    badge: '💘 8-DAY BOX',
    occasions: ['valentines', 'proposal', 'anniversary'],
    primaryTemplate: 'valentines-week',
    cover: '/assets/images/templates/valentines-week.webp',
    musicMood: 'violin-serenade',
    palette: 'royal-rose',
    title: { en: "Valentine's Week: All 7 Days + Finale", hi: 'वैलेंटाइन वीक: 8 प्यार भरे लिफ़ाफ़े' },
    tagline: {
      en: 'Rose → Propose → Chocolate → Teddy → Promise → Hug → Kiss → Valentine’s Day velvet box, bouquet, moon & letter.',
      hi: 'रोज़ से वैलेंटाइन डे तक 8 मखमली बॉक्स, गुलदस्ता, चाँद, प्यार की वजहें और शाही खत।',
    },
    bestFor: { en: 'Best for Partners, Crushes & Forever Promises', hi: 'पार्टनर, क्रश और हमेशा के वादों के लिए' },
    chapters: ['valentines-week', 'digital-bouquet', 'reasons-why', 'celestial-moon', 'loveflix', 'letter'],
  },
  {
    id: 'parents-frontpage-chronicle',
    badge: '🗞️ PARENTS TRIBUTE',
    occasions: ['mothers-day', 'fathers-day', 'thank-you', 'milestones'],
    primaryTemplate: 'parents-tribune',
    cover: '/assets/images/templates/parents-tribune.webp',
    musicMood: 'bansuri-flute',
    palette: 'midnight-gold',
    title: { en: 'The Family Chronicle: Parents Front-Page Tribute', hi: 'द फ़ैमिली क्रॉनिकल: माँ-पापा विशेष अख़बार' },
    tagline: {
      en: 'Vintage front-page tribute newspaper with Lifetime Award seal, memory lane polaroids, jar of gratitude & letter.',
      hi: 'विंटेज अख़बार, लाइफ़टाइम सम्मान मोहर, यादों की टाइमलाइन, आभार जार और दिल से लिखा खत।',
    },
    bestFor: { en: 'Best for Maa, Papa & Grandparents', hi: 'माँ, पापा और दादा-दादी के लिए' },
    chapters: ['parents-tribune', 'memory-lane', 'jar-of-firsts', 'reasons-why', 'letter'],
  },
];

export const EXPERIENCES = RAW_EXPERIENCES.map((exp) => {
  const chapterCount = exp.chapters.length;
  const pricing = getPriceByChapterCount(chapterCount);
  return {
    ...exp,
    chapterCount,
    price: pricing.amount,
    tier: pricing.tier,
    tierLabel: pricing.label,
  };
});

export function getExperienceById(id) {
  return EXPERIENCES.find((e) => e.id === id) || null;
}

export function getExperiencesForOccasion(occasionId) {
  const list = EXPERIENCES.filter((e) => e.occasions.includes(occasionId));
  if (!list.length) return EXPERIENCES.slice(0, 6);
  // Priority: 0 = primary occasion, 1 = non-New-Year secondary (keeps Rakhi with Diwali/Karwa/Holi), 2 = New Year cross-list
  const rank = (e) => (e.occasions[0] === occasionId ? 0 : e.occasions[0] === 'new-year' ? 2 : 1);
  return list.slice().sort((a, b) => rank(a) - rank(b));
}

export function getFeaturedNewYearExperiences() {
  return EXPERIENCES.filter((e) => e.occasions[0] === 'new-year');
}

// Auto-rolling 2027 seasonal spotlight (NY 2027 is now in the regular catalog!)
export function getSeasonalSpotlightExperiences() {
  const now = Date.now();
  const jan15 = new Date('2027-01-15T23:59:59+05:30').getTime();
  const feb15 = new Date('2027-02-15T23:59:59+05:30').getTime();
  const ids = now <= jan15
    ? ['sankranti-patang-utsav', 'valentines-7-days', 'bday-midnight-vault']
    : now <= feb15
      ? ['valentines-7-days', 'proposal-forever', 'anniv-grand-museum']
      : ['bday-midnight-vault', 'valentines-7-days', 'parents-frontpage-chronicle'];
  return ids.map((id) => getExperienceById(id)).filter(Boolean);
}

export function getNextSeasonalEvent() {
  const now = Date.now();
  const events = [
    { date: '2027-01-14T00:00:00+05:30', label: { en: 'Makar Sankranti 2027', hi: 'मकर संक्रांति 2027' }, promo: 'SANKRANTI', pct: '10%' },
    { date: '2027-02-14T00:00:00+05:30', label: { en: "Valentine's Day 2027", hi: 'वैलेंटाइन डे 2027' }, promo: 'LOVE27', pct: '10%' },
    { date: '2027-03-22T00:00:00+05:30', label: { en: 'Holi 2027', hi: 'होली 2027' }, promo: 'WISH10', pct: '10%' },
    { date: '2027-10-29T00:00:00+05:30', label: { en: 'Diwali 2027', hi: 'दीपावली 2027' }, promo: 'WISH10', pct: '10%' },
    { date: '2028-01-01T00:00:00+05:30', label: { en: 'New Year 2028', hi: 'नया साल 2028' }, promo: 'WISH10', pct: '10%' },
  ];
  return events.find((ev) => new Date(ev.date).getTime() > now) || events[events.length - 1];
}
