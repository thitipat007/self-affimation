---
description: แปลง requirement เป็น spec + วิเคราะห์ risk + บันทึกเป็น feature ใหม่
argument-hint: <requirement> [--quick]
allowed-tools: Read, Write, Edit, Glob, Grep, Bash, Task
---

# /spec — Create Feature Specification

รับ requirement ดิบจาก BA/PO หรือ dev → วิเคราะห์ business rules + risks + edge cases →
ถาม ambiguity ที่สำคัญ → บันทึกเป็น spec file และเพิ่ม feature entry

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
- **requirement text** (required): ข้อความ requirement — อะไรก็ได้ (ประโยค, bullet, paragraph, user story)
- **Flags**:
  - `--quick` — ข้าม ambiguity questions (trust dev)

**ถ้า `$ARGUMENTS` ว่าง** → ถาม dev:
```
กรุณาระบุ requirement ที่ต้องการ spec
ตัวอย่าง: /spec ลูกค้าต้องการ dashboard แสดงรายชื่อสมาชิก org พร้อม filter ตาม role
```
แล้ว **หยุด** รอ input ใหม่

---

## Runtime Info

```bash
!`git config user.name`
!`git config user.email`
!`date "+%Y-%m-%d %H:%M"`
```

ค่าเหล่านี้ใช้เป็น `**Developer**:` field และ Task ID generation

---

## Step 1: Identify Module

จาก requirement เดาว่า feature นี้อยู่ใน module ใด:

1. อ่าน `features.md` → ดู module sections ที่มีอยู่
2. Match keyword ใน requirement กับชื่อ module
3. ถ้า match หลายตัว → ถาม dev ให้ชัด
4. ถ้าไม่ match (module ใหม่) → propose module name + ถาม dev confirm

ตัวอย่างสำหรับ SaaS dashboard:
- "invite member" → Users module
- "upgrade plan" → Billing module
- "reset password" → Auth module
- "create project" → Project module (ถ้ามี)

**อ่าน module context**: ถ้ามี `src/modules/{module}/CLAUDE.md` → อ่านก่อน analyze

---

## Step 2: Delegate to spec-analyzer Subagent

ใช้ Task tool ส่งให้ subagent `spec-analyzer` วิเคราะห์:

**Input ให้ subagent:**
- Requirement text (จาก $ARGUMENTS)
- Target module
- Context files ที่ relevant (architecture.md, design-system.md, i18n.md, module CLAUDE.md ถ้ามี)

**Expect output จาก subagent:**
- Business rules (เขียนเป็น "ระบบต้องทำ X เมื่อ Y")
- Risks (security, a11y, hydration, i18n, SEO, performance, breaking change)
- Edge cases ที่สำคัญ (loading, error, empty, mobile, offline)
- UI components ที่ต้องใช้ (เช็คกับ design-system.md ว่ามีแล้วไหม)
- i18n keys ที่ต้องเพิ่ม (ถ้ามี user-facing text)
- Dependencies (module อื่น, external lib/service)
- Proposed design (files, routes, data flow)
- Ambiguity questions (ไม่เกิน 3 ข้อ ที่สำคัญจริง)

> subagent ทำงานใน context แยก → ประหยัด main context
> รายละเอียดการ analyze อยู่ใน `.claude/agents/spec-analyzer.md`

---

## Step 3: Ask Ambiguity (ถ้าไม่มี --quick)

แสดงคำถามจาก subagent (สูงสุด 3 ข้อ) พร้อม options:

```
## Spec Draft: {Feature Name}

### ✅ Business Rules ที่เข้าใจแล้ว
1. ...
2. ...

### 🔴 Risks ที่พบ
- {risk}: mitigation?

### 🎨 UI Components
- มีอยู่แล้ว: {list}
- ต้องสร้างใหม่: {list}
- ต้อง install shadcn: {list}

### 🌐 i18n Keys ที่ต้องเพิ่ม
- `{namespace}.{key}` — {English text}

### ❓ Questions (ตอบก่อน confirm)
1. {คำถาม}
   - A) ...
   - B) ...
   - C) ...

2. {คำถาม}
   - A) ...
   - B) ...

กรุณาตอบทุกข้อก่อน แล้วจะ proceed ต่อ
```

