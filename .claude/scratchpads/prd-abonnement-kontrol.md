# Product Requirements Document

## Abonnement Kontrol — Danish Subscription Management Platform

**Version:** 1.0  
**Date:** January 6, 2026  
**Author:** Thomas / Fenri  
**Status:** Draft

---

## Executive Summary

Abonnement Kontrol is a subscription management platform designed specifically for the Danish market. The product helps Danish families gain complete visibility over their subscriptions, save money by identifying unused services, and simplify the often-frustrating cancellation process unique to Danish services.

Unlike international competitors (Rocket Money, Trim), this product is built from the ground up for Danish consumers — with native support for Danish cancellation flows, Betalingsservice integration, and local affiliate partnerships.

**Core Value Proposition:** "Spar penge ved at få overblik over alle dine abonnementer"

---

## Market Opportunity

### Problem Statement

Danish households subscribe to an average of 8-12 recurring services (streaming, fitness, insurance, mobile, utilities, SaaS tools). Common pain points include:

1. **No centralized overview** — subscriptions spread across bank statements, e-Boks, emails
2. **Forgotten subscriptions** — services signed up for and never cancelled
3. **Complex cancellation** — Danish services often require specific notice periods, written requests, or phone calls
4. **Binding periods** — legal maximum of 6 months, but easily forgotten
5. **Price creep** — gradual increases that go unnoticed

### Target Market

**Primary (MVP):** Danish families (2.8M households)

- Dual-income households juggling multiple streaming, fitness, and utility subscriptions
- Age 25-55, digitally comfortable but time-poor
- Pain point: "We're definitely paying for stuff we don't use"

**Secondary (Post-MVP):** Danish SMBs

- SaaS sprawl in small businesses
- Finance/ops people wanting visibility
- Higher willingness to pay, longer sales cycles

### Competitive Landscape

| Competitor   | Market | Danish Support | Cancellation Help |
| ------------ | ------ | -------------- | ----------------- |
| Rocket Money | US     | ❌             | ✅ (US services)  |
| Trim         | US     | ❌             | ✅ (US services)  |
| Spiir        | DK     | Partial        | ❌                |
| Lunar        | DK     | Partial        | ❌                |
| Bobby        | Global | ❌             | ❌                |

**Gap:** No dedicated Danish solution with cancellation assistance and local integrations.

---

## Product Strategy

### Phased Approach

| Phase  | Timeline  | Focus                                                               | Revenue             |
| ------ | --------- | ------------------------------------------------------------------- | ------------------- |
| MVP    | Month 1-2 | Core tracking + cancellation guides + **affiliate recommendations** | Affiliate           |
| V1.1   | Month 3-4 | Browser extension + Betalingsservice import                         | Affiliate           |
| V1.5   | Month 5-6 | Email scanning + family sharing                                     | Affiliate + Premium |
| V2.0   | Month 8+  | Expanded affiliate + partnerships                                   | Affiliate + Premium |
| Future | TBD       | Bank sync (if viable)                                               | Full stack          |

### Revenue Model

**Freemium + Affiliate Hybrid (Affiliate from Day 1)**

| Tier                | Price       | Features                                                                                        |
| ------------------- | ----------- | ----------------------------------------------------------------------------------------------- |
| **Free**            | 0 kr        | Manual tracking, basic reminders, cancellation guides, **affiliate recommendations**            |
| **Premium**         | 249 kr/year | Email scanning, family sharing, smart reminders, price alerts, **no affiliate recommendations** |
| **Family** (future) | 399 kr/year | Unlimited members, usage tracking, annual audit report                                          |

**Revenue Streams:**

| Stream                | MVP            | V1.5+                  |
| --------------------- | -------------- | ---------------------- |
| Affiliate commissions | ✅ From launch | ✅ Expanded categories |
| Premium subscriptions | ❌             | ✅ 249 kr/year         |
| B2B licensing         | ❌             | Future                 |

**Affiliate Revenue (MVP Focus):**

- Insurance leads: 60-275 kr per lead
- Mobile signups: 100-300 kr per signup
- Broadband signups: 100-300 kr per signup

The freemium model means affiliate recommendations are shown to all free users, maximizing exposure. Premium users pay to remove recommendations — this creates a clear value exchange.

---

## MVP Specification

### MVP Scope

The MVP focuses on validating core demand with minimal development investment. Users should be able to:

