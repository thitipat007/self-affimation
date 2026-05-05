---
description: Implement feature ตาม spec พร้อมเขียน test — รองรับ incremental mode และ resume
argument-hint: [task-id] [--incremental | --no-test | --resume]
allowed-tools: Read, Write, Edit, Glob, Grep, Bash
---

# /build — Implement Feature

Implement feature ตาม spec file และเขียน test คู่กันไป
Default: เขียน code + test + รัน test รวดเดียวจบ

## Context Files

Auto-loaded:
- @CLAUDE.md
- @.claude/context/architecture.md
- @.claude/context/design-system.md
- @.claude/context/i18n.md
- @.claude/context/features.md

## Input

**$ARGUMENTS**

Parse rules:
- **task-id** (optional): `TASK-YYYYMMDD-HHMM` หรือ legacy `{MODULE}-{NNN}`
  - ถ้าไม่ระบุ → ใช้ feature ที่ status 📋 หรือ 🚧 ล่าสุด
- **Flags** (ทั้งหมด optional):
  - `--incremental` — หยุดให้ dev review ทุก layer
  - `--no-test` — skip test generation (prototype เท่านั้น)
  - `--resume` — ทำต่อจาก state เดิม (feature ที่ค้าง 🚧)

---

## Step 1: Pre-flight Check

**1.1 หา spec file**

- ถ้ามี task-id ใน args → อ่าน `.claude/context/specs/{task-id}.md`
- ถ้าไม่มี task-id → scan `features.md` หา entry ที่ status = 📋 หรือ 🚧 ตัวล่าสุด
- **ถ้าหา spec ไม่เจอทั้งสองทาง**:
  ```
  ❌ ไม่พบ spec file
  
  Feature นี้ยังไม่ผ่าน /spec — กรุณารัน:
    /spec <requirement>
  
  แล้วค่อยกลับมารัน /build
  ```
  → **หยุดทันที** ไม่ทำอะไรต่อ

**1.2 Check feature status**

อ่าน features.md หา entry ของ task-id:
- Status = ✅ **Done** + ไม่มี `--resume` → warn + ask: "Feature นี้ done แล้ว ต้องการ re-build หรือไม่?"
- Status = 🚧 **In Progress** + ไม่มี `--resume` → ask: "มี work in progress อยู่ ต้องการเริ่มใหม่ หรือ resume?"
- Status = 📋 **Planned** → proceed normally
- Status = ❌ / 📦 → หยุด + แจ้งว่า feature ถูก cancel/archive แล้ว

**1.3 Load module context**

จาก spec file หา module ที่เกี่ยวข้อง → อ่าน `src/modules/{module}/CLAUDE.md` ถ้ามี
(ไฟล์นี้มี business rules และ gotchas เฉพาะ module)

**1.4 Scan existing code**

ใช้ Glob/Grep สำรวจ code ปัจจุบันในพื้นที่ที่ spec จะไปแตะ:
- File structure ที่มีอยู่
- Patterns ที่ใช้ (เพื่อ follow consistency)
- Potential conflict กับ code ที่จะเขียน
- shadcn components ที่ install อยู่แล้ว (check `src/components/ui/`)
- i18n keys ที่มีอยู่แล้วใน `messages/en/{module}.json`

---

## Step 2: Announce Plan

แสดงสรุปให้ dev ก่อนเริ่ม:

```
## Build Plan: {Task ID} — {Feature Name}

**Mode**: default | incremental | resume
**Skip tests**: yes | no

### Files to create
- `src/app/.../page.tsx` — {purpose}
- `src/modules/{m}/components/{C}.tsx` — {purpose}
- ...

### Files to modify  
- `src/modules/{m}/index.ts` — export new {items}
- `messages/en/{m}.json` — add {count} keys
- ...

### shadcn components to install (if any)
- `{name}` — `npx shadcn-ui@latest add {name}` (⚠️ ต้อง confirm)

### npm dependencies (if any)
- `{package}` — {purpose} (⚠️ ต้อง confirm)

### i18n keys to add
- `{namespace}.{key}` — "{English}"
- ...
- **Translate needed**: {locale list} (dev ต้องใส่ translation หลัง build)

### Test coverage plan
- Unit: {count} tests (hooks, utils, schemas)
- Component (RTL): {count} tests (interactive components)
- E2E (Playwright): {count} tests (if critical flow)
- Focus: happy path, validation errors, a11y (keyboard, ARIA)

### Approach
{1-2 ประโยคสรุป strategy — เช่น "Server Component fetch initial, Client form with useMutation"}
```

