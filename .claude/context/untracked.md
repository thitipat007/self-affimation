# Untracked Infrastructure

> ไฟล์เหล่านี้เป็น shared infrastructure ที่ทุก module ใช้ร่วมกัน
> ไม่ต้องมี feature entry ใน `features.md` เพราะไม่ใช่ business feature
>
> ถ้าเพิ่มไฟล์ใหม่ใน `src/lib/`, `src/components/ui/`, `src/hooks/`, `src/stores/` → เพิ่มที่นี่ด้วย
> ถ้าไฟล์กลายเป็น feature-specific → ย้ายไป `src/modules/<m>/` และสร้าง spec

---

## src/lib — Core utilities

| File | Purpose |
|---|---|
| `src/lib/api-client.ts` | Centralized fetch wrapper for backend API — auth inject, zod validate, error handling |
| `src/lib/env.ts` | Environment variable schema + validation (zod) — crash at startup if invalid |
| `src/lib/i18n.ts` | react-i18next config — init, namespaces, server-side `getTranslation()` helper |
| `src/lib/utils.ts` | Shared helpers — `cn()` (clsx + tailwind-merge), date format, etc. |
| `src/lib/formatters.ts` | Locale-aware formatters — `formatDate`, `formatNumber`, `formatCurrency` |
| `src/lib/auth.ts` | Session helpers — get current user, check permission |

## src/components/ui — shadcn primitives

| Folder | Purpose |
|---|---|
| `src/components/ui/` | shadcn-generated primitives (button, input, dialog, etc.) — each component is its own file |

> รายการ component ที่มีอยู่จริง → ดูใน `.claude/context/design-system.md` (Component Catalog)

## src/components/shared — Cross-module components

| File | Purpose |
|---|---|
| `src/components/shared/EmptyState.tsx` | Empty state for lists/tables |
| `src/components/shared/PageHeader.tsx` | Dashboard page header (title + breadcrumb + actions) |
| `src/components/shared/DataTable.tsx` | Generic table (TanStack Table) with sort/filter/pagination |
| `src/components/shared/ErrorBoundary.tsx` | Client-side error boundary wrapper |
| `src/components/shared/LoadingSpinner.tsx` | Standard loading indicator |

> เพิ่มไฟล์เมื่อ cross-module — ถ้าใช้ใน module เดียวให้อยู่ใน `src/modules/<m>/components/`

## src/hooks — Cross-module hooks

| File | Purpose |
|---|---|
| `src/hooks/use-debounce.ts` | Debounce value |
| `src/hooks/use-media-query.ts` | Responsive breakpoint check |
| `src/hooks/use-local-storage.ts` | Typed localStorage wrapper |
| `src/hooks/use-current-locale.ts` | Current locale (from URL / cookie) |

## src/stores — Global Zustand stores

| File | Purpose |
|---|---|
| `src/stores/ui.store.ts` | Global UI state (sidebar collapsed, theme, etc.) |
| `src/stores/locale.store.ts` | Current locale preference (persist to cookie) |

> Module-scoped store อยู่ใน `src/modules/<m>/stores/` ไม่ใช่ที่นี่

## src/types — Shared types

| File | Purpose |
|---|---|
| `src/types/api.ts` | Generic API response types, pagination, error shape |
| `src/types/common.ts` | Common utility types (Prettify, RequireField, etc.) |

## src/styles — Global styles

| File | Purpose |
|---|---|
| `src/styles/globals.css` | Tailwind base + CSS variables (design tokens) |

## src/app — Route infrastructure (not feature-specific)

| File | Purpose |
|---|---|
| `src/app/layout.tsx` | Root layout (html, body, providers) |
| `src/app/providers.tsx` | Client providers wrapper (TanStack Query, i18n, theme) |
| `src/app/error.tsx` | Root error boundary |
| `src/app/not-found.tsx` | 404 page |
| `src/app/loading.tsx` | Root loading fallback |
| `src/middleware.ts` | Next.js middleware (auth redirect, locale routing) |

## messages — i18n message files

| Folder | Purpose |
|---|---|
| `messages/<locale>/common.json` | Shared strings (save, cancel, loading, etc.) |
| `messages/<locale>/validation.json` | zod error messages |
| `messages/<locale>/errors.json` | API error messages |

> Feature-specific messages (`<module>.json`) ถือเป็นส่วนของ module นั้น — track ใน feature entry

## Config files (project root)

| File | Purpose |
|---|---|
| `next.config.js` | Next.js config |
| `tailwind.config.ts` | Tailwind config (consume CSS variables from globals.css) |
| `tsconfig.json` | TypeScript strict config |
| `.eslintrc.json` | ESLint (include jsx-a11y, tailwindcss plugin) |4
| `prettier.config.js` | Prettier |
| `.env.example` | ENV var template (no values) — track in git |
| `package.json` | Dependencies + scripts |

---

## หมายเหตุ

- ไฟล์ใน `src/lib/`, `src/hooks/`, `src/stores/`, `src/components/ui/`, `src/components/shared/` ไม่ tracked ใน `features.md` เพราะเป็น infrastructure
- ไฟล์เหล่านี้เพิ่ม/แก้ผ่าน commit ปกติ — commit message แนะนำ: `chore(infra): <what>` หรือ `feat(ui): add <component>`
- `/sync` จะ skip ไฟล์เหล่านี้เมื่อ detect drift
- ถ้าไฟล์ infrastructure เริ่มมี business logic → **ย้ายไป module + สร้าง spec**

## Adding New Infra File

เมื่อเพิ่มไฟล์ใหม่ในหมวดเหล่านี้:

1. เพิ่ม entry ใน table ด้านบน (path + purpose สั้นๆ)
2. Commit พร้อมไฟล์ — ไม่ต้องผ่าน `/spec`
3. ถ้ามี dependency ใหม่ (npm install) → mention ใน commit message
