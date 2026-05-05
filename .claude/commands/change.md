---
description: แก้ feature เดิม — bug fix / requirement change / refactor พร้อม impact analysis
argument-hint: <task-id> "<description>" [--quick | --dry-run]
allowed-tools: Read, Write, Edit, Glob, Grep, Bash, Task
---

# /change — Modify Existing Feature

แก้ feature ที่มีอยู่แล้ว — ครอบคลุม 3 use cases ใน command เดียว:
- **Bug fix** — code เคยทำผิด → แก้ให้ตรง spec
- **Requirement change** — spec เปลี่ยน → code ตาม
- **Refactor** — internal change, behavior เหมือนเดิม

AI แยกประเภทให้อัตโนมัติจาก description

## Context Files

Auto-loaded:
- @CLAUDE.md
- @.claude/context/architecture.md
- @.claude/context/design-system.md
- @.claude/context/i18n.md
- @.claude/context/features.md

## Runtime Info

```bash
!`git config user.name`
!`date "+%Y-%m-%d"`
```

---

## Input

**$ARGUMENTS**

Format: `<task-id> "<description>" [flags]`

Parse rules:
- **task-id** (required, first token): `TASK-YYYYMMDD-HHMM` หรือ legacy `{MODULE}-{NNN}`
- **description** (required): คำอธิบายการเปลี่ยนแปลง
  - ใส่ prefix ได้เพื่อบังคับ type: `"refactor: ..."`, `"fix: ..."`
  - ถ้าไม่ใส่ prefix → AI เดาจาก content
- **Flags**:
  - `--quick` — skip impact analysis (trust dev, ใช้เฉพาะ change เล็ก)
  - `--dry-run` — แสดง impact analysis อย่างเดียว ไม่แก้จริง

**ถ้า args ไม่ครบ** → แจ้ง format ที่ถูกต้อง + stop

---

## Step 1: Parse & Validate Input

### 1.1 Extract components

```
input: "TASK-20260501-1430 'button hover state หายใน Safari' --quick"
→ task-id: TASK-20260501-1430
→ description: button hover state หายใน Safari
→ flags: [--quick]
```

### 1.2 Validate task-id

ถ้า task-id ไม่ match pattern → หยุด + suggest:
```
❌ "{input}" ไม่ใช่ task-id ที่ valid

Format: TASK-YYYYMMDD-HHMM หรือ {MODULE}-{NNN}
ค้นหา: /status <keyword>
```

---

## Step 2: Pre-flight Check

### 2.1 หา feature entry

อ่าน `features.md` → หา entry ของ task-id

**ถ้าไม่พบ**: 
```
❌ ไม่พบ feature {task-id}

ตรวจสอบ:
- Task ID ถูกต้องไหม?
- รัน /status {task-id} เพื่อดูรายละเอียด
- ถ้าเป็น feature ใหม่ → ใช้ /spec ไม่ใช่ /change
```

### 2.2 หา spec file

อ่าน `.claude/context/specs/{task-id}.md`

**ถ้าไม่พบ**: 
```
⚠️ Feature มี entry แต่ spec file หาย

แนะนำ: รัน /sync --fix ก่อน (กู้ spec file)
```

### 2.3 Check Feature Status

| Current Status | Action |
|---|---|
| ✅ Done | ✅ Proceed normally |
| ⚠️ Untested | ⚠️ Warn + proceed (test อาจมีปัญหาอยู่แล้ว) |
| 🚧 In Progress | ⚠️ Ask: ยังไม่ build เสร็จ — เปลี่ยน spec ดีกว่าไหม? |
| 📋 Planned | ❌ Stop — ยังไม่ build, แก้ spec file ตรงๆ หรือ cancel + /spec ใหม่ |
| 🔴 Blocked | ⚠️ Ask: blocker คืออะไร? แน่ใจจะ change เลย? |
| ❌ Cancelled | ❌ Stop — feature ถูก cancel, ใช้ /spec สร้างใหม่ |
| 📦 Archived | ❌ Stop — feature archived แล้ว |

---

## Step 3: Detect Change Type