**รอ dev ตอบ** — parse คำตอบ, map เข้ากับ options, ถ้าตอบไม่ชัด ถามใหม่

**ถ้ามี `--quick`**: skip step นี้ — ใช้ sensible default สำหรับ ambiguity ทุกข้อ
(แต่ AI ต้อง list ใน Assumptions ของ spec file)

---

## Step 4: Show Full Draft + Confirm

รวบทุกอย่างเป็น spec draft ให้ dev review:

```
## Spec Draft (Full)

### Feature: {name}
### Module: {module}

### Business Rules
1. ...
2. ...

### Edge Cases
- {case}: {handling}

### Risks + Mitigation
- 🔴 {risk}: {how to handle}

### Dependencies
- Internal: {module}
- External: {lib} (⚠️ NEW if need install)

### Proposed Design

**Files to create/modify:**
- `src/app/...` — route
- `src/modules/{m}/components/...` — component
- `src/modules/{m}/api/...` — TanStack Query hook
- `src/modules/{m}/schemas/...` — zod schema
- `messages/en/{m}.json` — i18n keys

**Routes:**
- `/dashboard/...` — page

**Data flow:**
- Server Component fetch → Client Component (with hooks)
- Server Action for mutation
- หรือ TanStack Query for client-side refetch

**Data model / API:**
{shape ของ data ที่ consume จาก backend}

### Ambiguity Resolutions
1. Q: {question} → A: {answer dev ให้}

---

พิมพ์ "confirm" เพื่อบันทึก spec
หรือพิมพ์สิ่งที่อยากแก้ไข เช่น "เปลี่ยนเป็น server action แทน"
```

**Loop จนกว่า dev จะ confirm:**
- ถ้า dev แก้ไข → update draft → show ใหม่
- ถ้า dev "confirm" → ไป Step 5
- ถ้า dev "cancel" → ยกเลิก, **ไม่สร้างไฟล์**

---

## Step 5: Generate Task ID + Developer Info

```bash
!`date "+TASK-%Y%m%d-%H%M"`
!`git config user.name`
!`git config user.email`
```

Task ID format: `TASK-YYYYMMDD-HHMM`
ตัวอย่าง: `TASK-20260501-1430`

---

## Step 6: Create Spec File

สร้างไฟล์ `.claude/context/specs/{task-id}.md` ด้วย content:

```markdown
# {Task ID} — {Feature Name}

**Module**: {module}
**Status**: 📋 Planned
**Created**: {YYYY-MM-DD HH:MM} by {git user.name} \<{git user.email}\>

---

## Requirement (Original)

{raw requirement ที่ dev พิมพ์มา — preserve ไว้เพื่อ trace ย้อนกลับ}

---

## Business Rules

1. ...
2. ...
3. ...

---

## Risks

| Level | Category | Risk | Mitigation |
|---|---|---|---|
| 🔴 | {cat} | {risk} | {how} |
| 🟡 | {cat} | {risk} | {how} |

---

## Edge Cases

- **Loading state**: {how to handle}
- **Error state**: {how to handle}
- **Empty state**: {how to handle}
- **Mobile**: {responsive behavior}
- **{other}**: {expected behavior}

---

## UI Components

### Existing (reuse)
- `{component}` from `{path}` — {how used}

### To Create
- `{component}` — {purpose, variants}

### To Install (shadcn)
- `{name}` — `npx shadcn-ui@latest add {name}`

---

## i18n Keys

**Namespace**: `{module}`

| Key | English (default) | Notes |
|---|---|---|
| `list.title` | "Team Members" | Page heading |
| `invite_modal.submit` | "Send invitation" | Button |
| ... | ... | ... |

> หลัง `/build` → ต้อง translate ภาษาอื่นตามที่ enabled

---

## Dependencies

### Internal
- Module {X}: {reason}

### External
- {library / service}: {reason} — ⚠️ NEW if need install

---

## Proposed Design

### Files

**Create:**
- `src/app/{route}/page.tsx` — {purpose}
- `src/modules/{m}/components/{Component}.tsx` — {purpose}
- `src/modules/{m}/api/use-{hook}.ts` — {TanStack Query hook}
- `src/modules/{m}/actions/{action}.ts` — {Server Action}
- `src/modules/{m}/schemas/{name}.schema.ts` — {zod schema}
- `messages/en/{m}.json` — i18n keys (append if exists)

**Modify:**
- `src/modules/{m}/index.ts` — export new public API
- {other}

### Routes

| Path | Type | Auth | Purpose |
|---|---|---|---|
| `/dashboard/users` | Server Component | required | List view |
| ... | ... | ... | ... |

### Data Flow

```
[User action]
    ↓
