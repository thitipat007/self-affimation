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
| Total | 0 |
| 📋 Planned | 0 |
| 🔨 In Progress | 0 |
| ✅ Done | 0 |
| 🗄️ Archived | 0 |

| Module | 📋 | 🔨 | ✅ |
|---|---|---|---|

---

#### Known Gotchas
- **CardTitle** ใน shadcn version นี้ render เป็น `<div data-slot="card-title">` ไม่ใช่ `<h2>` — test ใช้ attribute selector แทน `getByRole("heading")`
- **Radix DropdownMenu** content render ผ่าน Portal — test ของ `NavbarUserMenu` cover เฉพาะ trigger button (not dropdown content) เพื่อหลีกเลี่ยง portal complexity ใน jsdom
- **react-hook-form `mode: 'onSubmit'`** — errors clear บน successful resubmit ไม่ใช่ onChange; test ที่ verify error-clearing ต้อง resubmit form ไม่ใช่แค่ type ใหม่

---

# Archived
