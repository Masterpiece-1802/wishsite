/**
 * Step 24 — public/assets/js/core/wish-ai.js
 * Zero-cost client-side Smart Wish Composer (occasion × tone × language).
 * Instant heartfelt, funny, romantic, poetic, or short messages — no API key needed.
 */

const BANK = {
  en: {
    heartfelt: [
      `Dear {name},\n\nThere are people who pass through life, and then there are rare souls like you who turn ordinary days into memories worth keeping forever. Thank you for every quiet kindness, every honest laugh, and every time you simply stayed.\n\nMay this new chapter wrap you in calm mornings, bold dreams, and all the love you freely give everyone around you.`,
      `{name},\n\nIf I could bottle up the warmth you bring into every room, I would gift it to the whole world — though I am secretly glad I get to keep so much of it near me. You deserve gentle days, proud moments, and dreams that unfold even brighter than you pictured.`,
    ],
    romantic: [
      `My dearest {name},\n\nSomehow every favorite memory of mine has your laugh echoing somewhere in the background. You are my calm after loud days, my favorite notification, and the easiest yes my heart has ever made.\n\nHere is to slowing down time with you — one coffee, one sunset, and one forever at a time.`,
      `{name},\n\nI still catch myself smiling at our tiny inside jokes hours later. Thank you for loving me in the quiet details, cheering for my wildest plans, and making life feel like a song I never want to pause. I love you more than words can fit on one screen.`,
    ],
    funny: [
      `Happy special day, {name}! 🎉\n\nCongrats on surviving another year of questionable decisions, unread messages, and pretending "I'm leaving in 5 minutes" is a real unit of time. Honestly, life without your chaos would be way too peaceful and boring.\n\nStay iconic, share your fries occasionally, and never change!`,
      `Dear {name},\n\nAfter a rigorous audit, our committee has confirmed you are still 10/10 loyal, 8/10 dramatic, and 2/10 on time. Fortunately, your heart is made of solid gold, so we are renewing your VIP membership in our life for another 100 years.`,
    ],
    poetic: [
      `For {name},\n\nYou are the amber glow at the edge of evening,\nthe familiar song that finds you right on time,\nthe quiet proof that good things still arrive.\n\nMay your skies stay wide, your footsteps light,\nand your heart always remember how deeply it is cherished.`,
    ],
    short: [
      `Happy moment, {name}! So lucky to know you, laugh with you, and celebrate you today. Wishing you endless joy! ✨`,
      `To {name} — thank you for being effortlessly wonderful. Keep shining, always cheering for you! 💛`,
    ],
  },
  hi: {
    heartfelt: [
      `प्रिय {name},\n\nज़िंदगी में कुछ लोग ऐसे मिलते हैं जो साधारण दिनों को भी हमेशा के लिए खूबसूरत यादों में बदल देते हैं — आप बिल्कुल वैसे ही हैं। आपकी हर हँसी, हर साथ और हर दुआ के लिए दिल से शुक्रिया।\n\nदुआ है कि यह नया सफ़र आपके लिए ढेर सारी ख़ुशियाँ, सुकून और हर वो सपना लेकर आए जो आपने चुपचाप देखा है।`,
      `{name},\n\nआपका होना ही अपने-आप में एक तोहफ़ा है। मुश्किल वक़्त में आपका हौसला और ख़ुशी में आपकी चमक सब कुछ बेहतर बना देती है। आप हमेशा ऐसे ही मुस्कुराते रहें — आप सच में सबसे ख़ास हैं।`,
    ],
    romantic: [
      `मेरे प्यारे {name},\n\nमेरी हर पसंदीदा याद में कहीं न कहीं तुम्हारी हँसी ज़रूर शामिल है। तुम थकान भरे दिन का सुकून हो, मेरा सबसे प्यारा नोटिफिकेशन हो और मेरी ज़िंदगी का सबसे खूबसूरत फ़ैसला हो।\n\nहर सुबह तुम्हारे नाम, हर शाम तुम्हारे साथ — आज भी और हमेशा।`,
    ],
    funny: [
      `अरे {name}! 🎉\n\nएक और साल बेवकूफ़ी भरी हरकतें, देर रात की भूख और "बस 5 मिनट में पहुँच रहा हूँ" वाले झूठ के साथ पूरा करने की बधाई! सच कहूँ तो तुम्हारे बिना ज़िंदगी बहुत ही शांत और बोरिंग हो जाती।\n\nऐसे ही झक्कास रहो और कभी-कभी अपनी ट्रीट भी शेयर कर दिया करो!`,
    ],
    poetic: [
      `{name} के नाम,\n\nतुम शाम की सुनहरी धूप जैसे हो,\nभीड़ में एक जानी-पहचानी धुन जैसे हो,\nजितना सोचो, उतने और प्यारे लगते हो —\nईश्वर करे तुम्हारी हर सुबह रोशन और हर रात सुकून भरी हो।`,
    ],
    short: [
      `{name}, आज का दिन सिर्फ़ तुम्हारे नाम! हमेशा ऐसे ही हँसते और चमकते रहो। ढेर सारा प्यार! ✨`,
    ],
  },
};

export function generateWish({ name = 'Friend', tone = 'heartfelt', lang = 'en', occasion = '' } = {}) {
  const safeName = (name || (lang === 'hi' ? 'दोस्त' : 'Friend')).trim();
  const dict = BANK[lang === 'hi' ? 'hi' : 'en'];
  const list = dict[tone] || dict.heartfelt;
  let picked = list[Math.floor(Math.random() * list.length)];
  picked = picked.replaceAll('{name}', safeName);

  if (occasion === 'sorry') {
    return lang === 'hi'
      ? `प्रिय ${safeName},\n\nजो हुआ उसके लिए मुझे दिल से अफ़सोस है। तुम्हारा मुस्कुराता चेहरा मेरे लिए सबसे ज़्यादा मायने रखता है। कृपया मेरी गलती माफ़ कर दो — क्या हम फिर से एक नई शुरुआत कर सकते हैं?`
      : `Dear ${safeName},\n\nI am genuinely sorry for hurting you. Your peace and smile mean far more to me than being right ever could. Thank you for being patient with me — whenever you are ready, I would love to make things right.`;
  }
  if (occasion === 'proposal') {
    return lang === 'hi'
      ? `${safeName},\n\nहर दिन तुम्हारे साथ बिताना मेरी सबसे पसंदीदा आदत बन चुकी है। मैं आने वाला हर कल तुम्हारे साथ जीना चाहता/चाहती हूँ। क्या तुम हमेशा मेरा साथ निभाओगे? 💍`
      : `${safeName},\n\nEvery ordinary day feels like magic whenever you are in it. I cannot imagine my tomorrow without your laugh in it. So here is my simplest, truest question — will you be mine? 💍`;
  }
  return picked;
}
