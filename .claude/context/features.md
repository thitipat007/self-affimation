# Feature Registry

> **Single source of truth** สำหรับ feature status และ history
>
> ไฟล์นี้ถูกอัปเดตอัตโนมัติผ่าน commands:
> - `/spec` → เพิ่ม entry ใหม่ (status 📋)
> - `/build` → เปลี่ยน status เป็น ⚠️ หรือ ✅
> - `/change` → เพิ่ม entry ใน Changes timeline
> - `/sync` → ตรวจ drift และ propose fix
>
> ห้ามแก้มือถ้าไม่จำเป็น — ถ้าแก้ → ต้อง sync CHANGELOG entry ใน Changes ของ feature นั้น

---

## Legend

| Icon | Meaning | Criteria |
|---|---|---|
| ✅ | Done | Implemented + tested |
| ⚠️ | Done (untested) | Implemented แต่ยัง test ไม่ครบ |
| 🚧 | In Progress | กำลัง implement |
| 📋 | Planned | Spec พร้อมแล้ว รอ implement |
| 🔴 | Blocked | ติด dependency / decision |
| ❌ | Cancelled | ยกเลิก (ดู reason ใน entry) |
| 📦 | Archived | Deprecated, ไม่ใช้แล้ว |


## At a Glance

| Metric | Count |
|---|---|
| Total | 7 |
| 📋 Planned | 4 |
| 🔨 In Progress | 0 |
| ✅ Done | 3 |
| 🗄️ Archived | 0 |

| Module | 📋 | 🔨 | ✅ |
|---|---|---|---|
| shared | 0 | 0 | 1 |
| categories | 0 | 0 | 1 |
| affirmations | 1 | 0 | 1 |
| dashboard | 1 | 0 | 0 |
| streak | 1 | 0 | 0 |
| auth | 1 | 0 | 0 |

---

# shared Module

### TASK-20260505-1426 — Phase 0: Setup & Infrastructure ✅

**Developer**: Thitipat <thitipat007@gmail.com>
**Spec**: `.claude/context/specs/TASK-20260505-1426.md`
**Files**:
- `app/globals.css` — warm amber/rose/purple design system (Tailwind v4)
- `app/layout.tsx` — Plus Jakarta Sans + Fraunces + Sarabun fonts, Providers wrapper
- `app/providers.tsx` — TanStack Query provider + Sonner toaster
- `lib/env.ts` — zod env validation (DATABASE_URL, DIRECT_URL, NEXTAUTH_SECRET)
- `lib/api-client.ts` — fetch wrapper with typed ApiError
- `lib/utils.ts` — cn(), formatDate(), formatTime(), formatNumber()
- `lib/i18n.ts` — react-i18next config (th default, en fallback)
- `lib/prisma.ts` — Prisma 7 singleton (PrismaPg adapter)
- `stores/theme.store.ts` — Zustand dark/light toggle with forceDark/restoreTheme
- `components/shared/EmptyState.tsx` — generic empty state (3 variants)
- `components/shared/GradientBlobBackground.tsx` — animated amber/rose/purple blob
- `components/ui/` — shadcn: button, input, textarea, card, skeleton, label, badge, separator, sonner, sheet, dialog
- `prisma/schema.prisma` — User, Category, Affirmation, FocusSession models (Prisma 7)
- `prisma.config.ts` — Prisma 7 datasource config
- `messages/en/common.json`, `messages/th/common.json`
- `messages/en/validation.json`, `messages/th/validation.json`
- `messages/en/errors.json`, `messages/th/errors.json`
- `.env.example` — template for DATABASE_URL, DIRECT_URL, NEXTAUTH_SECRET
- `jest.config.mjs`, `jest.setup.ts` — Jest + RTL test setup
- `tsconfig.json` — strict + noUncheckedIndexedAccess

#### Summary
- ติดตั้ง dependencies ครบ (shadcn, TanStack Query, Zustand, zod, react-i18next, Prisma 7, Auth.js)
- อัพเดท design system: font (Plus Jakarta Sans + Fraunces + Sarabun), warm amber/rose/purple tokens, gradient blob animation
- ตั้งค่า Prisma 7 (breaking: datasource url ย้ายไป prisma.config.ts, ใช้ PrismaPg adapter)
- สร้าง shared lib (env, api-client, utils, i18n) และ theme store

#### Changes
- **2026-05-05** ADDED — Initial spec
- **2026-05-05** IMPLEMENTED — Full Phase 0 setup (26 tests passing, lint ✅, typecheck ✅)

#### Known Gotchas
- **Prisma 7 breaking change**: `url`/`directUrl` ไม่รองรับใน `datasource` block อีกต่อไป → ต้องใช้ `prisma.config.ts` + `PrismaPg` adapter
- **prisma generate**: ต้อง run ทุกครั้งที่แก้ schema (`npx prisma generate`)
- **DB setup**: ต้องใส่ `DATABASE_URL` ใน `.env.local` ก่อนใช้งาน `prisma db push`

---

# categories Module

### TASK-20260505-1427 — F-01: Category Management ✅

