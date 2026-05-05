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
| 📋 Planned | 7 |
| 🔨 In Progress | 0 |
| ✅ Done | 0 |
| 🗄️ Archived | 0 |

| Module | 📋 | 🔨 | ✅ |
|---|---|---|---|
| shared | 1 | 0 | 0 |
| categories | 1 | 0 | 0 |
| affirmations | 2 | 0 | 0 |
| dashboard | 1 | 0 | 0 |
| streak | 1 | 0 | 0 |
| auth | 1 | 0 | 0 |

---

# shared Module

### TASK-20260505-1426 — Phase 0: Setup & Infrastructure 📋

**Developer**: Thitipat <thitipat007@gmail.com>
**Spec**: `.claude/context/specs/TASK-20260505-1426.md`
**Files**: _(TBD — จะ update หลัง /build)_

#### Summary
- ติดตั้ง dependencies ทั้งหมด (shadcn, TanStack Query, Zustand, zod, react-i18next, Prisma, Auth.js)
- อัพเดท design system: font (Plus Jakarta Sans + Fraunces), color tokens (rose + purple), gradient blob
- ตั้งค่า Prisma + Supabase PostgreSQL, สร้าง shared lib (env, api-client, utils, i18n)

#### Changes
- **2026-05-05** ADDED — Initial spec

#### Known Gotchas
_None_

---

# categories Module

### TASK-20260505-1427 — F-01: Category Management 📋

**Developer**: Thitipat <thitipat007@gmail.com>
**Spec**: `.claude/context/specs/TASK-20260505-1427.md`
**Files**: _(TBD — จะ update หลัง /build)_

#### Summary
- ผู้ใช้เห็น category grid บนหน้า Home — glassmorphism card แสดงชื่อ + emoji + count affirmation
- สร้าง/แก้ไข category ผ่าน bottom sheet, ลบแบบ cascade delete พร้อม confirmation
- Count อัพเดท real-time ผ่าน TanStack Query cache invalidation

#### Changes
- **2026-05-05** ADDED — Initial spec

#### Known Gotchas
_Phase 1 ใช้ hardcoded userId — ต้องแก้เมื่อ F-04 (Auth) เสร็จ_

---

# affirmations Module

### TASK-20260505-1428 — F-02: Affirmation CRUD 📋

**Developer**: Thitipat <thitipat007@gmail.com>
**Spec**: `.claude/context/specs/TASK-20260505-1428.md`
**Files**: _(TBD — จะ update หลัง /build)_

#### Summary
- แสดง affirmation list ต่อ category, เพิ่ม/แก้ไขผ่าน bottom sheet, ลบด้วย confirmation
- Optimistic UI สำหรับ add/edit/delete — ไม่รอ server, count บน Home อัพเดทอัตโนมัติ

#### Changes
- **2026-05-05** ADDED — Initial spec

#### Known Gotchas
_Phase 1 ใช้ hardcoded userId — ต้องแก้เมื่อ F-04 เสร็จ_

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
