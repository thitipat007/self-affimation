# SaaS Dashboard Frontend

Next.js App Router frontend โปรเจค self affirmation
consume API จัดการใน Next.js เอง

> ⚠️ **Placeholder Notice**: Domain/Personas ด้านล่างเป็น **ตัวอย่าง SaaS ทั่วไป**
> ทีมควรแก้ให้ตรงกับ product จริงก่อนใช้ template นี้ในโปรเจค production

---

## Domain Model


## Personas

|

---

## Tech Stack

| Layer | Choice | Rationale (short) |
|---|---|---|
| Framework | **Next.js 14+ App Router** | RSC, Server Actions, streaming |
| Language | **TypeScript (strict)** | Type safety บังคับ |
| Styling | **Tailwind CSS + shadcn/ui** | Utility-first + headless a11y primitives |
| Variants | **CVA** (class-variance-authority) | Type-safe variant API |
| Icons | **lucide-react** | Single icon source |
| Server state | **TanStack Query v5** | Cache, refetch, optimistic |
| Client state | **Zustand** | Lightweight global UI state |
| Forms | **react-hook-form + zod** | Uncontrolled + schema validation |
| Schemas | **zod** | Runtime validation ทุกชั้น (API, form, env) |
| i18n | **react-i18next** | Library-level, framework-agnostic |
| Testing | Jest + RTL + Playwright | Unit / integration / e2e |
| Env | **dotenv + zod** | Validate at app startup |

**Backend (external)**: REST API — consume ผ่าน `src/lib/api-client.ts`
**Next.js route handlers**: ใช้เฉพาะ BFF-style ที่ต้องการ (session, webhook, file upload proxy)

รายละเอียด architecture decisions → `.claude/context/architecture.md`
Design tokens + component catalog → `.claude/context/design-system.md`
i18n conventions → `.claude/context/i18n.md`

---

## Development Workflow

ใช้ slash commands เหล่านี้ — อย่าข้ามขั้น

| Command | ใช้เมื่อ |
|---|---|
| `/spec <requirement>` | รับ requirement ใหม่ → วิเคราะห์ + บันทึก spec |
| `/build [task-id]` | Implement ตาม spec + เขียน test |
| `/change <task-id> <desc>` | แก้ feature เดิม (bug / req change / refactor) |
| `/status [filter]` | ดูภาพรวม features |
| `/sync [--fix]` | ตรวจ doc drift กับ code จริง |

### Standard Flows

```
Feature ใหม่:   /spec → confirm → /build → review
แก้ของเดิม:     /change → confirm → auto-apply
Bug urgent:    /change <task-id> "bug: <desc>"
Daily start:   /status mine
Weekly check:  /sync
```

### Flags

- `--quick` (spec / change) — skip analysis, trust dev
- `--incremental` (build) — หยุด review ทุก layer
- `--no-test` (build) — skip test (prototype เท่านั้น)
- `--resume` (build) — ทำต่อจากที่ค้าง
- `--dry-run` (change) — ดู impact ไม่แก้จริง
- `--fix` (sync) — แก้ drift ที่เจอ

> ⚠️ **ห้ามใช้ `--quick` กับ**: auth flow, payment UI, permission logic, form validation — ต้องทำ analysis เต็มเสมอ

---

## Critical Rules

### 1. Server vs Client Component discipline (non-negotiable)

- **RSC by default** — ทุก component เป็น Server Component ยกเว้นมีเหตุผลชัดว่าต้อง client
- ใช้ `'use client'` เมื่อ **จำเป็น** เท่านั้น:
  - ✅ Interactive: onClick, onChange, useState, useReducer
  - ✅ Browser API: localStorage, window, document
  - ✅ Third-party client-only lib (Zustand hook, TanStack Query hook)
- ❌ ห้ามใส่ `'use client'` ที่ root layout หรือ page ทั้งหมด (bundle bloat)
- **Pattern**: แยก client component เป็นใบเล็กสุด, ห่อด้วย server component ด้านนอก

### 2. Data Fetching Hierarchy (non-negotiable)

เรียงตามลำดับความชอบ — เลือกข้อบนก่อน:

