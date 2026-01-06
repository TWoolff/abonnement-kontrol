# Sprint Plan

## Abonnement Kontrol — Development Roadmap

**Total Estimated Hours:** 60-80 hours (MVP)  
**Recommended Sprint Length:** 1 week  
**Target MVP Completion:** 6-8 weeks (side project pace)

---

## Pre-Development Setup (Week 0)

**Time: 2-3 hours**  
**Goal:** Get all accounts and access ready before coding begins.

### Tasks

| Task                                                                  | Time   | Priority |
| --------------------------------------------------------------------- | ------ | -------- |
| Register domain (e.g., abonnementkontrol.dk or afmeld.dk)             | 15 min | P0       |
| Create GitHub repository                                              | 10 min | P0       |
| Set up Hetzner account + provision VPS (CX21)                         | 30 min | P0       |
| Install Coolify on VPS                                                | 30 min | P0       |
| Sign up for Resend (email)                                            | 10 min | P0       |
| Sign up for Partner-Ads as publisher                                  | 15 min | P0       |
| Sign up for Adtraction as publisher                                   | 15 min | P0       |
| Apply to affiliate programs (Findforsikring, Cover, mobile providers) | 30 min | P0       |
| Set up Google Cloud Console for OAuth                                 | 20 min | P1       |
| Set up Apple Developer for Sign-In (optional, can defer)              | 45 min | P2       |

### Deliverables

- [ ] Domain registered and DNS pointing to Hetzner
- [ ] Coolify running and accessible
- [ ] Affiliate network applications submitted
- [ ] OAuth credentials ready

---

## Sprint 1: Foundation (Week 1)

**Time: 10-12 hours**  
**Goal:** Project scaffolding, database, auth, and basic deployment pipeline.

### Tasks

| Task                             | Time   | Details                                                        |
| -------------------------------- | ------ | -------------------------------------------------------------- |
| Initialize Next.js 16 project    | 30 min | `npx create-next-app@latest`, TypeScript, Tailwind, App Router |
| Set up project structure         | 30 min | Folders for actions, components, lib, etc.                     |
| Configure Tailwind + base styles | 30 min | Colors, fonts, basic design tokens                             |
| Set up Drizzle ORM + schema      | 1.5 hr | Connection config, initial schema file                         |
| Create database schema           | 2 hr   | Users, subscriptions, providers, affiliate tables              |
| Run initial migration            | 30 min | Push schema to Coolify PostgreSQL                              |
| Configure NextAuth.js v5         | 2 hr   | Google OAuth, email/password, session handling                 |
| Create auth pages                | 1.5 hr | Login, register, forgot password UI                            |
| Set up Coolify deployment        | 1 hr   | Connect GitHub, configure env vars, test deploy                |
| Configure middleware             | 30 min | Protected routes, redirect logic                               |

### Database Schema (Sprint 1)