1. Manually add and manage subscriptions
2. See total monthly/annual spend
3. Receive reminders before binding periods end
4. Access cancellation guides for Danish services
5. Calculate their "Årligt Spild" (annual waste)

### MVP Features

#### F0: Affiliate Recommendations (Revenue)

**Purpose:** Generate revenue from day one by recommending cheaper alternatives to users' current subscriptions.

**User Stories:**

- As a user, I see recommendations for cheaper alternatives when viewing my subscriptions
- As a user, I can click through to switch providers via affiliate links
- As a user, I understand that recommendations are sponsored (transparent disclosure)

**Implementation:**

1. **Category-based recommendations:**
   - When user adds a subscription in a supported category, show alternatives
   - Categories at launch: Insurance, Mobile, Broadband
   - Display: "Du betaler [X] kr/md for [Service]. Spar penge med disse alternativer:"

2. **Affiliate Network Integration:**
   | Category | Partner | Network | Commission |
   |----------|---------|---------|------------|
   | Insurance | Findforsikring.dk | Partner-Ads | 60 kr/lead |
   | Insurance | Cover Forsikring | Partner-Ads | 275 kr/lead |
   | Mobile | Oister, CBB, etc. | Adtraction | 100-300 kr/signup |
   | Broadband | Various | Adtraction | 100-300 kr/signup |

3. **Tracking:**
   - Use affiliate network tracking links
   - Log clicks internally for conversion analysis
   - Dashboard for admin to monitor affiliate performance

4. **Disclosure:**
   - Clear text: "Vi modtager provision hvis du skifter via vores links"
   - Positioned near recommendations, not hidden

**Data Model:**

```
AffiliatePartner {
  id: UUID
  name: string
  category: enum (insurance, mobile, broadband, electricity)
  network: enum (partner_ads, adtraction, direct)
  affiliate_link: string
  commission_type: enum (per_lead, per_sale, percentage)
  commission_amount: decimal
  commission_description: string
  logo_url: string
  tagline: string (e.g., "Spar op til 40% på bilforsikring")
  is_active: boolean
  priority: integer (for ordering)
  created_at: timestamp
  updated_at: timestamp
}

AffiliateClick {
  id: UUID
  user_id: UUID
  partner_id: UUID
  subscription_id: UUID (which subscription triggered this)
  clicked_at: timestamp
  converted: boolean (updated via webhook if available)
  commission_earned: decimal (if converted)
}
```

**Acceptance Criteria:**

- [ ] Recommendations display on subscription detail page for supported categories
- [ ] Affiliate links include proper tracking parameters
- [ ] Click events logged in database
- [ ] Disclosure text visible near all recommendations
- [ ] Admin can add/edit/disable affiliate partners
- [ ] Admin dashboard shows clicks and estimated revenue

**Placement in UI:**

1. **Subscription detail page:** "Billigere alternativer" section below subscription info
2. **Dashboard widget:** "Spar penge" card highlighting top savings opportunities
3. **Post-add prompt:** After adding subscription in supported category, show modal with alternatives

**Revenue Projection (Conservative):**

- 500 MVP users, 20% have insurance/mobile/broadband subscriptions = 100 users exposed
- 5% click-through rate = 5 clicks/month
- 20% conversion rate = 1 conversion/month
- Average commission: 150 kr
- **MVP monthly affiliate revenue: ~150-300 kr**

At scale (5,000 users):

- 1,000 users exposed to recommendations
- 50 clicks/month → 10 conversions/month
- **~1,500-3,000 kr/month**

---

#### F1: Subscription Management (Core)

**User Stories:**

- As a user, I can add a subscription with name, price, billing cycle, and renewal date
- As a user, I can categorize subscriptions (streaming, fitness, insurance, etc.)
- As a user, I can mark a subscription as "shared" with family
- As a user, I can archive cancelled subscriptions

**Data Model:**

```
Subscription {
  id: UUID
  user_id: UUID
  name: string
  provider: string (optional, linked to provider database)
  price: decimal
  currency: DKK (default)
  billing_cycle: enum (monthly, quarterly, yearly)
  next_billing_date: date
  binding_end_date: date (optional)
  notice_period_days: integer (default 30)
  category: enum
  status: enum (active, paused, cancelled)
  payment_method: enum (card, betalingsservice, invoice, other)
  notes: text
  created_at: timestamp
  updated_at: timestamp
}
```

**Acceptance Criteria:**

