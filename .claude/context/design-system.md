# Design System

> Single source of truth สำหรับ design tokens + component catalog
>
> **เป้าหมาย**: AI + dev สร้าง UI ได้ consistent กับที่ UX/UI กำหนด โดยไม่ drift
>
> **Workflow**: Figma → extract tokens → เขียนลงไฟล์นี้ → sync เข้า `tailwind.config.ts` + `globals.css` → Claude/dev ใช้

---

## How to Use This File

### สำหรับ AI (Claude)

ก่อนเขียน UI component ใดๆ:

1. **เช็ค component catalog** ด้านล่าง — มีอยู่แล้วไหม?
   - ✅ มี → ใช้ตาม variant ที่ list
   - ❌ ไม่มี → ดูว่า shadcn มี primitive พอไหม
   - ❌ shadcn ก็ไม่มี → propose component ใหม่ ถาม dev

2. **เช็ค token** — color/spacing/typography ที่ design ใช้ มีใน scale ไหม?
   - ✅ มี → ใช้ class Tailwind ตรงๆ
   - ❌ ไม่มี → **หยุด ถาม dev** ก่อน (ห้าม arbitrary value)

3. **เช็ค dark mode** — component ต้อง work ทั้ง light + dark
   - ใช้ CSS variable ผ่าน Tailwind class (เช่น `bg-primary` ไม่ใช่ `bg-blue-500`)

### สำหรับ Dev

เมื่อ UX ส่ง design ใหม่:

1. Extract tokens จาก Figma (color, spacing, typography, shadow, radius)
2. เทียบกับ token catalog ด้านล่าง — มีแล้ว / ต้องเพิ่ม / conflict?
3. ถ้าต้องเพิ่ม → update ไฟล์นี้ + `tailwind.config.ts` + `globals.css` พร้อมกัน
4. ถ้า conflict → คุยกับ UX ก่อน (ปรับ design หรือ evolve system?)

---

## Token Catalog

> ⚠️ **Placeholder values** — ทีมต้อง update จาก Figma ของโปรเจคจริง
>
> หลัง update → sync ค่าเข้า:
> - `src/styles/globals.css` (CSS variables)
> - `tailwind.config.ts` (consume variables)

> นำเข้า styling นี้
@import "tailwindcss";

@custom-variant dark (&:is(.dark *));

:root {
  --background: oklch(0.9529 0.0146 102.4597);
  --foreground: oklch(0.4063 0.0255 40.3627);
  --card: oklch(0.9529 0.0146 102.4597);
  --card-foreground: oklch(0.4063 0.0255 40.3627);
  --popover: oklch(1.0000 0 0);
  --popover-foreground: oklch(0.4063 0.0255 40.3627);
  --primary: oklch(0.6083 0.0623 44.3588);
  --primary-foreground: oklch(1.0000 0 0);
  --secondary: oklch(0.7473 0.0387 80.5476);
  --secondary-foreground: oklch(1.0000 0 0);
  --muted: oklch(0.8502 0.0389 49.0874);
  --muted-foreground: oklch(0.5416 0.0512 37.2132);
  --accent: oklch(0.8502 0.0389 49.0874);
  --accent-foreground: oklch(0.4063 0.0255 40.3627);
  --destructive: oklch(0.2225 0.0098 52.9636);
  --destructive-foreground: oklch(1.0000 0 0);
  --border: oklch(0.7473 0.0387 80.5476);
  --input: oklch(0.7473 0.0387 80.5476);
  --ring: oklch(0.6083 0.0623 44.3588);
  --chart-1: oklch(0.6083 0.0623 44.3588);
  --chart-2: oklch(0.5416 0.0512 37.2132);
  --chart-3: oklch(0.7272 0.0539 52.3320);
  --chart-4: oklch(0.7473 0.0387 80.5476);
  --chart-5: oklch(0.6440 0.0405 52.3917);
  --sidebar: oklch(0.8903 0.0278 49.5658);
  --sidebar-foreground: oklch(0.4063 0.0255 40.3627);
  --sidebar-primary: oklch(0.6083 0.0623 44.3588);
  --sidebar-primary-foreground: oklch(1.0000 0 0);
  --sidebar-accent: oklch(0.7272 0.0539 52.3320);
  --sidebar-accent-foreground: oklch(1.0000 0 0);
  --sidebar-border: oklch(0.6440 0.0405 52.3917);
  --sidebar-ring: oklch(0.6083 0.0623 44.3588);
  --font-sans: DM Sans, sans-serif;
  --font-serif: Georgia, serif;
  --font-mono: Menlo, monospace;
  --radius: 0.5rem;
  --shadow-x: 2px;
  --shadow-y: 2px;
  --shadow-blur: 0px;
  --shadow-spread: 0px;
  --shadow-opacity: 0.11;
  --shadow-color: hsl(20 18% 51% / 0.4);
  --shadow-2xs: 2px 2px 0px 0px hsl(20 18% 51% / 0.06);
  --shadow-xs: 2px 2px 0px 0px hsl(20 18% 51% / 0.06);
  --shadow-sm: 2px 2px 0px 0px hsl(20 18% 51% / 0.11), 2px 1px 2px -1px hsl(20 18% 51% / 0.11);
  --shadow: 2px 2px 0px 0px hsl(20 18% 51% / 0.11), 2px 1px 2px -1px hsl(20 18% 51% / 0.11);
  --shadow-md: 2px 2px 0px 0px hsl(20 18% 51% / 0.11), 2px 2px 4px -1px hsl(20 18% 51% / 0.11);
  --shadow-lg: 2px 2px 0px 0px hsl(20 18% 51% / 0.11), 2px 4px 6px -1px hsl(20 18% 51% / 0.11);
  --shadow-xl: 2px 2px 0px 0px hsl(20 18% 51% / 0.11), 2px 8px 10px -1px hsl(20 18% 51% / 0.11);
  --shadow-2xl: 2px 2px 0px 0px hsl(20 18% 51% / 0.28);
  --tracking-normal: 0em;
  --spacing: 0.25rem;
}

