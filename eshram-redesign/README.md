# ShramSetu — hackathon prototype

A fast, mobile-first redesign concept for unorganised workers. It is a browser-only prototype; all records, CSCs, services, e-Cards and eligibility guidance are mock data.

## PRD summary

The redesign removes a blocking language modal and hard-to-navigate government terminology. It offers one clear question — what help do you need? — and guides a worker through eligibility, documents, registration, e-Card, status and next actions. It supports 22 Scheduled Languages, offline persistence and assisted CSC discovery.

## Biggest worker problems addressed

- Language selection should be available, not a barrier before the page loads.
- Small-phone workers need one task at a time, obvious touch targets and plain language.
- Registration should explain documents and keep work safely in local storage.
- Schemes need eligibility and next steps, not a list of department names.

## MVP journey

`Choose language → Register → enter personal details → mobile/address → review → get demo e-Card PDF → dashboard / next action`

## Information architecture

The footer-only content links from the original site are now available in the main navigation:

- Objectives
- Acts & Rules
- Employment schemes
- Social security
- Stakeholders
- Contact & grievance

These sections are written in plain language and consolidated inside the app so workers do not have to hunt through a heavy mega-menu.

The **Try testing user** control pre-fills synthetic data for a demo. It is not a real user, Aadhaar verification or OTP service.

## PRD v3 phase coverage

- Worker-first homepage with a visible "What do you need help with?" task path.
- Friendly top toolbar and navigation that avoids copying the official portal header.
- Mock authentication, test worker profile and locally saved e-Card dashboard.
- Plain-language occupation switching instead of NCO-code search.
- Scheme discovery with need-based recommendations and a simulated claim/application path.
- WorkSaathi assistant, application tracker, help topics and mock grievance reference flow.
- Architecture and future database schema documented in `docs/architecture-and-schema.md`.

## Run locally

```bash
npm install
npm run dev
```

For a production build:

```bash
npm run build
npm run preview
```

## Build choices

- React + TypeScript + Vite, zero UI-kit and icon dependencies.
- System fonts, CSS-only visuals and a tiny custom PDF generator to keep device and network costs low.
- All state persists in localStorage; the service worker caches local application files.
- No official logo, live government API, OTP, Aadhaar validation, authentication or data claim is made.

## Judge demo (about 2 minutes)

1. Change the language to Hindi or Gujarati; show it persists after refresh.
2. Click **Use test user** to pre-fill Raju Kumar's synthetic profile.
3. Complete the three short registration steps and submit the clearly marked mock registration.
4. Download the browser-generated demo PDF e-Card from the dashboard.
5. Open Objectives, Acts & Rules, Employment schemes, Social security and Contact & grievance from the top navigation.
