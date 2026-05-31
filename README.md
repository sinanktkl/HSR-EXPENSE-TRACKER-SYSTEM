# HSR-expense-tracker 📊

A cross-platform **mobile app** (React Native + Expo) with a **Node/Express + MongoDB**
backend that lets users record income & expenses, categorize transactions, set
budgets, visualize spending with charts, and export their data.

## ✨ Features

- 🔐 **Accounts** with JWT auth — data syncs to the cloud (MongoDB Atlas)
- 💸 **Add / edit / delete** income & expense transactions
- 🏷️ **15 categories** with icons, filtered by income/expense
- 📅 **Monthly view** with prev/next month navigation
- 📈 **Dashboard charts** — spending-by-category **pie**, top-categories **bar graph**,
  and a 6-month income/expense **line** trend
- 🎯 **Budgets & limits** — monthly cap per category with progress bars that warn
  when you're near (80%) or over the limit
- 🔁 **Recurring transactions** (daily / weekly / monthly) e.g. salary, rent
- 🧾 **Receipt capture + dual-mode OCR** — snap a photo and choose, in Settings, between:
  - **Simulated** — offline demo, fakes a detected amount (no key, great for presentations)
  - **Real OCR (free)** — reads the actual receipt via the free [OCR.space](https://ocr.space) API
  and auto-detects the total. Built as a pluggable service ([src/services/ocr.js](app/src/services/ocr.js))
  so it can be upgraded to Google Vision / Azure / Textract later by adding one function.
- 📤 **CSV export & share** of all transactions
- 🎨 **4 switchable themes** (Aurora, Midnight, Sunset, Forest) — colors in one token file
- 💱 **Multiple currencies** (₹ $ € £ ¥ …)

## 🛠 Tech Stack

| Layer | Tech |
|---|---|
| Mobile app | React Native, **Expo SDK 54**, React Navigation, react-native-chart-kit |
| Backend | Node.js, Express, Mongoose |
| Database | MongoDB Atlas |
| Auth | JWT + bcrypt |

## 📁 Structure

```
expense-tracker/
├── server/   # Express + Mongoose REST API
│   └── src/
│       ├── models/        User, Transaction, Budget
│       ├── routes/        auth, transactions, budgets, stats
│       ├── constants/     shared category catalog
│       └── seed.js        demo user + sample data
└── app/      # Expo React Native client
    └── src/
        ├── theme/         themes.js (TOKENS) + ThemeContext
        ├── context/       AuthContext
        ├── api/           axios client
        ├── navigation/    RootNavigator (auth gate + tabs)
        ├── screens/       Home, Transactions, AddTransaction, Budgets, Settings, auth/
        ├── components/     shared themed UI kit
        └── config.js      ⚠️ set your API URL here
```

## 🚀 Getting started

### 1. MongoDB Atlas
You can **reuse the same free Atlas cluster** from the Hostel project — just use a
different database name (`expense`). If you need to create one, see the Hostel
project's README for step-by-step Atlas instructions. Copy your connection string.

### 2. Backend
```bash
cd expense-tracker/server
npm install
# edit .env -> paste MONGODB_URI (with /expense as the db name) + a JWT_SECRET
npm run seed     # creates demo@expense.com / demo123 with sample data
npm run dev      # starts API on http://localhost:5001
```

### 3. Find your computer's IP and set it in the app
The phone can't reach `localhost`. Get your LAN IP:
```powershell
ipconfig    # look for IPv4 Address, e.g. 192.168.1.5
```
Open [app/src/config.js](app/src/config.js) and set:
```js
export const API_BASE_URL = 'http://YOUR_IP:5001/api';
```
(Android emulator: `http://10.0.2.2:5001/api` · iOS simulator: `http://localhost:5001/api`)

### 4. Run the app
```bash
cd expense-tracker/app
npm install
npx expo install   # aligns native deps to the installed Expo SDK (recommended)
npx expo start
```
Scan the QR code with **Expo Go** (Android/iOS) — phone and PC on the **same Wi-Fi**.

### Demo login
```
demo@expense.com / demo123
```

## 📝 Notes & limitations
- **OCR has two modes** (switch in Settings → Receipt OCR):
  - *Simulated* — no network, fakes the detected amount. Best for offline demos.
  - *Real OCR (free)* — uses OCR.space. The bundled demo key `helloworld` works for
    light testing; add your own free key in [app/src/config.js](app/src/config.js)
    (`OCR_SPACE_API_KEY`) for higher limits.
  - **Why OCR.space and not Tesseract?** Tesseract needs native modules / a custom
    dev build and won't run in **Expo Go**. OCR.space is a plain HTTPS call, so it
    works in Expo Go today. To use Tesseract or a paid enterprise API later, add a
    provider function in [app/src/services/ocr.js](app/src/services/ocr.js) — the
    rest of the app already routes through it.
- Receipt images are stored as base64 on the transaction so they sync across devices
  (kept small via low capture quality). For large-scale use, switch to object storage.
- The backend runs on port **5001** so it can coexist with the Hostel API (5000).