.dark {
  --background: oklch(0.2721 0.0141 48.1783);
  --foreground: oklch(0.9529 0.0146 102.4597);
  --card: oklch(0.3291 0.0156 50.8936);
  --card-foreground: oklch(0.9529 0.0146 102.4597);
  --popover: oklch(0.3291 0.0156 50.8936);
  --popover-foreground: oklch(0.9529 0.0146 102.4597);
  --primary: oklch(0.7272 0.0539 52.3320);
  --primary-foreground: oklch(0.2721 0.0141 48.1783);
  --secondary: oklch(0.5416 0.0512 37.2132);
  --secondary-foreground: oklch(0.9529 0.0146 102.4597);
  --muted: oklch(0.4063 0.0255 40.3627);
  --muted-foreground: oklch(0.7575 0.0380 50.8610);
  --accent: oklch(0.7473 0.0387 80.5476);
  --accent-foreground: oklch(0.2721 0.0141 48.1783);
  --destructive: oklch(0.6875 0.1420 21.4566);
  --destructive-foreground: oklch(0.2721 0.0141 48.1783);
  --border: oklch(0.4063 0.0255 40.3627);
  --input: oklch(0.4063 0.0255 40.3627);
  --ring: oklch(0.7272 0.0539 52.3320);
  --chart-1: oklch(0.7272 0.0539 52.3320);
  --chart-2: oklch(0.7473 0.0387 80.5476);
  --chart-3: oklch(0.6083 0.0623 44.3588);
  --chart-4: oklch(0.5416 0.0512 37.2132);
  --chart-5: oklch(0.6440 0.0405 52.3917);
  --sidebar: oklch(0.2225 0.0098 52.9636);
  --sidebar-foreground: oklch(0.9529 0.0146 102.4597);
  --sidebar-primary: oklch(0.7272 0.0539 52.3320);
  --sidebar-primary-foreground: oklch(0.2225 0.0098 52.9636);
  --sidebar-accent: oklch(0.7473 0.0387 80.5476);
  --sidebar-accent-foreground: oklch(0.2225 0.0098 52.9636);
  --sidebar-border: oklch(0.4063 0.0255 40.3627);
  --sidebar-ring: oklch(0.7272 0.0539 52.3320);
  --font-sans: DM Sans, sans-serif;
  --font-serif: Georgia, serif;
  --font-mono: Menlo, monospace;
  --radius: 0.5rem;
  --shadow-x: 2px;
  --shadow-y: 2px;
  --shadow-blur: 0px;
  --shadow-spread: 0px;
  --shadow-opacity: 0.11;
  --shadow-color: hsl(20 18% 30% / 0.5);
  --shadow-2xs: 2px 2px 0px 0px hsl(20 18% 30% / 0.06);
  --shadow-xs: 2px 2px 0px 0px hsl(20 18% 30% / 0.06);
  --shadow-sm: 2px 2px 0px 0px hsl(20 18% 30% / 0.11), 2px 1px 2px -1px hsl(20 18% 30% / 0.11);
  --shadow: 2px 2px 0px 0px hsl(20 18% 30% / 0.11), 2px 1px 2px -1px hsl(20 18% 30% / 0.11);
  --shadow-md: 2px 2px 0px 0px hsl(20 18% 30% / 0.11), 2px 2px 4px -1px hsl(20 18% 30% / 0.11);
  --shadow-lg: 2px 2px 0px 0px hsl(20 18% 30% / 0.11), 2px 4px 6px -1px hsl(20 18% 30% / 0.11);
  --shadow-xl: 2px 2px 0px 0px hsl(20 18% 30% / 0.11), 2px 8px 10px -1px hsl(20 18% 30% / 0.11);
  --shadow-2xl: 2px 2px 0px 0px hsl(20 18% 30% / 0.28);
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-chart-1: var(--chart-1);
  --color-chart-2: var(--chart-2);
  --color-chart-3: var(--chart-3);
  --color-chart-4: var(--chart-4);
  --color-chart-5: var(--chart-5);
  --color-sidebar: var(--sidebar);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-border: var(--sidebar-border);
  --color-sidebar-ring: var(--sidebar-ring);

  --font-sans: var(--font-sans);
  --font-mono: var(--font-mono);
  --font-serif: var(--font-serif);

  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);

  --shadow-2xs: var(--shadow-2xs);
  --shadow-xs: var(--shadow-xs);
  --shadow-sm: var(--shadow-sm);
  --shadow: var(--shadow);
  --shadow-md: var(--shadow-md);
  --shadow-lg: var(--shadow-lg);
  --shadow-xl: var(--shadow-xl);
  --shadow-2xl: var(--shadow-2xl);
}