```sql
-- Users (managed by NextAuth)
-- Sessions (managed by NextAuth)
-- Accounts (managed by NextAuth)

-- Subscriptions
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  provider_id UUID REFERENCES providers(id),
  price DECIMAL(10,2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'DKK',
  billing_cycle VARCHAR(20) NOT NULL, -- monthly, quarterly, yearly
  next_billing_date DATE,
  binding_end_date DATE,
  notice_period_days INTEGER DEFAULT 30,
  category VARCHAR(50),
  status VARCHAR(20) DEFAULT 'active', -- active, paused, cancelled
  payment_method VARCHAR(50),
  usage_frequency VARCHAR(20), -- daily, weekly, monthly, rarely, never
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Providers (cancellation guides)
CREATE TABLE providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  category VARCHAR(50) NOT NULL,
  website VARCHAR(500),
  logo_url VARCHAR(500),
  afmeld_score INTEGER CHECK (afmeld_score BETWEEN 1 AND 5),
  cancellation_method VARCHAR(50),
  cancellation_url VARCHAR(500),
  cancellation_email VARCHAR(255),
  cancellation_phone VARCHAR(50),
  notice_period_days INTEGER DEFAULT 30,
  binding_period_months INTEGER,
  instructions TEXT,
  tips TEXT,
  last_verified DATE,
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Affiliate Partners
CREATE TABLE affiliate_partners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  category VARCHAR(50) NOT NULL,
  network VARCHAR(50), -- partner_ads, adtraction, direct
  affiliate_link TEXT NOT NULL,
  commission_type VARCHAR(20), -- per_lead, per_sale, percentage
  commission_amount DECIMAL(10,2),
  commission_description VARCHAR(255),
  logo_url VARCHAR(500),
  tagline VARCHAR(255),
  is_active BOOLEAN DEFAULT true,
  priority INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Affiliate Clicks
CREATE TABLE affiliate_clicks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  partner_id UUID NOT NULL REFERENCES affiliate_partners(id),
  subscription_id UUID REFERENCES subscriptions(id),
  clicked_at TIMESTAMP DEFAULT NOW(),
  converted BOOLEAN DEFAULT false,
  commission_earned DECIMAL(10,2)
);

-- Reminder Settings
CREATE TABLE reminder_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  binding_reminder_days INTEGER DEFAULT 7,
  monthly_summary BOOLEAN DEFAULT true,
  email_notifications BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Deliverables

- [ ] Next.js app running locally
- [ ] Database schema migrated
- [ ] Auth working (Google + email/password)
- [ ] App deployed to Coolify (basic "Hello World")
- [ ] Protected dashboard route accessible after login

### Definition of Done

User can register, log in with Google or email, and see a protected dashboard page.

---

## Sprint 2: Subscription Management (Week 2)

**Time: 10-12 hours**  
**Goal:** Core subscription CRUD and dashboard.

### Tasks

| Task                                 | Time   | Details                                          |
| ------------------------------------ | ------ | ------------------------------------------------ |
| Create subscription server actions   | 2 hr   | create, update, delete, list                     |
| Build "Add Subscription" form        | 2 hr   | All fields, validation with Zod                  |
| Build subscription list component    | 1.5 hr | Table/cards with sorting                         |
| Build subscription detail view       | 1 hr   | Full info, edit mode                             |
| Build dashboard overview             | 2 hr   | Total spend (monthly/yearly), category breakdown |
| Add category management              | 1 hr   | Predefined categories, icons                     |
| Build subscription edit/delete flows | 1 hr   | Confirmation modals, optimistic updates          |
| Add empty states                     | 30 min | First-time user experience                       |

### Server Actions (Sprint 2)

```typescript
// app/actions/subscriptions.ts
"use server";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import { subscriptions } from "@/lib/schema";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const subscriptionSchema = z.object({
  name: z.string().min(1).max(255),
  price: z.number().positive(),
  billingCycle: z.enum(["monthly", "quarterly", "yearly"]),
  nextBillingDate: z.string().optional(),
  bindingEndDate: z.string().optional(),
  noticePeriodDays: z.number().default(30),
  category: z.string(),
  paymentMethod: z.string().optional(),
  notes: z.string().optional(),
});

export async function createSubscription(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const data = subscriptionSchema.parse({
    name: formData.get("name"),
    price: parseFloat(formData.get("price") as string),
    billingCycle: formData.get("billingCycle"),
    // ... etc
  });

  await db.insert(subscriptions).values({
    ...data,
    userId: session.user.id,
  });

  revalidatePath("/dashboard");
}

export async function getUserSubscriptions() {
  const session = await auth();
  if (!session?.user?.id) return [];

  return db.query.subscriptions.findMany({
    where: eq(subscriptions.userId, session.user.id),
    orderBy: desc(subscriptions.createdAt),
  });
}