วิเคราะห์จาก description:

### Priority 1: Explicit prefix (dev override)
```
"refactor: ..." / "refactor ..."  → REFACTORED
"fix: ..." / "bug: ..." / "bugfix: ..."  → FIXED
"change: ..."  → CHANGED (explicit)
```

### Priority 2: Keyword inference
```
Keywords → FIXED:
  "bug", "broken", "error", "พัง", "ไม่ทำงาน", "ผิด", "หาย",
  "Safari/Chrome/Firefox ใช้ไม่ได้", "hydration mismatch",
  "TypeError", "undefined"

Keywords → REFACTORED:
  "refactor", "cleanup", "extract", "rename", "move", 
  "reorganize", "simplify", "split component", "move to module",
  "ปรับโครงสร้าง", "แยก"

Default → CHANGED (requirement change)
```

### Priority 3: Confirm with dev
ถ้า confidence ต่ำ → ask:
```
Change type ที่เดา: {TYPE}
- A) {TYPE} — ตามที่เดา
- B) Override เป็น type อื่น (FIXED / CHANGED / REFACTORED)
```

---

## Step 4: Impact Analysis

### ถ้า `--quick` → Skip to Step 6

> ⚠️ `--quick` ใช้เฉพาะ change เล็กและชัด
> ห้ามใช้กับ: auth flow, permission logic, payment UI, form validation, data fetching strategy

### ปกติ → Delegate to impact-analyzer subagent

ส่ง input:
```
Task ID: {task-id}
Current spec: {spec content}
Current code files: {list}
Change description: {description}
Change type: {FIXED | CHANGED | REFACTORED}
```

รอ output ที่มี:
- **Conflict check** (สำคัญสุด)
- **Risk level** (🔴 / 🟡 / 🟢)
- **Affected files** (direct + indirect)
- **Affected routes** (ถ้า change กระทบ routing)
- **Affected tests**
- **Affected i18n keys** (ถ้า text เปลี่ยน)
- **Affected design tokens** (ถ้า styling เปลี่ยน)
- **Cross-module impact**
- **Proposed approaches** (1-2 options ถ้ามี trade-off)

> รายละเอียด logic อยู่ใน `.claude/agents/impact-analyzer.md`

---

## Step 5: Handle Conflict (ถ้ามี)

ถ้า impact-analyzer detect conflict กับ business rule เดิม → **หยุดทันที**:

```
⚠️ Business Rule Conflict Detected

### Task: {task-id}

| | Original (spec) | New (requested) |
|---|---|---|
| Rule | {original rule} | {new behavior} |

### Consequences if Changed
- {what will be removed/modified}
- {side effects}

### ต้องการ confirm จาก BA/PO:

1. **ต้องการเปลี่ยน business rule นี้จริงไหม?**
2. **เหตุผล?** (จะบันทึกใน CHANGELOG permanent)

พิมพ์ "confirm: <reason>" เพื่อไปต่อ
หรือพิมพ์ "cancel" เพื่อหยุด
```

**ไม่มี confirm + reason → ไม่ proceed**

Reason จะถูกบันทึกใน:
- `spec file` → Revisions section
- `features.md` → Changes entry

---

## Step 6: Show Analysis + Confirm

แสดงผล analysis ทั้งหมด + รอ confirm:

