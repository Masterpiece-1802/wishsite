/**
 * WishSite v10 — public/assets/js/core/page-i18n.js
 * Translates secondary pages (/pricing, /faq, /about, /contact, /privacy, /terms, /refund, /shipping, /thanks)
 * live whenever the user clicks EN ↔ हिं in the universal navbar.
 */

const PAGE_COPY = {
  '/pricing': {
    '.hv-head .ws-eyebrow': ['Chapter-Based One-Time Pricing', 'अध्याय के अनुसार एकमुश्त कीमत'],
    '.hv-head h1': ['More chapters. <em>Bigger story.</em>', 'ज़्यादा अध्याय। <em>बड़ी और ख़ास कहानी।</em>'],
    '.hv-head p': [
      'No subscriptions, no expiry. Use New Year code <strong>NY2027</strong> for <strong>20% OFF</strong> — or spin the gift wheel on the homepage for a surprise bonus!',
      'कोई सब्सक्रिप्शन नहीं, कोई एक्सपायरी नहीं। <strong>NY2027</strong> कोड से <strong>20% छूट</strong> पाएँ — या होमपेज पर स्पिन व्हील घुमाएँ!',
    ],
  },
  '/faq': {
    '.hv-head .ws-eyebrow': ['Help Center', 'सहायता केंद्र'],
    '.hv-head h1': ['Frequently asked <em>questions</em>', 'अक्सर पूछे जाने वाले <em>सवाल</em>'],
    '.hv-head p': [
      'Everything you need to know about WishSite multi-chapter celebration stories.',
      'WishSite मल्टी-चैप्टर इंटरैक्टिव कहानियों के बारे में आपके हर सवाल का जवाब।',
    ],
  },
  '/about': {
    '.page-header h1': ['About WishSite', 'WishSite के बारे में'],
    '.page-header p': ['A new way to celebrate with your important ones.', 'अपने ख़ास लोगों के साथ जश्न मनाने का एक नया तरीका।'],
  },
  '/contact': {
    '.page-header h1': ['Contact Us', 'संपर्क करें'],
    '.page-header p': [
      'Fast support for payments, receipts, live wish edits, and refund questions.',
      'पेमेंट, रसीद, विश बदलाव या रिफ़ंड से जुड़े किसी भी सवाल के लिए त्वरित सहायता।',
    ],
  },
  '/privacy': {
    '.page-header h1': ['Privacy Policy', 'गोपनीयता नीति'],
    '.page-header p': ['Last updated: December 2026', 'अंतिम अपडेट: दिसंबर 2026'],
  },
  '/terms': {
    '.page-header h1': ['Terms & Conditions', 'नियम व शर्तें'],
    '.page-header p': ['Last updated: December 2026', 'अंतिम अपडेट: दिसंबर 2026'],
  },
  '/refund': {
    '.page-header h1': ['Refund & Cancellation Policy', 'रिफ़ंड व रद्दीकरण नीति'],
    '.page-header p': ['Last updated: December 2026', 'अंतिम अपडेट: दिसंबर 2026'],
  },
  '/shipping': {
    '.page-header h1': ['Shipping & Digital Delivery Policy', 'शिपिंग व डिजिटल डिलीवरी नीति'],
    '.page-header p': ['100% digital product — zero physical shipping required.', '100% डिजिटल सेवा — कोई फ़िज़िकल शिपिंग नहीं।'],
  },
  '/thanks': {
    '#thanks-error h1': ['Hmm, something’s missing.', 'अरे, कुछ जानकारी अधूरी है।'],
    '#thanks-error a.btn': ['Go to WishSite', 'WishSite पर जाएँ'],
  },
};

export function applySecondaryPageLang(lang) {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const hi = lang === 'hi';
  const rules = PAGE_COPY[path];
  if (rules) {
    Object.entries(rules).forEach(([sel, [enHtml, hiHtml]]) => {
      const el = document.querySelector(sel);
      if (el) el.innerHTML = hi ? hiHtml : enHtml;
    });
  }
  // Wire aria-expanded on FAQ <details> summaries for screen readers
  document.querySelectorAll('details').forEach((d) => {
    const s = d.querySelector('summary');
    if (s && !s.dataset.ariaWired) {
      s.dataset.ariaWired = '1';
      s.setAttribute('aria-expanded', d.open ? 'true' : 'false');
      d.addEventListener('toggle', () => s.setAttribute('aria-expanded', d.open ? 'true' : 'false'));
    }
  });
}