export async function deleteSubscription(id: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  await db
    .delete(subscriptions)
    .where(
      and(eq(subscriptions.id, id), eq(subscriptions.userId, session.user.id)),
    );

  revalidatePath("/dashboard");
}
```

### UI Components (Sprint 2)

```
components/
├── subscriptions/
│   ├── subscription-form.tsx
│   ├── subscription-card.tsx
│   ├── subscription-list.tsx
│   ├── subscription-detail.tsx
│   └── category-badge.tsx
├── dashboard/
│   ├── spend-overview.tsx
│   ├── category-breakdown.tsx
│   └── quick-stats.tsx
└── ui/
    ├── button.tsx
    ├── input.tsx
    ├── select.tsx
    ├── modal.tsx
    └── card.tsx
```

### Deliverables

- [ ] Add subscription form working
- [ ] Subscription list displaying all user subscriptions
- [ ] Edit and delete functionality
- [ ] Dashboard showing total monthly/yearly spend
- [ ] Category breakdown chart or list

### Definition of Done

User can add, view, edit, and delete subscriptions. Dashboard shows accurate spend totals.

---

## Sprint 3: Affiliate System (Week 3)

**Time: 8-10 hours**  
**Goal:** Affiliate recommendations and click tracking for day-one revenue.

### Tasks

| Task                                       | Time   | Details                                              |
| ------------------------------------------ | ------ | ---------------------------------------------------- |
| Seed affiliate partners data               | 1 hr   | Add Findforsikring, Cover, mobile providers          |
| Create affiliate recommendation component  | 2 hr   | Shows alternatives based on category                 |
| Build affiliate click tracking             | 1.5 hr | Server action to log clicks                          |
| Add recommendations to subscription detail | 1 hr   | "Billigere alternativer" section                     |
| Add dashboard savings widget               | 1.5 hr | "Spar penge" card with top opportunities             |
| Build post-add recommendation modal        | 1 hr   | Show after adding subscription in supported category |
| Add affiliate disclosure component         | 30 min | Compliant disclosure text                            |
| Create admin affiliate stats view          | 1.5 hr | Simple page showing clicks, partners                 |

### Affiliate Recommendation Logic

```typescript
// app/actions/affiliates.ts
"use server";

import { db } from "@/lib/db";
import { affiliatePartners, affiliateClicks } from "@/lib/schema";

export async function getRecommendationsForCategory(category: string) {
  // Map subscription categories to affiliate categories
  const categoryMap: Record<string, string[]> = {
    insurance: ["insurance"],
    car_insurance: ["insurance"],
    home_insurance: ["insurance"],
    mobile: ["mobile"],
    telecom: ["mobile", "broadband"],
    internet: ["broadband"],
    broadband: ["broadband"],
  };

  const affiliateCategories = categoryMap[category.toLowerCase()] || [];

  if (affiliateCategories.length === 0) return [];

  return db.query.affiliatePartners.findMany({
    where: and(
      inArray(affiliatePartners.category, affiliateCategories),
      eq(affiliatePartners.isActive, true),
    ),
    orderBy: desc(affiliatePartners.priority),
    limit: 3,
  });
}

