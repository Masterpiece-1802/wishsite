/**
 * Step 23 — public/assets/js/pages/demo.js
 * Bilingual offline demo datasets for ALL 12 WishSite templates (/e/demo and /e/demo-<id>).
 */

import { getTemplateById } from '/assets/js/lib/registry.js';

export function svgPhoto({ emoji, from, to, label, year = '' }) {
  const safeLabel = String(label || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const yearBadge = year
    ? `<rect x="310" y="130" width="180" height="58" rx="29" fill="rgba(255,255,255,0.22)"/>` +
      `<text x="400" y="168" font-size="30" fill="#fff" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="700">${year}</text>`
    : '';
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000">',
    '<defs>',
    '<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">',
    `<stop offset="0%" stop-color="${from}"/>`,
    `<stop offset="100%" stop-color="${to}"/>`,
    '</linearGradient>',
    '</defs>',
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
  const isHi = lang === 'hi';

  const base = {
    slug: `demo-${tpl.id}`,
    occasion: tpl.occasion[0] || 'birthday',
    template: tpl.id,
    language: isHi ? 'hi' : 'en',
    recipientName: isHi ? 'आरव' : 'Aarav',
    senderName: isHi ? 'प्रिया' : 'Priya',
    candleCount: 5,
    revealDate: '',
    photos: DEMO_PHOTOS[isHi ? 'hi' : 'en'],
    title: isHi ? 'जन्मदिन मुबारक, आरव!' : 'Happy Birthday, Aarav!',
    message: isHi
      ? 'तुम्हारी हँसी हर कमरे को रोशन कर देती है।\n\nये सारे साल, वो बेवजह की हँसी, देर रात की चाय और हर मुश्किल में साथ खड़े रहने का शुक्रिया।\n\nयह आने वाला साल तुम्हारी हर ख़ुशी लेकर आए। तुम सच में सबसे ख़ास हो!'
      : 'Ten years of you — ten years of terrible jokes, stolen fries, midnight chai, and that laugh that makes everyone else join in.\n\nThank you for showing up every single time, without fail. May this year bring you everything you have been quietly wishing for.\n\nHere is to a hundred more adventures together.',
    custom: {},
  };

  if (tpl.id === 'roast') {
    base.title = isHi ? 'सालाना परफॉर्मेंस रिव्यू' : 'Annual Human Review';
    base.custom = {
      lines: isHi
        ? [
            'समय पर पहुँचने का रिकॉर्ड: साल में पूरे 1 बार।',
            'फ़ोन साइलेंट पर रखकर 47 मिस कॉल मिस करना: 10/10।',
            '"5 मिनट में निकल रहा हूँ" का मतलब: अभी नहाया भी नहीं है।',
            'पर दिल सोने का है — इसके बिना ज़िंदगी बिल्कुल बोरिंग होती।',
          ]
        : [
            'On-time arrival streak: 1 out of 365 days. Historic.',
            'Text reply SLA: 3–5 business days (unless gossip is involved).',
            '"Leaving in 5 mins" actually means "just unlocked the bathroom".',
            'Actual value as a human being: priceless. We would never trade you.',
          ],
      stats: isHi
        ? [
            { label: 'वफ़ादारी', score: '10/10' },
            { label: 'समय की पाबंदी', score: '2/10' },
            { label: 'ड्रामा लेवल', score: '9.5/10' },
          ]
        : [
            { label: 'Loyalty', score: '10/10' },
            { label: 'Punctuality', score: '2/10' },
            { label: 'Main Character Energy', score: '9.8/10' },
          ],
    };
  } else if (tpl.id === 'fortune-card') {
    base.title = isHi ? 'आपके नाम के 3 भाग्य कार्ड' : 'Three Fortunes for Your Year';
    base.custom = {
      lines: isHi
        ? [
            'इस साल एक अचानक सफ़र आपका सबसे अच्छा फैसला बनेगा।',
            'जिन सपनों के लिए आप चुपचाप मेहनत कर रहे हैं, वे पूरे होंगे।',
            'आपकी हँसी और ऊर्जा हमेशा अपनों के लिए रोशनी बनेगी।',
          ]
        : [
            'An unplanned journey this year becomes your favorite story.',
            'Everything you have quietly worked toward finally blooms.',
            'Unforgettable laughter finds you on the most ordinary Tuesdays.',
          ],
    };
  } else if (tpl.id === 'puzzle-path') {
    base.title = isHi ? 'गुप्त वॉल्ट खोलें' : 'Unlock the Secret Vault';
    base.custom = {
      riddleQuestion: isHi
        ? 'हम दोनों की सबसे पसंदीदा देर रात वाली चीज़ क्या है?'
        : 'What is our favorite 2 AM craving together?',
      riddleAnswer: isHi ? 'chai' : 'chai',
      riddleHint: isHi ? 'गरमा-गरम कप ☕ (लिखें: chai)' : 'A hot cup of comfort ☕ (type: chai)',
    };
  } else if (tpl.id === 'letter') {
    base.title = isHi ? 'तुम्हारे नाम एक खत' : 'A Letter for You';
    base.custom = {
      sealText: isHi ? 'प्यार' : 'LOVE',
      closingLine: isHi ? 'हमेशा तुम्हारा अपना,' : 'Always in your corner,',
    };
  } else if (tpl.id === 'pop-balloons') {
    base.custom = {
      lines: isHi
        ? ['तुम मेरी सबसे अच्छी याद हो', 'वो बारिश वाली शाम याद है?', 'तुम्हारी मुस्कान सबसे प्यारी है', 'हर पल शुक्रिया', 'हमेशा खुश रहो!']
        : ['My favorite partner in crime', 'That rainy evening walk', 'Your unstoppable kindness', 'Infinite late-night laughs', 'Forever cheering for you!'],
    };
  } else if (tpl.id === 'mystery-box') {
    base.title = isHi ? 'एक रहस्यमयी तोहफ़ा' : 'A Surprise Inside';
    base.custom = {
      lines: isHi
        ? ['सरप्राइज़ #1: आज की सारी ट्रीट मेरी तरफ़ से! 🍕', 'सरप्राइज़ #2: तुम्हारी सबसे प्यारी फोटो यादें नीचे हैं 📸', 'अंतिम सरप्राइज़: तुम्हारा ख़ास संदेश तैयार है 💝']
        : ['Clue #1: Dinner & dessert are officially on me! 🍕', 'Clue #2: Five favorite memories unlocked below 📸', 'Grand Reveal: Your real wish is inside the box 💝'],
    };
  } else if (tpl.id === 'cinematic-trailer') {
    base.title = isHi ? 'द आरव स्टोरी' : 'THE AARAV STORY';
    base.custom = {
      subtitle: isHi ? 'प्यार और यादों की एक ख़ास फ़िल्म' : 'A limited-edition celebration',
      lines: isHi
        ? ['हर हँसी से भरी शुरुआत', 'हर सफ़र की यादगार शाम', 'और सबसे खूबसूरत अध्याय अभी बाकी है']
        : ['Every unforgettable laugh', 'Every wild detour we took', 'And the very best chapter begins now'],
    };
  } else if (tpl.id === 'countdown-reveal') {
    base.title = isHi ? 'जश्न का काउंटडाउन' : 'The Big Moment';
    base.custom = {
      eventLabel: isHi ? 'आपका ख़ास पल' : 'YOUR SPECIAL MOMENT',
    };
  } else if (tpl.id === 'guestbook') {
    base.title = isHi ? 'आरव की विश वॉल' : "Aarav's Wish Wall";
    base.custom = {
      subtitle: isHi ? 'नीचे अपनी शुभकामना लिखें और बोर्ड पर जोड़ें!' : 'Leave a wish below to pin it onto the wall forever!',
    };
  } else if (tpl.id === 'balloon-release') {
    base.title = isHi ? 'एक विश आकाश में छोड़ें' : 'Release a Wish Into the Sky';
  }

  return base;
}

export const demoSite = getDemoSite('blow-candle', 'en');
export default demoSite;
