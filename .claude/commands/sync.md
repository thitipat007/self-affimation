---
description: ตรวจ drift ระหว่าง doc กับ code จริง + i18n key orphan + design token sync
argument-hint: [--fix]
allowed-tools: Read, Write, Edit, Glob, Grep, Bash
---

# /sync — Detect & Fix Documentation Drift

สแกนโค้ดจริง + doc → เปรียบเทียบ → รายงาน drift

**Default**: report only (ไม่แก้)
**`--fix`**: แก้ drift ที่เจอ (ถาม confirm ก่อนแก้)

## Context Files

Auto-loaded:
- @CLAUDE.md
- @.claude/context/architecture.md
- @.claude/context/design-system.md
- @.claude/context/i18n.md
- @.claude/context/features.md
- @.claude/context/untracked.md

---

## Input

**$ARGUMENTS**

- ไม่มี arg → report mode
- `--fix` → fix mode (ถาม confirm ต่อ drift)

---

## Sync Targets

Command นี้ตรวจ 6 ด้าน:

1. **Feature registry drift** — features.md ↔ actual code
2. **i18n key drift** — messages/ ↔ `t(...)` usage
3. **Design token drift** — design-system.md ↔ globals.css ↔ tailwind.config
4. **Component catalog drift** — design-system.md ↔ components/ui/ + components/shared/
5. **Untracked infra drift** — untracked.md ↔ lib/ + hooks/ + stores/
6. **Module CLAUDE.md drift** — src/modules/*/CLAUDE.md ↔ actual module

---

## Step 1: Scan Code

### 1.1 Scan feature code

```bash
!`find src/app src/modules -type d -maxdepth 3 2>/dev/null | head -40`
!`find src/modules -name "*.tsx" -not -path "*/node_modules/*" 2>/dev/null | head -40`
```

### 1.2 Scan i18n usage

```bash
# message files
!`find messages -name "*.json" 2>/dev/null`

# t() calls in code
!`grep -rn "t(['\"]" src/ --include="*.tsx" --include="*.ts" 2>/dev/null | head -40`
!`grep -rn "useTranslation" src/ --include="*.tsx" --include="*.ts" 2>/dev/null | head -20`
```

### 1.3 Scan design tokens

```bash
!`cat src/styles/globals.css 2>/dev/null | grep -E "^\s*--" | head -40`
!`cat tailwind.config.* 2>/dev/null | head -80`
```

### 1.4 Scan components

```bash
!`find src/components -name "*.tsx" 2>/dev/null`
!`find src/lib src/hooks src/stores -name "*.ts" 2>/dev/null`
```

---

## Step 2: Cross-reference

### 2.1 Feature Registry Drift

สำหรับแต่ละ entry ใน features.md:
- **Files field**: ตรวจว่า file จริงมีอยู่
- **Status**: ถ้า ✅ แต่ file หาย → drift
- **Missing in doc**: ไฟล์ใน `src/modules/<m>/` ที่ไม่มี entry — อาจเป็น infrastructure (ตรวจ untracked.md) หรือ missing entry

### 2.2 i18n Drift

ใช้ข้อมูลจาก scan:

**Check 1: Orphan keys** — key ใน message file แต่ไม่มี `t()` reference ใน code
```
orphan = keys_in_messages - keys_used_in_code
```

**Check 2: Missing keys** — `t(<key>)` ใน code แต่ไม่มีใน message file
```
missing = keys_used_in_code - keys_in_messages[default_locale]
```

**Check 3: Locale mismatch** — key มีใน default (en) แต่หายใน locale อื่น (th)
```
for each locale != default:
  missing_in_locale = keys_in_en - keys_in_locale
```

**Check 4: Hardcoded strings** — heuristic หา string ที่ดูเป็น user-facing ใน .tsx
(ยาก 100% — flag suspicious patterns แทน)

### 2.3 Design Token Drift

3 ไฟล์ต้อง sync:
- `.claude/context/design-system.md` (Token Catalog tables)
- `src/styles/globals.css` (CSS variables)
- `tailwind.config.ts` (Tailwind tokens)

**Check 1**: Token ใน design-system.md ที่ไม่มีใน globals.css
**Check 2**: CSS var ใน globals.css ที่ไม่มีใน design-system.md
**Check 3**: Tailwind token ที่ไม่ consume CSS var (inline value)

### 2.4 Component Catalog Drift

**Check 1**: Component file ใน `src/components/ui/` ที่ไม่อยู่ใน Catalog shadcn checklist
**Check 2**: Custom component ใน `src/components/shared/` ที่ไม่อยู่ใน Catalog
**Check 3**: Component ใน Catalog ที่ไม่มีไฟล์จริง

### 2.5 Untracked Infra Drift

**Check 1**: ไฟล์ใน `src/lib/`, `src/hooks/`, `src/stores/`, `src/components/ui/` ที่ไม่อยู่ใน untracked.md
**Check 2**: Entry ใน untracked.md ที่ไม่มีไฟล์จริง

### 2.6 Module CLAUDE.md Drift

**Check**: ทุก `src/modules/*/CLAUDE.md` — rules อ้างถึง file ที่มีจริงไหม?

---

## Step 3: Report

```
## 🔍 Sync Report — {date}