export async function trackAffiliateClick(
  partnerId: string,
  subscriptionId?: string,
) {
  const session = await auth();

  await db.insert(affiliateClicks).values({
    userId: session?.user?.id,
    partnerId,
    subscriptionId,
  });

  // Return the affiliate link to redirect to
  const partner = await db.query.affiliatePartners.findFirst({
    where: eq(affiliatePartners.id, partnerId),
  });

  return partner?.affiliateLink;
}
```

### Seed Data (Sprint 3)

```typescript
// scripts/seed-affiliates.ts
const affiliatePartners = [
  {
    name: "Findforsikring.dk",
    category: "insurance",
    network: "partner_ads",
    affiliateLink:
      "https://www.partner-ads.com/dk/klikbanner.php?partnerid=XXXXX&bannerid=XXXXX",
    commissionType: "per_lead",
    commissionAmount: 60,
    commissionDescription: "60 kr per lead",
    tagline: "Få 3 gratis forsikringstilbud og spar op til 40%",
    priority: 10,
  },
  {
    name: "Cover Forsikring",
    category: "insurance",
    network: "partner_ads",
    affiliateLink:
      "https://www.partner-ads.com/dk/klikbanner.php?partnerid=XXXXX&bannerid=XXXXX",
    commissionType: "per_lead",
    commissionAmount: 275,
    commissionDescription: "275 kr per lead",
    tagline: "Bilforsikring fra 99 kr/md",
    priority: 9,
  },
  // Add mobile, broadband partners from Adtraction
];
```

### Deliverables

- [ ] Affiliate partners seeded in database
- [ ] Recommendations showing on subscription detail page
- [ ] Click tracking working
- [ ] Dashboard widget showing savings opportunities
- [ ] Post-add modal for supported categories
- [ ] Admin stats page (basic)

### Definition of Done

User sees affiliate recommendations when viewing insurance/mobile/broadband subscriptions. Clicks are tracked in database.

---

## Sprint 4: Cancellation Guides (Week 4)

**Time: 12-16 hours**  
**Goal:** Provider database with cancellation instructions and Afmeld Score.

### Tasks

| Task                                      | Time   | Details                               |
| ----------------------------------------- | ------ | ------------------------------------- |
| Create provider list page (public)        | 1.5 hr | Searchable, filterable by category    |
| Create provider detail page (public)      | 2 hr   | Full cancellation guide, Afmeld Score |
| Build Afmeld Score component              | 1 hr   | Visual rating (1-5 stars or similar)  |
| Create admin provider management          | 2 hr   | Add/edit providers                    |
| **Research & write 50 provider guides**   | 5-7 hr | This is the big one                   |
| Add provider linking in subscription form | 1 hr   | Autocomplete, link to guide           |
| Add "Report outdated info" feature        | 1 hr   | Simple feedback form                  |
| SEO optimization for guide pages          | 1 hr   | Meta tags, structured data            |

### Provider Guide Template

Each provider needs:

```markdown
## [Provider Name]

**Kategori:** [Streaming/Fitness/Forsikring/etc.]
**Afmeld Score:** ⭐⭐⭐ (3/5)
**Opsigelsesmetode:** [Online/Email/Telefon/Brev]
**Opsigelsesfrist:** [X] dage
**Bindingsperiode:** [X] måneder / Ingen

### Sådan opsiger du [Provider Name]

1. [Step 1]
2. [Step 2]
3. [Step 3]

### Tips

- [Helpful tip]
- [Common gotcha]

### Kontakt

- Website: [url]
- Opsigelsesside: [direct link if available]
- Email: [if needed]
- Telefon: [if needed]

