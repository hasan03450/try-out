# Complete Implementation Guide - ZZP Check SaaS V2

This guide provides the complete roadmap to transform the MVP into a production SaaS.

## Phase 1: Core Setup (Day 1-2)

### 1.1 Environment Setup ✅ DONE
- Next.js 14 project created
- Dependencies installed
- TypeScript types defined
- Supabase schema ready

### 1.2 Configuration Files Needed

Create `.env.local`:
```bash
NEXT_PUBLIC_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx
SUPABASE_SERVICE_ROLE_KEY=eyJxxx
OPENAI_API_KEY=sk-xxx
MOLLIE_API_KEY=test_xxx
RESEND_API_KEY=re_xxx
RESEND_FROM_EMAIL=noreply@zzpcheck.nl
NEXT_PUBLIC_PREMIUM_PRICE=9.99
```xs

## Phase 2: Core Business Logic (Day 2-3)

### 2.1 Risk Engine (`src/lib/riskEngine.ts`)

Port your existing v1 risk engine logic:
- Keep the same scoring algorithm
- Add TypeScript types
- Export functions for each category

Key exports needed:
```typescript
export function calculateRiskScore(
  answers: QuestionnaireAnswers,
  contractData?: ContractData
): AnalysisResult
```

### 2.2 Action Plan Generator (`src/lib/actionPlanGenerator.ts`)

Generate improvements based on weak points:
```typescript
export function generateActionPlan(
  score: number,
  riskLevel: RiskLevel,
  categories: CategoryScores
): ActionPlan {
  const improvements: Improvement[] = [];
  
  // High-risk: Persoonlijke Arbeid
  if (categories.persoonlijkeArbeid.score > 60) {
    improvements.push({
      category: 'Persoonlijke arbeid',
      title: 'Maak vervangbaarheid expliciet',
      problem: 'Je mag niet uitbesteden of jezelf laten vervangen',
      solution: 'Neem in je contract op dat je werk mag uitbesteden.',
      template: `"Opdrachtnemer is gerechtigd zich te laten vervangen door een vergelijkbaar gekwalificeerde professional..."`,
      priority: 'high',
      timeframe: 'Bij volgende contractverlenging'
    });
  }
  
  // Add similar logic for other categories
  
  return {
    status: riskLevel === 'low' ? 'good' : riskLevel === 'medium' ? 'needsImprovement' : 'urgent',
    improvements,
    nextSteps: [
      'Download dit rapport als PDF',
      'Bespreek met opdrachtgever',
      'Pas contract aan',
      'Check opnieuw over 3 maanden'
    ]
  };
}
```

### 2.3 AI Integration (`src/lib/ai.ts`)

```typescript
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

export async function generateAIMotivation(
  answers: QuestionnaireAnswers,
  score: number,
  riskLevel: RiskLevel
): Promise<string[]> {
  const prompt = `Je bent een expert in Nederlandse arbeidsrecht en de Wet DBA.
  
Een ZZP'er heeft een risicoscore van ${score}% (${riskLevel} risico) op schijnzelfstandigheid.

Hun antwoorden:
${JSON.stringify(answers, null, 2)}

Geef 4-6 concrete bullet points die uitleggen waarom deze score zo is. 
Wees specifiek en verwijs naar de Wet DBA criteria.
Focus op de grootste risicopunten.

Format: Alleen de bullet points, één per regel, zonder nummers of bullets.`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.3,
    max_tokens: 500
  });

  const content = response.choices[0].message.content || '';
  return content.split('\n').filter(line => line.trim().length > 0);
}
```

## Phase 3: Database & API Routes (Day 3-4)

### 3.1 Analysis CRUD (`src/lib/db/analyses.ts`)

```typescript
import { supabase, supabaseAdmin } from '@/lib/supabase';
import { AnalysisResult } from '@/types';

export async function createAnalysis(data: Partial<AnalysisResult>) {
  const { data: analysis, error } = await supabase
    .from('analyses')
    .insert({
      email: data.email,
      score: data.score,
      risk_level: data.riskLevel,
      categories: data.categories,
      ai_motivation: data.aiMotivation,
      action_plan: data.actionPlan,
      answers: data.answers,
      contract_data: data.contractData
    })
    .select()
    .single();

  if (error) throw error;
  return analysis;
}

export async function getAnalysis(id: string) {
  const { data, error } = await supabase
    .from('analyses')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw error;
  
  return {
    id: data.id,
    email: data.email,
    score: data.score,
    riskLevel: data.risk_level,
    categories: data.categories,
    aiMotivation: data.ai_motivation,
    actionPlan: data.action_plan,
    isPaid: data.is_paid,
    createdAt: data.created_at,
    paidAt: data.paid_at,
    paymentId: data.payment_id
  } as AnalysisResult;
}

export async function markAsPaid(id: string, paymentId: string) {
  const { error } = await supabaseAdmin
    .from('analyses')
    .update({
      is_paid: true,
      paid_at: new Date().toISOString(),
      payment_id: paymentId
    })
    .eq('id', id);

  if (error) throw error;
}
```

