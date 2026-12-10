# SevaVaani – Voice-first assistant for MeeSeva / e-Seva services

A kiosk web app that lets a citizen **speak** (Telugu, Hindi or English) to find the right government service, learn the documents and fee, fill the application by voice, confirm it, print a summary with a QR code, and get sent to the right counter.

Hackathon track: **Civic services** (India Runs on Voice, Scaler × Wispr).

Demo services: **1. Aadhaar** (new / correction / update) · **2. Ration card** (new / correction – Telangana MeeSeva) · **3. PAN** (new / correction / update).

## Run it (one command)

```bash
docker compose up --build
```

Open **http://localhost:3000** in Chrome or Edge, tap **TOUCH TO START**, and allow the microphone.
`localhost` counts as a secure page, so the microphone works.

No Docker? Any static server works, for example `python3 -m http.server 3000`.

**No secret keys and no environment variables are needed.** Speech input and speech output use the browser's built-in Web Speech API. See `.env.example`.

## How it follows the product flow

1. **Entry** – citizen touches start, speaks a language (English / हिन्दी / తెలుగు).
2. **Identify the service** – citizen says the service name (YES branch) or describes the problem (NO branch). The assistant finds the service and asks to confirm.
3. **Application preparation** – **Guide** (eligibility, documents, fee) → **Assist** (asks questions by voice) → **Validate** (format checks: Aadhaar 12 digits + checksum, PAN pattern, mobile, date of birth, age rules).
4. **Confirmation and output** – application summary. Citizen says yes → printable summary with token and QR. Says no → corrects any detail by voice or tap.
5. **Final destination** – counter number, QR code, "Service completed". Resets for the next citizen.

A live flow tracker on screen (the **Flow** button on small screens) shows each step as it happens.

## Files

| File | Purpose |
|---|---|
| `index.html` | Page structure, welcome screen, print slip |
| `styles.css` | Kiosk UI (tablet and phone) |
| `voice-utils.js` | Number words, dates, digit read-back (pure functions, unit tested: `node tests/voice.test.js`) |
| `app.js` | Voice engine (speech in and out), language understanding, service knowledge, validation, flow |
| `vendor/qrcode.js` | Open-source QR generator (`qrcode-generator`, MIT) |
| `Dockerfile`, `docker-compose.yml` | Serves the app with nginx on port 3000 |

## Facts and sources

Guidance is based on official sources: [uidai.gov.in](https://uidai.gov.in) (Aadhaar enrolment, update, fees), [incometax.gov.in](https://www.incometax.gov.in) and [Protean](https://www.proteantech.in) (PAN, Form 93), and the Telangana MeeSeva / Civil Supplies notices for ration cards. Fees and rules change, so the app always tells the citizen that the counter officer does the final verification. The printed summary is **not** an official government form.

## Honest limitations

- Understanding is rule-based (keywords in 3 languages), so it is predictable and needs no AI key. Natural phrases outside the keyword lists fall back to asking which of the 3 services is needed.
- Chrome and Edge only for voice (Chrome sends audio to Google's speech service, so it needs internet). Buttons and a type box work as backup.
- Counter numbers (04 / 02 / 06) are demo values. Ration card rules differ by state; the demo follows Telangana.
- Nothing is stored or sent by the app; the QR holds only a token, service code and counter.

## Built with

Built with AI assistance (Claude). Vanilla HTML/CSS/JS, no build step.
