/**
 * Step 18 — public/assets/js/pages/demo.js
 * Mock site data for demo mode: /e/demo  (or /e/<anything>?demo=1)
 * Photos are generated as inline SVG data URIs so the demo works 100% offline.
 */

function svgPhoto({ emoji, from, to, label }) {
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000">',
    '<defs>',
    `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">`,
    `<stop offset="0%" stop-color="${from}"/>`,
    `<stop offset="100%" stop-color="${to}"/>`,
    '</linearGradient>',
    '</defs>',
    '<rect width="800" height="1000" fill="url(#g)"/>',
    '<circle cx="640" cy="200" r="120" fill="rgba(255,255,255,0.18)"/>',
    '<circle cx="160" cy="820" r="150" fill="rgba(255,255,255,0.12)"/>',
    `<text x="400" y="520" font-size="220" text-anchor="middle" dominant-baseline="middle">${emoji}</text>`,
    `<text x="400" y="720" font-size="46" fill="rgba(255,255,255,0.9)" text-anchor="middle" `,
    'font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif" font-weight="700">',
    `${label}</text>`,
    '</svg>',
  ].join('');

  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

const demoSite = {
  slug: 'demo',
  occasion: 'birthday',
  template: 'blow-candle',
  theme: 'blow-candle',
  language: 'en',
  recipientName: 'Aarav',
  senderName: 'Priya',
  title: 'Happy Birthday, Aarav!',
  candleCount: 5,
  message:
    'Happy birthday, Aarav! 🎂\n\n' +
    'Ten years of you — ten years of terrible jokes, shared snacks, and that laugh ' +
    'that makes absolutely everyone in the room join in.\n\n' +
    'I hope this year gives you every single thing you have been quietly hoping for. ' +
    'Blow out the candles, make the wish, and know that someone is always cheering for you.\n\n' +
    'Have the best day.',
  photos: [
    {
      url: svgPhoto({ emoji: '🎂', from: '#ff9ec3', to: '#c9427a', label: 'The cake' }),
      caption: 'The cake (before we attacked it)',
    },
    {
      url: svgPhoto({ emoji: '🎈', from: '#ffd97f', to: '#ff9d2e', label: 'Balloons' }),
      caption: 'Balloons everywhere',
    },
    {
      url: svgPhoto({ emoji: '🌊', from: '#7cc7ff', to: '#2b6bd6', label: 'That trip' }),
      caption: 'That trip we still talk about',
    },
    {
      url: svgPhoto({ emoji: '🧸', from: '#c9a6ff', to: '#6a3fd1', label: 'Little you' }),
      caption: 'Little you, still very much you',
    },
  ],
};

export default demoSite;
export { demoSite, svgPhoto };