### 3.2 API Route: Analyze (`src/app/api/analyze/route.ts`)

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { calculateRiskScore } from '@/lib/riskEngine';
import { generateActionPlan } from '@/lib/actionPlanGenerator';
import { generateAIMotivation } from '@/lib/ai';
import { createAnalysis } from '@/lib/db/analyses';
import { sendResultsPreviewEmail } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const { email, answers, contractData } = await request.json();

    // Calculate risk
    const result = calculateRiskScore(answers, contractData);
    
    // Generate AI motivation
    const aiMotivation = await generateAIMotivation(
      answers,
      result.score,
      result.riskLevel
    );
    
    // Generate action plan
    const actionPlan = generateActionPlan(
      result.score,
      result.riskLevel,
      result.categories
    );

    // Save to database
    const analysis = await createAnalysis({
      email,
      score: result.score,
      riskLevel: result.riskLevel,
      categories: result.categories,
      aiMotivation,
      actionPlan,
      answers,
      contractData,
      isPaid: false
    });

    // Send preview email (async, don't wait)
    sendResultsPreviewEmail(email, analysis.id, result.score, result.riskLevel)
      .catch(err => console.error('Email failed:', err));

    return NextResponse.json({
      analysisId: analysis.id,
      score: result.score,
      riskLevel: result.riskLevel
    });

  } catch (error) {
    console.error('Analysis error:', error);
    return NextResponse.json(
      { error: 'Analysis failed' },
      { status: 500 }
    );
  }
}
```

### 3.3 API Route: Payment Create (`src/app/api/payment/create/route.ts`)

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { createMollieClient } from '@mollie/api-client';

const mollieClient = createMollieClient({
  apiKey: process.env.MOLLIE_API_KEY!
});

export async function POST(request: NextRequest) {
  try {
    const { analysisId, email } = await request.json();

    const payment = await mollieClient.payments.create({
      amount: {
        currency: 'EUR',
        value: process.env.NEXT_PUBLIC_PREMIUM_PRICE || '9.99'
      },
      description: `ZZP Check - Volledig Rapport`,
      redirectUrl: `${process.env.NEXT_PUBLIC_URL}/resultaat/${analysisId}?payment=success`,
      webhookUrl: `${process.env.NEXT_PUBLIC_URL}/api/payment/webhook`,
      metadata: { analysisId, email }
    });

    return NextResponse.json({
      checkoutUrl: payment.getCheckoutUrl()
    });

  } catch (error) {
    console.error('Payment creation error:', error);
    return NextResponse.json(
      { error: 'Payment failed' },
      { status: 500 }
    );
  }
}
```

### 3.4 API Route: Payment Webhook (`src/app/api/payment/webhook/route.ts`)

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { createMollieClient } from '@mollie/api-client';
import { markAsPaid } from '@/lib/db/analyses';
import { sendPaymentConfirmationEmail } from '@/lib/email';

const mollieClient = createMollieClient({
  apiKey: process.env.MOLLIE_API_KEY!
});

