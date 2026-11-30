# ShramSetu (श्रमसेतु)

[![React 18](https://img.shields.io/badge/React-18.3.1-blue?style=for-the-badge&logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-7.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![PWA](https://img.shields.io/badge/PWA-Offline_First-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white)](https://web.dev/progressive-web-apps/)

**ShramSetu** is a worker-first civic tech redesign of India's e-Shram portal designed specifically for unorganised and gig workers. Built around accessibility, plain language, and low-bandwidth resilience, ShramSetu streamlines welfare scheme discovery, eligibility verification, and digital worker registration across all **22 Eighth-Schedule Official Indian Languages**.

Developed by **Kusumesh Talokar** (Newton School of Technology, Pune).

---

## 📌 Problem Statement

For millions of India’s unorganised workers—including construction laborers, street vendors, domestic helpers, and agricultural workers—accessing state welfare benefits is severely hindered:
1. **Language & Literacy Barriers**: Official portals rely on dense bureaucratic English/Hindi and technical National Classification of Occupations (NCO) codes.
2. **Poor Mobile Ergonomics**: Government portals are desktop-centric with heavy payloads that fail or freeze on affordable mobile smartphones.
3. **Connectivity Fragility**: Poor network coverage causes lost registration form states, forcing workers to start over repeatedly.
4. **Bureaucratic Overhead**: Complex multi-step authentication cycles without offline draft preservation.

---

## 💡 Solution & Key Features

- 🇮🇳 **22 Scheduled Indian Languages**: Native localization bundles for Hindi, Marathi, Bengali, Telugu, Tamil, Gujarati, Urdu, Kannada, Odia, Malayalam, Punjabi, Assamese, Maithili, Santali, Kashmiri, Nepali, Konkani, Sindhi, Dogri, Manipuri, Bodo, and Sanskrit.
- 📶 **Offline-First PWA Architecture**: Native Service Worker (`sw.js`) caches application shells and assets; `localStorage` transparently retains multi-step registration drafts across browser restarts.
- 🪪 **Client-Side Vector PDF e-Cards**: Instant generation of downloadable worker identification cards synthesized directly in the browser without server roundtrips.
- 📍 **Assisted Common Service Centre (CSC) Locator**: Interactive discovery filtering by State, District, and PIN code for in-person assistance.
- 🔍 **Plain-Language Welfare Scheme Matching**: Replaces multi-digit bureaucratic NCO codes with accessible, categorized occupation choices (e.g. Construction, Street Vending, Agriculture).

---

## ⚡ Tech Stack

- **Client**: React 18, TypeScript, Vite 7
- **Styling**: Tailwind CSS & CSS Custom Properties
- **Localization**: Custom lightweight JSON localization engine (zero bloated i18n libraries)
- **Offline / PWA**: Native Service Worker, Cache API, Web Storage API
- **Document Synthesis**: Custom client-side vector PDF generation

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ or 20+
- npm or pnpm

### Installation
```bash
# Clone the repository
git clone https://github.com/kusuuumesh23/ShramSetu.git
cd ShramSetu

# Install dependencies
npm install

# Start local development server
npm run dev
```

Visit `http://localhost:5173` to explore the application.

### Production Build
```bash
npm run build
npm run preview
```

---

## 👤 Author

**Kusumesh Talokar**  
- B.Tech in Computer Science & Artificial Intelligence, Newton School of Technology (NST Pune)
- **Portfolio**: [kusumeshportfolio.vercel.app](https://kusumeshportfolio.vercel.app)
- **GitHub**: [@kusuuumesh23](https://github.com/kusuuumesh23)
- **Email**: [tkusumesh@gmail.com](mailto:tkusumesh@gmail.com)