**Developer**: Thitipat <thitipat007@gmail.com>
**Spec**: `.claude/context/specs/TASK-20260505-1427.md`
**Files**:
- `app/page.tsx` — Home RSC (initial load + grid + FAB)
- `app/api/categories/route.ts` — GET + POST handlers
- `app/api/categories/[id]/route.ts` — PATCH + DELETE handlers
- `lib/auth-stub.ts` — `getCurrentUserId()` (mock + upsert)
- `lib/api-client.ts` — added `categories` namespace
- `modules/categories/types.ts`
- `modules/categories/schemas/category.schema.ts`
- `modules/categories/api/use-categories.ts`
- `modules/categories/components/CategoryCard.tsx`
- `modules/categories/components/CategoryGrid.tsx`
- `modules/categories/components/CategoryFormFields.tsx`
- `modules/categories/components/AddCategorySheet.tsx`
- `modules/categories/components/EditCategorySheet.tsx`
- `modules/categories/components/DeleteCategoryDialog.tsx`
- `modules/categories/components/AddCategoryFab.tsx`
- `modules/categories/index.ts`
- `__tests__/modules/categories/schemas/category.schema.test.ts`
- `__tests__/modules/categories/components/CategoryCard.test.tsx`
- `__tests__/modules/categories/components/CategoryGrid.test.tsx`
- `__tests__/modules/categories/components/DeleteCategoryDialog.test.tsx`

#### Summary
- ผู้ใช้เห็น category grid บนหน้า Home — glassmorphism card แสดงชื่อ + emoji + count affirmation
- สร้าง/แก้ไข category ผ่าน bottom sheet, ลบแบบ cascade delete พร้อม confirmation dialog
- Count อัพเดท real-time ผ่าน TanStack Query cache invalidation (`['categories']`)
- ใช้ภาษาไทย hardcode (i18n ถูกตัดออกตามคำสั่ง dev)

#### Changes
- **2026-05-05** ADDED — Initial spec
- **2026-05-05** IMPLEMENTED — Phase 1 build (RSC + 4 route handlers + 7 components + 24 tests passing)

#### Known Gotchas
- **Phase 1 mock auth**: ใช้ `getCurrentUserId()` จาก `lib/auth-stub.ts` ที่ upsert mock user (`mock-user-001`) ก่อน return userId — ต้องแก้เมื่อ F-04 (Auth) เสร็จ
- **i18n ถูกตัดออก**: text เป็นภาษาไทย hardcode ตามคำสั่ง dev — ถ้าโปรเจคเปิด i18n ภายหลัง ต้อง refactor ไฟล์ใน `modules/categories/components/`
- **3-dot menu**: ใช้ `@base-ui/react/menu` (มาพร้อม shadcn) ไม่ได้ install `dropdown-menu` shadcn เพิ่ม
- **Emoji picker**: lazy-load ด้วย `next/dynamic` (`ssr: false`) เพื่อลด initial bundle

---

# affirmations Module

### TASK-20260505-1428 — F-02: Affirmation CRUD ✅

**Developer**: Thitipat <thitipat007@gmail.com>
**Spec**: `.claude/context/specs/TASK-20260505-1428.md`
**Files**:
- `app/categories/[categoryId]/page.tsx` — RSC: fetch affirmations + category info
- `app/api/affirmations/route.ts` — GET (?categoryId=) + POST handlers
- `app/api/affirmations/[id]/route.ts` — PATCH + DELETE handlers
- `lib/api-client.ts` — added `affirmations` namespace
- `modules/affirmations/types.ts`
- `modules/affirmations/schemas/affirmation.schema.ts`
- `modules/affirmations/api/use-affirmations.ts` — TanStack Query hooks (optimistic)
- `modules/affirmations/components/AffirmationListItem.tsx`
- `modules/affirmations/components/AffirmationList.tsx`
- `modules/affirmations/components/AffirmationTextField.tsx`
- `modules/affirmations/components/AddAffirmationSheet.tsx`
- `modules/affirmations/components/EditAffirmationSheet.tsx`
- `modules/affirmations/components/DeleteAffirmationDialog.tsx`
- `modules/affirmations/components/AddAffirmationFab.tsx`
- `modules/affirmations/index.ts`
- `modules/categories/components/CategoryGrid.tsx` — wire onSelect → router.push
- `__tests__/modules/affirmations/schemas/affirmation.schema.test.ts`
- `__tests__/modules/affirmations/components/AffirmationListItem.test.tsx`
- `__tests__/modules/affirmations/components/AffirmationList.test.tsx`
- `__tests__/modules/affirmations/components/DeleteAffirmationDialog.test.tsx`

#### Summary
- หน้า `/categories/[categoryId]` แสดง list ของ affirmation พร้อม emoji + ชื่อ category
- เพิ่ม/แก้ไข ผ่าน bottom sheet (text + character counter, max 500), ลบผ่าน confirmation dialog
- Optimistic UI ครบทุก mutation (add/edit/delete) — rollback อัตโนมัติเมื่อ error + toast
- Invalidate `['categories']` หลัง add/delete → count บน Home update real-time
- ใช้ภาษาไทย hardcode (ตาม pattern categories module — i18n ถูกตัด)