@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  body {
    @apply bg-background text-foreground;
  }
}
---

## Component Catalog

> Component ที่ทีมใช้ — ก่อนสร้างใหม่ ให้เช็คที่นี่ก่อน

### From shadcn/ui (primitives)

Install ผ่าน: `npx shadcn-ui@latest add <name>`

> ⚠️ Update list นี้ทุกครั้งที่เพิ่ม shadcn component ใหม่ — AI จะได้รู้ว่ามีอะไรใช้ได้

**Basic** (still TBD — ทีมต้องเพิ่มตามที่ install จริง)
- [ ] Button
- [ ] Input
- [ ] Label
- [ ] Textarea
- [ ] Checkbox
- [ ] Radio Group
- [ ] Switch
- [ ] Select

**Layout**
- [ ] Card
- [ ] Separator
- [ ] Tabs
- [ ] Accordion

**Overlay**
- [ ] Dialog
- [ ] Sheet (drawer)
- [ ] Popover
- [ ] Tooltip
- [ ] Dropdown Menu
- [ ] Toast / Sonner

**Feedback**
- [ ] Alert
- [ ] Skeleton
- [ ] Progress
- [ ] Spinner

**Data**
- [ ] Table
- [ ] Avatar
- [ ] Badge

### Custom Components (ทีม build เอง)

> วาง custom component ที่ build เอง — โครงสร้าง: path + purpose + variants

ตัวอย่าง (ลบออก + เพิ่มของจริง):

```
src/components/shared/EmptyState.tsx
  Purpose: แสดงเมื่อ list/table ว่าง
  Variants: 'default' | 'error' | 'search'
  Props: icon, title, description, action

src/components/shared/PageHeader.tsx
  Purpose: Header ของ dashboard page (title + breadcrumb + action)
  Variants: none
  Props: title, breadcrumbs, actions
```

---

## Styling Rules (สรุป)

> Non-negotiable — ดู `CLAUDE.md` เพิ่ม

### ✅ Must