- [ ] User can CRUD subscriptions
- [ ] Dashboard shows total monthly and annual spend
- [ ] Subscriptions grouped by category with subtotals
- [ ] Visual indicator for subscriptions with upcoming binding end dates

#### F2: Reminder System

**User Stories:**

- As a user, I receive an email/push notification 7 days before my binding period ends
- As a user, I can customize reminder timing (7, 14, 30 days)
- As a user, I receive a monthly summary of upcoming charges

**Acceptance Criteria:**

- [ ] Email notifications sent on schedule
- [ ] User can configure notification preferences
- [ ] Monthly summary email with all upcoming charges

#### F3: Cancellation Guide Database

**User Stories:**

- As a user, I can view step-by-step cancellation instructions for a specific service
- As a user, I can see the "Afmeld Score" (difficulty rating) for each service
- As a user, I can contribute updates to cancellation guides

**Data Model:**

```
Provider {
  id: UUID
  name: string
  category: enum
  website: url
  afmeld_score: integer (1-5, 5 = easiest)
  cancellation_method: enum (online, email, phone, letter)
  cancellation_url: url (optional)
  notice_period_days: integer
  binding_period_months: integer (optional)
  instructions: markdown text
  tips: text
  last_verified: date
  verified_by: enum (staff, community)
  created_at: timestamp
  updated_at: timestamp
}
```

**Initial Provider Coverage (Top 50):**

- Streaming: Netflix, Viaplay, Disney+, HBO Max, TV2 Play, DR (free but account), Spotify, Apple Music, YouTube Premium
- Fitness: Fitness World, SATS, Puregym, Urban Sports Club
- Mobile/Telecom: TDC, Telenor, Telia, 3, Oister, CBB, Lebara
- Insurance: Tryg, Topdanmark, Alka, Codan, GF Forsikring
- Utilities: Major electricity providers
- News: Politiken, Berlingske, Jyllands-Posten, Zetland
- Other: Adobe, Microsoft 365, Dropbox, iCloud, Google One

**Acceptance Criteria:**

- [ ] 50 providers with verified cancellation guides at launch
- [ ] Afmeld Score visible on each provider
- [ ] Search/filter by category
- [ ] Community feedback mechanism (flag outdated info)

#### F4: Årligt Spild Calculator

**User Stories:**

- As a user, I can see my estimated annual waste on unused subscriptions
- As a user, I can mark subscriptions as "rarely used" or "unused"
- As a user, I can share my Årligt Spild result on social media

**Acceptance Criteria:**

- [ ] User can rate usage frequency (daily, weekly, monthly, rarely, never)
- [ ] Calculator shows waste = sum of (rarely + never used) subscriptions
- [ ] Shareable card with waste amount (anonymized)
- [ ] Compelling visual design for social sharing

#### F5: User Authentication

**User Stories:**

- As a user, I can sign up with email/password
- As a user, I can sign up with Google/Apple SSO
- As a user, I can reset my password

**Acceptance Criteria:**

- [ ] Email/password authentication
- [ ] Google OAuth
- [ ] Apple Sign-In
- [ ] Password reset flow
- [ ] Email verification

### MVP Technical Architecture

**Stack:**

- **Frontend + Backend:** Next.js 16 (monolithic, server actions preferred over API routes)
- **Styling:** Tailwind CSS
- **Database:** PostgreSQL (Coolify-managed on Hetzner)
- **Auth:** NextAuth.js (v5/Auth.js)
- **Email:** Resend
- **Hosting:** Hetzner VPS with Coolify for deployment orchestration

**Architecture Decisions:**

| Decision       | Choice                                    | Rationale                                                     |
| -------------- | ----------------------------------------- | ------------------------------------------------------------- |
| Monorepo       | Next.js handles frontend + backend        | Simpler deployment, shared types, faster iteration            |
| Server Actions | Preferred over API routes                 | Cleaner code, better TypeScript integration, less boilerplate |
| API Routes     | Only for webhooks & external integrations | Affiliate network callbacks, email webhooks                   |
| Database       | Coolify-managed PostgreSQL                | Single management interface, easy backups, no vendor lock-in  |
| Auth           | NextAuth.js v5                            | Native Next.js integration, supports OAuth providers          |

**Server Actions Pattern:**

```typescript
// app/actions/subscriptions.ts
"use server";

import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function createSubscription(data: SubscriptionInput) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  return db.subscription.create({
    data: { ...data, userId: session.user.id },
  });
}
```