```
## Change Plan: {task-id}

**Type**: {FIXED | CHANGED | REFACTORED}
**Description**: {description}
**Risk Level**: 🔴 HIGH | 🟡 MEDIUM | 🟢 LOW
**Reason**: {why this risk level}

### 📁 Direct Impact
- `src/modules/{m}/components/{file}.tsx` — {what changes}
- `src/modules/{m}/api/{file}.ts` — {what changes}

### 🔗 Indirect Impact
{cross-module impact หรือ "Isolated — ไม่กระทบ module อื่น"}

### 🛣 Route Impact
- `/dashboard/users` — affected (data shape changes)

### 🌐 i18n Impact
- Keys to add: {list}
- Keys to remove: {list}
- Keys to modify (same key, different text): {list}

### 🎨 Design System Impact
- New tokens needed: {list} (ต้อง update design-system.md ก่อน)
- Components affected: {list}

### 🧪 Affected Tests
- `{file}.spec.ts` — test "{name}" (อาจต้องแก้)

### 💡 Approach
{ถ้ามี 1 approach ชัด → แสดง approach}
{ถ้ามี trade-off → แสดง 2 options ให้เลือก}

Option A: {name}
  Pros: ...
  Cons: ...

Option B: {name}
  Pros: ...
  Cons: ...

เลือก A หรือ B?
---

### ⚠️ Pre-execution Checklist
- [ ] เข้าใจ risk level แล้ว
- [ ] มี test coverage ใน files ที่จะแก้
- [ ] Breaking change — มี migration path (ถ้ามี)
- [ ] i18n keys ต้อง translate ภาษาอื่นหลัง change (ถ้ามี)

พิมพ์ "confirm" เพื่อ execute
พิมพ์ "cancel" เพื่อหยุด
พิมพ์สิ่งที่อยากแก้ไข approach (ถ้าต้องการ)
```

### ถ้า `--dry-run` → หยุดที่นี่
```
✅ Dry-run complete — ไม่มีการเปลี่ยนแปลงไฟล์

ต้องการ execute จริง → รัน command เดิม **ไม่มี** --dry-run
```

---

## Step 7: Execute

### 7.1 Generate Revision ID

หา revision ล่าสุดจาก features.md Changes section:
```
TASK-20260501-1430-R02 (ล่าสุด) → ต่อไป R03
ไม่มี R → ต่อไป R01
```

Format: `{task-id}-R{NN}` (2-digit, zero-padded)

### 7.2 Edit Files One-by-One

**ห้ามแก้หลายไฟล์พร้อมกัน** — ทีละไฟล์ + test หลังแต่ละไฟล์

```
For each file in affected list:
  1. Read current content
  2. Apply change
  3. Run relevant tests
  4. If fail → analyze + fix (max 3 attempts)
  5. If still fail → rollback ไฟล์นี้ + report dev
  6. Next file
```

### 7.3 Test Strategy per Change Type

**FIXED** (bug fix):
- เขียน regression test **ก่อน** fix (TDD-ish)
- Test ควร fail ก่อน fix → pass หลัง fix
- ถ้า regression test หาไม่เจอจาก existing → เขียนใหม่

**CHANGED** (requirement change):
- Update existing tests ให้ตรง spec ใหม่
- ถ้า test เดิม test behavior เก่า → แก้ให้ test behavior ใหม่
- เพิ่ม test cases ที่เกิดจาก rule ใหม่

**REFACTORED** (internal only):
- Test เดิมต้อง **pass เหมือนเดิม** — ไม่แก้ test
- ถ้า test พัง = ไม่ใช่ refactor แต่เป็น change → หยุด + confirm dev
- ไม่เพิ่ม test ใหม่ (coverage เท่าเดิม)

### 7.4 Handle Test Failures

หลังแก้ไฟล์ X → รัน test + lint + typecheck:

**FIXED / CHANGED**:
- Attempt 1: แก้ test/code → รันใหม่
- Attempt 2: วิเคราะห์ลึก → แก้ → รันใหม่
- Attempt 3: หยุด + report (leave file แก้ไว้, mark feature 🚧)

**REFACTORED**:
- หาก test fail = refactor เปลี่ยน behavior (bug ใน refactor หรือ misidentified เป็น refactor)
- Rollback file, stop, report dev:
```
⚠️ Test เดิม fail หลัง refactor
นี่อาจไม่ใช่ refactor แท้ — behavior เปลี่ยนไป

Options:
A) Rollback (ไม่ refactor ตรงนี้)
B) Change type เป็น CHANGED (แก้ test ตาม behavior ใหม่)
```

### 7.5 Update i18n + Design System (ถ้ามี)

- ถ้า CHANGED มี text ใหม่ → append keys ทุก locale (English default + TODO สำหรับ locale อื่น)
- ถ้า CHANGED มี component ใหม่ → update `design-system.md` Component Catalog
- ถ้ามี token ใหม่ → update **3 ไฟล์พร้อมกัน** (design-system.md + globals.css + tailwind.config.ts)