export async function POST(request: NextRequest) {
  try {
    const { id } = await request.json();
    
    const payment = await mollieClient.payments.get(id);
    
    if (payment.status === 'paid') {
      const { analysisId, email } = payment.metadata;
      
      await markAsPaid(analysisId, payment.id);
      
      // Send confirmation email
      await sendPaymentConfirmationEmail(email, analysisId);
      
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ status: payment.status });

  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook failed' },
      { status: 500 }
    );
  }
}
```

## Phase 4: Email Service (Day 4)

### 4.1 Email Client (`src/lib/email.ts`)

```typescript
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendResultsPreviewEmail(
  email: string,
  analysisId: string,
  score: number,
  riskLevel: string
) {
  const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; }
    .container { max-width: 600px; margin: 0 auto; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
    .score { font-size: 48px; font-weight: bold; margin: 20px 0; }
    .badge { display: inline-block; padding: 10px 20px; border-radius: 20px; font-weight: bold; }
    .low { background: #10b981; color: white; }
    .medium { background: #f59e0b; color: white; }
    .high { background: #ef4444; color: white; }
    .content { background: white; padding: 30px; border: 1px solid #e5e7eb; }
    .cta { display: inline-block; background: #3b82f6; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>✅ Je ZZP Check is klaar!</h1>
    </div>
    <div class="content">
      <h2>Hoi 👋</h2>
      <p>Je schijnzelfstandigheid analyse is voltooid:</p>
      <div style="text-align: center; margin: 30px 0;">
        <div class="score">${score}%</div>
        <span class="badge ${riskLevel}">
          ${riskLevel === 'low' ? '✅ LAAG RISICO' : riskLevel === 'medium' ? '⚠️ MIDDEN RISICO' : '🚨 HOOG RISICO'}
        </span>
      </div>
      <p>Voor het volledige rapport met actieplan en templates:</p>
      <div style="text-align: center;">
        <a href="${process.env.NEXT_PUBLIC_URL}/resultaat/${analysisId}" class="cta">
          Bekijk Volledig Rapport →
        </a>
      </div>
    </div>
  </div>
</body>
</html>
  `;

  await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL!,
    to: email,
    subject: `✅ Je ZZP Check Score: ${score}%`,
    html
  });
}

export async function sendPaymentConfirmationEmail(
  email: string,
  analysisId: string
) {
  // Similar HTML template for payment confirmation
  // ... implementation
}
```

## Phase 5: Frontend Pages (Day 5-6)

### 5.1 Landing Page (`src/app/page.tsx`)

Modern hero section with:
- Value proposition
- Social proof
- CTA to start questionnaire
- Feature highlights
- Pricing (Free preview, €9.99 full)

### 5.2 Questionnaire Flow (`src/app/vragenlijst/page.tsx`)

Multi-step form with:
1. Email capture
2. Contract upload (optional)
3. Gezag questions
4. Persoonlijke Arbeid questions
5. Loon questions
6. Ondernemerschap questions
7. Submit & analyze

### 5.3 Results Page with Paywall (`src/app/resultaat/[id]/page.tsx`)

Layout:
- ✅ Always visible: Score circle, risk badge, category preview
- 🔒 Behind paywall: Detailed breakdown, AI motivation, action plan, templates, PDF download

Paywall overlay:
- Blur effect on premium content
- Clear value proposition
- "Unlock for €9.99" CTA
- Benefits list
- Mollie payment button

### 5.4 PDF Export (`src/lib/pdfGenerator.ts`)

Use jsPDF + html2canvas to generate PDF from results page.

## Phase 6: Polish & Launch (Day 7)

### 6.1 Legal Pages

- Privacy Policy (GDPR compliant)
- Terms of Service
- Disclaimer (no legal advice)
- Cookie policy

### 6.2 SEO & Meta Tags

- OpenGraph images
- Meta descriptions
- Structured data for Google

### 6.3 Analytics

- Vercel Analytics
- Track: conversions, drop-offs, payment success rate

### 6.4 Testing

- Test payment flow (Mollie test mode)
- Test emails
- Test PDF generation
- Mobile responsiveness

## Deployment Checklist

- [ ] Setup Supabase production database
- [ ] Add all env vars to Vercel
- [ ] Setup custom domain
- [ ] Configure Mollie webhook URL
- [ ] Configure Resend domain
- [ ] Test production payment flow
- [ ] Setup monitoring (Sentry)
- [ ] Add terms, privacy, disclaimer
- [ ] Launch! 🚀

## Post-Launch Improvements

Week 2:
- User dashboard (view past analyses)
- Email reminders (re-check after 3 months)
- Referral program
- Contract template library

Week 3-4:
- Blog for SEO
- Affiliate program
- API for accountants
- Whitelabel option

## Current MVP to V2 Migration

You already have:
✅ Working risk engine
✅ AI integration
✅ Question logic
✅ Action plan concept

You need to add:
- ⏳ Database (Supabase)
- ⏳ Payments (Mollie)
- ⏳ Email service (Resend)
- ⏳ Freemium UI
- ⏳ PDF export
- ⏳ Legal pages

Estimated time: 7-10 days for solo developer.

## Quick Start Command

```bash
# Copy v1 risk engine logic to v2
cp v1/src/utils/riskEngine.js v2/src/lib/riskEngine.ts
# Convert to TypeScript and adapt

# Start dev server
cd v2
npm run dev

# Open http://localhost:3000
```

## Support

Questions? Check:
- Next.js docs: https://nextjs.org/docs
- Supabase docs: https://supabase.com/docs
- Mollie docs: https://docs.mollie.com
- Resend docs: https://resend.com/docs

