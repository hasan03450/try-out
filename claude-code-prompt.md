# Poster Generator — Production Migration Prompt

I have a working single-file HTML prototype (`poster-generator.html`) for an AI poster generator using Google Gemini's Nano Banana Pro. I want to migrate it to a production-grade Next.js app, hosted on Vercel, with authentication, settings, and persistent storage. This is for **personal use only** — I'm the sole user.

## Goal

Transform the prototype into a deployable Next.js 15 app with:
- Google OAuth login (only my Google account can access — single-user lockdown)
- A settings page where I can store my Gemini API key encrypted in a database
- A clean dashboard with the existing poster generation features
- Deployed on Vercel with one click

## Tech Stack (use these exact choices)

- **Framework**: Next.js 15 (App Router) with TypeScript
- **Styling**: Tailwind CSS v4 + shadcn/ui components
- **Auth**: NextAuth.js v5 (Auth.js) with Google provider only
- **Database**: Vercel Postgres (Neon) via Prisma ORM
- **Encryption**: `@noble/ciphers` for AES-256-GCM (encrypt API key at rest)
- **State**: React Server Components where possible, `useState` for client interactivity
- **Deployment**: Vercel with environment variables

## Project Structure

```
poster-generator/
├── app/
│   ├── (auth)/
│   │   └── login/page.tsx                 # Google sign-in page
│   ├── (app)/
│   │   ├── layout.tsx                     # Authenticated layout with sidebar
│   │   ├── page.tsx                       # Main dashboard (poster generator)
│   │   └── settings/page.tsx              # Settings page (API key + preferences)
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts    # NextAuth handler
│   │   ├── generate/route.ts              # Server-side Gemini call (key never exposed to client)
│   │   └── settings/route.ts              # GET/POST encrypted user settings
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/                                # shadcn/ui components
│   ├── poster-card.tsx                    # Individual poster card with download
│   ├── dropzone.tsx                       # Drag-and-drop upload
│   ├── poster-grid.tsx                    # Grid of posters
│   ├── progress-bar.tsx                   # Generation progress
│   ├── settings-form.tsx                  # Settings form with API key
│   └── sidebar.tsx                        # Nav sidebar
├── lib/
│   ├── auth.ts                            # NextAuth config
│   ├── prisma.ts                          # Prisma client singleton
│   ├── encryption.ts                      # AES-256-GCM encrypt/decrypt helpers
│   ├── gemini.ts                          # Gemini API wrapper (server-side only)
│   └── prompts.ts                         # Poster prompt builder (port from prototype)
├── prisma/
│   └── schema.prisma                      # User + Settings models
├── middleware.ts                          # Route protection
├── .env.local.example                     # Template for env vars
├── README.md                              # Setup + deployment guide
└── package.json
```

## Critical Security Requirements

These are non-negotiable:

1. **API key encryption**: Store the Gemini key encrypted in the database (AES-256-GCM with a master `ENCRYPTION_KEY` env var, not stored next to the encrypted blob). Never log the key. Never send it to the client. The browser only ever sees a masked version like `AIza••••••••••••cD3F`.

2. **Single-user lockdown**: Hardcode my Google email as an allowed list. Reject any other Google account at the OAuth callback. Show a clean "Access denied" page for unauthorized users.

3. **Server-side generation**: The `/api/generate` route runs the Gemini call server-side. The browser sends the product image to your API; your API decrypts the key, calls Gemini, returns the poster. The Gemini API key MUST NEVER appear in client bundles or network responses.

4. **Rate limiting**: Add a simple in-memory rate limiter on `/api/generate` (max 10 requests/minute per user) to prevent runaway costs if my session token leaks.

5. **CSRF**: Use NextAuth's built-in CSRF protection. All mutating routes (`POST /api/settings`) should validate the session.

6. **Image upload validation**: Server-side, reject files >10MB, validate MIME type (image/jpeg, image/png, image/webp only), strip EXIF data before sending to Gemini.

7. **Content Security Policy**: Set strict CSP headers in `next.config.ts` — no inline scripts except where Next.js requires it.

## Database Schema (Prisma)

```prisma
model User {
  id            String    @id @default(cuid())
  email         String    @unique
  name          String?
  image         String?
  emailVerified DateTime?
  accounts      Account[]
  sessions      Session[]
  settings      Settings?
  posters       Poster[]
  createdAt     DateTime  @default(now())
}

model Account {
  // Standard NextAuth Account model — copy from auth.js docs
}

model Session {
  // Standard NextAuth Session model
}

model Settings {
  id                 String   @id @default(cuid())
  userId             String   @unique
  user               User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  geminiApiKey       String?  // Encrypted: base64(iv + ciphertext + authTag)
  defaultLanguage    String   @default("Dutch")
  defaultStyle       String   @default("modern minimalist with bold typography")
  defaultExtraPrompt String?
  updatedAt          DateTime @updatedAt
}

model Poster {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  originalUrl String   // Blob storage URL
  posterUrl   String   // Blob storage URL
  language    String
  style       String
  productName String?
  createdAt   DateTime @default(now())

  @@index([userId, createdAt])
}
```