---

## Step 8: Update Docs

### 8.1 Update spec file

เพิ่มใน `## Revisions` section:

```markdown
## Revisions

- **{date}** {revision-id} — {description}
  - Type: {FIXED | CHANGED | REFACTORED}
  - Reason: {reason}
  - Files: {affected files}
```

**ถ้า CHANGED และ business rule เปลี่ยน** → update sections อื่นด้วย:
- `## Business Rules` — แก้ rule ที่เปลี่ยน
- `## Ambiguity Resolutions` — ถ้า resolution เดิมใช้ไม่ได้แล้ว
- `## i18n Keys` — ถ้า key เปลี่ยน
- `## UI Components` — ถ้า component เปลี่ยน

### 8.2 Update features.md

**เพิ่ม Changes entry**:
```markdown
- **{date}** {TYPE} — {description}
  - **Reason**: {reason, if FIXED or CHANGED}
  - **Files**: {affected files}
  - **Revision**: {revision-id}
```

**Update Summary section** (ถ้า CHANGED):
- แก้ bullet ที่เกี่ยวข้องให้ตรง rule ใหม่

**ไม่ update Summary** สำหรับ FIXED และ REFACTORED

### 8.3 Status Change

ส่วนใหญ่ status ไม่เปลี่ยน (ยังเป็น ✅)

ยกเว้นกรณี:
- Test fail 3 ครั้ง → 🚧
- Major change ที่ต้อง re-test เยอะ → อาจ downgrade เป็น ⚠️

---

## Step 9: Final Report

```
## ✅ Change Complete: {revision-id}

**Type**: {FIXED | CHANGED | REFACTORED}
**Description**: {description}

### Files Modified
- `src/...` (+X / -Y lines)
- ...

### Tests
- Updated: X tests
- Added: X tests (regression)
- All passing ✅ | Some failing ⚠️
- Lint: ✅ pass
- Typecheck: ✅ pass

### 🌐 i18n Changes (ถ้ามี)
- Added: {count} keys
- Removed: {count} keys
- Modified: {count} keys
- **Pending translation**: {locale list}

### 🎨 Design System Changes (ถ้ามี)
- New tokens: {list}
- New components: {list}
- ⚠️ Check: design-system.md + globals.css + tailwind.config.ts synced?

### Doc Updates
- spec file: added revision entry
- features.md: added Changes entry
{ถ้า CHANGED}: - features.md: updated Summary section

### ⚠️ Assumptions Made
1. ...

### 🔍 จุดที่ควร Review
1. ...

### Next Steps
- Review git diff: `!git diff`
- Translate pending i18n keys (ถ้ามี)
- Commit (suggested message):
  ```
  {type}({module}): {description}
  
  Task: {task-id} / {revision-id}
  ```
- รัน `/status {task-id}` เพื่อยืนยัน state
```

---

## Rules

### Must Do
- **Validate task-id ก่อน analyze** — ไม่ process invalid ID
- **Delegate impact analysis ให้ subagent** — ไม่ analyze เอง
- **หยุดถ้าเจอ conflict** — รอ dev ยืนยัน + reason
- **Test หลังทุกไฟล์** — detect regression เร็ว
- **บันทึก reason ใน Changes** — สำหรับ FIXED และ CHANGED
- **Update i18n / design-system** ถ้า change กระทบ

### Must Not
- ❌ **แก้หลายไฟล์พร้อมกัน** — ทีละไฟล์เสมอ
- ❌ **Skip impact analysis** สำหรับ auth / payment / permission / form validation แม้มี `--quick`
- ❌ **Mark ✅ ถ้า test fail** — ปล่อย 🚧 ดีกว่า
- ❌ **แก้ test ใน REFACTORED** — ถ้าต้องแก้ = ไม่ใช่ refactor แท้
- ❌ **Commit อัตโนมัติ** — dev review + commit เอง
- ❌ **Introduce arbitrary Tailwind value** ตอน change — ต้อง propose token ก่อน

