/**
 * WishSite v11 — public/assets/js/core/page-i18n.js
 * Complete live EN ↔ HI translation for all 9 secondary pages (/pricing, /faq, /about,
 * /contact, /privacy, /terms, /refund, /shipping, /thanks) plus FAQ aria-expanded sync.
 */

const enCache = new WeakMap();

function swapHtml(el, hiHtml, hi) {
  if (!el) return;
  if (!enCache.has(el)) enCache.set(el, el.innerHTML);
  el.innerHTML = hi ? hiHtml : enCache.get(el);
}

function swapList(sel, hiArr, hi) {
  const els = document.querySelectorAll(sel);
  hiArr.forEach((html, i) => { if (els[i]) swapHtml(els[i], html, hi); });
}

function applyRoute(path, hi) {
  if (path === '/pricing') {
    swapHtml(document.querySelector('.hv-head .ws-eyebrow'), 'अध्याय के अनुसार एकमुश्त कीमत', hi);
    swapHtml(document.querySelector('.hv-head h1'), 'ज़्यादा अध्याय। <em>बड़ी और ख़ास कहानी।</em>', hi);
    swapHtml(document.querySelector('.hv-head p'), 'कोई सब्सक्रिप्शन नहीं। हर प्लान में उदार होस्टिंग शामिल है — या चेकआउट पर <strong>Keep Forever (+₹199)</strong> जोड़ें। कोड <strong>LOVE27</strong> या <strong>SANKRANTI</strong> से <strong>10% छूट</strong> (या पार्टनर लिंक से <strong>15% ख़ास छूट</strong>) पाएँ!', hi);
    swapList('.hv-price-card .ws-eyebrow', ['मिनी · 1–4 अध्याय', 'सिग्नेचर · 5–6 अध्याय', 'डिलक्स · 7–8 अध्याय', 'ग्रैंड · 9–10 अध्याय'], hi);
    swapHtml(document.querySelector('.hv-pop-pill'), '✦ सबसे लोकप्रिय', hi);
    swapList('.hv-price-card small', ['एक बार · 30 दिन लाइव', 'एक बार · 6 महीने लाइव', 'एक बार · 1 साल लाइव', 'एक बार · 2 साल लाइव'], hi);
    swapList('.hv-price-card .hv-price-list', [
      '<li>4 तक इंटरैक्टिव अध्याय</li><li>5 तक HD फ़ोटो व कैप्शन</li><li>पसंदीदा संगीत व वॉइस नोट</li><li>वैकल्पिक Keep Forever (+₹199)</li>',
      '<li>5–6 क्रमबद्ध अध्याय</li><li>10 तक HD फ़ोटो व साल</li><li>ओपन ट्रैकिंग व जवाब</li><li>वैकल्पिक Keep Forever (+₹199)</li>',
      '<li>7–8 समृद्ध अध्याय</li><li>12 तक HD फ़ोटो व टाइमलाइन</li><li>PIN लॉक व काउंटडाउन</li><li>वैकल्पिक Keep Forever (+₹199)</li>',
      '<li>पूरा 9–10 अध्यायों का सफ़र</li><li>12 तक HD फ़ोटो व गेस्टबुक</li><li>16 स्टूडियो धुनें + कस्टम MP3</li><li>2 साल लाइव · +₹199 Keep Forever</li>',
    ], hi);
    swapList('.hv-price-card a.ws-btn', ['मिनी शुरू करें (₹49)', 'सिग्नेचर शुरू करें (₹99)', 'डिलक्स शुरू करें (₹149)', 'ग्रैंड देखें (₹199)'], hi);
    return;
  }

  if (path === '/faq') {
    swapHtml(document.querySelector('.hv-head .ws-eyebrow'), 'सहायता केंद्र', hi);
    swapHtml(document.querySelector('.hv-head h1'), 'अक्सर पूछे जाने वाले <em>सवाल</em>', hi);
    swapHtml(document.querySelector('.hv-head p'), 'WishSite मल्टी-चैप्टर इंटरैक्टिव कहानियों के बारे में आपके हर सवाल का जवाब।', hi);
    swapList('.hv-faq summary', [
      'WishSite साधारण विश कार्ड से अलग कैसे है?',
      'अध्याय के अनुसार कीमत कैसे तय होती है?',
      'क्या मेरा लिंक कभी एक्सपायर होता है?',
      'क्या संगीत अवसर के अनुसार मिलता है?',
      'क्या पब्लिश करने के बाद बदलाव कर सकते हैं?',
      'क्या प्रोमो कोड काम करते हैं?',
    ], hi);
    swapList('.hv-faq details p', [
      '10 सेकंड में ख़त्म होने वाले एक पेज की जगह, हर WishSite <strong>4 से 10 इंटरैक्टिव अध्यायों</strong> की पूरी कहानी की तरह खुलता है — मोनोग्राम वैक्स-सील, संगीत और अंत में 9:16 स्टोरी कार्ड व जवाब फ़ॉर्म के साथ।',
      'आप कहानी की लंबाई के अनुसार सिर्फ़ एक बार भुगतान करते हैं: 1–4 अध्याय = <strong>₹49</strong>, 5–6 अध्याय = <strong>₹99</strong>, 7–8 अध्याय = <strong>₹149</strong>, और 9–10 अध्याय = <strong>₹199</strong>।',
      'हर प्लान में उदार होस्टिंग शामिल है: मिनी (₹49) = <strong>30 दिन</strong>, सिग्नेचर (₹99) = <strong>6 महीने</strong>, डिलक्स (₹149) = <strong>1 साल</strong>, ग्रैंड (₹199) = <strong>2 साल</strong>। हमेशा सहेजने के लिए चेकआउट पर <strong>Keep Forever (+₹199)</strong> जोड़ें।',
      'जी हाँ — 16 स्टीरियो स्टूडियो धुनों (प्लस 5 MB तक कस्टम MP3/M4A अपलोड) में से चुनें। हर अवसर अपने आप सही धुन चुन लेता है।',
      'जी हाँ! पेमेंट के तुरंत बाद एक निजी मैनेज लिंक मिलता है जहाँ आप व्यूज़, जवाब, किस अध्याय पर कितना समय बिताया (dwell time), संदेश, फ़ोटो व QR देख और बदल सकते हैं।',
      'जी हाँ — चेकआउट पर <strong>LOVE27</strong>, <strong>SANKRANTI</strong> या <strong>WISH10</strong> से <strong>10% तक छूट</strong> पाएँ। पार्टनर दुकान या क्रिएटर QR लिंक से अपने-आप <strong>15% ख़ास छूट</strong> मिलती है!',
    ], hi);
    return;
  }

  if (path === '/about') {
    swapHtml(document.querySelector('.page-header h1'), 'WishSite के बारे में', hi);
    swapHtml(document.querySelector('.page-header p'), 'अपने ख़ास लोगों के साथ जश्न मनाने का एक नया तरीका।', hi);
    swapHtml(document.querySelector('article.card'), `
      <p>WishSite साधारण मैसेज को एक यादगार, इंटरैक्टिव मिनी-वेबसाइट में बदल देता है जिसे आप स्थायी लिंक और प्रिंट-रेडी QR कोड के रूप में हमेशा सहेज सकते हैं।</p>
      <h2 style="font-size:1.25rem;margin-top:8px">हमारे व्यापार का विवरण</h2>
      <p>WishSite (<strong>wishsite.in</strong>) का निर्माण और संचालन <strong><a href="https://rupraj.co.in" target="_blank" rel="noopener">Rupraj</a></strong> (<a href="https://rupraj.co.in" target="_blank" rel="noopener">rupraj.co.in</a>) द्वारा किया जाता है। हमारा उद्देश्य उपहारों को जादुई, किफ़ायती (सिर्फ़ ₹49 से एक बार) और बिना किसी सब्सक्रिप्शन झंझट के बनाना है।</p>
      <h2 style="font-size:1.25rem;margin-top:8px">लोग WishSite क्यों चुनते हैं</h2>
      <p><strong>पहले मुफ़्त प्रीव्यू:</strong> एक भी रुपया देने से पहले पूरी कहानी देखें।<br /><strong>मोबाइल इंडिया के लिए निर्मित:</strong> WhatsApp, Safari और Chrome में हिंदी व English दोनों में तुरंत खुलता है।<br /><strong>स्थायी व निजी:</strong> लिंक कभी एक्सपायर नहीं होते और सर्च इंजन से छिपे रहते हैं।</p>
      <div style="margin-top:12px"><a href="/create/" class="btn btn-primary">अपना पहला विश बनाएँ →</a></div>
    `, hi);
    return;
  }

  if (path === '/contact') {
    swapHtml(document.querySelector('.page-header h1'), 'संपर्क करें', hi);
    swapHtml(document.querySelector('.page-header p'), 'पेमेंट, रसीद, विश बदलाव और रिफ़ंड से जुड़े सवालों के लिए तेज़ सहायता।', hi);
    swapHtml(document.querySelector('article.card'), `
      <p><strong>संस्था / संचालक:</strong> <a href="https://rupraj.co.in" target="_blank" rel="noopener">Rupraj</a> (पंजीकृत भारतीय MSME)</p>
      <p><strong>प्लेटफ़ॉर्म:</strong> WishSite (<code>https://wishsite.in</code>)</p>
      <p><strong>आधिकारिक सहायता ईमेल:</strong> <a href="mailto:ruprajtech@gmail.com">ruprajtech@gmail.com</a></p>
      <p><strong>सहायता समय:</strong> सोमवार – शनिवार, सुबह 10:00 – शाम 7:00 IST (24–48 कार्य घंटों में उत्तर)</p>
      <p><strong>संचालन देश:</strong> भारत</p>
      <p>पेमेंट, रिफ़ंड या एडिट से जुड़ा संदेश भेजते समय कृपया अपना <strong>WishSite लिंक</strong> या <strong>Razorpay Payment ID</strong> ज़रूर लिखें।</p>
      <p style="margin-top:8px"><a href="/shipping">शिपिंग व डिलीवरी</a> · <a href="/refund">रिफ़ंड नीति</a> · <a href="/privacy">गोपनीयता नीति</a> · <a href="/terms">नियम व शर्तें</a></p>
    `, hi);
    return;
  }

  if (path === '/privacy') {
    swapHtml(document.querySelector('.page-header h1'), 'गोपनीयता नीति', hi);
    swapHtml(document.querySelector('.page-header p'), 'अंतिम अपडेट: दिसंबर 2026', hi);
    swapHtml(document.querySelector('article.card'), `
      <p>WishSite (<strong>wishsite.in</strong>), संचालक <strong><a href="https://rupraj.co.in" target="_blank" rel="noopener">Rupraj</a></strong>, आपकी निजता का पूरा सम्मान करता है।</p>
      <h2 style="font-size:1.2rem">1. हम क्या जानकारी सहेजते हैं</h2>
      <p>केवल वही जानकारी जो आप स्वयं बिल्डर में भरते हैं: नाम, संदेश, वैकल्पिक फ़ोटो, कैप्शन, रिवील तारीख़, भाषा और गेस्टबुक शुभकामनाएँ।</p>
      <h2 style="font-size:1.2rem">2. डेटा सुरक्षा</h2>
      <p>आपकी सामग्री व फ़ोटो सुरक्षित एन्क्रिप्टेड क्लाउड स्टोरेज पर रहते हैं। हर लाइव लिंक अनलिस्टेड होता है और <code>noindex</code> टैग के साथ सर्च इंजन से छिपा रहता है।</p>
      <h2 style="font-size:1.2rem">3. भुगतान सुरक्षा</h2>
      <p>सभी भुगतान <strong>Razorpay</strong> से सुरक्षित होते हैं। WishSite कभी भी कार्ड नंबर, CVV या UPI PIN नहीं देखता या सहेजता।</p>
      <h2 style="font-size:1.2rem">4. माइक अनुमति</h2>
      <p>“Blow the Candle” में माइक केवल आपके ब्राउज़र में फूँक पहचानने के लिए उपयोग होता है — ऑडियो कभी रिकॉर्ड या अपलोड नहीं होता।</p>
      <h2 style="font-size:1.2rem">5. डिलीट व संपर्क</h2>
      <p>आप अपने निजी मैनेज लिंक से कभी भी साइट हटा सकते हैं या <a href="mailto:ruprajtech@gmail.com">ruprajtech@gmail.com</a> पर ईमेल कर सकते हैं।</p>
      <p style="margin-top:8px"><a href="/shipping">शिपिंग व डिलीवरी</a> · <a href="/refund">रिफ़ंड नीति</a> · <a href="/terms">नियम व शर्तें</a> · <a href="/contact">संपर्क करें</a></p>
    `, hi);
    return;
  }

  if (path === '/terms') {
    swapHtml(document.querySelector('.page-header h1'), 'नियम व शर्तें', hi);
    swapHtml(document.querySelector('.page-header p'), 'अंतिम अपडेट: दिसंबर 2026', hi);
    swapHtml(document.querySelector('article.card'), `
      <p>WishSite (<strong>wishsite.in</strong>), संचालक <strong><a href="https://rupraj.co.in" target="_blank" rel="noopener">Rupraj</a></strong>, का उपयोग करके आप इन शर्तों से सहमत होते हैं।</p>
      <h2 style="font-size:1.2rem">1. सेवा व कीमतें</h2>
      <p>आप एक बार के भुगतान (मिनी ₹49 [1–4 अध्याय], सिग्नेचर ₹99 [5–6 अध्याय], डिलक्स ₹149 [7–8 अध्याय], ग्रैंड ₹199 [9–10 अध्याय]) से इंटरैक्टिव विश साइट बना सकते हैं। भुगतान से पहले प्रीव्यू मुफ़्त है।</p>
      <h2 style="font-size:1.2rem">2. स्वीकार्य सामग्री</h2>
      <p>अपलोड की गई किसी भी फ़ोटो/टेक्स्ट का अधिकार आपके पास होना चाहिए। अवैध, अपमानजनक या अश्लील सामग्री सख़्त वर्जित है और बिना रिफ़ंड के हटाई जा सकती है।</p>
      <h2 style="font-size:1.2rem">3. निजी मैनेज लिंक</h2>
      <p>पब्लिश करने पर मिलने वाले निजी मैनेज लिंक को सुरक्षित रखें — जिसके पास यह लिंक होगा वह साइट एडिट या डिलीट कर सकता है।</p>
      <h2 style="font-size:1.2rem">4. होस्टिंग अवधि, उपलब्धता व क़ानून</h2>
      <p>लिंक आपके चुने गए प्लान (मिनी: 30 दिन, सिग्नेचर: 6 महीने, डिलक्स: 1 साल, ग्रैंड: 2 साल) तक लाइव रहता है — या +₹199 Keep Forever जोड़ने पर हमेशा। ये नियम भारत के क़ानूनों के अधीन हैं।</p>
      <p>सवालों के लिए: <a href="mailto:ruprajtech@gmail.com">ruprajtech@gmail.com</a>। संचालक: <a href="https://rupraj.co.in" target="_blank" rel="noopener">Rupraj</a> (भारत)।</p>
      <p style="margin-top:8px"><a href="/shipping">शिपिंग व डिलीवरी</a> · <a href="/refund">रिफ़ंड नीति</a> · <a href="/privacy">गोपनीयता नीति</a> · <a href="/contact">संपर्क करें</a></p>
    `, hi);
    return;
  }

  if (path === '/refund') {
    swapHtml(document.querySelector('.page-header h1'), 'रद्दीकरण व रिफ़ंड नीति', hi);
    swapHtml(document.querySelector('.page-header p'), 'अंतिम अपडेट: दिसंबर 2026', hi);
    swapHtml(document.querySelector('article.card'), `
      <p>WishSite (<a href="https://rupraj.co.in" target="_blank" rel="noopener">Rupraj</a>) ऐसी डिजिटल वेबसाइट बनाता है जिनका भुगतान से पहले मुफ़्त प्रीव्यू उपलब्ध होता है और भुगतान होते ही लिंक तुरंत लाइव हो जाता है।</p>
      <h3>ऑर्डर रद्दीकरण</h3>
      <p>डिजिटल सेवा तुरंत डिलीवर होने के कारण लाइव ऑर्डर रद्द नहीं किए जा सकते, परंतु आप पेमेंट से पहले मुफ़्त प्रीव्यू देख सकते हैं और बाद में निजी मैनेज लिंक से कभी भी संदेश/फ़ोटो एडिट कर सकते हैं।</p>
      <h3>पात्र रिफ़ंड</h3>
      <ul style="padding-left:20px;list-style:disc;display:grid;gap:6px">
        <li>एक ही ड्राफ़्ट के लिए गलती से दो बार भुगतान हो जाना।</li>
        <li>पेमेंट कट जाना लेकिन लाइव लिंक न बन पाना।</li>
        <li>WishSite की तकनीकी खराबी से लिंक काम न करना।</li>
      </ul>
      <h3>रिफ़ंड प्रक्रिया व समय</h3>
      <p>ख़रीद के <strong>7 दिनों</strong> के भीतर Razorpay Payment ID व Order ID सहित <a href="mailto:ruprajtech@gmail.com">ruprajtech@gmail.com</a> पर ईमेल करें। स्वीकृत रिफ़ंड <strong>5–7 कार्य दिवसों</strong> में मूल भुगतान माध्यम में लौट आता है।</p>
      <p style="margin-top:8px"><a href="/shipping">शिपिंग व डिलीवरी</a> · <a href="/terms">नियम व शर्तें</a> · <a href="/privacy">गोपनीयता नीति</a> · <a href="/contact">संपर्क करें</a></p>
    `, hi);
    return;
  }

  if (path === '/shipping') {
    swapHtml(document.querySelector('.page-header h1'), 'शिपिंग व डिजिटल डिलीवरी नीति', hi);
    swapHtml(document.querySelector('.page-header p'), 'अंतिम अपडेट: दिसंबर 2026', hi);
    swapHtml(document.querySelector('article.card'), `
      <p><strong>कोई फ़िज़िकल शिपिंग नहीं:</strong> WishSite (<a href="https://rupraj.co.in" target="_blank" rel="noopener">Rupraj</a>) <strong>100% डिजिटल, क्लाउड-होस्टेड</strong> इंटरैक्टिव वेबसाइट देता है। कोई कूरियर या शिपिंग शुल्क नहीं लगता।</p>
      <h3>तुरंत डिजिटल डिलीवरी</h3>
      <p>Razorpay पेमेंट सफल होते ही (आमतौर पर <strong>2–5 सेकंड में</strong>) आपका ऑर्डर सीधे <code>/thanks</code> पेज पर मिल जाता है, जिसमें शामिल है:</p>
      <ul style="padding-left:20px;list-style:disc;display:grid;gap:6px">
        <li>शेयर करने योग्य WishSite लिंक (<code>https://wishsite.in/e/…</code>) — प्लान अवधि या Keep Forever तक</li>
        <li>निजी मैनेज डैशबोर्ड लिंक (<code>/manage/…</code>)</li>
        <li>ऑफ़लाइन PNG QR कोड व प्रिंट-रेडी पेमेंट रसीद</li>
      </ul>
      <h3>डिलीवरी समय व सहायता</h3>
      <p>सामान्यतः <strong>1 मिनट से भी कम</strong> समय में डिलीवरी हो जाती है। कोई भी दिक्कत होने पर Payment ID सहित <a href="mailto:ruprajtech@gmail.com">ruprajtech@gmail.com</a> पर लिखें (24–48 कार्य घंटों में समाधान या पूरा रिफ़ंड)।</p>
      <p><strong>शिपिंग शुल्क: ₹0 (मुफ़्त — डिजिटल डिलीवरी)</strong>।</p>
      <p style="margin-top:8px"><a href="/refund">रिफ़ंड नीति</a> · <a href="/terms">नियम व शर्तें</a> · <a href="/privacy">गोपनीयता नीति</a> · <a href="/contact">संपर्क करें</a></p>
    `, hi);
    return;
  }

  if (path === '/thanks') {
    swapHtml(document.querySelector('#thanks-error h1'), 'अरे, कुछ जानकारी अधूरी है।', hi);
    swapHtml(document.querySelector('#thanks-error p'), 'हमें लाइव साइट लिंक नहीं मिला। यदि आपने अभी पेमेंट किया है तो अपनी रसीद ईमेल जाँचें या <a href="mailto:ruprajtech@gmail.com">ruprajtech@gmail.com</a> पर संपर्क करें।', hi);
    swapHtml(document.querySelector('#thanks-error a.btn'), 'WishSite पर जाएँ', hi);
  }
}

export function applySecondaryPageLang(lang) {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const hi = lang === 'hi';
  applyRoute(path, hi);

  // Sync aria-expanded on FAQ <details> summaries for screen readers
  document.querySelectorAll('details').forEach((d) => {
    const s = d.querySelector('summary');
    if (s && !s.dataset.ariaWired) {
      s.dataset.ariaWired = '1';
      s.setAttribute('aria-expanded', d.open ? 'true' : 'false');
      d.addEventListener('toggle', () => s.setAttribute('aria-expanded', d.open ? 'true' : 'false'));
    }
  });
}
