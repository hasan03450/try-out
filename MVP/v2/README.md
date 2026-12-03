# ZZP Schijnzelfstandigheid Check - SaaS V2

Production-ready Next.js SaaS for Dutch freelancers to check their risk of being classified as "schijnzelfstandig" (false self-employment) under the DBA law.

## Features

- ✅ AI-powered risk analysis (OpenAI GPT-4o-mini)
- 💳 Freemium model with Mollie payments (iDEAL)
- 📧 Email capture and automated notifications
- 📋 Concrete action plans with contract templates
- 📄 PDF export functionality
- 🎨 Modern UI with Tailwind CSS
- 🗄️ Supabase for data storage
- 🔒 GDPR compliant with legal pages

## Setup

### 1. Install Dependencies

```bash
cd v2
npm install
```

### 2. Configure Environment

Create `.env.local` from `env.example` and fill in:

- Supabase URL and keys
- OpenAI API key
- Mollie API key
- Resend API key for emails

### 3. Setup Database

Run the SQL in `supabase-schema.sql` in your Supabase SQL editor.

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/                 # Next.js 14 App Router
│   ├── page.tsx        # Landing page
│   ├── vragenlijst/    # Questionnaire flow
│   ├── resultaat/      # Results with paywall
│   └── api/            # API routes
├── components/         # React components
├── lib/               # Utilities and integrations
└── types/             # TypeScript types
```

## Deployment

### Vercel (Recommended)

```bash
vercel --prod
```

Add all environment variables in Vercel dashboard.

## Pricing

- Free: Basic risk score preview
- Premium (€9.99): Full analysis, action plan, templates, PDF export

## Tech Stack

- Next.js 14 + React + TypeScript
- Tailwind CSS
- Supabase (PostgreSQL)
- OpenAI API
- Mollie Payments
- Resend (emails)
- jsPDF + html2canvas

## License

Proprietary - All rights reserved
