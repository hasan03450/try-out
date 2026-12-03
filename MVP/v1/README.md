# ZZP Risico Check NL – MVP

MVP webapp voor het inschatten van risico op schijnzelfstandigheid in Nederland op basis van contractscan en praktijkvragen.

## Starten

1) Vereisten: Node.js 18+
2) Installeer afhankelijkheden:
```
npm install
```
Voor PDF en OCR (optioneel):
```
npm install pdf-parse tesseract.js
```
3) Start:
```
npm run start
```
Open `http://localhost:3000`.

## Functionaliteit
- Contract upload (PDF/txt/afbeelding). Zonder extra modules wordt alleen txt verwerkt.
- Extractie van: tarief, locatie, werktijden, vervangbaarheid, duur, exclusiviteit.
- Vragenlijst gebaseerd op Deliveroo/Uber criteria en Belastingdienst signalen.
- AI-achtige risicoscore (0–100) met breakdown per criterium.
- Actieplan met stappen, e-mailtemplates en checklist.

## Beperkingen
- Voor PDF-tekst is `pdf-parse` nodig.
- Voor OCR van afbeeldingen is `tesseract.js` nodig en kan traag zijn.

## Configuratie (ENV)
- `PORT` (default: 3000)
- `TRUST_PROXY` (true/false, default: false)
- `ALLOWED_ORIGINS` (comma-gescheiden lijst voor CORS; leeg = alles toestaan)
- `RATE_LIMIT_WINDOW_MS` (default: 900000)
- `RATE_LIMIT_MAX` (default: 100)
- `ENABLE_PDF` (default: true)
- `ENABLE_OCR` (default: false)
- `MAX_UPLOAD_MB` (default: 15)

Maak eventueel een `.env` aan met bovenstaande variabelen.

## Docker
Build:
```
docker build -t zzp-risk-mvp:latest .
```
Run:
```
docker run -p 3000:3000 \
  -e ENABLE_PDF=true \
  -e ENABLE_OCR=false \
  --name zzp-risk zzp-risk-mvp:latest
```

## Security & privacy
- Helmet, CORS, rate limiting en compressie geconfigureerd.
- Uploads worden in-memory verwerkt (geen opslag).
- Alleen toegestane bestandstypen: pdf/txt/png/jpg/jpeg/webp.
- Payloads gevalideerd met Zod.