- ใช้ Tailwind class จาก config เท่านั้น
- shadcn-ui first — ไม่มีค่อยสร้างใน `components/ui/`
- Component variants ใช้ CVA
- ใช้ `cn()` helper จาก `src/lib/utils.ts` สำหรับ merge className
- Dark-mode-ready: ใช้ CSS variable ผ่าน Tailwind (`bg-primary` ไม่ใช่ `bg-blue-500`)
- Icon: `lucide-react` เท่านั้น

### ❌ Must not

- ❌ **Arbitrary Tailwind value** — `text-[#xxx]`, `p-[13px]`, `w-[327px]`
- ❌ Hardcode color: `style={{ color: '#3B82F6' }}`
- ❌ Inline style สำหรับ color / spacing / typography
- ❌ Custom CSS นอก Tailwind (ยกเว้น keyframe)
- ❌ Import icon จาก library อื่น
- ❌ Conditional `className` concat ยาวๆ — ใช้ CVA

### Decision Tree

```
ต้องการ UI component
  ↓
มีใน Component Catalog ด้านบนไหม?
  ├─ ใช่ → ใช้ตาม variant ที่ระบุ
  └─ ไม่ → shadcn/ui มี primitive พอไหม?
           ├─ ใช่ → install shadcn + compose
           └─ ไม่ → propose component ใหม่ ขอ dev approve
                   → สร้างใน components/ui/ หรือ components/shared/
                   → **update Component Catalog ไฟล์นี้**
```

### เมื่อเจอ token ไม่มีใน scale

```
Design ใช้ค่าที่ไม่มีใน scale (เช่น padding 13px)
  ↓
**หยุด ถาม dev** ก่อน
  ↓
Options:
  A) Design adjust — ใช้ค่าใกล้เคียงใน scale (12 / 14)
  B) Expand scale — เพิ่ม token ใหม่ใน catalog + config (ต้องมีเหตุผล)
  C) One-off exception — ⚠️ ไม่แนะนำ, ถ้าทำต้องมี comment + approval
```

---

## Token Sync Checklist

เมื่อเพิ่ม/แก้ token ต้อง update **3 จุดพร้อมกัน**:

1. ✅ **`.claude/context/design-system.md`** (ไฟล์นี้) — source of truth
2. ✅ **`src/styles/globals.css`** — CSS variables
3. ✅ **`tailwind.config.ts`** — consume variables

ถ้า update จุดเดียว → drift เกิด → Claude จะใช้ผิด

**Commit message**: `feat(design): add <token-name> token`

---

## Accessibility Contract

ทุก component **ต้องผ่าน** criteria นี้ก่อน merge:

- [ ] Semantic HTML — ใช้ `<button>`, `<nav>`, `<main>` ตามหน้าที่
- [ ] Keyboard accessible — Tab/Enter/Escape/Arrow ทำงานตามคาด
- [ ] Visible focus state — ใช้ `focus-visible:ring-*` tokens
- [ ] Color contrast ≥ 4.5:1 (text) / 3:1 (UI)
- [ ] ARIA attributes ถูกต้อง (shadcn/Radix handle ให้แล้ว — custom component ต้องทำเอง)
- [ ] Screen reader friendly — test ด้วย VoiceOver/NVDA (critical component)
- [ ] `prefers-reduced-motion` respected สำหรับ animation

---

## References

- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [shadcn/ui](https://ui.shadcn.com)
- [Radix UI Primitives](https://www.radix-ui.com/primitives)
- [ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/)
- [WCAG 2.1 Quick Reference](https://www.w3.org/WAI/WCAG21/quickref/)
- [Style Dictionary](https://amzn.github.io/style-dictionary/) — ถ้าต้องการ token build system

---

## Maintenance

### Review Cycle

- **Monthly** — audit component catalog ให้ตรงกับโค้ดจริง
- **Per design update** — update token catalog เมื่อ UX ส่ง design ใหม่
- **Quarterly** — review dark mode coverage, a11y compliance

### When Design System Evolves

1. Version หลังใหญ่ → tag commit (`design-v2`)
2. Update ทุก 3 ไฟล์ sync (design-system.md + globals.css + tailwind.config.ts)
3. Run visual regression test (ถ้ามี Storybook + Chromatic)
4. Announce ใน team channel — highlight breaking changes
