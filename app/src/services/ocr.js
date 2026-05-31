// ───────────────────────────────────────────────────────────────────────────
// OCR SERVICE — pluggable receipt-amount detection.
//
// Two modes ship today:
//   • 'simulated' : no network, returns a fake amount (great for demos/offline)
//   • 'ocrspace'  : REAL OCR via the free OCR.space API (works in Expo Go)
//
// Future providers are scaffolded below (googleVision / azure / textract). Each is
// just an async function returning { text, amount }, so upgrading later is a
// one-place change — wire the key in config.js and flip the mode in Settings.
// ───────────────────────────────────────────────────────────────────────────
import { OCR_SPACE_API_KEY } from '../config.js';

// Pull the most likely "total" amount out of raw OCR text.
// Strategy: prefer a number on a line mentioning total/amount/grand; otherwise
// fall back to the largest number found.
export function parseAmount(text) {
  if (!text) return null;
  const lines = text.split(/\r?\n/);
  const numberRe = /(\d[\d,]*\.?\d{0,2})/g;
  const toNum = (s) => parseFloat(s.replace(/,/g, ''));

  // 1) Lines that look like a total.
  const totalLines = lines.filter((l) => /total|amount|grand|balance|due|paid/i.test(l));
  let best = null;
  for (const l of totalLines) {
    const matches = l.match(numberRe);
    if (matches) {
      const max = Math.max(...matches.map(toNum).filter((n) => !isNaN(n)));
      if (best == null || max > best) best = max;
    }
  }
  if (best != null) return best;

  // 2) Fall back to the largest number anywhere.
  const all = (text.match(numberRe) || []).map(toNum).filter((n) => !isNaN(n) && n > 0);
  return all.length ? Math.max(...all) : null;
}

// --- Provider: simulated -----------------------------------------------------
async function simulated() {
  // Pretend we read a receipt; return a plausible amount.
  const amount = Math.round(50 + Math.random() * 1950);
  return { text: `SIMULATED RECEIPT\nTOTAL  ${amount}.00`, amount, provider: 'simulated' };
}

// --- Provider: OCR.space (free, works in Expo Go) ----------------------------
// Free key "helloworld" works for light testing. Get your own free key at
// https://ocr.space/ocrapi and put it in config.js for higher limits.
async function ocrspace(base64) {
  const key = OCR_SPACE_API_KEY || 'helloworld';
  const body = new FormData();
  body.append('base64Image', base64.startsWith('data:') ? base64 : `data:image/jpeg;base64,${base64}`);
  body.append('language', 'eng');
  body.append('isTable', 'true');
  body.append('OCREngine', '2');

  const res = await fetch('https://api.ocr.space/parse/image', {
    method: 'POST',
    headers: { apikey: key },
    body,
  });
  const json = await res.json();
  if (json.IsErroredOnProcessing) {
    throw new Error(Array.isArray(json.ErrorMessage) ? json.ErrorMessage[0] : json.ErrorMessage || 'OCR failed');
  }
  const text = json.ParsedResults?.[0]?.ParsedText || '';
  return { text, amount: parseAmount(text), provider: 'ocrspace' };
}

// --- Future providers (stubs) ------------------------------------------------
// Implement when upgrading. Each must return { text, amount, provider }.
async function googleVision() {
  throw new Error('Google Vision not configured. Add credentials and implement in services/ocr.js.');
}
async function azure() {
  throw new Error('Azure OCR not configured. Add credentials and implement in services/ocr.js.');
}
async function textract() {
  throw new Error('AWS Textract not configured. Add credentials and implement in services/ocr.js.');
}

const PROVIDERS = { simulated, ocrspace, googleVision, azure, textract };

// Modes shown in Settings. `network: true` ones hit an external API.
export const OCR_MODES = [
  { id: 'simulated', label: 'Simulated', hint: 'Offline demo — fakes a detected amount', network: false },
  { id: 'ocrspace', label: 'Real OCR (free)', hint: 'OCR.space — reads the actual receipt', network: true },
];

export const DEFAULT_OCR_MODE = 'simulated';

// Run OCR with the chosen mode. Returns { text, amount, provider }.
export async function runOcr(base64, mode = DEFAULT_OCR_MODE) {
  const fn = PROVIDERS[mode] || simulated;
  return fn(base64);
}
