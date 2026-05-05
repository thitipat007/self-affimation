---
description: แสดง feature status — ภาพรวม, filter ตาม dev/task/module/keyword
argument-hint: [filter: mine | task-id | module | keyword]
allowed-tools: Read, Grep, Bash
---

# /status — Feature Status Overview

อ่าน features.md + specs → แสดง feature status ตาม filter
**Read-only** — ไม่แก้ไฟล์ใดๆ

## Context Files

Auto-loaded:
- @.claude/context/features.md

## Runtime Info

```bash
!`git config user.name`
```

---

## Input

**$ARGUMENTS**

Parse rules:
- **ไม่มี arg** → แสดงภาพรวมทั้งหมด (grouped by module)
- **`mine`** → features ของ current git user (จาก `git config user.name`)
- **`TASK-YYYYMMDD-HHMM`** หรือ `{MODULE}-{NNN}` → feature detail
- **ชื่อ module** (match `# {Name} Module` ใน features.md) → features ใน module นั้น
- **อื่นๆ** → keyword search (match ใน feature name / summary)

Filter Priority:
1. Task ID pattern (`^TASK-\d{8}-\d{4}$` หรือ `^[A-Z]+-\d{3}$`) → detail view
2. `mine` → own features
3. Exact module name match (case-insensitive) → module view
4. Everything else → keyword search

---

## Step 1: Detect Filter Type

```
$ARGUMENTS = ""           → overview
$ARGUMENTS = "mine"       → mine view
$ARGUMENTS matches TASK-* → detail view
$ARGUMENTS = "Users"      → module view (ถ้ามี # Users Module)
$ARGUMENTS = "invite"     → keyword search
```

**กรณี ambiguous** (เช่น "users" — อาจเป็น module หรือ keyword):
- ถ้า match module name exact (case-insensitive) → module view
- ถ้าไม่ match → keyword search

---

## Step 2: Generate Output

### 2.1 Overview (no filter)

```
📊 Feature Status — Overview

**Total**: X features
✅ Done: X | ⚠️ Untested: X | 🚧 In Progress: X | 📋 Planned: X | 🔴 Blocked: X

---

# {Module 1 Name}

| Task ID | Feature | Status | Developer |
|---|---|---|---|
| TASK-... | ... | ✅ | ... |
| TASK-... | ... | 🚧 | ... |

# {Module 2 Name}

...

---

## 🚧 In Progress (X features)
- {task-id} — {name} by {dev}

## 📋 Planned (X features)
- {task-id} — {name} by {dev}

## 🔴 Blocked (X features) — needs attention
- {task-id} — {name} by {dev}
  Blocker: {note from entry}
```

### 2.2 Mine (`mine`)

```
👤 Features by {git user.name}

**Total**: X features (ที่ตัวเอง assign)
✅ X | ⚠️ X | 🚧 X | 📋 X | 🔴 X

## 🚧 Active Work
| Task ID | Feature | Module | Last Change |
|---|---|---|---|
| ... | ... | ... | {date} |

## 📋 Waiting to Build
| Task ID | Feature | Module | Spec Date |
|---|---|---|---|

## ✅ Recently Completed (5 ล่าสุด)
| Task ID | Feature | Module | Completed |
|---|---|---|---|

## 🔴 Blocked
{list + blocker reason}
```

### 2.3 Detail (`task-id`)

อ่าน features.md entry + spec file → แสดงรายละเอียดครบ:

```
📄 Feature Detail: {task-id}

### {Feature Name} {status icon}

**Module**: {module}
**Developer**: {dev}
**Status**: {status}
**Created**: {date}
**Spec**: `.claude/context/specs/{task-id}.md`

### Files
- `src/...` 
- `src/...`

### Summary
- {bullet 1}
- {bullet 2}

### Business Rules
{from spec}

### Risks (จาก spec)
{from spec}

### i18n Keys
{from spec}

### UI Components Used
{from spec}

### Change History
- **{date}** ADDED — Initial implementation
- **{date}** FIXED — {description}
  Reason: {reason}
  Files: {files}
  Revision: {rev-id}
- ...

### Known Gotchas
{list or "None"}

### Current Spec Revisions
{list from spec file}
```

### 2.4 Module (`{Module Name}`)

```
📁 Module: {Module Name}

**Total**: X features ใน module นี้
✅ X | ⚠️ X | 🚧 X | 📋 X | 🔴 X

| Task ID | Feature | Status | Developer | Files |
|---|---|---|---|---|
| TASK-... | ... | ✅ | ... | 3 |
| TASK-... | ... | 🚧 | ... | 5 |
...

## Recent Activity (5 ล่าสุด)
- {date}: {TYPE} {task-id} — {description}
```

### 2.5 Keyword Search (`<keyword>`)

```
🔍 Search Results: "{keyword}"

**Found**: X features

| Task ID | Feature | Module | Status | Match |
|---|---|---|---|---|
| TASK-... | Invite Members | Users | ✅ | name |
| TASK-... | Password Reset | Auth | 🚧 | summary: "...reset link..." |

**ไม่พบ → suggestions**:
- ใช้ keyword ใหม่: {suggested alternatives จาก module list}
- ดูทั้งหมด: `/status`
```

---

## Rules

### Must Do
- **Read-only** — ไม่แก้ไฟล์ใดๆ
- Aggregate data จาก features.md **แค่อย่างเดียว** (ไม่ scan code) — เพราะนี่คือ view ของ doc
- ถ้า filter → task detail → อ่าน spec file ด้วย
- Group ตาม module → ง่ายต่อการ scan
- Highlight urgent: 🔴 Blocked + 🚧 In Progress

### Must Not
- ❌ **ไม่แก้ features.md** — command นี้เป็น read-only
- ❌ **ไม่รัน /sync** — ถ้าสงสัย drift บอก dev ให้รัน /sync แยก
- ❌ **ไม่เปิด spec file** ถ้าไม่ใช่ task detail view — เสีย context

---

## Output Format

- ใช้ **table** สำหรับ list เพื่อ scan ง่าย
- ใช้ **emoji status** ตาม legend features.md
- Group by module สำหรับ overview
- Sort:
  - Overview — ตามลำดับ module ใน features.md
  - Within module — ตาม created date (ใหม่สุดบน)
  - In Progress / Blocked list — ตาม staleness (เก่าสุดบน — ต้อง attention)

---

## Output Language

- ตอบเป็น**ภาษาไทย**
- Technical terms, Task ID, file paths → ภาษาอังกฤษ

---

## Examples

**Example 1: Overview**
```
dev: /status

AI: [load features.md → group by module → summarize]
```

**Example 2: Mine**
```
dev: /status mine

AI: [filter ด้วย git user.name → แสดงเฉพาะ feature ของตัวเอง]
```

**Example 3: Task detail**
```
dev: /status TASK-20260424-1430

AI: [read spec + entry → full detail with history]
```

**Example 4: Module view**
```
dev: /status Users

AI: [filter by module → แสดงทุก feature ใน Users module]
```

**Example 5: Keyword search**
```
dev: /status password

AI: [search name + summary → list matches]
```

**Example 6: Empty registry**
```
dev: /status

AI: 📊 Feature Status — ยังไม่มี features
    
    เริ่มด้วย: /spec <requirement>
```