**ถ้า `--incremental`**: รอ dev confirm ก่อน proceed
**ถ้าไม่ใช่**: proceed ทันที (ยกเว้น install package → ต้อง confirm)

---

## Step 3: Update Status to In Progress

แก้ `features.md`:
- Status icon: 📋 → 🚧
- อัปเดต `At a Glance` counts

(ถ้า `--resume` → status ยังเป็น 🚧 อยู่แล้ว, skip)

---

## Step 4: Implement

### Default Mode (ไม่มี flag)

Implement ตาม dependency order สำหรับ frontend — รวดเดียวจบ:

1. **Types + zod Schemas** (`schemas/`, `types.ts`) — data shape
2. **API client methods** (`src/lib/api-client.ts` — append) — if new endpoint
3. **Server Actions / TanStack Query hooks** (`actions/`, `api/`) — data layer
4. **Stores** (`stores/`) — if global state needed
5. **UI Components** (`components/`) — building blocks
6. **Route** (`app/.../page.tsx`, `layout.tsx`) — compose
7. **i18n messages** — append keys to `messages/<locale>/<m>.json`
8. **Module barrel** (`index.ts`) — export public API

### Incremental Mode (`--incremental`)

หลังแก้/สร้างแต่ละ layer → **หยุด** ให้ dev review:

```
✅ Completed: TanStack Query hooks
Files:
- src/modules/{m}/api/use-users.ts (+32 lines)

Preview:
- useUsers(orgId) → { data, isLoading, error }
- useInviteUser() → mutation

ต้องการ review ก่อน? (ตอบอะไรก็ได้เพื่อ proceed)
```

### Resume Mode (`--resume`)

1. อ่าน code ที่มีอยู่ในพื้นที่ของ feature นี้
2. Diff กับ spec — หา gap
3. Implement เฉพาะ gap (ไม่เขียนทับของเดิม)
4. ถ้าเจอ code ที่ขัดกับ spec → flag ให้ dev confirm ก่อนแก้

### Implementation Rules

**Server/Client boundary** (non-negotiable):
- ✅ Server Component by default
- ✅ `'use client'` เฉพาะเมื่อต้องการ hook / event handler / browser API
- ✅ แยก client component ให้เล็กที่สุด ห่อด้วย server component

**Data fetching hierarchy**:
- ✅ Initial data → Server Component `await`
- ✅ Mutation → Server Action หรือ TanStack Query mutation
- ✅ Client refetch / polling → TanStack Query
- ❌ ห้าม direct `fetch()` ใน client component (ผ่าน apiClient)

**Forms**:
- ✅ react-hook-form + zodResolver เสมอ
- ✅ zod schema error message = i18n key
- ✅ Submit button disabled ระหว่าง pending

**Styling** (non-negotiable):
- ✅ Tailwind class จาก config เท่านั้น
- ✅ ถ้า shadcn มี primitive → ใช้ก่อน
- ✅ Variants ใช้ CVA
- ✅ `cn()` helper สำหรับ merge class
- ❌ ห้าม arbitrary value — ถ้าต้องการ token ใหม่ → **หยุด ถาม dev**
- ❌ ห้าม inline style สำหรับ color/spacing/typography

**i18n** (non-negotiable):
- ✅ ทุก user-facing text ผ่าน `t()`
- ✅ Key format: `snake_case`, nested
- ✅ Append keys to `messages/en/{module}.json`
- ✅ Mirror keys to ทุก locale ที่ enabled (ใช้ English เป็น placeholder + mark TODO)
- ❌ ห้าม hardcode string

**a11y** (non-negotiable):
- ✅ Semantic HTML (`<button>`, `<nav>`, `<main>`)
- ✅ Form labels associated
- ✅ Keyboard accessible
- ✅ Focus visible
- ✅ Image alt

**TypeScript**:
- ✅ Strict mode compliance
- ❌ ห้าม `any`
- ❌ ห้าม `@ts-ignore` (ใช้ `@ts-expect-error` + comment)