For storing the actual generated images, use Vercel Blob storage. Don't store base64 in the database — store URLs.

## Features to Port from the Prototype

The existing `poster-generator.html` contains:

- **Drag-and-drop upload zone** with file input fallback
- **Settings row**: language select (Dutch, English, French, German, Spanish, Italian, Portuguese, Polish, Arabic), poster style select, optional extra prompt
- **Action bar**: "Generate posters" button (with count badge), "Download all as ZIP" button, "Clear all" button
- **Progress bar** showing X/Y processed during generation
- **Poster grid**: cards showing original thumbnail → spinner during generation → final poster, with individual download buttons and retry on error
- **Gemini API call**: `gemini-3-pro-image-preview` model with the carefully tuned prompt (port from prototype line-for-line — it's been heavily iterated on and works well)
- **Arabic RTL handling**: special instructions for Arabic typography in the prompt
- **ZIP download**: using JSZip to bundle all posters

Port the design language too — warm paper colors (`#faf8f5`, `#1a1714`, `#c8522a` accent), DM Serif Display + DM Sans fonts, the cozy editorial feel. Don't make it look like a generic shadcn dashboard.

## Settings Page

The settings page should have these sections:

1. **API Key** (most important section, at top)
   - Show masked key if one is saved: `AIza••••••••••••cD3F` with "Edit" and "Remove" buttons
   - When editing, show a password input with show/hide toggle
   - "Test connection" button that pings Gemini with the key and confirms it works (no charge — use the models.list endpoint, not generate)
   - Link to `aistudio.google.com/app/apikey` to get a key
   - Clear explanation: "Used server-side only, encrypted at rest with AES-256-GCM, never sent to your browser after saving"

2. **Defaults**
   - Default language (same options as the prototype)
   - Default style (same options as the prototype)
   - Default extra prompt (textarea, optional)
   - These pre-fill the dashboard form so I don't have to re-pick every time

3. **Account**
   - My email + Google avatar
   - Sign out button

4. **Danger zone**
   - "Delete all generated posters" button (clears Poster table + Blob storage for my account)

## API Routes

### `POST /api/generate`
**Body** (multipart/form-data):
- `image`: File (validated server-side)
- `language`: string
- `style`: string
- `extraPrompt`: string (optional)

**Behavior**:
1. Verify session — return 401 if not authenticated or not the allowed email
2. Check rate limit — return 429 if exceeded
3. Validate file (size, MIME, dimensions)
4. Fetch user's encrypted Gemini key from DB, decrypt
5. Build the poster prompt (use `lib/prompts.ts` — port from prototype)
6. Call Gemini `gemini-3-pro-image-preview` with image + prompt
7. Upload result to Vercel Blob, get URL
8. Save Poster record in DB
9. Return `{ posterUrl, posterId }`

**Errors**: Return clean JSON `{ error: 'human-readable Dutch message' }` for: missing API key, invalid key, quota exceeded, billing required, safety filter blocked, network errors.

### `GET /api/settings`
Returns settings with **masked API key** (never the raw key).

### `POST /api/settings`
Updates settings. If `geminiApiKey` is in the body, encrypt and store. If it's the masked value, ignore it (no overwrite).

### `DELETE /api/settings/api-key`
Removes the stored API key.

### `GET /api/posters`
List user's saved posters (with pagination, last 50).

### `DELETE /api/posters/[id]`
Delete a specific poster (DB + Blob).

## Encryption Helper

```typescript
// lib/encryption.ts
import { gcm } from '@noble/ciphers/aes';
import { randomBytes } from 'crypto';

const KEY = Buffer.from(process.env.ENCRYPTION_KEY!, 'hex'); // 32 bytes hex string

export function encrypt(plaintext: string): string {
  const iv = randomBytes(12);
  const cipher = gcm(KEY, iv);
  const ciphertext = cipher.encrypt(new TextEncoder().encode(plaintext));
  return Buffer.concat([iv, ciphertext]).toString('base64');
}

export function decrypt(payload: string): string {
  const data = Buffer.from(payload, 'base64');
  const iv = data.subarray(0, 12);
  const ciphertext = data.subarray(12);
  const cipher = gcm(KEY, iv);
  const plaintext = cipher.decrypt(ciphertext);
  return new TextDecoder().decode(plaintext);
}

export function maskKey(key: string): string {
  if (key.length < 12) return '••••';
  return key.slice(0, 4) + '••••••••••••' + key.slice(-4);
}
```

## NextAuth Config (single-user lockdown)

```typescript
// lib/auth.ts
import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { prisma } from './prisma';

const ALLOWED_EMAILS = process.env.ALLOWED_EMAILS?.split(',') ?? [];

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [Google],
  callbacks: {
    async signIn({ user }) {
      if (!user.email || !ALLOWED_EMAILS.includes(user.email)) {
        return false; // Reject
      }
      return true;
    },
    async session({ session, user }) {
      session.user.id = user.id;
      return session;
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
});
```

## Middleware

```typescript
// middleware.ts — protect all /(app) routes
import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export default auth((req) => {
  const isAuthRoute = req.nextUrl.pathname.startsWith('/login');
  if (!req.auth && !isAuthRoute) {
    return NextResponse.redirect(new URL('/login', req.url));
  }
  if (req.auth && isAuthRoute) {
    return NextResponse.redirect(new URL('/', req.url));
  }
});

export const config = {
  matcher: ['/((?!api/auth|_next/static|_next/image|favicon.ico).*)'],
};
```

## Environment Variables

Create `.env.local.example`:

```bash
# Database (provided by Vercel Postgres)
DATABASE_URL=
DIRECT_URL=

# NextAuth
AUTH_SECRET=                    # Generate with: openssl rand -base64 32
AUTH_URL=http://localhost:3000  # Auto-set by Vercel in production

# Google OAuth — get from console.cloud.google.com
AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=

# Encryption — 32-byte hex string
# Generate with: openssl rand -hex 32
ENCRYPTION_KEY=

# Single-user lockdown — your Google email(s), comma-separated
ALLOWED_EMAILS=your.email@gmail.com

# Vercel Blob
BLOB_READ_WRITE_TOKEN=
```

## Setup Instructions (include in README.md)

The README should walk through:

1. **Clone and install**
   ```bash
   git clone <repo>
   cd poster-generator
   npm install
   ```

2. **Set up Google OAuth**
   - Go to console.cloud.google.com → Credentials → Create OAuth Client ID
   - Type: Web application
   - Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google` and `https://<your-vercel-app>.vercel.app/api/auth/callback/google`
   - Copy Client ID and Secret to `.env.local`

3. **Set up database**
   - Create Vercel Postgres database in Vercel dashboard
   - Copy DATABASE_URL and DIRECT_URL
   - Run `npx prisma migrate dev`

4. **Generate secrets**
   ```bash
   openssl rand -base64 32  # for AUTH_SECRET
   openssl rand -hex 32     # for ENCRYPTION_KEY
   ```

5. **Set allowed email**
   - Add your Gmail address to `ALLOWED_EMAILS` in `.env.local`

6. **Run locally**
   ```bash
   npm run dev
   ```

7. **Deploy to Vercel**
   - Push to GitHub
   - Import in Vercel
   - Add all environment variables in Vercel dashboard
   - Add Vercel Postgres + Vercel Blob integrations
   - Update `AUTH_URL` to production URL
   - Update Google OAuth redirect URI with production URL

## UX Quality Bar

- **Loading states**: skeleton cards while posters generate, not just spinners
- **Error states**: clear Dutch error messages with retry buttons, never raw API errors
- **Empty states**: friendly illustrations + helpful copy (e.g., "Geen posters nog. Sleep een productfoto hierheen om te beginnen.")
- **Toasts**: use `sonner` for non-blocking notifications ("API key opgeslagen", "Poster gedownload")
- **Keyboard shortcuts**: Cmd+Enter to generate, Cmd+S on settings to save
- **Responsive**: works on phone too, settings stack vertically on mobile
- **Dark mode**: respect system preference, also a manual toggle in settings
- **Accessibility**: proper labels on all inputs, focus rings visible, ARIA labels on icon buttons

## What to Build First (work in this order)

1. Bootstrap Next.js + Tailwind + shadcn/ui
2. Set up Prisma schema + initial migration
3. Set up NextAuth with Google + single-email lockdown
4. Build the login page (simple, branded)
5. Build the settings page with API key encryption
6. Build the generate API route (server-side Gemini call)
7. Build the main dashboard UI (port from prototype)
8. Wire dashboard to API
9. Add Vercel Blob storage for generated posters
10. Add the "saved posters" history page
11. Polish: loading states, errors, toasts, dark mode
12. Write the README + deploy

## Reference

The existing prototype (`poster-generator.html`) contains the working Gemini prompt and the visual design language. Port both faithfully — the prompt has been iteratively tuned and the design has a deliberate warm-editorial aesthetic, not a generic SaaS look.

Specifically, port these from the prototype exactly:
- The full Gemini prompt text (search for `THE ATTACHED IMAGE IS THE EXACT PRODUCT`)
- The Arabic RTL instructions block
- The color palette: `--ink: #1a1714`, `--paper: #faf8f5`, `--accent: #c8522a`
- The font pairing: DM Serif Display (display) + DM Sans (body)
- The card hover animation (slight translateY)
- The drop zone style with dashed border

Begin by creating the project structure, then ask me before any major architectural decision. After each completed step, summarize what was built so I can verify before moving on.
