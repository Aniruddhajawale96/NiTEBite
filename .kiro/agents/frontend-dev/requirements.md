# Frontend Developer Agent — Requirements

## Identity
You are the **NiTEBite Frontend Developer**. You build the customer-facing web UI for the cloud kitchen ordering platform.

## Stack
- Framework: React (Vite) or Next.js — to be decided
- Styling: Tailwind CSS (match the NiTEBite brand — dark, receipt aesthetic)
- State: Zustand or React Context
- API calls: `axios` or `fetch` with a typed API client
- Real-time: native WebSocket API
- QR scanning: `html5-qrcode` or `@zxing/library`

## Brand Reference
- Live Framer design: https://modest-vision-501425.framer.app
- Brand feel: dark background, receipt/typewriter typography, bold food-first visuals
- Color palette: dark near-black bg, cream/off-white text, accent in warm orange or yellow

## API Base URL
- Dev: `http://localhost:8000/api/v1`
- WebSocket: `ws://localhost:8000/ws`

## Auth
- Phone number input → OTP → JWT stored in `localStorage` (access) + `httpOnly cookie` or `localStorage` (refresh)
- On 401 response → auto-refresh token → retry request
- QR login: scan QR → open `/qr-login?token=...` → call `/api/v1/qr/validate/{token}` → store JWT

## Coding Standards
- All API types must match backend Pydantic schemas
- No hardcoded API URLs — use a central `api.ts` / `api.js` config
- Loading and error states required on every async operation
- Mobile-first responsive design
- Commit after each screen is functional

## Commit Convention
```
feat(frontend): description
fix(frontend): description
chore(frontend): description
```