1. **Server Component `fetch()`** — initial data, SEO-critical, static-ish
2. **Server Action** — mutation, form submit
3. **TanStack Query** — client-side refetch, infinite scroll, optimistic
4. **Direct `fetch()` ใน client** — ❌ ห้าม (ผ่าน TanStack Query หรือ Server Action)

ทุก call ผ่าน `src/lib/api-client.ts` — ❌ ห้าม inline URL ใน component

### 3. State Management Hierarchy

เลือกจากบนลงล่าง — ใช้ข้อล่างเมื่อข้อบนไม่พอ:

1. **URL state** (search params, pathname) — filter, pagination, tab — shareable
2. **Server state** (TanStack Query) — data จาก API
3. **Global state** (Zustand) — cross-component UI state (sidebar collapsed, theme)
4. **Local state** (useState) — form input, toggle ภายใน component

❌ ห้ามใช้ Zustand สำหรับ server data (ใช้ TanStack Query)
❌ ห้ามใช้ useState สำหรับ filter ที่อยากให้ shareable URL (ใช้ search params)

### 4. Styling Rules (non-negotiable)

- ✅ ใช้ Tailwind class จาก `tailwind.config.ts` เท่านั้น
- ✅ ใช้ shadcn component จาก `components/ui/` ก่อน — ไม่มีค่อยสร้างใหม่
- ✅ Component variants → **CVA เสมอ** (ห้าม conditional `className` concat ยาวๆ)
- ✅ ใช้ `cn()` helper (clsx + tailwind-merge) สำหรับรวม class
- ✅ Dark-mode-ready: ทุก component เขียนเผื่อ `dark:` prefix (ถ้ายัง enable → ไม่ต้องใช้จริง)
- ❌ **ห้าม arbitrary value** — `text-[#3B82F6]`, `p-[13px]`, `w-[327px]`
  → ถ้า scale ไม่มี → **หยุด ถาม dev** ก่อน (อาจต้องขยาย scale)
- ❌ ห้าม inline style สำหรับ color/spacing/typography
- ❌ ห้าม hardcode color value
- ❌ ห้าม custom CSS นอก Tailwind (ยกเว้น keyframe animation ที่ Tailwind ทำไม่ได้)
- ❌ ห้ามใช้ icon จาก library อื่น (lucide-react เท่านั้น)

รายละเอียด + token catalog → `.claude/context/design-system.md`

### 5. i18n Rules (non-negotiable)

- ❌ **ห้าม hardcode user-facing string ใน component** — ทุก text ผ่าน `t('key')`
- ✅ Message key: `snake_case`, nested ตาม feature: `dashboard.users.list.title`
- ✅ Validation error (zod) ต้องเป็น key — translate ที่ layer บน
- ✅ Date/number format ผ่าน locale-aware formatter
- ✅ Plural/interpolation ใช้ i18next standard syntax
- ❌ ห้าม concat string: `t('hello') + ' ' + name` → ใช้ interpolation `t('hello', {name})`

รายละเอียด → `.claude/context/i18n.md`

### 6. Accessibility (WCAG AA — non-negotiable)

- ✅ Semantic HTML: `<button>` ไม่ใช่ `<div onClick>`
- ✅ ทุก interactive element มี visible focus state
- ✅ ทุก `<img>` มี `alt` (empty string สำหรับ decorative)
- ✅ ทุก form input มี label associated (`<label htmlFor>` หรือ `aria-label`)
- ✅ Color contrast ≥ 4.5:1 (body text) / 3:1 (UI components, large text)
- ✅ Keyboard navigation ต้องทำงานได้ครบทุก flow
- ✅ ใช้ shadcn/Radix primitives — มี a11y built-in
- ❌ ห้าม `tabindex > 0` (ใช้ 0 หรือ -1 เท่านั้น)
- ❌ ห้ามซ่อน focus outline โดยไม่มี alternative

### 7. Security

- ❌ **ห้ามใส่ secret ใน `NEXT_PUBLIC_*`** — ทุกอย่างที่ prefix นี้ถูก expose ใน browser
- ✅ ENV validation ผ่าน zod ที่ `src/lib/env.ts` — app crash ถ้า env missing/invalid
- ❌ ห้าม `dangerouslySetInnerHTML` ยกเว้นผ่าน sanitizer (DOMPurify)
- ❌ ห้าม render user input ใน `<a href>` โดยไม่ validate protocol
- ✅ CSRF protection ผ่าน Next.js Server Actions (built-in)
- ✅ Cookie auth: `httpOnly`, `secure`, `sameSite: 'lax'`