### Flag-specific Rules

**`--quick`**:
- Allowed: typo fix, i18n text update (same key), constant update, log message
- Not allowed: auth, payment, permission, form validation, routing, data fetching change
- AI ต้องตรวจ scope แล้ว warn ถ้าใช้ผิด

**`--dry-run`**:
- แสดง analysis อย่างเดียว
- ไม่แตะ code, doc, test
- Useful สำหรับ plan ก่อน PR

---

## Edge Cases

### Description vague/ambiguous
```
dev: /change TASK-XXX "แก้ตรง users page"

AI: คำอธิบายไม่ชัด — ขยายความได้ไหม?
    - bug อะไร? (error, UI พัง, ข้อมูลผิด)
    - หรือ requirement เปลี่ยน? (rule ไหน)
    - หรือ refactor? (structure ไหน)

    ถ้าแค่อยาก cleanup code → "refactor: {what}"
```

### Feature ยังไม่ build (📋 Planned)
```
⚠️ Feature {task-id} ยังไม่ build (status: 📋)

/change ใช้สำหรับ feature ที่ build แล้ว
สำหรับ feature ที่ยังไม่ build:

Options:
A) แก้ spec file ตรงๆ (ยังไม่ commit) → แล้วรัน /build
B) Cancel + สร้าง spec ใหม่ → /spec ด้วย requirement ใหม่
```

### Multiple changes in one command
```
dev: /change TASK-XXX "fix hover + add empty state + change button label"

AI: ตรวจพบหลาย change ใน description เดียว:
    1. fix hover (FIXED)
    2. add empty state (CHANGED — new behavior)
    3. change button label (CHANGED — text update)

    แยก 3 commands ดีกว่า:
    - /change TASK-XXX "fix: hover state"
    - /change TASK-XXX "add empty state for users list"
    - /change TASK-XXX "change invite button label"

    ดำเนินการแบบนี้ได้ไหม?
```

### Rollback scenario
```
หลังแก้ไฟล์ → test fail 3 ครั้ง → dev อยาก abort

dev: cancel

AI: Rollback step:
    1. `git checkout .` (revert working tree)
    2. ตรวจว่าไม่มีไฟล์ใหม่ที่ AI สร้าง
    3. spec file และ features.md ไม่ถูกแก้ (update step ยังไม่ถึง)
    
    State กลับเป็นเหมือนก่อน /change
```

---

## Output Language

- ตอบเป็น**ภาษาไทย**
- Technical terms, code, paths → ภาษาอังกฤษ
- Revision ID, task-id → ภาษาอังกฤษ
- Commit message → ภาษาอังกฤษ

---

## Examples

**Example 1: Bug fix**
```
dev: /change TASK-20260424-1430 "button hover หายใน Safari"

AI: [detect FIXED → impact → propose CSS fallback vs feature detection]
    [dev picks A] → [implement + regression test → update docs]
    ✅ Change Complete: TASK-20260424-1430-R01 (FIXED)
```

**Example 2: Requirement change**
```
dev: /change TASK-20260424-1445 "เพิ่ม role Viewer ที่ดูได้อย่างเดียว"

AI: [detect CHANGED → check conflict]
    ⚠️ Conflict: เดิม role มีแค่ ADMIN/MEMBER
    ขอ reason?

dev: confirm: ลูกค้า enterprise ต้องการ

AI: [impact analysis → approve → implement → update Summary + i18n + schemas]
    ✅ Change Complete: TASK-20260424-1445-R01 (CHANGED)
```

**Example 3: Refactor**
```
dev: /change TASK-USR-001 "refactor: แยก UserCard เป็น UserCardAvatar + UserCardInfo"

AI: [detect REFACTORED → low risk → implement]
    [test เดิม pass — ไม่แก้ test]
    ✅ Change Complete: TASK-USR-001-R01 (REFACTORED)
```

**Example 4: Dry run**
```
dev: /change TASK-XXX "..." --dry-run

AI: [analysis → stop]
    ✅ Dry-run complete
    ต้องการ execute → รัน command เดิมไม่มี --dry-run
```
