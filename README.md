# Mutua: multidirectional mentoring platform (clickable prototype)

A working, frontend-only prototype of the pilot MVP for a professional networking and **multidirectional mentoring** platform. Every member both **offers** and **wants** skills. The platform matches people where **both sides gain**, and it explains every recommendation.

> "Mutua" is a placeholder name. Change it in one place: `src/lib/config.ts`.
> All people and organisations in the demo are fictional. Data lives in your browser (localStorage) and **Reset demo data** in the Demo guide restores it.

## Try it in 5 minutes

Open the app and click **Demo guide** (bottom-right on the landing page, or in the sidebar / top bar inside the app). It walks through:

1. **Join with an invite code**: `/invite`, demo code `PILOT-2027`, then the 6-step onboarding (use *Fill with demo data*)
2. **Swipe reciprocal matches**: `/discover` (drag, buttons or ← → keys; filters; browse & search)
3. **See why you matched**: `/profile/u-maya` (exchange, reasons, score breakdown)
4. **Accept a request**: `/connections`
5. **Chat with conversation prompts**: `/messages/t-priya` (replies are simulated)
6. **Dashboard**: `/dashboard` (exchange balance, profile strength, goals)
7. **Notifications & email preview**: `/notifications`
8. **Privacy, block & report**: `/settings`, and the ••• menu on any profile or chat
9. **Admin console**: `/admin` (pilot analytics, members, invites & cohorts, moderation, taxonomy)
10. **Tune matching rules live**: `/admin/matching`
11. **Design system**: `/design-system`

Use **View the app as…** in the Demo guide to switch between members.

## How the brief maps to the prototype

| MVP requirement | Where |
|---|---|
| Mobile-first, responsive PWA | Every screen; `src/app/manifest.ts`, installable icons |
| Custom UX/UI + reusable design system | `/design-system`, `src/components/ui/*`, tokens in `src/app/globals.css` |
| Registration, authentication, onboarding | `/invite` → `/onboarding` (email + password or magic link, consent, 6 steps) |
| Profiles + configurable skills taxonomy | `/profile/[id]`, `/me`, `/admin/taxonomy` |
| Skills offered / skills wanted | Skill picker with proficiency (offered) and priority (wanted) |
| Rules-based reciprocal matching, explainable | `src/lib/matching.ts`, "Why you matched" panels |
| Card discovery, swipe, search filters | `/discover` (Swipe + Browse & search, filter sheet) |
| Connection requests & network management | `/connections` (requests, sent, network, remove) |
| Personalised network dashboard | `/dashboard` |
| 1:1 messaging + conversation prompts | `/messages`, `src/lib/prompts.ts` |
| Email + in-app notifications | `/notifications`, email preferences and preview in `/settings` |
| Admin dashboard, user management, pilot analytics | `/admin`, `/admin/users` |
| Privacy controls, blocking, reporting, moderation | `/settings`, `SafetyMenu`, `/admin/moderation` |
| Invite-only access for pilot groups | `/invite`, `/admin/invites` (cohorts, codes, capacity 75 → 250) |

## Reciprocal matching approach

`src/lib/matching.ts` holds pure, unit-tested functions (`src/lib/matching.test.ts`):

1. **Directional fit (0–1)**: how much of B's wanted list A can cover, weighted by B's *priority* and A's *proficiency*. It is computed in both directions.
2. **Reciprocity**: the **harmonic mean** of the two directions. A match that only works one way scores low.
3. **Context signals**: shared goals, a shared meeting format, availability fit, and **diversity** (a boost for crossing industries, career stages and organisations).
4. **Weighted score (0–100)**. Admins can tune the weights in `/admin/matching`, and every member's recommendations re-rank instantly.
5. **Guardrails**: the engine never recommends blocked pairs, suspended or hidden members, or existing connections. A two-way exchange is required by default and can be switched off.
6. **Explanations**: each signal that contributes produces a plain-English reason ("Maya can help you with Financial modelling").

Because the engine is a pure function, it can run in a Postgres function or edge function. An AI similarity score can later be added as one more weighted signal without losing explainability.

## Tech stack (prototype)

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** design tokens
- **zustand** (mock data store, persisted to localStorage)
- **framer-motion** (swipe deck), **recharts** (admin charts), **lucide-react** (icons)
- **Vitest** (matching engine tests)

## Path to production (proposed)

The prototype's shapes were chosen so the UI can move onto a real backend without being rebuilt:

- **Supabase (PostgreSQL)**: `src/lib/types.ts` mirrors the intended tables (`users/profiles`, `skills`, `skill_categories`, `offered_skills`, `wanted_skills`, `connections`, `threads`, `messages`, `notifications`, `reports`, `blocks`, `cohorts`, `match_weights`).
- **Row Level Security** on every table, enforcing visibility settings, blocks and cohort scoping in the database rather than only in the UI.
- **Supabase Auth**: email + password or magic link, with invite codes validated server-side, and SSO later for organisations.
- **Store actions become API calls**: each action in `src/lib/store.ts` (`connect`, `respond`, `sendMessage`, `block`, `report`, `resolveReport`…) maps one-to-one to a server action or RPC.
- **Realtime** for messaging and notifications. Transactional email goes through a provider such as Resend or Postmark, with a scheduled weekly digest.
- **Multi-organisation ready**: cohorts become organisations/tenants, which leaves room for subscriptions and native apps later.
- **Quality**: GitHub Actions running lint, typecheck, unit and e2e tests; preview deployments per pull request; separate dev, staging and prod environments.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # matching engine unit tests
npm run lint
npm run build
```

## Deploy (Vercel)

1. Push this repository to GitHub.
2. In Vercel, use **Add New → Project** and import the repo. The defaults work, and no environment variables are needed.
3. Share the production URL. Each push to `main` redeploys automatically.

## Project structure

```
src/
  app/
    page.tsx              landing page + scope map
    invite/, onboarding/  pilot access + onboarding wizard
    (app)/                member app: dashboard, discover, profile/[id], me,
                          connections, messages, notifications, settings
    admin/                analytics, users, invites, moderation, taxonomy, matching
    design-system/        tokens + component gallery
    manifest.ts           PWA manifest
  components/             app shells, match/skill/safety components, demo guide
  components/ui/          design-system primitives
  lib/
    matching.ts (+ test)  reciprocal scoring engine
    store.ts              mock backend (zustand)
    hooks.ts, prompts.ts  derived data + conversation starters
    data/                 taxonomy, fictional personas, seeded activity
scripts/generate-icons.mjs  regenerates PWA icons from the logo
```

## Prototype limitations (by design)

- No backend. Data is per-browser, and replies and acceptances from other members are simulated.
- Authentication, emails and exports are shown as UI flows only.
- Admin trend charts use illustrative pilot data. KPI tiles and supply/demand are computed live from the demo data.
- There is no offline service worker yet. That is planned for the MVP.