Client Component (form / button)
    ↓
Server Action / TanStack Query mutation
    ↓
apiClient → Backend
    ↓
Response → zod validate → cache invalidate / optimistic update
    ↓
UI update
```

### Data Model

```typescript
// zod schema
const userSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  role: z.enum(['ADMIN', 'MEMBER', 'VIEWER']),
});
type User = z.infer<typeof userSchema>;
```

---

## Accessibility Checklist

- [ ] Semantic HTML throughout
- [ ] Keyboard navigation works for all interactive elements
- [ ] Focus state visible
- [ ] Color contrast AA minimum
- [ ] Screen reader friendly (test manually)
- [ ] `prefers-reduced-motion` respected (if animation used)

---

## Ambiguity Resolutions

1. **Q**: {question}
   **A**: {answer}
   **Rationale**: {why this choice}

2. **Q**: ...
   **A**: ...

{ถ้า --quick: ใส่ "Assumed defaults" แทน}

---

## Assumed Defaults (--quick mode)

_Used when `/spec --quick` was invoked_

- {assumption 1}
- {assumption 2}

---

## Revisions

_Track changes to this spec_

- **{date}** Initial spec
```

---

## Step 7: Update features.md

### 7.1 Check ถ้ามี Module section แล้ว

อ่าน features.md → หา `# {Module Name} Module` section

**ถ้ามี**: เพิ่ม entry ใต้ section นั้น (ก่อน module ถัดไป หรือก่อน `# Archived`)

**ถ้าไม่มี**: สร้าง section ใหม่ก่อน `# Archived`:
```markdown
# {Module Name} Module

```

### 7.2 เพิ่ม Feature Entry

```markdown
### {Task ID} — {Feature Name} 📋

**Developer**: {git user.name} \<{git user.email}\>
**Spec**: `.claude/context/specs/{task-id}.md`
**Files**: _(TBD — จะ update หลัง /build)_

#### Summary
{1-3 ประโยคสรุปจาก business rules}
- ...
- ...

#### Changes
- **{YYYY-MM-DD}** ADDED — Initial spec

#### Known Gotchas
_None_
```

### 7.3 Update At a Glance

- Total +1
- 📋 +1
- {Module} 📋 +1

---

## Step 8: Final Report

```
## ✅ Spec Created: {Task ID}

### Summary
**Feature**: {name}
**Module**: {module}
**Status**: 📋 Planned

### Files Created
- `.claude/context/specs/{task-id}.md` — spec full detail
- `.claude/context/features.md` — เพิ่ม entry

### Business Rules (สรุป)
1. ...
2. ...

### 🔴 Key Risks to Watch
- {risk 1}
- {risk 2}

### 🎨 UI Work
- {count} existing components to reuse
- {count} new components to create
- {count} shadcn components to install

### 🌐 i18n Work
- {count} new keys in `{namespace}` namespace
- Translations needed for: {locale list}

### Next Steps
1. Review spec file — แก้ไขเพิ่มได้ถ้าพบจุดที่ยังไม่ชัด
2. รัน `/build {task-id}` เพื่อเริ่ม implement
3. ถ้าไม่ต้องการทำตอนนี้ → spec จะค้างที่ 📋 Planned

### Pro tips
- ถ้า requirement เปลี่ยนก่อน build → แก้ spec file ตรงๆ ได้
- ถ้า build ไปแล้วค่อยมา change → ใช้ `/change {task-id} "..."`
```