**Dependencies**:
- ❌ ห้าม install package ใหม่โดยไม่ confirm → ถาม dev ก่อน
- ❌ ห้าม install shadcn component ใหม่โดยไม่ confirm

---

## Step 5: Test (ถ้าไม่มี --no-test)

### 5.1 Generate Tests

**Unit tests** สำหรับ:
- zod schemas (validation rules)
- Utility functions
- Custom hooks ที่มี logic (ไม่ใช่แค่ wrap TanStack Query)

**Component tests (RTL)** สำหรับ:
- Interactive components (form, modal, table)
- Critical UI (empty state, error state, loading state)
- a11y: keyboard navigation, ARIA attributes

**Coverage ที่ต้องมี** (ทุก component ที่ user interact):
1. **Happy path** — input valid, submit สำเร็จ
2. **Validation errors** — แต่ละ rule
3. **Async states** — loading, success, error
4. **a11y** — keyboard focus, ARIA

**E2E (Playwright)** สำหรับ critical flow เท่านั้น — ตามที่ spec ระบุ

### 5.2 Detect Test Framework

```bash
!`cat package.json 2>/dev/null | grep -E '"jest"|"vitest"|"@testing-library"|"playwright"' | head -5`
```

### 5.3 Run Tests

```bash
!`npm test -- --testPathPattern={module} 2>&1 | tail -30`
```

ถ้ามี Playwright + spec มี E2E:
```bash
!`npx playwright test {module} 2>&1 | tail -30`
```

### 5.4 Run Linter + Typecheck

```bash
!`npm run lint 2>&1 | tail -20`
!`npm run typecheck 2>&1 | tail -20`
```

ถ้ามี error → แก้ให้ผ่านก่อน mark ✅

### 5.5 Handle Failures

- **Attempt 1**: วิเคราะห์ error → แก้ code หรือ test → รันใหม่
- **Attempt 2**: ถ้ายังพัง → วิเคราะห์ลึก (อาจเป็น assumption ผิดใน spec) → แก้ → รันใหม่
- **Attempt 3**: ถ้ายังพัง → **หยุด** รายงาน dev:
  ```
  ⚠️ Tests ยัง fail หลังพยายาม 3 รอบ
  
  Error ล่าสุด: {error}
  การวิเคราะห์: {what I think is wrong}
  
  Feature status ยังเป็น 🚧 (ไม่ mark ว่า done)
  กรุณาช่วย review หรือให้ hint เพิ่ม
  ```

---

## Step 6: Update features.md

### 6.1 Change Status

- Default (test pass + lint pass + typecheck pass) → `🚧` → `✅`
- `--no-test` mode → `🚧` → `⚠️`
- Test/lint/typecheck fail → ค้าง `🚧` + report

### 6.2 Update Entry Fields

```markdown
### {Task ID} — {Feature Name} ✅

**Developer**: {from git config user.name}
**Spec**: `.claude/context/specs/{task-id}.md`
**Files**: 
- `src/app/.../page.tsx`
- `src/modules/{m}/components/...`
- `src/modules/{m}/api/...`
- `messages/en/{m}.json`
- ...
```

### 6.3 Add Changes Entry

เพิ่มใน `#### Changes`:
```markdown
- **{YYYY-MM-DD}** ADDED — Implemented {brief summary}
```

Date จาก: `!`date "+%Y-%m-%d"``

### 6.4 Update At a Glance

นับใหม่แล้ว update counts ใน header table

---

## Step 7: Final Report