### 8. Form & Validation

- ✅ **react-hook-form + zod** คู่กันเสมอ
- ✅ Schema validation ทั้ง client (UX) และ server (Server Action / API)
- ✅ Error message เป็น i18n key
- ❌ ห้าม controlled input ทุกตัวโดยไม่จำเป็น (rerender overhead)
- ❌ ห้าม validate ใน onChange handler เอง (ใช้ zod schema)

### 9. Performance

- ✅ `next/image` เสมอสำหรับ image (ไม่ใช่ `<img>`)
- ✅ `next/font` สำหรับ custom font (avoid FOIT/FOUT)
- ✅ Dynamic import สำหรับ heavy client component (`next/dynamic`)
- ✅ Memoize expensive computation (`useMemo`, `memo`, `useCallback` — เฉพาะที่จำเป็น)
- ❌ ห้าม import entire library (`import _ from 'lodash'` → ใช้ `import debounce from 'lodash/debounce'`)
- ❌ ห้าม render large list โดยไม่ virtualize (> 100 items → TanStack Virtual)

---

## Conventions

### Naming

| Context | Convention | Example |
|---|---|---|
| TS variables / functions | `camelCase` | `getUserById`, `isActive` |
| React components | `PascalCase` | `UserCard`, `DashboardLayout` |
| Hooks | `camelCase` prefix `use` | `useAuthUser`, `useOrgSwitcher` |
| Types / Interfaces | `PascalCase` | `User`, `OrgRole` (no `I` prefix) |
| Files — component | `PascalCase.tsx` | `UserCard.tsx` |
| Files — hook / util | `kebab-case.ts` | `use-auth-user.ts`, `format-date.ts` |
| Files — route (App Router) | Next.js conventions | `page.tsx`, `layout.tsx`, `loading.tsx` |
| Env vars | `UPPER_SNAKE` | `NEXT_PUBLIC_API_URL`, `SESSION_SECRET` |
| CSS variables | `--kebab-case` | `--primary`, `--radius-md` |
| i18n keys | `snake_case` nested | `dashboard.users.invite_modal.title` |

### Commits (Conventional Commits)

```
feat(users): add invite member modal
fix(auth): handle expired session redirect
refactor(dashboard): extract sidebar into own module
chore(deps): bump next to 14.2
```

### Testing

- Unit test บังคับทุก hook + business logic util
- Component test (RTL) สำหรับ interactive component
- E2E (Playwright) สำหรับ critical flow (login, org switch, checkout)
- Coverage target: overall ≥ 60%, business logic util ≥ 80%
- ❌ ห้าม mock อะไรที่ไม่จำเป็น — test integration จริงเมื่อทำได้

รายละเอียด testing patterns → `.claude/context/architecture.md`

---

## Directory Structure

```
.claude/
├── commands/                    # Slash commands (shared with team)
├── agents/                      # Subagents
└── context/
    ├── architecture.md          # ADR + detailed patterns
    ├── design-system.md         # Tokens + component catalog
    ├── i18n.md                  # Locales + message conventions
    ├── features.md              # Feature registry (single source of truth)
    ├── untracked.md             # Shared infrastructure (not feature)
    └── specs/                   # Spec file per task
        └── TASK-*.md

src/
├── app/                         # Next.js App Router
│   ├── (marketing)/             # Public pages (landing, pricing)
│   ├── (auth)/                  # Login, signup, forgot-password
│   ├── (dashboard)/             # Authenticated area
│   ├── api/                     # Route handlers (BFF only)
│   ├── layout.tsx
│   └── page.tsx
│
├── modules/                     # Feature modules (domain-grouped)
│   └── <module>/
│       ├── components/          # Module-specific UI
│       ├── hooks/               # Custom hooks
│       ├── actions/             # Server Actions
│       ├── api/                 # Client API calls (TanStack Query)
│       ├── schemas/             # zod schemas
│       ├── stores/              # Zustand slices (if needed)
│       ├── types.ts             # Module types
│       └── __tests__/
│
├── components/
│   ├── ui/                      # shadcn primitives (shared)
│   └── shared/                  # Cross-module components
│
├── lib/
│   ├── api-client.ts            # fetch wrapper → backend
│   ├── env.ts                   # zod-validated env
│   ├── i18n.ts                  # react-i18next config
│   └── utils.ts                 # cn(), format helpers
│
├── hooks/                       # Cross-module hooks
├── stores/                      # Global Zustand stores
├── types/                       # Shared types
└── styles/
    └── globals.css              # Tailwind base + CSS variables

messages/                        # i18n message files
├── en/
│   ├── common.json
│   └── <module>.json
└── th/
    ├── common.json
    └── <module>.json
```

