/**
 * WishSite v10 — public/assets/js/themes/coupon-deck.js
 * Template 33: Redeemable Date / Shagun Coupon Deck — perforated gold vouchers that flip & redeem!
 */

export function render(stage, site, api) {
  const { fx } = api;
  const hi = api.lang === 'hi';
  const defaultCoupons = hi
    ? [
        { title: 'कॉफ़ी / आइसक्रीम डेट मेरी तरफ़ से', detail: 'जब भी मन हो — नो सवाल, नो एक्सक्यूज़!' },
        { title: 'मूवी + स्नैक्स पिक करने का हक़', detail: 'तुम्हारी पसंद की फ़िल्म, मेरी तरफ़ से पॉपकॉर्न!' },
        { title: 'लड़ाई में पहले "सॉरी" कार्ड', detail: 'एक बार इस्तेमाल करें — बिना किसी बहस के माफ़ी।' },
        { title: '₹501 / सरप्राइज़ ट्रीट शगुन', detail: 'कभी भी कैश या गिफ़्ट के रूप में भुनाएँ!' },
      ]
    : [
        { title: 'Midnight Coffee / Ice Cream Run', detail: 'Redeemable anytime — zero excuses allowed!' },
        { title: 'Movie Night Director’s Pass', detail: 'You pick the film & snacks; I handle the rest.' },
        { title: 'One Free "I Was Wrong" Card', detail: 'Instant peace treaty after any silly argument.' },
        { title: 'Surprise Treat / Shagun Pass', detail: 'Good for one dinner, bouquet, or spontaneous drive!' },
      ];

  const customLines = Array.isArray(site.custom && site.custom.lines) ? site.custom.lines : [];
  const coupons = (Array.isArray(site.custom && site.custom.coupons) && site.custom.coupons.length)
    ? site.custom.coupons
    : customLines.length
      ? customLines.slice(0, 6).map((line) => {
          const [t, ...rest] = String(line).split('—');
          return { title: t.trim(), detail: rest.join('—').trim() || (hi ? 'कभी भी रिडीम करें!' : 'Redeem anytime!') };
        })
      : defaultCoupons;

  const storeKey = `ws_redeemed_${api.slug || 'demo'}`;
  let redeemed = new Set();
  try { redeemed = new Set(JSON.parse(localStorage.getItem(storeKey) || '[]')); } catch (_) {}

  const root = document.createElement('div');
  root.className = 'cd-root';
  root.innerHTML = `
    <p class="cd-eyebrow">${hi ? 'लग्ज़री वाउचर पैक • हमेशा वैध' : 'Official Voucher Pack · Valid Forever'}</p>
    <h1 class="cd-title"></h1>
    <p class="cd-sub">${hi ? 'किसी भी कूपन को टैप कर रिडीम करें 🎟️' : 'Tap any perforated voucher to stamp & redeem 🎟️'}</p>
    <div class="cd-grid" id="cd-grid"></div>
    <article class="cd-note" id="cd-note" hidden>
      <p id="cd-msg"></p>
      <p class="cd-from" id="cd-from"></p>
    </article>
  `;
  stage.appendChild(root);

  root.querySelector('.cd-title').textContent = site.title || (hi ? `${site.recipientName} के लिए वाउचर्स` : `Special Vouchers for ${site.recipientName}`);
  if (site.message) {
    root.querySelector('#cd-note').hidden = false;
    root.querySelector('#cd-msg').textContent = site.message;
    root.querySelector('#cd-from').textContent = site.senderName ? `— ${site.senderName}` : '';
  }

  const grid = root.querySelector('#cd-grid');
  coupons.forEach((cp, idx) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `cd-voucher${redeemed.has(idx) ? ' is-redeemed' : ''}`;
    card.setAttribute('aria-label', `Redeem voucher: ${cp.title}`);
    const num = document.createElement('span');
    num.className = 'cd-num';
    num.textContent = `PASS 0${idx + 1}`;
    const ttl = document.createElement('strong');
    ttl.className = 'cd-v-title';
    ttl.textContent = cp.title;
    const dtl = document.createElement('small');
    dtl.className = 'cd-v-detail';
    dtl.textContent = cp.detail;
    const stamp = document.createElement('span');
    stamp.className = 'cd-stamp';
    stamp.textContent = redeemed.has(idx)
      ? (hi ? '✓ रिडीम किया गया' : '✓ REDEEMED')
      : (hi ? 'टैप करके रिडीम करें →' : 'TAP TO REDEEM →');
    card.appendChild(num);
    card.appendChild(ttl);
    card.appendChild(dtl);
    card.appendChild(stamp);

    card.addEventListener('click', () => {
      if (redeemed.has(idx)) {
        api.toast(hi ? 'यह कूपन पहले ही रिडीम हो चुका है 😄' : 'Already redeemed! Screenshot it and send it over 😄', 'info');
        return;
      }
      redeemed.add(idx);
      try { localStorage.setItem(storeKey, JSON.stringify(Array.from(redeemed))); } catch (_) {}
      card.classList.add('is-redeemed');
      stamp.textContent = hi ? '✓ रिडीम किया गया' : '✓ REDEEMED';
      fx.playChime('fanfare');
      fx.vibrate(25);
      fx.burstConfetti({ count: 55, colors: ['#fde68a', '#f43f5e', '#a855f7'] });
    });
    grid.appendChild(card);
  });
}