---

## Rules

### Must Do
- **อ่าน context ครบ** — CLAUDE.md + architecture.md + design-system.md + i18n.md + module CLAUDE.md (ถ้ามี)
- **Delegate ให้ spec-analyzer subagent** — ไม่ analyze เองใน main context
- **ถามเฉพาะ ambiguity ที่สำคัญจริง** (สูงสุด 3) — อย่าถามรายละเอียดปลีกย่อย
- **Preserve original requirement** ใน spec file — ไว้ trace กลับได้
- **รอ dev confirm ทุกครั้ง** ก่อนเขียนไฟล์ (ยกเว้น --quick ยังต้องให้ confirm draft)
- **Auto-create module section** ถ้ายังไม่มี
- **Check design system + i18n** ใน spec — ห้ามข้าม

### Must Not
- ❌ **เขียน code ใน command นี้** — นี่คือ spec phase ไม่ใช่ build
- ❌ **Update features.md ก่อน confirm** — ถ้ายกเลิกจะเสีย consistency
- ❌ **Generate Task ID ก่อน Step 5** — เอาตอน finalize เท่านั้น
- ❌ **ถาม ambiguity เกิน 3 ข้อ** — dev จะเบื่อ เลือกที่สำคัญสุด
- ❌ **Skip confirm** แม้มี --quick — dev ต้องเห็น draft เสมอ
- ❌ **Overwrite spec file ที่มีอยู่** — ถ้า collision (rare แต่เป็นไปได้) → เพิ่มเลข suffix
- ❌ **Propose arbitrary Tailwind value** — ถ้า design ต้องการค่าที่ไม่มี → flag ใน risks

### Edge Cases

- **Requirement คลุมหลาย module**: ถาม dev ว่าควรแยกเป็น 2 spec หรือไม่
- **Requirement ซ้ำกับ feature ที่มีอยู่**: flag + ถาม dev — อาจเป็น /change ไม่ใช่ /spec
- **Requirement เป็นแค่ idea ยังไม่ชัด**: ถาม dev ให้ clarify ก่อน ถ้ายัง vague เกิน → แนะนำ /spec หลัง refine requirement
- **Design ต้องการ UI ที่ยังไม่มี** (component + token ใหม่): flag ใน spec → dev ต้อง update design-system.md ก่อน build

---

## Output Language

- ตอบ dev เป็น**ภาษาไทย**
- **Spec file content**: business rules / edge cases → **ภาษาไทย** (ให้ dev ทีมไทยอ่านง่าย)
- **Technical terms, file paths, code, i18n key** → ภาษาอังกฤษ
- **Original requirement**: preserve ภาษาที่ dev พิมพ์มา

---

## Examples

**Example 1: Normal flow**
```
dev: /spec ลูกค้าต้องการหน้าแสดงรายชื่อ member ใน org พร้อม filter ตาม role

AI: [identify module (Users) → delegate → ถาม 3 ข้อ → show draft → confirm → save]
    ✅ Spec Created: TASK-20260501-1430
```

**Example 2: Quick mode**
```
dev: /spec --quick เพิ่มปุ่ม "Export CSV" ใน users table

AI: [skip ambiguity, use defaults → show draft → confirm → save]
    ⚠️ Assumed defaults ใช้: ไม่มี permission check (ทุก member export ได้)
```

**Example 3: Vague requirement**
```
dev: /spec อยากได้ notification

AI: "Requirement ค่อนข้างกว้าง — ช่วย clarify:
     - In-app notification หรือ email?
     - Trigger จากอะไร? (invite, mention, billing)
     - Real-time หรือ polling?
     ..."
    [รอ clarify ก่อนค่อย process]
```

**Example 4: Conflict with existing feature**
```
dev: /spec ให้ user login ด้วย Google SSO

AI: "⚠️ พบ feature ที่อาจซ้อน: TASK-XXX (Auth — email/password login)
     อันนี้เป็น:
     A) /spec — feature ใหม่แยก (SSO เป็น method เพิ่มเติม)
     B) /change TASK-XXX — เปลี่ยน auth flow เดิม
     
     เลือก?"
```