**Infrastructure (Hetzner + Coolify):**

| Component          | Spec                                    | Est. Monthly Cost            |
| ------------------ | --------------------------------------- | ---------------------------- |
| Hetzner VPS (CX21) | 2 vCPU, 4GB RAM, 40GB SSD               | ~€5.83 (~45 kr)              |
| Hetzner VPS (CX31) | 2 vCPU, 8GB RAM, 80GB SSD               | ~€10.49 (~80 kr) — if needed |
| Coolify            | Self-hosted on VPS                      | Free (open source)           |
| PostgreSQL         | Coolify-managed                         | Included in VPS              |
| Email (Resend)     | 3,000 emails/month free, then $20/month | ~0-150 kr                    |
| Domain             | .dk domain                              | ~80 kr/year (~7 kr/month)    |
| **Total (MVP)**    |                                         | **~50-100 kr/month**         |

**Coolify Setup:**

1. Deploy Hetzner VPS with Ubuntu
2. Install Coolify (one-click script)
3. Add PostgreSQL database via Coolify UI
4. Connect GitHub repo for auto-deployments
5. Configure environment variables
6. Set up SSL via Coolify (Let's Encrypt)

**NextAuth.js Configuration:**

```typescript
// auth.ts
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Apple from "next-auth/providers/apple";
import Credentials from "next-auth/providers/credentials";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "@/lib/db";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: DrizzleAdapter(db),
  providers: [
    Google({
      clientId: process.env.GOOGLE_ID,
      clientSecret: process.env.GOOGLE_SECRET,
    }),
    Apple({
      clientId: process.env.APPLE_ID,
      clientSecret: process.env.APPLE_SECRET,
    }),
    Credentials({
      /* email/password config */
    }),
  ],
});
```

**Project Structure:**

```
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   └── register/
│   ├── (dashboard)/
│   │   ├── dashboard/
│   │   ├── subscriptions/
│   │   └── settings/
│   ├── (marketing)/
│   │   ├── page.tsx (landing)
│   │   └── afmeld/[slug]/ (cancellation guides)
│   ├── api/
│   │   └── webhooks/ (affiliate callbacks, email events)
│   └── actions/
│       ├── subscriptions.ts
│       ├── affiliates.ts
│       └── reminders.ts
├── components/
├── lib/
│   ├── db.ts (Drizzle or Prisma)
│   └── email.ts (Resend client)
├── auth.ts
└── middleware.ts
```

### MVP Timeline

| Week | Milestone                                                                                   |
| ---- | ------------------------------------------------------------------------------------------- |
| 1    | Project setup, auth, basic UI shell, **affiliate network signup (Partner-Ads, Adtraction)** |
| 2    | Subscription CRUD, dashboard, **affiliate partner database**                                |
| 3    | Reminder system, email integration, **affiliate recommendation UI**                         |
| 4    | Cancellation database (manual entry of 50 providers), **affiliate click tracking**          |
| 5    | Årligt Spild calculator, social sharing                                                     |
| 6    | Testing, bug fixes, soft launch                                                             |
| 7-8  | Marketing push, iteration based on feedback                                                 |

**Affiliate Setup Tasks (Week 1):**

1. Register as publisher on Partner-Ads (partner-ads.com/dk)
2. Register as publisher on Adtraction (adtraction.com)
3. Apply to relevant programs (Findforsikring, Cover Forsikring, mobile providers)
4. Approval typically takes 1-3 days
5. Collect tracking links and creative assets

---

## Post-MVP Features

### V1.1: Friction Reduction

#### F6: Browser Extension

**Purpose:** Detect when users sign up for new subscriptions and prompt to track them.

**Functionality:**

- Detect checkout/payment pages on known subscription sites
- Prompt: "Track this subscription in Abonnement Kontrol?"
- Pre-fill subscription details from page content
- Support Chrome, Firefox, Safari (Edge via Chrome extension)

**Technical Approach:**

- Content script monitors DOM for payment forms
- Maintain list of known subscription checkout URL patterns
- Use message passing to communicate with web app

#### F7: Betalingsservice PDF Import

**Purpose:** Users can upload their Betalingsservice oversigt (PDF or screenshot) to auto-detect subscriptions.

**Functionality:**

- Accept PDF upload or image upload
- OCR/parse to extract payee names and amounts
- Match against provider database
- Suggest subscriptions to add
- User confirms before adding

**Technical Approach:**

- PDF parsing: pdf-parse library
- OCR: Tesseract.js (free) or Google Cloud Vision
- Pattern matching against provider name database
- Fuzzy matching for name variations

**Cost:** Free if using Tesseract.js, ~$1.50/1000 images with Cloud Vision

### V1.5: Premium Value

#### F8: Email Scanning (Premium)

**Purpose:** Auto-detect subscriptions from email receipts and renewal notices.

**Functionality:**

- OAuth connection to Gmail/Outlook
- Scan for subscription-related emails (receipts, renewals, price changes)
- Extract subscription details
- Auto-add or suggest subscriptions

**Technical Approach:**

- Gmail API with OAuth 2.0
- Microsoft Graph API for Outlook
- Email parsing with regex patterns for common providers
- Background sync (daily or on-demand)

**Privacy Considerations:**

- Clear explanation of what data is accessed
- Read-only access
- Data processed server-side, not stored beyond extraction
- User can disconnect at any time

#### F9: Family Sharing (Premium)

**Purpose:** Families can share a subscription overview and collaborate on what to keep/cut.

**Functionality:**

- Invite family members by email
- Shared dashboard showing all family subscriptions
- Mark subscriptions as "shared" vs "individual"
- See total household spend
- Assign subscriptions to family members

**Data Model Addition:**

```
Family {
  id: UUID
  name: string
  owner_id: UUID (user)
  created_at: timestamp
}

FamilyMember {
  family_id: UUID
  user_id: UUID
  role: enum (owner, member)
  joined_at: timestamp
}

Subscription additions:
  family_id: UUID (optional)
  assigned_to: UUID (user, optional)
```

#### F10: Smart Reminders (Premium)

**Purpose:** Proactive suggestions based on usage patterns.

**Functionality:**

- "You haven't marked [X] as used in 3 months — consider cancelling?"
- "Your binding period for [X] ends in 14 days — this is your last chance to cancel without penalty"
- "Price increase detected for [X] — new price is [Y]"

**Implementation:**

- Periodic job checking subscription metadata
- User can mark "last used" date manually
- Price tracking via manual update or future scraping

### V2.0: Revenue Scale

#### F11: Expanded Affiliate Recommendations

**Purpose:** Scale affiliate revenue by adding more categories and smarter matching.

**Note:** Basic affiliate recommendations are included in MVP (see F0). This phase expands the program.

**Expansions:**

- Add electricity/gas comparison (when affiliate programs available)
- Add streaming bundle recommendations
- Smarter matching based on user's current spend and needs
- A/B testing of recommendation placement and copy
- Personalized savings calculations: "Du kan spare 847 kr/år ved at skifte"

**Advanced Features:**

- Price comparison engine for insurance quotes
- Integration with more affiliate networks
- Dynamic commission optimization (show highest-converting offers)

**Affiliate Partners (Expanded):**
| Category | Partner | Network | Est. Commission |
|----------|---------|---------|-----------------|
| Insurance | Findforsikring.dk | Partner-Ads | 60 kr/lead |
| Insurance | Cover Forsikring | Partner-Ads | 275 kr/lead |
| Mobile | Various | Adtraction | 100-300 kr |
| Broadband | Various | Adtraction | 100-300 kr |

#### F12: Forbrugerrådet Partnership

**Purpose:** Build trust and credibility through association with Denmark's consumer council.

**Approach:**

1. Reach out to Forbrugerrådet Tænk with partnership proposal
2. Offer: Co-branded "Subscription Health Check" tool
3. Ask: Logo placement, editorial mention, potential data sharing
4. Alternative: Seek endorsement or review

**Benefit:** Instant credibility, PR opportunity, differentiation from competitors.

---

## Danish-Specific Differentiators

### The "Sure Hit" Combo

These features are uniquely valuable in the Danish market and unlikely to be copied by international competitors:

| Feature                        | Description                                     | Cost                       | Priority |
| ------------------------------ | ----------------------------------------------- | -------------------------- | -------- |
| **Betalingsservice Import**    | Parse PBS oversigt PDF to detect subscriptions  | Free (dev time + free OCR) | High     |
| **Afmeld Score Database**      | Rate Danish services on cancellation difficulty | Free (manual research)     | High     |
| **Årligt Spild Calculator**    | Viral "annual waste" calculator with sharing    | Free (frontend only)       | High     |
| **Danish Cancellation Guides** | Step-by-step for local services                 | Free (ongoing maintenance) | High     |
| **Forbrugerrådet Outreach**    | Partnership with consumer council               | Free to approach           | Medium   |

### Why These Win

1. **Betalingsservice is uniquely Danish** — Catches subscriptions other methods miss; competitors won't build this
2. **Afmeld Score is SEO gold** — "Hvordan opsiger jeg Fitness World" drives organic traffic
3. **Årligt Spild is viral** — Shareable, emotional, converts awareness to signups
4. **Cancellation guides build trust** — Users return even after cancelling a subscription
5. **Forbrugerrådet = instant legitimacy** — Association with trusted institution

---

## Metrics & Success Criteria

### MVP Success Metrics (Month 1-2)

| Metric                    | Target     | Measurement               |
| ------------------------- | ---------- | ------------------------- |
| Signups                   | 500        | Registration count        |
| Active users (WAU)        | 200        | Logged in within 7 days   |
| Subscriptions tracked     | 2,000      | Total across all users    |
| Cancellation guide views  | 1,000      | Page views                |
| Årligt Spild shares       | 100        | Social share clicks       |
| **Affiliate clicks**      | **50**     | **Click events logged**   |
| **Affiliate conversions** | **5**      | **Confirmed via network** |
| **Affiliate revenue**     | **500 kr** | **Commission earned**     |

### Growth Metrics (Month 3-6)

| Metric              | Target          | Measurement         |
| ------------------- | --------------- | ------------------- |
| Total users         | 5,000           | Registration count  |
| Premium conversions | 150 (3%)        | Paid subscriptions  |
| MRR                 | ~3,100 kr       | 150 × 249/12        |
| Affiliate revenue   | ~2,000 kr/month | Tracked conversions |
| NPS                 | >40             | Survey              |

### Long-term Targets (Month 12)

| Metric            | Target           |
| ----------------- | ---------------- |
| Total users       | 25,000           |
| Premium users     | 1,250 (5%)       |
| ARR               | ~310,000 kr      |
| Affiliate revenue | ~10,000 kr/month |
| Total revenue     | ~430,000 kr/year |

---

## Risks & Mitigations

| Risk                                   | Likelihood | Impact | Mitigation                                                                                              |
| -------------------------------------- | ---------- | ------ | ------------------------------------------------------------------------------------------------------- |
| Low demand / users don't pay           | Medium     | High   | Validate with MVP before building premium features; freemium ensures growth even if conversions are low |
| Cancellation guides become outdated    | High       | Medium | Community feedback mechanism; prioritize high-traffic guides for manual updates                         |
| Affiliate revenue lower than expected  | Medium     | Medium | Treat affiliate as supplementary, not primary revenue; focus on premium conversions                     |
| Competitor launches Danish version     | Low        | Medium | Move fast; build SEO moat with Afmeld Score content; partnerships create switching cost                 |
| Email scanning raises privacy concerns | Medium     | Medium | Clear privacy policy; minimal data retention; emphasize read-only access                                |
| Bank sync too expensive to implement   | High       | Low    | Already planned as future feature; core value works without it                                          |

---

## Go-to-Market Strategy

### Pre-Launch (Week 5-6)

1. **Landing page** with email capture ("Få besked når vi lancerer")
2. **Afmeld Score blog posts** for SEO (target: "opsig [service name]")
3. **Social media presence** (LinkedIn, Twitter/X)
4. **Outreach to personal network** for beta testers

### Launch (Week 7-8)

1. **Product Hunt launch** (Danish startup angle)
2. **Press release** to Danish tech/finance media (Finans.dk, Computerworld.dk, Version2)
3. **Reddit/Facebook groups** (r/Denmark, Danish personal finance groups)
4. **Influencer outreach** (Danish finance/frugality bloggers)

### Growth (Month 3+)

1. **Content marketing** — Blog posts on subscription management, cancellation guides
2. **SEO** — Target "opsig [service]", "afmeld [service]", "billigste [category]"
3. **Partnerships** — Forbrugerrådet, bank/fintech integrations
4. **Referral program** — "Inviter en ven, få 1 måned gratis Premium"
5. **PR stunts** — "Danskerne spilder X milliarder på ubrugte abonnementer" story

---

## Open Questions

1. **Naming:** "Abonnement Kontrol" vs alternatives (Afmeld.dk, Overblik.app)?
2. **Pricing:** Is 249 kr/year too cheap? Could 349 kr work?
3. **Family tier:** Launch with Premium, or include Family from day one?
4. **Mobile app:** Web-first, or native iOS/Android for MVP?
5. **B2B:** When to pursue SMB segment?

---

## Appendix

### A. Competitive Feature Matrix

| Feature                   | Rocket Money | Spiir | Lunar | Abonnement Kontrol |
| ------------------------- | ------------ | ----- | ----- | ------------------ |
| Manual tracking           | ✅           | ❌    | ❌    | ✅                 |
| Bank sync                 | ✅           | ✅    | ✅    | ❌ (future)        |
| Email scanning            | ✅           | ❌    | ❌    | ✅ (premium)       |
| Cancellation help         | ✅ (US)      | ❌    | ❌    | ✅ (DK)            |
| Betalingsservice import   | ❌           | ❌    | ❌    | ✅                 |
| Danish service database   | ❌           | ❌    | ❌    | ✅                 |
| Afmeld Score              | ❌           | ❌    | ❌    | ✅                 |
| Family sharing            | ✅           | ❌    | ❌    | ✅ (premium)       |
| Affiliate recommendations | ✅           | ❌    | ❌    | ✅                 |
| Danish market focus       | ❌           | ✅    | ✅    | ✅                 |

### B. Provider Database Schema (Extended)

```sql
CREATE TABLE providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  category VARCHAR(50) NOT NULL,
  website VARCHAR(500),
  logo_url VARCHAR(500),

  -- Cancellation info
  afmeld_score INTEGER CHECK (afmeld_score BETWEEN 1 AND 5),
  cancellation_method VARCHAR(50), -- online, email, phone, letter, mitid
  cancellation_url VARCHAR(500),
  cancellation_email VARCHAR(255),
  cancellation_phone VARCHAR(50),
  notice_period_days INTEGER DEFAULT 30,
  binding_period_months INTEGER,

  -- Instructions
  instructions TEXT, -- Markdown
  tips TEXT,
  common_pitfalls TEXT,

  -- Metadata
  last_verified DATE,
  verified_by VARCHAR(50), -- staff, community
  view_count INTEGER DEFAULT 0,

  -- Affiliate
  has_affiliate BOOLEAN DEFAULT FALSE,
  affiliate_network VARCHAR(100),
  affiliate_link VARCHAR(500),
  affiliate_commission VARCHAR(100),

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_providers_category ON providers(category);
CREATE INDEX idx_providers_slug ON providers(slug);
```

### C. Email Templates

**Welcome Email:**

```
Emne: Velkommen til Abonnement Kontrol 🎉

Hej [navn],

Tak fordi du har tilmeldt dig Abonnement Kontrol!

Du er nu klar til at få overblik over dine abonnementer og spare penge.

Kom i gang:
1. Tilføj dine abonnementer
2. Se dit samlede forbrug
3. Find ud af hvor meget du spilder

[Knap: Gå til dashboard]

Har du spørgsmål? Svar på denne email.

Venlig hilsen,
Holdet bag Abonnement Kontrol
```

**Binding Period Reminder:**

```
Emne: ⏰ Din bindingsperiode udløber snart: [Service Name]

Hej [navn],

Din bindingsperiode hos [Service Name] udløber om [X] dage.

Hvis du vil opsige, skal du gøre det inden [dato].

[Knap: Se opsigelsesguide]

Afmeld Score: ⭐⭐⭐ (3/5)
Opsigelsesmetode: [metode]
Opsigelsesfrist: [X] dage

Vil du beholde abonnementet? Ignorer denne email.

Venlig hilsen,
Abonnement Kontrol
```

### D. Legal Considerations

1. **GDPR Compliance:**
   - Privacy policy required
   - Cookie consent banner
   - Data processing agreement for email scanning
   - Right to deletion
   - Data export functionality

2. **Affiliate Disclosure:**
   - Clear disclosure when showing affiliate recommendations
   - "Vi modtager provision hvis du skifter via vores links"

3. **Terms of Service:**
   - Limitation of liability for cancellation guide accuracy
   - User responsibility for cancellation actions
   - Subscription auto-renewal disclosure

---

## Document History

| Version | Date       | Author | Changes       |
| ------- | ---------- | ------ | ------------- |
| 1.0     | 2026-01-06 | Thomas | Initial draft |

---

_This document is a living specification and will be updated as the product evolves._
