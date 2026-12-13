// Conservative receipt vocabulary. OCR text is shown for review so unfamiliar products can be added manually.
const receiptFoods = [
  [/s(?:uess|üss|uss)kartoffel/i, 'sweet potato'], [/rispen?tomat|tomat/i, 'tomato'],
  [/paprika.*gr(?:uen|ün|un)/i, 'green bell pepper'], [/brustfilet/i, 'chicken breast'],
  [/buttertoast|toastbrot/i, 'toast bread'], [/zitrone|lemon/i, 'lemon'],
  [/knoblauch|garlic/i, 'garlic'], [/eisberg/i, 'iceberg lettuce'],
  [/champignon|mushroom/i, 'mushrooms'], [/milch|milk/i, 'milk'],
  [/speisequark|quark/i, 'quark'], [/joghurt|yogurt/i, 'yogurt'],
  [/pfannengem|gem[uü]semix/i, 'mixed vegetables'], [/erbsen|peas/i, 'peas'],
  [/udon/i, 'udon noodles'], [/fusilli|pasta|nudeln/i, 'pasta'],
  [/basmati|\breis\b|\brice\b/i, 'rice'], [/erythrit/i, 'erythritol'],
  [/linsen.*eintopf/i, 'lentil stew'], [/ramen/i, 'instant ramen'],
  [/salz|salt/i, 'salt'], [/reisessig/i, 'rice vinegar'],
  [/edamame/i, 'edamame'], [/mirin/i, 'mirin'], [/sesam.*(?:oel|öl|ol)/i, 'sesame oil'],
  [/erdnuss.*cru|peanut butter/i, 'peanut butter'], [/maischips|corn chips/i, 'corn chips'],
  [/popcorn/i, 'popcorn'], [/cookies/i, 'cookies'],
  [/\beier\b|\beggs?\b/i, 'egg'], [/\bkarotten?\b|\bm[oö]hren?\b|\bcarrots?\b/i, 'carrot'],
  [/\bzwiebeln?\b|\bonions?\b/i, 'onion'], [/\bkartoffeln?\b|\bpotatoes?\b/i, 'potato'],
  [/\bspinat\b|\bspinach\b/i, 'spinach'], [/\bbananen?\b|\bbananas?\b/i, 'banana'],
  [/\b[aä]pfel\b|\bapples?\b/i, 'apple'], [/\bk[aä]se\b|\bcheese\b/i, 'cheese'],
  [/\bbrot\b|\bbread\b/i, 'bread']
];

function receiptItems(text) {
  const found = new Set();
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.normalize('NFKC').replace(/[|]/g, 'I').trim();
    if (!line || /^(summe|gesamt|datum|uhrzeit|telefon|beleg|trace|ust|uid|eur|mastercard|zahlung)/i.test(line)) continue;
    if (/\b(?:reiniger|reinig|glade|tubencreme|electr|elektr|nf\s+fr|wc)\b/i.test(line)) continue;
    // Product names precede the price; remove that column so a price cannot look like an item.
    const product = line.replace(/\s+\d+[.,]\d{2}\s*[AB]?\s*$/i, '').trim();
    for (const [pattern, name] of receiptFoods) {
      if (pattern.test(product)) { found.add(name); break; }
    }
  }
  return [...found];
}

if (typeof module !== 'undefined') module.exports = { receiptItems };
