# PosterStudio — AI Product Poster Generator

Generate professional e-commerce marketing posters from product photos using Google Gemini AI. Single-user Next.js app with Google OAuth, encrypted API key storage, and Vercel deployment.

---

## Setup

### 1. Clone and install

```bash
git clone <repo-url>
cd product-poster-generator
nvm use 20   # requires Node 20+
npm install
```

### 2. Set up Google OAuth

1. Go to [console.cloud.google.com](https://console.cloud.google.com) → **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth 2.0 Client ID**
3. Application type: **Web application**
4. Add Authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://<your-vercel-app>.vercel.app/api/auth/callback/google`
5. Copy the **Client ID** and **Client Secret**

### 3. Set up database

1. Create a **Vercel Postgres** (Neon) database in the Vercel dashboard
2. Copy `DATABASE_URL` and `DIRECT_URL` from the connection settings

### 4. Generate secrets

```bash
openssl rand -base64 32   # → AUTH_SECRET
openssl rand -hex 32      # → ENCRYPTION_KEY
```

### 5. Configure environment

```bash
cp .env.local.example .env.local
# Fill in all values in .env.local
```

Required env vars:

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | Vercel Postgres connection string |
| `DIRECT_URL` | Direct Postgres connection (for migrations) |
| `AUTH_SECRET` | Random 32-byte base64 string |
| `AUTH_URL` | `http://localhost:3000` (local) or your Vercel URL |
| `AUTH_GOOGLE_ID` | Google OAuth Client ID |
| `AUTH_GOOGLE_SECRET` | Google OAuth Client Secret |
| `ENCRYPTION_KEY` | Random 32-byte hex string (64 chars) |
| `ALLOWED_EMAILS` | Your Gmail address (comma-separated for multiple) |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob token (optional in dev — uses base64 fallback) |

### 6. Run database migrations

```bash
npx prisma migrate dev --name init
```

### 7. Run locally

```bash
npm run dev
# Open http://localhost:3000
```

---

## Deployment (Vercel)

1. Push to GitHub
2. Import in [Vercel](https://vercel.com/new)
3. Add all environment variables in Vercel dashboard → **Settings** → **Environment Variables**
4. Add integrations: **Vercel Postgres** + **Vercel Blob** (Storage tab)
5. Update `AUTH_URL` to your production URL (e.g. `https://posterstudio.vercel.app`)
6. Update the Google OAuth redirect URI to include your production domain
7. Deploy

---

## Getting a Gemini API Key

1. Go to [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
2. Create a new key
3. Paste it into **Settings** → **API Key** in the app

The key is stored encrypted (AES-256-GCM) in the database and never sent to your browser.

---

## Architecture

```
Browser → /api/generate → decrypt key → Gemini API → Vercel Blob → DB
```

- **Auth**: NextAuth v5 with Google provider, single-email allowlist
- **API key**: AES-256-GCM encrypted at rest, never in client bundles
- **Rate limiting**: 10 requests/minute per user (in-memory)
- **Image validation**: Server-side MIME check, 10MB limit, EXIF stripping via sharp
- **Dev mode**: If `BLOB_READ_WRITE_TOKEN` is absent, returns base64 directly (no DB record)