### Scope
- Source: src/, messages/, src/styles/globals.css, tailwind.config.*
- Compared against: .claude/context/*.md

---

### 1. 📝 Feature Registry

**features.md**: X entries tracked

#### Drift (Y issues)
{list}

**✅ No drift detected** ถ้าไม่มี

---

### 2. 🌐 i18n

**Messages**: X locales, Y namespaces
**Keys in default locale**: Z keys
**Code references**: W `t()` calls

#### Orphan keys (in messages, not used in code) — Y keys
- `{namespace}.{key}` — "{value}"
- ...
  
💡 Action: ลบ key ใน message file (ทุก locale)

#### Missing keys (in code, not in messages) — Y keys
- `{namespace}.{key}` — used in `src/...`
- ...
  
💡 Action: เพิ่ม key ใน `messages/{default}/{ns}.json` + translate

#### Locale mismatch
- Locale `{locale}` หาย Y keys (มีใน `en` แต่ไม่มีใน `{locale}`)
  - {list first 5}
  - ...

💡 Action: Translate + add to `messages/{locale}/{ns}.json`

#### ⚠️ Suspicious hardcoded strings (heuristic — verify manually)
- `src/modules/users/components/UserCard.tsx:42` — `"Delete"` น่าจะเป็น i18n key
- ...

---

### 3. 🎨 Design Tokens

#### Drift: design-system.md ↔ globals.css ↔ tailwind.config
- Token `--accent-new` มีใน globals.css แต่ไม่อยู่ใน design-system.md
  💡 เพิ่มใน design-system.md หรือลบออกจาก globals.css

- Token `--surface-elevated` อยู่ใน design-system.md แต่ไม่มีใน globals.css
  💡 เพิ่มใน globals.css

- `tailwind.config.ts` มี `colors.brand: '#3B82F6'` (hardcoded ไม่ใช้ CSS var)
  💡 เปลี่ยนเป็น `colors.brand: 'hsl(var(--brand) / <alpha-value>)'`

---

### 4. 🧩 Component Catalog

#### Components in code, not in catalog
- `src/components/ui/avatar.tsx` — shadcn primitive
- `src/components/shared/DataTable.tsx` — custom

💡 เพิ่มใน design-system.md Component Catalog

#### Components in catalog, not in code
- (ถ้ามี)

---

### 5. 📦 Untracked Infra

#### Files not listed in untracked.md
- `src/hooks/use-toast.ts` — new file
- `src/lib/date-utils.ts` — new file

💡 เพิ่ม entry ใน untracked.md

#### Entries in untracked.md, no file exists
- `src/stores/legacy.store.ts` — removed?

💡 ลบ entry ใน untracked.md

---

### 6. 📘 Module CLAUDE.md

{scan per module}
- `src/modules/users/CLAUDE.md` อ้างถึง `src/modules/users/components/UserForm.tsx` แต่ไฟล์ไม่มี
  💡 แก้ path หรือสร้างไฟล์

---

### Summary
- **🔴 Critical**: X (ต้องแก้เร็ว — code ทำงานไม่ตรง spec)
- **🟡 Warning**: Y (แก้เมื่อ refactor รอบถัดไป)
- **🟢 Info**: Z (แนะนำ)

### Next Steps
- Run `/sync --fix` เพื่อแก้แบบ interactive (ถาม confirm ทีละจุด)
- หรือแก้ manual ที่ระบุ
- Run `/status` หลังแก้เสร็จ ตรวจสอบ features.md state
```

---

## Step 4: Fix Mode (`--fix`)

ถ้ามี `--fix` → ไล่แก้ทีละจุด:

```
## Fix Mode

พบ {total} drift — ไปทีละ category

---

[1/6] Feature Registry Drift

พบ {count} issues:

Issue 1: TASK-XXX says files = [...], but only 2 of 3 exist
- Missing: `src/modules/users/api/use-users.ts`

Options:
A) Update features.md — remove missing file from Files list
B) Create the missing file (placeholder)
C) Skip — investigate manually

เลือก (A/B/C)?
```

**ต่อทุก drift** — dev เลือกได้ case-by-case

**Group fix**: ถ้ามี drift ประเภทเดียวกันหลายอัน → ถามรวม:
```
พบ 15 orphan i18n keys ลักษณะเดียวกัน (namespace 'legacy_billing')

A) Bulk remove ทั้ง namespace
B) ลบทีละ key (ถามทีละตัว)
C) Skip — investigate manually
```

---

## Rules

### Must Do
- **Scan code ก่อน** แล้วค่อย cross-reference — ไม่ trust doc เป็น truth
- **Default = report only** — ไม่แก้จนกว่าจะมี `--fix`
- **Fix mode = confirm ต่อ drift** — ไม่ bulk แก้โดยไม่ ask
- **แยก Critical / Warning / Info** เพื่อให้ prioritize ได้
- **ข้าม `untracked.md` files** ใน feature registry check — ไม่ต้องมี entry
- **Heuristic hardcoded string**: แค่ flag ไม่ต้อง fix auto

### Must Not
- ❌ **ไม่แก้โดยไม่ confirm** — แม้ใน `--fix` mode ต้องถาม
- ❌ **ไม่สร้างไฟล์** ยกเว้น dev เลือก option B ชัดเจน
- ❌ **ไม่ delete keys/files** โดยไม่ confirm
- ❌ **ไม่ modify code file** ใน sync — แก้ได้เฉพาะ doc + message JSON
  (ถ้า drift บังคับแก้ code — แนะนำให้ dev ใช้ /change แทน)

---

## Edge Cases

### Fresh repo — ยังไม่มี features
```
🔍 Sync Report

- Feature Registry: 0 features (template default)
- i18n: messages/ ว่างเปล่า — skip check
- Design tokens: {state}
- Components: {state}

✅ No drift — repo พร้อมใช้งาน
```

### Code ไป refactor แล้ว — doc ยังไม่ update
```
🔴 Major drift detected (Y issues)

Suggestion: dev อาจ refactor code โดยไม่ผ่าน /change
หากเป็นกรณีนั้น แนะนำ:
1. Review git log: หา refactor commits
2. Run /change <task-id> "refactor: ..." สำหรับแต่ละ scope
3. หรือรัน /sync --fix ถ้าต้องการแค่ sync doc
```

### i18n library ต่างจาก react-i18next
ถ้า dev ย้ายไป next-intl หรือ format อื่น — heuristic อาจ false positive
แสดง warning:
```
⚠️ i18n scan ใช้ heuristic ของ react-i18next
ถ้าทีมใช้ library อื่น — ผลอาจไม่แม่น
แก้ `.claude/commands/sync.md` ให้ตรงกับ library ที่ใช้
```

---

## Output Language

- ตอบเป็น**ภาษาไทย**
- File paths, key names, technical terms → ภาษาอังกฤษ
- Drift summary → mixed (readable สำหรับทีมไทย)

---

## Examples

**Example 1: Report only**
```
dev: /sync

AI: [scan → compare → report]
    🔍 พบ 12 drift — ...
```

**Example 2: Fix interactive**
```
dev: /sync --fix

AI: [scan → report → ไล่ถาม drift ทีละจุด → apply ตาม dev เลือก]
```

**Example 3: No drift**
```
dev: /sync

AI: ✅ No drift detected — doc sync กับ code ครบ
```