> 💡 **Flexibility note**: โครงสร้างนี้คือ **default** — บางโปรเจคอาจเหมาะกับ pattern อื่น:
> - **Small app**: ใช้ flat structure (`components/`, `hooks/`, `pages/`) ไม่ต้อง `modules/`
> - **Large app**: เปลี่ยน `modules/` เป็น `features/` หรือ `domains/` ได้
> - **Monorepo**: ย้าย `src/` ลง package แยก
>
> ถ้าทีมเลือก pattern อื่น → แก้ `architecture.md` + `untracked.md` ให้ตรง
> และ update section นี้ด้วย (ให้ Claude อ่านแล้วเข้าใจ)

---

## Module Dependency

```
shared (lib, components/ui, hooks, stores)  ← ทุก module ใช้ได้
    ↓
auth  (no business deps)
    ↓
org → project → resource
    ↓
billing, settings (consume org)
```

ก่อนแก้ module ใด → อ่าน `src/modules/<module>/CLAUDE.md` ก่อน (ถ้ามี)
ไฟล์นั้นจะมี business rules และ gotchas เฉพาะของ module

---

## Context Files

| File | Purpose | เมื่อไหร่อ่าน |
|---|---|---|
| `.claude/context/architecture.md` | ADR, patterns, tech decisions | ก่อนเริ่ม build หรือ change |
| `.claude/context/design-system.md` | Design tokens + component catalog | ก่อนสร้าง/แก้ UI component |
| `.claude/context/i18n.md` | Locales + message conventions | ก่อน render user-facing text |
| `.claude/context/features.md` | Feature registry, task status | ก่อน spec / build / change |
| `.claude/context/specs/TASK-*.md` | Spec ของแต่ละ feature | เริ่ม build feature นั้น |
| `src/modules/<m>/CLAUDE.md` | Rules และ gotchas เฉพาะ module | แก้ code ใน module นั้น |

---

## Rules for Claude

เมื่อ dev รัน command หรือขอให้ช่วย code:

1. **อ่าน context ก่อนเสมอ** — CLAUDE.md + architecture.md + design-system.md + i18n.md + features.md
2. **แก้ module ใด → อ่าน `src/modules/<m>/CLAUDE.md` ด้วย** (ถ้ามี)
3. **ห้าม implement feature ใหม่โดยไม่มี spec file** — บังคับให้ `/spec` ก่อน
4. **Dev พิมพ์แก้ business rule ตรงๆ → แนะนำให้ใช้ `/change`** เพื่อให้มี audit trail
5. **Server/Client boundary เป็น non-negotiable** — ถ้าไม่แน่ใจ default เป็น Server Component
6. **Styling drift = blocking** — ถ้า design ใช้ token ที่ไม่มีใน scale → หยุด ถาม dev ก่อน
7. **i18n drift = blocking** — ถ้าต้องการ text ที่ยังไม่มี key → หยุด propose key ก่อน
8. **เจอ pattern ใหม่ที่ไม่อยู่ใน `architecture.md`** → แจ้ง dev ว่าควรเพิ่ม ADR
9. **Test เป็น first-class** — `/build` default ต้องเขียน test เสมอ skip ได้เฉพาะ `--no-test`
10. **ภาษา** — ตอบ dev เป็นภาษาไทย แต่ code / commit message / code comment / i18n key เป็นภาษาอังกฤษ
11. **ไม่แน่ใจ → ถาม** ดีกว่า assume แล้วแก้ทีหลัง