```
## ✅ Build Complete: {Task ID}

### Summary
{1-2 ประโยคว่าทำอะไรไปบ้าง}

### Files Changed
Created:
- `src/app/.../page.tsx` (+X lines)
- `src/modules/{m}/...` (+X lines)
- `messages/en/{m}.json` (+X keys)
- ...

Modified:
- `src/modules/{m}/index.ts` (+X / -Y lines)
- ...

### Tests
- Unit: X added ({all passing | Y passing, Z failing})
- Component: X added
- E2E: X added (or "none — not critical flow")
- Lint: ✅ pass
- Typecheck: ✅ pass
{หรือ "⚠️ Tests skipped — ใช้ --no-test"}

### 🌐 i18n Status
- Added {count} keys in `{namespace}` namespace
- Translated: en (default)
- **Pending translation**: {locale list}
  → Dev ต้องใส่ translation ใน `messages/<locale>/<namespace>.json`

### 🎨 Design System Status
- Used {count} existing components
- Created {count} new components (added to catalog? update design-system.md)
- Installed {count} shadcn primitives

### ⚠️ Assumptions
{ระบุทุก assumption ที่ใช้เมื่อ spec ไม่ชัด — เช่น}
1. ใช้ useOptimistic ใน invite flow สำหรับ UX smoother
2. Error message ใช้ toast (sonner) แทน inline

### 🔍 จุดที่ควร Review
{ระบุจุดที่ต้องการ human judgment พิเศษ}
1. {เช่น "Empty state illustration ยังใช้ placeholder — ต้อง design ส่ง asset จริง"}
2. {เช่น "Rate limit UI ยังไม่ handle — backend return 429 จะแสดง generic error"}

### ⚠️ Anti-patterns Detected (ถ้ามี)
{flag ถ้าเจอ pattern ที่ขัดกับ architecture.md แต่ implement ไปแล้วเพราะ spec บังคับ}
- ...

### Next Steps
1. Review code + tests
2. Run: `git diff` เพื่อดูการเปลี่ยนแปลงทั้งหมด
3. Translate pending i18n keys (ถ้ามี)
4. Commit + push
5. รัน `/status mine` เพื่อดูภาพรวม
```

---

## Rules

### Must Do
- **อ่าน spec + architecture.md + design-system.md + i18n.md + module CLAUDE.md** ก่อนเขียน code ทุกครั้ง
- **Follow existing pattern** ในโค้ด (ไม่สร้าง style ใหม่)
- **เขียน test คู่กับ code** (ยกเว้น `--no-test`)
- **รัน test + lint + typecheck ให้ pass** ก่อน mark ✅
- **Update features.md** ทุกครั้ง
- **Update design-system.md** ถ้าสร้าง component ใหม่
- **Append i18n keys** ทุก locale ที่ enabled
- **Report assumptions + review points** เสมอ

### Must Not
- ❌ **Build โดยไม่มี spec file** — บังคับ `/spec` ก่อน
- ❌ **แก้ spec file** ใน command นี้ — ถ้า spec ไม่ชัด → หยุด ขอ dev รัน `/change`
- ❌ **Bypass architecture rules** — RSC boundary, styling rules, i18n rules, a11y
- ❌ **Mark ✅ ถ้า test ยัง fail** — ยอมให้ 🚧 ค้างดีกว่า
- ❌ **Install dependency โดยไม่ confirm** — ถ้าต้องใช้ lib/shadcn ใหม่ → ถาม dev ก่อน
- ❌ **Hardcode user-facing string** — ทุก text ผ่าน `t()`
- ❌ **ใช้ arbitrary Tailwind value** — หยุดถามก่อน

### Flag-specific Rules

- **`--no-test`**: allowed เฉพาะ feature ที่เป็น prototype/exploration — ถ้าเป็น feature production-ready → warn dev
- **`--incremental`**: ใช้เมื่อ feature complex หรือ dev อยาก tune ระหว่างทาง
- **`--resume`**: ห้าม overwrite code เดิมโดยไม่ confirm

---

## Output Language

- ตอบ dev เป็น**ภาษาไทย** (ผสม technical English สำหรับ term)
- **Code**: ภาษาอังกฤษทั้งหมด
- **Code comments**: ภาษาอังกฤษ
- **i18n key**: ภาษาอังกฤษ (snake_case)
- **i18n default value (en)**: ภาษาอังกฤษ
- **Commit message** (ถ้า generate): ภาษาอังกฤษ, format: `feat({module}): {description}`

---

## Examples

**Example 1: Default build**
```
dev: /build TASK-20260501-1430

AI: [pre-flight → plan → implement → test → update → report]
```

**Example 2: Resume in-progress**
```
dev: /build --resume

AI: [หา feature 🚧 ล่าสุด → diff → ทำต่อ gap]
```

**Example 3: Incremental for complex feature**
```
dev: /build TASK-20260501-1430 --incremental

AI: [implement schemas → หยุด → confirm → implement hooks → หยุด → ...]
```

**Example 4: Prototype**
```
dev: /build --no-test

AI: [implement อย่างเดียว → status → ⚠️ → warn dev ว่าควร test ก่อน production]
```
