const assert = require('node:assert/strict');
const { receiptItems } = require('../receipt-ocr.js');

const receipt = `SUESSKARTOFFEL 2,94 A
RISPENTOMATE 1,33 B
PAPRIKA GRUEN 2,50 B
HA-BRUSTFILET 13,58 B
BUTTERTOAST 0,89 B
ZITRONE BIO 1,99 B
KNOBLAUCH 1,25 B
SALAT EISBERG 1,19 B
CHAMPIGNONS 1,69 B
ESL MILCH 1,5% 2,55 B
SPEISEQUARK MAG. 2,38 B
JA! JOGHURT 1,5 0,79 B
REWE PFANNENGEM 1,99 B
ERBSEN SEHR FEIN 2,39 B
FUSILLI PROTEIN P 2,99 B
UDON NUDELN 1,78 B
JA! BASMATI REIS 2,49 B
ERYTHRIT 3,65 B
LINSEN-EINTOPF 1,99 B
RAMEN HOT CHICKE 2,39 B
SALZ MIT SELEN 1,29 B
REISESSIG 1,79 B
EDAMAME SOYBEANS 4,98 B
MIRIN SAUCE 1,99 B
SESAM OEL 3,29 B
BIO ERDNUSSB CRU 1,99 B
MAISCHIPS FUEGO 2,99 B
POPCORN SUESS 1,29 B
COOKIES CH. CHIP 1,49 B
WC REINIG. LEMON 0,95 A
NF FR.LEMON 2,99 A
GLADE NF RELAX 3,99 A`;

const items = receiptItems(receipt);
console.log(items.join(', '));
assert.equal(items.length, 29);
assert(items.includes('sweet potato'));
assert(items.includes('green bell pepper'));
assert(items.includes('udon noodles'));
assert(items.includes('rice'));
assert.equal(items.filter(item => item === 'lemon').length, 1);
assert(!items.includes('cleaner'));
console.log(`Receipt parser: ${items.length} foods, non-food lines excluded.`);