#### Changes
- **2026-05-05** ADDED — Initial spec
- **2026-05-05** IMPLEMENTED — Phase 1 build (RSC + 4 route handlers + 8 components + 21 tests passing)

#### Known Gotchas
- **Phase 1 mock auth**: ใช้ `getCurrentUserId()` จาก `lib/auth-stub.ts` — ต้องแก้เมื่อ F-04 (Auth) เสร็จ
- **i18n ถูกตัดออก**: text เป็นภาษาไทย hardcode ตาม pattern categories — spec list i18n keys แต่ implementation skip
- **Optimistic IDs**: ใช้ prefix `optimistic-` ใน id — UI disable interaction (play, menu) สำหรับ optimistic items จนกว่า server จะ confirm
- **Edit sheet pre-fill**: ใช้ `useEffect` reset form เมื่อ `affirmation` prop เปลี่ยน (ไม่ใช่แค่ defaultValues) — ทำให้เปิด sheet หลายรอบ pre-fill ถูกต้องเสมอ
- **Optimistic create**: หลัง POST success swap ID จาก optimistic เป็น real ใน cache — invalidate ใน `onSettled` กัน race

---

### TASK-20260505-1429 — F-03: Focus / Reading Mode 📋

**Developer**: Thitipat <thitipat007@gmail.com>
**Spec**: `.claude/context/specs/TASK-20260505-1429.md`
**Files**: _(TBD — จะ update หลัง /build)_

#### Summary
- Immersive dark-mode reader แสดง affirmation ทีละข้อ + dot progress indicator
- เริ่มจาก item ที่กด play, ออกกลางคัน → confirmation dialog, complete → บันทึก session (streak)
- ไม่มี API call ใหม่ — ใช้ data จาก TanStack Query cache ของ F-02

#### Changes
- **2026-05-05** ADDED — Initial spec

#### Known Gotchas
_Force dark mode ด้วย `document.documentElement.classList.add('dark')` ใน useEffect — restore เมื่อ unmount_

---

# dashboard Module

### TASK-20260505-1430 — F-05: Home Dashboard 📋

**Developer**: Thitipat <thitipat007@gmail.com>
**Spec**: `.claude/context/specs/TASK-20260505-1430.md`
**Files**: _(TBD — จะ update หลัง /build)_

#### Summary
- หน้า Home: greeting (browser timezone, client component), stats bar (affirmation/category/streak), category grid, FAB
- Greeting เป็น Client Component เพื่อหลีกเลี่ยง hydration mismatch จาก timezone

#### Changes
- **2026-05-05** ADDED — Initial spec

#### Known Gotchas
_GreetingHeader ต้องเป็น `'use client'` — ถ้าทำเป็น RSC จะใช้ server timezone และเกิด hydration error_

---

# streak Module

### TASK-20260505-1431 — F-06: Day Streak Tracking 📋

**Developer**: Thitipat <thitipat007@gmail.com>
**Spec**: `.claude/context/specs/TASK-20260505-1431.md`
**Files**: _(TBD — จะ update หลัง /build)_

#### Summary
- นับ streak วันต่อเนื่องที่ user complete focus session อย่างน้อย 1 ครั้ง/วัน
- Reset ถ้าข้ามวัน, นับ 1 ต่อวันแม้ complete หลายครั้ง, คำนวณจาก UTC server time

#### Changes
- **2026-05-05** ADDED — Initial spec

#### Known Gotchas
_None_

---

# auth Module

### TASK-20260505-1432 — F-04: Authentication (Phase 2) 📋

**Developer**: Thitipat <thitipat007@gmail.com>
**Spec**: `.claude/context/specs/TASK-20260505-1432.md`
**Files**: _(TBD — จะ update หลัง /build)_

#### Summary
- Auth.js v5 + Credentials provider (Email + Password), httpOnly cookie session
- Google OAuth config ไว้ล่วงหน้าแต่ implement ทีหลัง
- Phase 2: replace hardcoded userId ทุก Route Handler ด้วย `getAuthUserId()` จาก `auth()`

#### Changes
- **2026-05-05** ADDED — Initial spec

#### Known Gotchas
_Phase 2 ต้อง modify ทุก Route Handler (F-01/02/06) — ใช้ `getAuthUserId()` utility เพื่อให้ refactor ง่าย_

---

#### Known Gotchas
- **CardTitle** ใน shadcn version นี้ render เป็น `<div data-slot="card-title">` ไม่ใช่ `<h2>` — test ใช้ attribute selector แทน `getByRole("heading")`
- **Radix DropdownMenu** content render ผ่าน Portal — test ของ `NavbarUserMenu` cover เฉพาะ trigger button (not dropdown content) เพื่อหลีกเลี่ยง portal complexity ใน jsdom
- **react-hook-form `mode: 'onSubmit'`** — errors clear บน successful resubmit ไม่ใช่ onChange; test ที่ verify error-clearing ต้อง resubmit form ไม่ใช่แค่ type ใหม่

---

# Archived