_Sidst verificeret: [dato]_
```

### Provider Priority List (Top 50)

**Streaming (10):**

1. Netflix
2. Viaplay
3. Disney+
4. HBO Max
5. TV2 Play
6. Spotify
7. Apple Music
8. YouTube Premium
9. Audible
10. Mofibo

**Fitness (5):** 11. Fitness World 12. SATS 13. PureGym 14. Urban Sports Club 15. Fitnessdk

**Mobile/Telecom (10):** 16. TDC/Nuuday 17. Telenor 18. Telia 19. 3 (Tre) 20. Oister 21. CBB Mobil 22. Lebara 23. Telmore 24. Eesy 25. Greentel

**Insurance (8):** 26. Tryg 27. Topdanmark 28. Alka 29. Codan 30. GF Forsikring 31. IDA Forsikring 32. Lærerstandens Brandforsikring 33. Bauta

**News/Media (6):** 34. Politiken 35. Berlingske 36. Jyllands-Posten 37. Zetland 38. Ekstra Bladet 39. BT

**Software/Cloud (6):** 40. Adobe Creative Cloud 41. Microsoft 365 42. Dropbox 43. iCloud+ 44. Google One 45. NordVPN

**Other (5):** 46. Plusbog 47. Saxo Premium 48. Bookbeat 49. PostNord Portal 50. Betalingsservice (general guide)

### Deliverables

- [ ] Public provider list page with search
- [ ] Individual provider guide pages
- [ ] Afmeld Score displayed
- [ ] 50 providers with complete guides
- [ ] Admin can add/edit providers
- [ ] SEO meta tags on all guide pages

### Definition of Done

User can search for a service and find step-by-step cancellation instructions with difficulty rating.

---

## Sprint 5: Reminders & Email (Week 5)

**Time: 8-10 hours**  
**Goal:** Email notifications for binding periods and monthly summaries.

### Tasks

| Task                              | Time   | Details                                    |
| --------------------------------- | ------ | ------------------------------------------ |
| Set up Resend integration         | 1 hr   | API client, domain verification            |
| Create email templates            | 2 hr   | Welcome, binding reminder, monthly summary |
| Build reminder settings UI        | 1 hr   | User preferences for notifications         |
| Create reminder checking logic    | 2 hr   | Query subscriptions with upcoming dates    |
| Set up cron job service           | 1.5 hr | External cron or Coolify service           |
| Implement binding period reminder | 1.5 hr | Email X days before binding ends           |
| Implement monthly summary email   | 1.5 hr | Overview of upcoming charges               |
| Add email preview in admin        | 30 min | Test email sending                         |

### Email Templates

```typescript
// lib/email/templates.ts
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendBindingReminder(
  to: string,
  userName: string,
  subscription: {
    name: string;
    bindingEndDate: Date;
    cancelUrl?: string;
  },
) {
  const daysLeft = Math.ceil(
    (subscription.bindingEndDate.getTime() - Date.now()) /
      (1000 * 60 * 60 * 24),
  );

  await resend.emails.send({
    from: "Abonnement Kontrol <noreply@abonnementkontrol.dk>",
    to,
    subject: `⏰ Din bindingsperiode udløber snart: ${subscription.name}`,
    html: `
      <h2>Hej ${userName},</h2>
      <p>Din bindingsperiode hos <strong>${subscription.name}</strong> udløber om <strong>${daysLeft} dage</strong>.</p>
      <p>Hvis du vil opsige, skal du gøre det inden ${subscription.bindingEndDate.toLocaleDateString("da-DK")}.</p>
      ${subscription.cancelUrl ? `<p><a href="${subscription.cancelUrl}">Se opsigelsesguide →</a></p>` : ""}
      <hr>
      <p style="color: #666; font-size: 12px;">
        Du modtager denne email fordi du har aktiveret påmindelser i Abonnement Kontrol.
        <a href="https://abonnementkontrol.dk/settings">Administrer indstillinger</a>
      </p>
    `,
  });
}

