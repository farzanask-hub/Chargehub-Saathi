# ChargeHub Saathi ⚡
**One app. One conversation. Smarter EV charging.**

ChargeHub Saathi is a mobile-friendly, voice-first EV charging companion prototype designed around Indian EV journeys.

## Prototype features
- Responsive mobile and desktop interface
- Browser speech recognition when supported, plus text input
- Voice responses through browser speech synthesis
- Demo charger cards, price comparison, compatibility and backup
- Illustrative Charge Confidence Score
- Local demo issue reporting
- External map-search demonstration
- Clearly labelled sample station information
- Starts without API keys

## Run locally
Requires Node.js 18+.

```bash
node server.js
```
Open http://localhost:3000

## Run with Docker
```bash
docker compose up --build
```
Open http://localhost:3000

## Important demo limitations
Station names, prices, distances, and availability are sample data for demonstration. The score is illustrative, not a guarantee. GPS, live station APIs, real navigation, and cloud community reporting are not connected. Browser voice recognition may require HTTPS or localhost and may vary by browser/device. If voice is unavailable, use the text input.

## Team
Built as a hackathon prototype for Round 2.
