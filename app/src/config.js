// ⚠️ IMPORTANT — set this to your computer's LAN IP, not localhost.
// A phone running Expo Go cannot reach "localhost" (that points at the phone).
//
// 1. Find your IP:  Windows -> `ipconfig` (IPv4 Address, e.g. 192.168.1.5)
// 2. Replace the IP below, keep the port (5001) and "/api".
// 3. Make sure the phone and computer are on the SAME Wi-Fi.
//
// If you run the app in an Android emulator, use http://10.0.2.2:5001/api
// If you run it in the iOS simulator, http://localhost:5001/api works.
// export const API_BASE_URL = 'http://192.168.1.5:5001/api';
export const API_BASE_URL = 'http://10.176.18.64:5001/api';

// ─── OCR (receipt scanning) ──────────────────────────────────────────────────
// Real OCR uses the free OCR.space API. The demo key "helloworld" works for light
// testing; for higher limits get a free key at https://ocr.space/ocrapi and paste
// it here. Switch between Simulated and Real OCR in the app's Settings screen.
export const OCR_SPACE_API_KEY = 'helloworld';