export async function sendMonthlySummary(
  to: string,
  userName: string,
  summary: {
    totalMonthly: number;
    upcomingCharges: Array<{ name: string; amount: number; date: Date }>;
    potentialSavings: number;
  },
) {
  await resend.emails.send({
    from: "Abonnement Kontrol <noreply@abonnementkontrol.dk>",
    to,
    subject: `📊 Din månedlige abonnementsoversigt`,
    html: `
      <h2>Hej ${userName},</h2>
      <p>Her er din oversigt for den kommende måned:</p>
      
      <h3>Samlet forbrug: ${summary.totalMonthly} kr/md</h3>
      
      <h3>Kommende betalinger:</h3>
      <ul>
        ${summary.upcomingCharges
          .map(
            (c) => `
          <li>${c.name}: ${c.amount} kr (${c.date.toLocaleDateString("da-DK")})</li>
        `,
          )
          .join("")}
      </ul>
      
      ${
        summary.potentialSavings > 0
          ? `
        <p>💡 <strong>Du kan potentielt spare ${summary.potentialSavings} kr/md</strong> ved at skifte udbyder på nogle af dine abonnementer.</p>
        <p><a href="https://abonnementkontrol.dk/dashboard">Se anbefalinger →</a></p>
      `
          : ""
      }
      
      <hr>
      <p style="color: #666; font-size: 12px;">
        <a href="https://abonnementkontrol.dk/settings">Administrer email-indstillinger</a>
      </p>
    `,
  });
}
```

### Cron Job Setup

**Option A: External cron service (recommended for MVP)**

- Use cron-job.org (free)
- Call API endpoint: `POST /api/cron/send-reminders`
- Schedule: Daily at 09:00 CET

**Option B: Coolify separate service**

```dockerfile
# Dockerfile.cron
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY . .
CMD ["node", "scripts/cron-runner.js"]
```

### Deliverables

- [ ] Resend configured with verified domain
- [ ] Welcome email sent on registration
- [ ] Binding period reminder emails working
- [ ] Monthly summary emails working
- [ ] User can configure reminder preferences
- [ ] Cron job running reliably

### Definition of Done

Users receive email reminders 7 days before binding periods end, and monthly summary emails.

---

## Sprint 6: Årligt Spild & Polish (Week 6)

**Time: 8-10 hours**  
**Goal:** Viral calculator feature and overall UI polish.

### Tasks

| Task                                 | Time | Details                                    |
| ------------------------------------ | ---- | ------------------------------------------ |
| Build usage frequency selector       | 1 hr | Add to subscription form/edit              |
| Create Årligt Spild calculator logic | 1 hr | Sum of rarely/never used subscriptions     |
| Build calculator results UI          | 2 hr | Compelling visual, breakdown               |
| Create shareable image/card          | 2 hr | Open Graph image generation                |
| Add social share buttons             | 1 hr | Facebook, Twitter, LinkedIn, copy link     |
| Landing page design                  | 2 hr | Hero, features, CTA                        |
| General UI polish                    | 2 hr | Loading states, error handling, animations |
| Mobile responsiveness check          | 1 hr | Test and fix all breakpoints               |

### Årligt Spild Component

```typescript
// components/aarligt-spild/calculator.tsx
'use client'

import { useState } from 'react'
import { Subscription } from '@/lib/types'

interface AarligtSpildProps {
  subscriptions: Subscription[]
}

