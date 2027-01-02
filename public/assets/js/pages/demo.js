/**
 * Step 24 — public/assets/js/pages/demo.js
 * Bilingual offline demo datasets for ALL 37 WishSite interactive templates.
 */

import { getTemplateById } from '/assets/js/lib/registry.js?v=20.0';
import { getTrackForTemplate } from '/assets/js/core/ambient.js?v=20.0';

export function svgPhoto({ emoji, from, to, label, year = '' }) {
  const safeLabel = String(label || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const yearBadge = year
    ? `<rect x="310" y="130" width="180" height="58" rx="29" fill="rgba(255,255,255,0.22)"/>` +
      `<text x="400" y="168" font-size="30" fill="#fff" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="700">${year}</text>`
    : '';
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000">',
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">',
    `<stop offset="0%" stop-color="${from}"/><stop offset="100%" stop-color="${to}"/>`,
    '</linearGradient></defs>',
    '<rect width="800" height="1000" fill="url(#g)"/>',
    '<circle cx="650" cy="180" r="160" fill="rgba(255,255,255,0.16)"/>',
    '<circle cx="150" cy="830" r="190" fill="rgba(255,255,255,0.12)"/>',
    yearBadge,
    `<text x="400" y="510" font-size="220" text-anchor="middle" dominant-baseline="middle">${emoji}</text>`,
    `<text x="400" y="720" font-size="44" fill="rgba(255,255,255,0.95)" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-weight="700">${safeLabel}</text>`,
    '</svg>',
  ].join('');
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

const DEMO_PHOTOS = {
  en: [
    { url: svgPhoto({ emoji: '🎂', from: '#ff7eb3', to: '#9b1c5a', label: 'The cake', year: '2025' }), caption: 'Before we devoured the cake', year: '2025' },
    { url: svgPhoto({ emoji: '🌊', from: '#38bdf8', to: '#1e3a8a', label: 'Goa sunset', year: '2024' }), caption: 'Chasing sunsets by the beach', year: '2024' },
    { url: svgPhoto({ emoji: '☕', from: '#f59e0b', to: '#92400e', label: 'Late chai', year: '2023' }), caption: 'Our 2 AM chai confessions', year: '2023' },
    { url: svgPhoto({ emoji: '🎈', from: '#a855f7', to: '#4c1d95', label: 'First trip', year: '2022' }), caption: 'That chaotic weekend trip', year: '2022' },
    { url: svgPhoto({ emoji: '✨', from: '#fb7185', to: '#5b1163', label: 'Always us', year: '2026' }), caption: 'To a hundred more memories', year: '2026' },
  ],
  hi: [
    { url: svgPhoto({ emoji: '🎂', from: '#ff7eb3', to: '#9b1c5a', label: 'केक वाला दिन', year: '2025' }), caption: 'केक काटने से पहले की हँसी', year: '2025' },
    { url: svgPhoto({ emoji: '🌊', from: '#38bdf8', to: '#1e3a8a', label: 'गोवा ट्रिप', year: '2024' }), caption: 'समुद्र किनारे वह शाम', year: '2024' },
    { url: svgPhoto({ emoji: '☕', from: '#f59e0b', to: '#92400e', label: 'रात की चाय', year: '2023' }), caption: 'हमारी देर रात वाली गपशप', year: '2023' },
    { url: svgPhoto({ emoji: '🎈', from: '#a855f7', to: '#4c1d95', label: 'पहला सफ़र', year: '2022' }), caption: 'मस्ती भरा वीकेंड', year: '2022' },
    { url: svgPhoto({ emoji: '✨', from: '#fb7185', to: '#5b1163', label: 'हमेशा साथ', year: '2026' }), caption: 'सौ और यादों के नाम', year: '2026' },
  ],
};

export function getDemoSite(templateId = 'blow-candle', lang = 'en') {
  const tpl = getTemplateById(templateId) || getTemplateById('blow-candle');
  const hi = lang === 'hi';

  const base = {
    slug: `demo-${tpl.id}`,
    occasion: tpl.occasion[0] || 'birthday',
    template: tpl.id,
    language: hi ? 'hi' : 'en',
    palette: 'default',
    musicMood: getTrackForTemplate(tpl.id, 'romantic-piano'),
    recipientName: hi ? 'आरव' : 'Aarav',
    senderName: hi ? 'प्रिया' : 'Priya',
    candleCount: 5,
    revealDate: '',
    photos: DEMO_PHOTOS[hi ? 'hi' : 'en'],
    title: hi ? 'जन्मदिन मुबारक, आरव!' : 'Happy Birthday, Aarav!',
    message: hi
      ? 'तुम्हारी हँसी हर कमरे को रोशन कर देती है।\n\nये सारे साल, वो बेवजह की हँसी, देर रात की चाय और हर मुश्किल में साथ खड़े रहने का शुक्रिया।\n\nयह आने वाला साल तुम्हारी हर ख़ुशी लेकर आए। तुम सच में सबसे ख़ास हो!'
      : 'Ten years of you — ten years of terrible jokes, stolen fries, midnight chai, and that laugh that makes everyone else join in.\n\nThank you for showing up every single time, without fail. May this year bring you everything you have been quietly wishing for.\n\nHere is to a hundred more adventures together.',
    custom: {},
  };

  if (tpl.id === 'runaway-proposal') {
    base.title = hi ? 'सुनो आरव…' : 'Hey Aarav…';
    base.custom = {
      question: hi ? 'क्या तुम हमेशा मेरे साथ रहोगे? 💍' : 'Will you be my Valentine forever? 💘',
      yesText: hi ? 'हाँ, बिल्कुल! ❤️' : 'Yes, forever! ❤️',
      noText: hi ? 'नहीं' : 'No',
    };
  } else if (tpl.id === 'digital-bouquet') {
    base.title = hi ? 'तुम्हारे नाम एक गुलदस्ता' : 'A Bouquet Just For You';
    base.custom = {
      lines: hi
        ? ['तुम्हारी हँसी सबसे खूबसूरत फूल है', 'हर मुश्किल में साथ रहने का शुक्रिया', 'मेरा सबसे प्यारा सुकून हो तुम', 'आज भी और हमेशा तुम्हारा साथ', 'तुम सच में सबसे ख़ास हो!']
        : ['Your laugh is my favorite melody', 'Thank you for every warm hug', 'You make hard days feel lighter', 'Proud of who you are becoming', 'Here is to blooming together!'],
    };
  } else if (tpl.id === 'reasons-why') {
    base.title = hi ? 'तुम क्यों ख़ास हो' : 'Reasons You Are Magic';
    base.custom = {
      lines: hi
        ? ['तुम्हारी मासूम मुस्कान', 'बेवजह की मस्ती और हँसी', 'हमेशा दूसरों के बारे में सोचना', 'रात 2 बजे भी कॉल उठा लेना', 'वो छोटी-छोटी केयरिंग आदतें', 'मेरा सबसे बड़ा सहारा होना']
        : ['Your contagious 2 AM laugh', 'How you remember the tiny details', 'The calm you bring into chaos', 'Your dangerously good taste in chai', 'Always hyping me up fearlessly', 'Simply being 100% yourself'],
    };
  } else if (tpl.id === 'rain-apology') {
    base.title = hi ? 'मुझे दिल से माफ़ कर दो' : "I'm Truly Sorry";
    base.message = hi
      ? 'मेरी गलती थी और मुझे इस बात का दिल से अफ़सोस है। तुम्हारी मुस्कान मेरे लिए दुनिया की हर बहस से बड़ी है। चलो फिर से सब ठीक करें? 🥺'
      : 'I messed up and I truly hate that I hurt you. Your smile means infinitely more to me than pride or being right ever could.\n\nWhenever you are ready, I am right here with your favorite coffee and a huge hug. 🥺';
  } else if (tpl.id === 'loveflix') {
    base.title = hi ? 'हम दोनों: द सीरीज़' : 'THE TWO OF US';
    base.photos = hi
      ? [
          { url: svgPhoto({ emoji: '🌙', from: '#991b1b', to: '#09090b', label: 'पहली मुलाकात', year: '2022' }), caption: 'पहली मुलाकात — पायलट एपिसोड', year: '2022' },
          { url: svgPhoto({ emoji: '🌊', from: '#38bdf8', to: '#1e3a8a', label: 'गोवा शाम', year: '2023' }), caption: 'समुद्र किनारे वह शाम', year: '2023' },
          { url: svgPhoto({ emoji: '☕', from: '#f59e0b', to: '#78350f', label: 'रात की चाय', year: '2024' }), caption: 'हमारी देर रात वाली गपशप', year: '2024' },
          { url: svgPhoto({ emoji: '🎬', from: '#be123c', to: '#18181b', label: 'सबसे प्यारा अध्याय', year: '2025' }), caption: 'जब हर सीन ख़ास बन गया', year: '2025' },
          { url: svgPhoto({ emoji: '✨', from: '#fb7185', to: '#4c0519', label: 'हमेशा साथ', year: '2026' }), caption: 'सीज़न फ़िनाले: हमेशा हम', year: '2026' },
        ]
      : [
          { url: svgPhoto({ emoji: '🌙', from: '#991b1b', to: '#09090b', label: 'Pilot Night', year: '2022' }), caption: 'Pilot: The night we met', year: '2022' },
          { url: svgPhoto({ emoji: '🌊', from: '#38bdf8', to: '#1e3a8a', label: 'Goa Sunset', year: '2023' }), caption: 'Chasing sunsets by the beach', year: '2023' },
          { url: svgPhoto({ emoji: '☕', from: '#f59e0b', to: '#78350f', label: '2 AM Chai', year: '2024' }), caption: 'Our midnight chai confessions', year: '2024' },
          { url: svgPhoto({ emoji: '🎬', from: '#be123c', to: '#18181b', label: 'Plot Twist', year: '2025' }), caption: 'When every scene turned golden', year: '2025' },
          { url: svgPhoto({ emoji: '✨', from: '#fb7185', to: '#4c0519', label: 'Always Us', year: '2026' }), caption: 'Season Finale: Always us', year: '2026' },
        ];
    base.custom = {
      showTitle: hi ? 'हम दोनों: सीज़न 1' : 'OUR STORY • SEASON 1',
      subtitle: hi ? '99% मैच • रोमांस • कॉमेडी • हमेशा' : '99% Match • 2026 • Romantic Comedy • Forever',
    };
  } else if (tpl.id === 'celestial-moon') {
    base.title = hi ? 'उस रात का चाँद' : 'The Moon That Night';
    base.custom = {
      specialDate: '2022-02-14',
      subtitle: hi ? 'जब हमारी कहानी शुरू हुई' : 'Since the day our stars aligned',
    };
  } else if (tpl.id === 'photo-jigsaw') {
    base.title = hi ? 'हमारी याद सुलझाओ' : 'Unlock Our Memory';
  } else if (tpl.id === 'friendship-contract') {
    base.title = hi ? 'पक्की दोस्ती का कॉन्ट्रैक्ट' : 'Official Bond Contract';
    base.custom = {
      lines: hi
        ? ['फ़्राइज़ और मैगी हमेशा शेयर करेंगे', 'गुस्सा 10 मिनट से ज़्यादा नहीं रहेगा', 'हर साल एक ट्रिप पक्का करेंगे', 'बुरे दिनों में बिना पूछे साथ खड़े रहेंगे']
        : ['Never steal the last slice without asking', 'Reply to voice notes within 24 hours', 'One unforgettable trip together every year', 'Always cheer loudest for each other’s wins'],
    };
  } else if (tpl.id === 'our-wrapped') {
    base.title = hi ? 'हमारा साल: रैप्ड' : 'OUR STORY WRAPPED';
    base.custom = {
      stats: hi
        ? [
            { label: 'साथ बिताए दिन', score: '1,095+' },
            { label: 'मस्ती और हँसी', score: '∞' },
            { label: 'अंदरूनी जोक्स', score: '427' },
            { label: 'टॉप वाइब', score: 'Soulmates ✨' },
          ]
        : [
            { label: 'Days Knowing You', score: '1,095+' },
            { label: 'Shared Laughs', score: '∞' },
            { label: 'Inside Jokes', score: '427' },
            { label: 'Top Vibe', score: '100% Magic ✨' },
          ],
    };
  } else if (tpl.id === 'jar-of-firsts') {
    base.title = hi ? 'यादों का जादुई जार' : 'Our Jar of Moments';
    base.custom = {
      lines: hi
        ? ['पहली बारिश वाली चाय ☕', 'सबसे लंबी फ़ोन कॉल 📞', 'बेस्ट वेकेशन फोटो 🌊', 'वो आधी रात वाला मज़ाक 😂']
        : ['First rainy-day chai together ☕', 'Our 4-hour midnight call 📞', 'That unforgettable sunset road trip 🌊', 'Laughing until our cheeks hurt 😂'],
    };
  } else if (tpl.id === 'neon-arcade') {
    base.title = hi ? 'लेवल अनलॉक!' : 'LEVEL UNLOCKED!';
    base.custom = {
      stats: hi
        ? [{ label: 'प्यार मीटर', score: '999%' }, { label: 'दोस्ती', score: 'MAX' }]
        : [{ label: 'LOVE METER', score: '999%' }, { label: 'VIBE SCORE', score: 'S+ TIER' }],
    };
  } else if (tpl.id === 'roast') {
    base.title = hi ? 'सालाना परफॉर्मेंस रिव्यू' : 'Annual Human Review';
    base.custom = {
      lines: hi
        ? ['समय पर पहुँचने का रिकॉर्ड: साल में 1 बार।', 'फ़ोन साइलेंट पर रखकर 47 कॉल मिस करना: 10/10।', '"5 मिनट में निकल रहा हूँ" मतलब अभी तैयार भी नहीं हुए।', 'पर दिल सोने का है — इसके बिना मज़ा अधूरा है।']
        : ['On-time streak: 1 out of 365 days. Historic.', 'Text reply SLA: 3–5 business days.', '"Leaving in 5 mins" actually means just woke up.', 'Actual value as a human: completely priceless.'],
      stats: hi
        ? [{ label: 'वफ़ादारी', score: '10/10' }, { label: 'पाबंदी', score: '2/10' }, { label: 'ड्रामा', score: '9.5/10' }]
        : [{ label: 'Loyalty', score: '10/10' }, { label: 'Punctuality', score: '2/10' }, { label: 'Drama', score: '9.8/10' }],
    };
  } else if (tpl.id === 'fortune-card') {
    base.title = hi ? 'आपके 3 भाग्य कार्ड' : 'Three Fortunes for Your Year';
    base.custom = {
      lines: hi
        ? ['एक अचानक सफ़र आपका सबसे अच्छा फैसला बनेगा।', 'जिन सपनों पर मेहनत कर रहे हैं, वे पूरे होंगे।', 'आपकी हँसी सबके लिए रोशनी बनेगी।']
        : ['An unplanned journey becomes your favorite story.', 'Everything you quietly worked toward blooms.', 'Unforgettable laughter finds you every week.'],
    };
  } else if (tpl.id === 'puzzle-path') {
    base.title = hi ? 'गुप्त वॉल्ट खोलें' : 'Unlock the Secret Vault';
    base.custom = {
      riddleQuestion: hi ? 'हम दोनों की पसंदीदा देर रात वाली चीज़?' : 'What is our favorite 2 AM craving together?',
      riddleAnswer: 'chai',
      riddleHint: hi ? 'गरमा-गरम कप ☕ (लिखें: chai)' : 'A hot cup of comfort ☕ (type: chai)',
    };
  } else if (tpl.id === 'letter') {
    base.title = hi ? 'तुम्हारे नाम एक खत' : 'A Letter for You';
    base.custom = { sealText: hi ? 'प्यार' : 'LOVE', closingLine: hi ? 'हमेशा तुम्हारा अपना,' : 'Always in your corner,' };
  } else if (tpl.id === 'pop-balloons') {
    base.custom = {
      lines: hi
        ? ['सबसे प्यारी मुस्कान', 'वो बारिश वाली शाम', 'सच्ची दोस्ती की मिसाल', 'हर पल शुक्रिया', 'हमेशा खुश रहो!']
        : ['My favorite partner in crime', 'That rainy evening walk', 'Your unstoppable kindness', 'Infinite late-night laughs', 'Forever cheering for you!'],
    };
  } else if (tpl.id === 'mystery-box') {
    base.title = hi ? 'एक रहस्यमयी तोहफ़ा' : 'A Surprise Inside';
    base.custom = {
      lines: hi
        ? ['सरप्राइज़ #1: आज की ट्रीट मेरी तरफ़ से! 🍕', 'सरप्राइज़ #2: प्यारी फोटो यादें नीचे हैं 📸', 'अंतिम सरप्राइज़: तुम्हारा ख़ास संदेश तैयार है 💝']
        : ['Clue #1: Dinner & dessert are on me! 🍕', 'Clue #2: Favorite memories unlocked below 📸', 'Grand Reveal: Your real wish is inside 💝'],
    };
  } else if (tpl.id === 'cinematic-trailer') {
    base.title = hi ? 'द आरव स्टोरी' : 'THE AARAV STORY';
    base.custom = {
      lines: hi ? ['हर हँसी से भरी शुरुआत', 'हर सफ़र की यादगार शाम', 'सबसे खूबसूरत अध्याय अभी बाकी है'] : ['Every unforgettable laugh', 'Every wild detour we took', 'And the very best chapter begins now'],
    };
  } else if (tpl.id === 'countdown-reveal') {
    base.title = hi ? 'जश्न का काउंटडाउन' : 'The Big Moment';
    base.custom = { eventLabel: hi ? 'आपका ख़ास पल' : 'YOUR SPECIAL MOMENT' };
  } else if (tpl.id === 'guestbook') {
    base.title = hi ? 'आरव की विश वॉल' : "Aarav's Wish Wall";
  } else if (tpl.id === 'balloon-release') {
    base.title = hi ? 'एक विश आकाश में छोड़ें' : 'Release a Wish Into the Sky';
  } else if (tpl.id === 'diwali-diyas') {
    base.occasion = 'festivals';
    base.musicMood = 'festive-dhol';
    base.title = hi ? 'शुभ दीपावली, आरव!' : 'Happy Diwali, Aarav!';
    base.senderName = hi ? 'परिवार' : 'Family';
    base.message = hi
      ? 'दीयों की रौशनी, रंगोली के रंग और अपनों का प्यार — यह दीपावली आपके घर ख़ुशियाँ, सेहत और समृद्धि लेकर आए। शुभ दीपावली! 🪔'
      : 'May every diya glow brighter than yesterday, filling your home with warmth, peace, prosperity, and endless laughter. Happy Diwali to you and your loved ones! 🪔✨';
    base.photos = [
      { url: '/assets/images/templates/diwali-diyas.webp', caption: hi ? 'रोशन आँगन' : 'The Courtyard of Lights', year: '2026' },
      { url: '/assets/images/templates/balloon-release.webp', caption: hi ? 'आकाश लालटेन' : 'Sky Lantern Wishes', year: '2026' },
      { url: '/assets/images/templates/countdown-reveal.webp', caption: hi ? 'जश्न की रात' : 'Festive Fireworks', year: '2026' },
    ];
  } else if (tpl.id === 'karwa-chauth-moon') {
    base.occasion = 'festivals';
    base.musicMood = 'sitar-ambient';
    base.title = hi ? 'चाँद की रोशनी में, आरव' : 'Under the Moon, Aarav';
    base.photos = [
      { url: '/assets/images/templates/karwa-chauth.webp', caption: hi ? 'चाँद और छलनी' : 'Sighting the Moon Together', year: '2026' },
      { url: '/assets/images/templates/digital-bouquet.webp', caption: hi ? 'प्यार के फूल' : 'Blooms & Sacred Vows', year: '2026' },
      { url: '/assets/images/templates/celestial-moon.webp', caption: hi ? 'हमारा चाँद' : 'Always Under One Sky', year: '2026' },
    ];
  } else if (tpl.id === 'rakhi-bond') {
    base.occasion = 'siblings';
    base.musicMood = 'celebratory-pop';
    base.title = hi ? 'हैप्पी राखी, आरव!' : 'Happy Rakhi, Aarav!';
    base.custom = { subtitle: hi ? '₹501 शगुन + एक डिनर ट्रीट!' : 'Redeem for ₹501 Shagun + Dinner Treat!' };
    base.photos = [
      { url: '/assets/images/templates/rakhi-bond.webp', caption: hi ? 'पवित्र बंधन' : 'Forever Partners in Crime', year: '2026' },
      { url: '/assets/images/templates/memory-lane.webp', caption: hi ? 'बचपन की यादें' : 'Childhood Memories', year: '2025' },
    ];
  } else if (tpl.id === 'shaadi-invite') {
    base.occasion = 'wedding';
    base.musicMood = 'shehnai-wedding';
    base.title = hi ? 'आरव और प्रिया का शुभ विवाह' : 'Celebrating Aarav & Priya';
    base.custom = { specialDate: 'February 14, 2027 · Udaipur', venueMapUrl: 'https://maps.google.com/?q=Udaipur+Rajasthan' };
    base.photos = [
      { url: '/assets/images/templates/shaadi-invite.webp', caption: hi ? 'शुभ आमंत्रण' : 'The Royal Celebration', year: '2027' },
      { url: '/assets/images/templates/digital-bouquet.webp', caption: hi ? 'वरमाला' : 'Floral Blessings', year: '2027' },
      { url: '/assets/images/templates/letter.webp', caption: hi ? 'स्नेह निमंत्रण' : 'With Family Blessings', year: '2027' },
    ];
  } else if (tpl.id === 'holi-splash') {
    base.occasion = 'festivals';
    base.musicMood = 'festive-dhol';
    base.title = hi ? 'होली है! मुबारक आरव' : 'Happy Holi, Aarav!';
    base.photos = [
      { url: '/assets/images/templates/holi-splash.webp', caption: hi ? 'रंगों की बौछार' : 'Splash of Joy', year: '2026' },
    ];
  } else if (tpl.id === 'our-edition') {
    base.occasion = 'anniversary';
    base.musicMood = 'dreamy-orchestral';
    base.title = hi ? 'आरव: द स्पेशल इश्यू' : 'THE AARAV ISSUE';
    base.photos = [
      { url: '/assets/images/templates/our-edition.webp', caption: hi ? 'कवर स्टोरी' : 'Cover Story', year: '2026' },
      { url: '/assets/images/templates/digital-bouquet.webp', caption: hi ? 'प्यार भरा गुलदस्ता' : 'A Quiet Bloom', year: '2025' },
      { url: '/assets/images/templates/loveflix.webp', caption: hi ? 'सिनेमा की शाम' : 'Premiere Night', year: '2024' },
      { url: '/assets/images/templates/celestial-moon.webp', caption: hi ? 'तारों के नीचे' : 'Under the Stars', year: '2023' },
      { url: '/assets/images/templates/letter.webp', caption: hi ? 'अंतिम पन्ना' : 'Closing Note', year: '2026' },
    ];
  } else if (tpl.id === 'open-when') {
    base.occasion = 'miss-you';
    base.musicMood = 'bansuri-flute';
    base.title = hi ? 'जब भी याद आए, खोलना' : 'Open When… For Aarav';
    base.photos = [
      { url: '/assets/images/templates/open-when.webp', caption: hi ? 'सीलबंद लिफ़ाफ़े' : 'Sealed With Love', year: '2026' },
      { url: '/assets/images/templates/digital-bouquet.webp', caption: hi ? 'जब याद आए' : 'When You Miss Me', year: '2026' },
      { url: '/assets/images/templates/rain-apology.webp', caption: hi ? 'जब दिन कठिन हो' : 'After a Hard Day', year: '2026' },
      { url: '/assets/images/templates/celestial-moon.webp', caption: hi ? 'जब हौसला चाहिए' : 'When You Need Belief', year: '2026' },
    ];
  } else if (tpl.id === 'museum-of-us') {
    base.title = hi ? 'हमारा 3D म्यूज़ियम' : 'The Museum of Us';
    base.photos = [
      { url: '/assets/images/templates/museum-of-us.webp', caption: hi ? 'प्रदर्शनी कक्ष ०१' : 'The Night We First Met', year: '2022' },
      { url: '/assets/images/templates/celestial-moon.webp', caption: hi ? 'उस रात का चाँद' : 'Under the Same Moon', year: '2023' },
      { url: '/assets/images/templates/digital-bouquet.webp', caption: hi ? 'बिना वजह के फूल' : 'Just-Because Flowers', year: '2024' },
      { url: '/assets/images/templates/memory-lane.webp', caption: hi ? 'हमारी यादों की गली' : 'Golden Hour Keepsakes', year: '2025' },
    ];
  } else if (tpl.id === 'darkroom-pact') {
    base.occasion = 'anniversary';
    base.musicMood = 'candlelight-guitar';
    base.title = hi ? 'डार्करूम यादें और वादा' : 'Darkroom & Promise Pact';
    base.photos = [
      { url: '/assets/images/templates/darkroom-pact.webp', caption: hi ? 'अँधेरे कमरे से उभरी याद' : 'Safelight Memory #1', year: '2024' },
      { url: '/assets/images/templates/memory-lane.webp', caption: hi ? 'सुनहरी शाम' : 'Golden Hour Print', year: '2025' },
      { url: '/assets/images/templates/digital-bouquet.webp', caption: hi ? 'हमेशा का साथ' : 'Pressed Forever', year: '2026' },
      { url: '/assets/images/templates/celestial-moon.webp', caption: hi ? 'एक ही आसमान' : 'Under the Same Sky', year: '2026' },
    ];
  } else if (tpl.id === 'coupon-deck') {
    base.occasion = 'birthday';
    base.musicMood = 'celebratory-pop';
    base.title = hi ? 'आरव के लिए VIP कूपन' : 'VIP Voucher Pack for Aarav';
    base.photos = [
      { url: '/assets/images/templates/coupon-deck.webp', caption: hi ? 'गोल्डन वाउचर' : 'Valid Forever', year: '2026' },
    ];
  } else if (tpl.id === 'dussehra-victory') {
    base.occasion = 'festivals';
    base.musicMood = 'temple-bells';
    base.title = hi ? 'शुभ दशहरा, आरव!' : 'Happy Dussehra, Aarav!';
    base.photos = [
      { url: '/assets/images/templates/dussehra-victory.webp', caption: hi ? 'विजय का प्रकाश' : 'Triumph of Light', year: '2026' },
      { url: '/assets/images/templates/diwali-diyas.webp', caption: hi ? 'शुभ दीये' : 'Festive Glow', year: '2026' },
    ];
  } else if (tpl.id === 'makar-sankranti') {
    base.occasion = 'festivals';
    base.musicMood = 'festive-dhol';
    base.title = hi ? 'शुभ मकर संक्रांति, आरव!' : 'Happy Makar Sankranti, Aarav!';
    base.message = hi
      ? 'पतंग की तरह आपके सपने ऊँचे आसमान को छुएँ और तिल-गुड़ जैसी मिठास हमेशा जीवन में बनी रहे। काई पो चे! 🪁✨'
      : 'May your dreams soar higher than the brightest kite in the January sky, and may every season bring warmth, laughter, and sweet til-gul moments. Kai Po Che! 🪁✨';
    base.photos = [
      { url: '/assets/images/templates/makar-sankranti.webp', caption: hi ? 'पतंग और उत्तरायण' : 'Golden Sky & Patang', year: '2027' },
      { url: '/assets/images/templates/balloon-release.webp', caption: hi ? 'उम्मीदों के लालटेन' : 'Sky Lantern Wishes', year: '2027' },
    ];
  } else if (tpl.id === 'valentines-week') {
    base.occasion = 'valentines';
    base.musicMood = 'romantic-piano';
    base.title = hi ? 'आरव के लिए वैलेंटाइन वीक' : "7 Days of Love for Aarav";
    base.message = hi
      ? 'रोज़ डे से लेकर वैलेंटाइन डे तक — मेरी हर सुबह और हर ख़ामोश मुस्कान की सबसे प्यारी वजह तुम हो। हमेशा तुम्हारी। 💘'
      : 'From the first red rose to every quiet promise after midnight — you turned ordinary weeks into my favorite love story. Always yours. 💘';
    base.photos = [
      { url: '/assets/images/templates/valentines-week.webp', caption: hi ? '8 मखमली लिफ़ाफ़े' : 'Rose to Valentine’s Day', year: '2027' },
      { url: '/assets/images/templates/digital-bouquet.webp', caption: hi ? 'रोज़ डे' : 'Rose Day Blooms', year: '2027' },
      { url: '/assets/images/templates/celestial-moon.webp', caption: hi ? 'प्रॉमिस डे' : 'Promise Under the Stars', year: '2027' },
      { url: '/assets/images/templates/loveflix.webp', caption: hi ? 'मूवी नाइट' : 'Our Favourite Series', year: '2027' },
    ];
  } else if (tpl.id === 'parents-tribune') {
    base.occasion = 'mothers-day';
    base.musicMood = 'bansuri-flute';
    base.recipientName = hi ? 'माँ और पापा' : 'Maa & Papa';
    base.title = hi ? 'ब्रेकिंग न्यूज़: माँ-पापा घोषित हुए दुनिया के सर्वश्रेष्ठ अभिभावक' : "Breaking News: Maa & Papa Crowned World’s Greatest";
    base.message = hi
      ? 'बिना किसी शोर के आपने हमें उड़ना सिखाया और हर बार गिरने पर चुपचाप सँभाला। आज का पूरा अख़बार सिर्फ़ आपका दिल से शुक्रिया अदा करने के लिए छपा है।'
      : 'You carried the heaviest days quietly so we could always feel safe, seen, and endlessly loved. Today’s entire front page exists for one reason: to say thank you for every single thing you do.';
    base.photos = [
      { url: '/assets/images/templates/parents-tribune.webp', caption: hi ? 'घर की नींव और सबसे बड़ी ताक़त' : 'The pillar & warmth of our home', year: '2027' },
      { url: '/assets/images/templates/memory-lane.webp', caption: hi ? 'अनमोल पारिवारिक यादें' : 'Golden family keepsakes', year: '2026' },
    ];
  } else if (tpl.id === 'shagun-lifafa') {
    base.occasion = 'festivals';
    base.musicMood = 'temple-bells';
    base.title = hi ? 'आरव के लिए शुभ शगुन' : 'A Shagun Lifafa for Aarav';
    base.message = hi
      ? 'शुभ अवसर पर ढेर सारा प्यार, सुख-समृद्धि और सफलता का आशीर्वाद! हमेशा खुश रहो और तरक्की करते रहो। 🧧✨'
      : 'May this auspicious envelope bring endless warmth, good fortune, laughter, and success in every new chapter ahead. With all our blessings! 🧧✨';
    base.custom = { subtitle: hi ? '₹501 शगुन वाउचर (वैकल्पिक UPI)' : '₹501 Shagun Promise (Optional UPI)', upiAmount: '501' };
    base.photos = [
      { url: '/assets/images/templates/shagun-lifafa.webp', caption: hi ? 'शुभ शगुन लिफ़ाफ़ा' : 'Auspicious Royal Lifafa', year: '2027' },
    ];
  } else if (tpl.id === 'cake-slice') {
    base.occasion = 'birthday';
    base.musicMood = 'birthday-sparkle';
    base.title = hi ? 'केक काटो, आरव!' : 'Cut Your Cake, Aarav!';
    base.photos = [
      { url: '/assets/images/templates/cake-slice.webp', caption: hi ? 'पहला स्लाइस तुम्हारा!' : 'First Slice Is Yours!', year: '2027' },
      { url: '/assets/images/templates/blow-candle.webp', caption: hi ? 'दुआ माँगो' : 'Make a Wish', year: '2027' },
    ];
  } else if (tpl.id === 'heart-catch') {
    base.occasion = 'valentines';
    base.musicMood = 'romantic-piano';
    base.title = hi ? 'आरव के लिए 8 दिल' : 'Catch 8 Hearts, Aarav!';
    base.photos = [
      { url: '/assets/images/templates/heart-catch.webp', caption: hi ? 'सच्चा प्यार अनलॉक' : 'Hearts Unlocked', year: '2027' },
      { url: '/assets/images/templates/valentines-week.webp', caption: hi ? 'ख़ास यादें' : 'Our Special Week', year: '2027' },
    ];
  }

  return base;
}

export const demoSite = getDemoSite('blow-candle', 'en');
export default demoSite;