export function AarligtSpildCalculator({ subscriptions }: AarligtSpildProps) {
  const wastedSubscriptions = subscriptions.filter(
    s => s.usageFrequency === 'rarely' || s.usageFrequency === 'never'
  )

  const monthlyWaste = wastedSubscriptions.reduce((sum, s) => {
    const monthly = s.billingCycle === 'yearly'
      ? s.price / 12
      : s.billingCycle === 'quarterly'
        ? s.price / 3
        : s.price
    return sum + monthly
  }, 0)

  const yearlyWaste = monthlyWaste * 12

  return (
    <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-2xl p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-4">
        Dit årlige spild
      </h2>

      <div className="text-6xl font-bold text-red-600 mb-2">
        {Math.round(yearlyWaste).toLocaleString('da-DK')} kr
      </div>

      <p className="text-gray-600 mb-6">
        Du bruger {wastedSubscriptions.length} abonnementer sjældent eller aldrig
      </p>

      <div className="space-y-2 mb-6">
        {wastedSubscriptions.map(s => (
          <div key={s.id} className="flex justify-between text-sm">
            <span>{s.name}</span>
            <span className="text-red-600">{s.price} kr/{s.billingCycle === 'yearly' ? 'år' : 'md'}</span>
          </div>
        ))}
      </div>

      <ShareButton yearlyWaste={yearlyWaste} />
    </div>
  )
}
```

### Social Share Card (OG Image)

```typescript
// app/api/og/spild/route.tsx
import { ImageResponse } from 'next/og'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const amount = searchParams.get('amount') || '0'

  return new ImageResponse(
    (
      <div style={{
        width: '1200px',
        height: '630px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #FEE2E2 0%, #FFEDD5 100%)',
        fontFamily: 'system-ui',
      }}>
        <div style={{ fontSize: '32px', color: '#666', marginBottom: '20px' }}>
          Jeg spilder
        </div>
        <div style={{ fontSize: '120px', fontWeight: 'bold', color: '#DC2626' }}>
          {parseInt(amount).toLocaleString('da-DK')} kr
        </div>
        <div style={{ fontSize: '32px', color: '#666', marginTop: '20px' }}>
          om året på ubrugte abonnementer 🤦
        </div>
        <div style={{ fontSize: '24px', color: '#999', marginTop: '40px' }}>
          Find dit spild på abonnementkontrol.dk
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  )
}
```

### Deliverables

- [ ] Usage frequency on all subscriptions
- [ ] Årligt Spild calculator working
- [ ] Shareable OG image generated
- [ ] Social share buttons functional
- [ ] Landing page complete
- [ ] Mobile responsive
- [ ] Loading states and error handling

### Definition of Done

User can see their annual waste, share it on social media with a generated image, and the app feels polished.

---

## Sprint 7: Testing & Launch Prep (Week 7)

**Time: 8-10 hours**  
**Goal:** Bug fixes, testing, and launch preparation.

### Tasks

| Task                          | Time   | Details                                         |
| ----------------------------- | ------ | ----------------------------------------------- |
| Manual testing - all flows    | 2 hr   | Registration, subscriptions, affiliates, guides |
| Fix critical bugs             | 2-3 hr | Based on testing                                |
| Performance check             | 1 hr   | Lighthouse audit, fix issues                    |
| Security review               | 1 hr   | Auth flows, data access, API protection         |
| Set up error monitoring       | 30 min | Sentry or similar (free tier)                   |
| Set up analytics              | 30 min | Plausible, Umami, or Vercel Analytics           |
| Prepare launch content        | 1.5 hr | Social posts, Product Hunt draft                |
| Final Coolify configuration   | 1 hr   | SSL check, backups, env review                  |
| Write changelog/release notes | 30 min | For launch announcement                         |

### Testing Checklist

**Authentication:**

- [ ] Register with email
- [ ] Register with Google
- [ ] Login with email
- [ ] Login with Google
- [ ] Password reset flow
- [ ] Session persistence
- [ ] Logout

**Subscriptions:**

- [ ] Create subscription (all fields)
- [ ] Edit subscription
- [ ] Delete subscription
- [ ] View subscription detail
- [ ] Category assignment
- [ ] Usage frequency rating

**Dashboard:**

- [ ] Total spend calculation correct
- [ ] Category breakdown accurate
- [ ] Empty state for new users
- [ ] Årligt Spild calculation

**Affiliates:**

- [ ] Recommendations show for correct categories
- [ ] Click tracking works
- [ ] Affiliate links redirect correctly
- [ ] Disclosure visible

**Cancellation Guides:**

- [ ] Search works
- [ ] Filter by category works
- [ ] Individual guide pages load
- [ ] Afmeld Score displays
- [ ] View count increments

**Reminders:**

- [ ] Settings save correctly
- [ ] Binding reminder email received
- [ ] Monthly summary email received
- [ ] Unsubscribe works

**General:**

- [ ] Mobile responsive (test on real device)
- [ ] Loading states appear
- [ ] Error states handled gracefully
- [ ] 404 page exists
- [ ] Meta tags present

### Deliverables

- [ ] All critical bugs fixed
- [ ] Performance score >80 on Lighthouse
- [ ] Error monitoring active
- [ ] Analytics tracking
- [ ] Launch content ready

### Definition of Done

App is stable, performant, and ready for public launch.

---

## Sprint 8: Launch & Iterate (Week 8)

**Time: 6-8 hours**  
**Goal:** Public launch and initial user feedback.

### Tasks

| Task                            | Time | Details                                      |
| ------------------------------- | ---- | -------------------------------------------- |
| Soft launch to personal network | 1 hr | Share with friends/family for final feedback |
| Fix any last-minute issues      | 2 hr | Based on soft launch feedback                |
| Public launch announcement      | 2 hr | Social media, forums, communities            |
| Product Hunt submission         | 1 hr | If desired                                   |
| Monitor and respond             | 2 hr | Watch for errors, respond to feedback        |
| Document learnings              | 1 hr | What to improve in V1.1                      |

### Launch Channels

| Channel          | Action                         | Expected Reach |
| ---------------- | ------------------------------ | -------------- |
| LinkedIn         | Personal post + company page   | 500-2000       |
| Twitter/X        | Launch thread                  | 100-500        |
| Reddit r/Denmark | Post (if allowed)              | 500-2000       |
| Facebook groups  | Danish personal finance groups | 200-1000       |
| Hacker News      | Show HN post                   | Variable       |
| Product Hunt     | Launch                         | Variable       |
| Personal email   | Friends and family             | 50-100         |

### Launch Day Monitoring

- [ ] Coolify dashboard (server health)
- [ ] Sentry (errors)
- [ ] Analytics (traffic, signups)
- [ ] Database (connections, queries)
- [ ] Email (delivery rates)

### Deliverables

- [ ] App publicly launched
- [ ] Launch announced on all channels
- [ ] Monitoring in place
- [ ] First users acquired
- [ ] Feedback collected

### Definition of Done

App is live, users are signing up, and no critical issues in first 48 hours.

---

## Post-MVP Backlog

After MVP launch, prioritize based on user feedback:

### V1.1 (Month 3-4)

| Feature                     | Est. Hours |
| --------------------------- | ---------- |
| Browser extension (Chrome)  | 12-16      |
| Betalingsservice PDF import | 8-10       |
| Improved mobile experience  | 4-6        |

### V1.5 (Month 5-6)

| Feature                      | Est. Hours |
| ---------------------------- | ---------- |
| Email scanning (Gmail OAuth) | 12-16      |
| Family sharing               | 10-14      |
| Smart reminders              | 6-8        |
| Price tracking               | 6-8        |

### V2.0 (Month 8+)

| Feature                            | Est. Hours   |
| ---------------------------------- | ------------ |
| Premium subscription billing       | 8-12         |
| Expanded affiliate categories      | 4-6          |
| Annual "Subscription Audit" report | 6-8          |
| Forbrugerrådet partnership         | N/A (bizdev) |

---

## Risk Mitigation

| Risk                           | Mitigation                                   |
| ------------------------------ | -------------------------------------------- |
| Affiliate approval delayed     | Apply in Week 0, have backup manual tracking |
| Coolify issues                 | Have Vercel as backup deployment option      |
| Email deliverability problems  | Verify domain early, test thoroughly         |
| Provider data becomes outdated | Build community feedback mechanism           |
| Low initial traction           | Focus on SEO for cancellation guides         |

---

## Summary

| Sprint   | Focus                 | Hours | Cumulative |
| -------- | --------------------- | ----- | ---------- |
| Week 0   | Setup                 | 2-3   | 2-3        |
| Sprint 1 | Foundation            | 10-12 | 12-15      |
| Sprint 2 | Subscriptions         | 10-12 | 22-27      |
| Sprint 3 | Affiliates            | 8-10  | 30-37      |
| Sprint 4 | Cancellation Guides   | 12-16 | 42-53      |
| Sprint 5 | Reminders             | 8-10  | 50-63      |
| Sprint 6 | Årligt Spild & Polish | 8-10  | 58-73      |
| Sprint 7 | Testing & Launch Prep | 8-10  | 66-83      |
| Sprint 8 | Launch                | 6-8   | 72-91      |

**Total: 72-91 hours**

At 10-15 hours/week: **5-9 weeks to launch**  
At 20-25 hours/week: **3-4 weeks to launch**

---

_Good luck! 🚀_
