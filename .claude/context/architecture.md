# Architecture Decisions

> ไฟล์นี้บันทึก **"why"** (เหตุผลการตัดสินใจ) ไม่ใช่ "how" (วิธีใช้งาน)
>
> - **How to code** → `CLAUDE.md` (root)
> - **Design tokens + UI catalog** → `.claude/context/design-system.md`
> - **i18n conventions** → `.claude/context/i18n.md`
> - **Feature history** → `.claude/context/features.md`
> - **Per-module rules** → `src/modules/<m>/CLAUDE.md`

---

## Purpose

เอกสารนี้ตอบคำถาม "ทำไมถึงเลือกแบบนี้?" — ไม่ใช่ "ทำยังไง?"

เมื่อ dev หรือ AI เจอสถานการณ์ที่:
- ต้องตัดสินใจ trade-off → อ่านที่นี่ก่อน
- เห็น pattern แปลกๆ ใน code → เช็คว่ามี rationale อะไร
- จะเพิ่ม dependency ใหม่ → ต้องมี ADR รองรับ

---

## Tech Stack Decisions

### Framework: Next.js 14+ App Router

**Decision**: Next.js App Router (ไม่ใช่ Pages Router, ไม่ใช่ Vite SPA)

**Rationale**:
- React Server Components — ลด JS shipped to client อย่างมีนัยสำคัญ
- Streaming + Suspense native — progressive rendering ดี
- Server Actions — form mutation แบบไม่ต้องเขียน API route
- File-based routing ที่ nested layout ทำได้ clean
- Built-in optimization: image, font, metadata
- SEO-friendly by default (SSR/SSG)

**Alternatives considered**:
- **Pages Router** — mature แต่ไม่มี RSC, missing new capabilities
- **Vite + React Router** — fast dev แต่ต้องประกอบ SSR เอง, ไม่มี optimization
- **Remix** — philosophy คล้าย แต่ ecosystem เล็กกว่า, Next มี momentum มากกว่า

**Tradeoff ที่ยอมรับ**:
- Learning curve RSC สูง — ทีมต้องเข้าใจ server/client boundary
- Debugging ยากขึ้น — RSC errors อาจไม่ intuitive

---

### Backend Strategy: Hybrid (external API + Next.js BFF)

**Decision**: Backend หลักแยกต่างหาก + Next.js handle บาง route เอง

**เหตุผลที่มี backend แยก**:
- Reusability — mobile app, 3rd-party integration ใช้ API เดียวกันได้
- Team separation — backend team กับ frontend team scale independent
- Tech choice — backend อาจใช้ภาษาที่เหมาะกับ business logic (เช่น Node/Go/Python)

**เหตุผลที่ยังใช้ Next.js route handler บาง route**:
- **Session management** — set cookie after login (ไม่ expose session secret ให้ browser)
- **Webhook receiver** — Stripe, GitHub webhooks
- **File upload proxy** — stream ผ่าน Next.js ไป storage (ซ่อน credential)
- **Third-party OAuth callback** — redirect flow ต้องมี server endpoint

**Rules**:
- ❌ ห้ามใช้ Next.js route handler สำหรับ CRUD ปกติ (ใช้ backend)
- ✅ Route handler เฉพาะ concern ที่ Next.js ทำได้ดีกว่า (session, secret-bearing)

**API Client location**: `src/lib/api-client.ts` — wrap `fetch()` สำหรับทุก call ไป backend
- Inject auth token
- Centralized error handling
- Type-safe ผ่าน zod

---

### Language: TypeScript (strict mode)

**Decision**: TypeScript strict + `noUncheckedIndexedAccess`

**Rationale**:
- Catch bugs at compile time (especially `undefined` access)
- IDE autocomplete + refactor safety
- Self-documenting through types

**`tsconfig.json` highlights**:
```json
{
  "strict": true,
  "noUncheckedIndexedAccess": true,
  "noImplicitOverride": true,
  "forceConsistentCasingInFileNames": true
}
```

**Rules**:
- ❌ ห้ามใช้ `any` — ใช้ `unknown` แล้ว narrow แทน
- ❌ ห้ามใช้ `@ts-ignore` — ใช้ `@ts-expect-error` พร้อม comment (ที่จะ surface ถ้า error หายไป)
- ❌ ห้าม non-null assertion (`!`) ยกเว้นกรณีชัดเจนว่าไม่ null (พร้อม comment)

---

### Styling: Tailwind + shadcn/ui + CVA

**Decision**: Tailwind utility-first + shadcn headless primitives + CVA variants

**Rationale**:
- **Tailwind** — consistency ผ่าน design tokens, no CSS naming, purge ทำให้ bundle เล็ก
- **shadcn/ui** — headless + copy-paste (not npm dep) → modify ได้ 100%, a11y built-in
- **CVA** — type-safe variant API, ดีกว่า conditional className concat

**Alternatives considered**:
- **CSS-in-JS (styled-components, emotion)** — runtime cost, SSR complexity, ไม่เข้ากับ RSC ดี
- **CSS Modules** — ok แต่ไม่ enforce design system
- **Material-UI / Chakra** — opinionated, override ยาก, bundle ใหญ่
- **Radix + plain CSS** — a11y ดี แต่ boilerplate เยอะ

**Rules**:
- ทุก component ที่มี variant ใช้ CVA
- ทุก color/spacing ต้องมาจาก Tailwind config (no arbitrary)
- รายละเอียด → `design-system.md`

---

### Server State: TanStack Query v5

**Decision**: TanStack Query สำหรับ client-side server state

**Rationale**:
- Cache management + background refetch ทำให้ UX ลื่น
- Optimistic update + rollback built-in
- Request deduplication automatic
- DevTools ดี

**Alternatives considered**:
- **SWR** — simpler API แต่ feature น้อยกว่า (no mutation cache invalidation API ดี)
- **RTK Query** — powerful แต่ couple กับ Redux
- **Plain fetch + useState** — ❌ reinventing the wheel

**When to use TanStack Query**:
- ✅ Client-side fetch ที่ต้อง refetch, polling, optimistic update
- ✅ Infinite scroll / pagination
- ❌ Initial page data — ใช้ Server Component fetch แทน
- ❌ One-shot mutation ที่ไม่ต้อง cache — ใช้ Server Action

**Pattern**:
```typescript
// src/modules/users/api/use-users.ts
export function useUsers(orgId: string) {
  return useQuery({
    queryKey: ['users', orgId],
    queryFn: () => apiClient.users.list(orgId),
  });
}
```

---

### Client State: Zustand

**Decision**: Zustand สำหรับ global client state

**Rationale**:
- API minimal — ไม่ต้อง boilerplate (action, reducer, provider)
- ไม่มี Context re-render ทั่วทั้ง tree
- TypeScript-first
- Persistence middleware ง่าย

**Alternatives considered**:
- **Redux Toolkit** — overkill สำหรับ UI state, boilerplate เยอะ
- **Jotai** — atomic model ดีแต่ learning curve
- **useContext + useReducer** — ok สำหรับ scope เล็ก, ไม่ scale กับ global

**When to use Zustand**:
- ✅ Cross-component UI state (sidebar open, theme, active tab)
- ✅ User preference ที่ persist (locale, display mode)
- ❌ Server data — ใช้ TanStack Query
- ❌ Form state — ใช้ react-hook-form
- ❌ URL-shareable state — ใช้ search params

**Structure**: `src/stores/{name}.store.ts` (global) + `src/modules/<m>/stores/` (module-scoped)

---

### Forms: react-hook-form + zod

**Decision**: react-hook-form + @hookform/resolvers/zod

**Rationale**:
- **react-hook-form** — uncontrolled (fewer rerenders), great DX
- **zod** — schema validation shared ระหว่าง client + server
- ทำให้ form validation เป็น single source (schema) ใช้ได้ทั้ง form + API + env

**Pattern**:
```typescript
// src/modules/users/schemas/invite.schema.ts
export const inviteSchema = z.object({
  email: z.string().email(),
  role: z.enum(['ADMIN', 'MEMBER', 'VIEWER']),
});
export type InviteInput = z.infer<typeof inviteSchema>;

// Usage
const form = useForm<InviteInput>({
  resolver: zodResolver(inviteSchema),
});
```

**Error messages**: ใช้ i18n key, translate ที่ presentation layer (ดู `i18n.md`)

---

### i18n: react-i18next

**Decision**: react-i18next (library-level, ไม่ใช่ next-intl)

**Rationale**:
- Framework-agnostic — ทีมที่เคยใช้ใน CRA/Vite/RN transition ง่าย
- Plural + interpolation + context support ครบ
- Large community + plugins

**Tradeoff ที่ยอมรับ**:
- ไม่ใช่ RSC-native — ต้อง handle server/client boundary เอง
- ต้อง setup provider + init config

**Pattern สำหรับ RSC**:
- Client Component ใช้ `useTranslation()` hook ปกติ
- Server Component ใช้ `getFixedT(locale, namespace)` pattern
- ดูรายละเอียดใน `i18n.md`

---

### Validation: zod everywhere

**Decision**: zod เป็น single validation layer ทุก boundary

**Usage**:
1. **Form** — `zodResolver` ใน react-hook-form
2. **API response** — validate ก่อน trust data จาก backend (`apiClient`)
3. **Server Action input** — validate ก่อน process
4. **Env** — `src/lib/env.ts` crash at startup ถ้า env invalid
5. **URL search params** — parse + validate

**ทำไม zod (ไม่ใช่ yup / joi / valibot)**:
- TypeScript-first — infer type จาก schema
- Composable — `z.merge`, `z.extend`, `z.pick`, `z.omit`
- Rich ecosystem (resolvers, drizzle, tRPC)
- Bundle acceptable (~10KB)

---

### Environment: dotenv + zod

**Decision**: dotenv (Next.js built-in) + zod validation at startup

**Pattern**:
```typescript
// src/lib/env.ts
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']),
  NEXT_PUBLIC_API_URL: z.string().url(),
  SESSION_SECRET: z.string().min(32),
  // ...
});
export const env = envSchema.parse(process.env);
```

**Rules**:
- ❌ ห้ามอ่าน `process.env.X` ตรงๆ ใน code — ใช้ `env.X` จาก `src/lib/env.ts`
- ❌ ห้ามใส่ secret ใน `NEXT_PUBLIC_*` (expose ถึง browser)
- ✅ ทุก env var ต้องมีใน schema — crash at startup ถ้า missing
- ✅ `.env.example` track ใน git ระบุทุก var (ไม่มี value)

---

## Architectural Patterns

### Server/Client Component Boundary

**Decision**: Server by default, client เมื่อจำเป็นเท่านั้น

**Rules**:
1. ทุก component ใน `app/` และ `modules/<m>/components/` เป็น Server by default
2. ใส่ `'use client'` เมื่อต้องการ:
   - React hooks (`useState`, `useEffect`, `useContext`, custom hooks)
   - Event handlers (onClick, onChange, onSubmit)
   - Browser API (window, document, localStorage)
   - Third-party client-only lib (Framer Motion, most chart libs)
3. **แยก client ให้เล็กที่สุด** — ห่อ client component ด้วย server component

**Anti-pattern**:
```typescript
// ❌ BAD — all client, bundle huge
'use client';
export default function DashboardPage() {
  const [tab, setTab] = useState('users');
  return <BigDashboardTree tab={tab} />;
}
```

```typescript
// ✅ GOOD — only Tabs is client
export default async function DashboardPage() {
  const data = await fetchDashboardData();
  return (
    <div>
      <DashboardHeader data={data} />  {/* Server */}
      <DashboardTabs>                   {/* Client (hooks) */}
        <UsersTable users={data.users} />  {/* Server (passed as children) */}
      </DashboardTabs>
    </div>
  );
}
```

---

### Data Fetching Strategy

**Hierarchy** (เลือกจากบนลงล่าง):

**1. Server Component `fetch()`**
```typescript
export default async function UsersPage({ params }) {
  const users = await apiClient.users.list(params.orgId);
  return <UsersTable users={users} />;
}
```
- ใช้เมื่อ: initial render, SEO-critical, rarely changes per user action

**2. Server Action**
```typescript
'use server';
export async function inviteMember(input: InviteInput) {
  const parsed = inviteSchema.parse(input);
  return apiClient.members.invite(parsed);
}
```
- ใช้เมื่อ: form submission, mutation, user action

**3. TanStack Query (client)**
```typescript
const { data } = useUsers(orgId);
```
- ใช้เมื่อ: client-side refetch, polling, optimistic, infinite scroll

**Anti-patterns**:
- ❌ `useEffect(() => fetch(...))` ใน component → ใช้ TanStack Query
- ❌ Fetch ใน `useEffect` ของ Server Component wrapper → ใช้ async Server Component
- ❌ Client fetch สำหรับ SEO-critical content → ใช้ Server Component

---

### API Client Pattern

**Decision**: Centralized `src/lib/api-client.ts` + domain-grouped methods

**Structure**:
```typescript
// src/lib/api-client.ts
export const apiClient = {
  users: {
    list: (orgId: string) => fetchJson<User[]>(`/orgs/${orgId}/users`),
    get: (id: string) => fetchJson<User>(`/users/${id}`),
  },
  orgs: { /* ... */ },
  // ...
};
```

**Rules**:
- ❌ ห้าม inline URL ใน component/hook (ผ่าน apiClient เสมอ)
- ✅ ทุก response validate ด้วย zod ก่อน return
- ✅ Error handle centralized (auth expired → redirect login, etc.)
- ✅ Auth token inject อัตโนมัติ (จาก cookie / session)

---

### Module Pattern

**Decision**: Feature-colocated — ทุก module เป็น self-contained

**Structure**:
```
src/modules/users/
├── components/           # UserCard, UserTable, InviteModal
├── hooks/                # useUsers, useCurrentUser
├── actions/              # Server Actions
├── api/                  # TanStack Query hooks
├── schemas/              # zod schemas
├── stores/               # (optional) zustand slice
├── types.ts              # User, UserRole, etc.
├── CLAUDE.md             # (optional) module-specific rules
└── __tests__/
```

**Rules**:
- ✅ Module export เฉพาะ public API ผ่าน `index.ts` (barrel)
- ✅ Cross-module import เฉพาะผ่าน public API
- ❌ ห้าม reach into internal file ของ module อื่น
- ❌ ห้าม circular dependency ระหว่าง module

**Flexibility**: ทีมเลือกใช้ `features/` หรือ `domains/` แทน `modules/` ได้ — update `CLAUDE.md` Directory Structure ให้ตรง

---

### Error Handling

**Decision**: Error boundary ที่ route level + global toast

**Layers**:
1. **Route error** (`app/**/error.tsx`) — catch uncaught error ใน Server Component
2. **Not found** (`app/**/not-found.tsx`) — 404 page
3. **Component error boundary** — สำหรับ third-party component ที่อาจพัง
4. **API error** — centralized ใน `apiClient` → throw typed error
5. **Form error** — แสดงใน field + toast รวม

**Pattern**:
```typescript
// Typed errors
export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number,
  ) { super(message); }
}

// Usage in Server Action
try {
  return await apiClient.users.invite(input);
} catch (e) {
  if (e instanceof ApiError && e.code === 'USER_EXISTS') {
    return { error: 'user.already_exists' }; // i18n key
  }
  throw e;
}
```

**Rules**:
- ❌ ห้าม swallow error (`try { } catch {}`)
- ❌ ห้าม `throw new Error('generic')` — ใช้ typed error
- ✅ User-facing error message = i18n key
- ✅ Log error ที่ server (Sentry/etc.) แต่ไม่ leak stack trace to user

---

## Testing Strategy

### Test Pyramid

```
    ╱╲    E2E tests (few)        — Playwright
   ╱──╲   Component tests (some) — RTL + Jest
  ╱────╲  Unit tests (many)      — Jest
```

**Unit tests** (60% ของ effort)
- Scope: pure function, hook, util
- Tool: Jest + @testing-library/react-hooks
- Mock: external dependency

**Component tests** (30% ของ effort)
- Scope: interactive component, form, UI flow
- Tool: Jest + RTL + MSW (mock API)
- Real: Tailwind compile, user event

**E2E tests** (10% ของ effort)
- Scope: critical flow (auth, org switch, checkout)
- Tool: Playwright
- Real: backend (test env), full stack

### Coverage Targets

| Layer | Minimum | Target |
|---|---|---|
| Business logic util | 80% | 90% |
| Custom hook | 70% | 85% |
| Component (interactive) | 60% | 75% |
| Page | 40% | 60% |
| Overall | 60% | 75% |

### What to Test (บังคับ)

**Form validation**:
- Happy path — valid input → submit
- Each validation rule → show correct error
- Async validation — pending state, error state
- i18n — error message translate (ถ้าทำได้ใน unit test)

**Interactive component**:
- User interaction produces expected state
- Accessibility — keyboard navigation, ARIA
- Loading / error / empty state

**Hook**:
- Initial state
- State transition on action
- Cleanup (subscription, timer)

### Mocking Pattern

**API mock (MSW)**:
```typescript
// __tests__/mocks/handlers.ts
export const handlers = [
  http.get('/api/users', () => HttpResponse.json([{ id: '1', name: 'Alice' }])),
];
```

**Test data builder**:
```typescript
const user = new UserBuilder()
  .withRole('ADMIN')
  .withOrg('org-1')
  .build();
```

วาง builder ไว้ที่ `src/modules/<m>/__tests__/builders/`

---

## Performance

### Bundle Budget

- Initial JS (first load) ≤ 200KB (gzipped)
- Route JS ≤ 100KB (gzipped) additional per route
- Image: ใช้ `next/image` เสมอ — auto AVIF/WebP + lazy

**Tools**:
- `@next/bundle-analyzer` — inspect bundle
- Lighthouse CI — track performance regression

### Anti-patterns

- ❌ Barrel re-export ใหญ่ (`export * from '...'`) — ทำให้ tree-shaking พัง
- ❌ Import entire lib (`import _ from 'lodash'`) — ใช้ specific (`lodash/debounce`)
- ❌ Client component ใหญ่เกินไป — แตกเป็นชิ้นเล็ก
- ❌ `useEffect` สำหรับ derive value — ใช้ `useMemo` หรือ compute during render
- ❌ Rerender cascade — ตรวจด้วย React DevTools Profiler

### Rendering Strategy

| Route Type | Strategy | Example |
|---|---|---|
| Marketing | SSG + ISR | Landing, pricing, blog |
| Dashboard | SSR (dynamic) | User-specific data |
| Real-time | SSR + client refetch | Live monitoring, chat |
| Heavy interaction | Static shell + CSR | Drag-drop builder |

---

## Security

### Authentication

- JWT/session cookie (`httpOnly`, `secure`, `sameSite: lax`)
- Token refresh ผ่าน server-side middleware
- ❌ ห้าม store token ใน localStorage (XSS risk)

### XSS Prevention

- React auto-escape text — safe by default
- ❌ `dangerouslySetInnerHTML` — ต้องผ่าน DOMPurify
- ❌ Render user input ใน `href` โดยไม่ validate (javascript: protocol attack)
- ✅ Content Security Policy header

### CSRF

- Server Actions มี CSRF protection built-in (Next.js)
- Custom route handler → verify origin/token manually

### Secret Management

- ❌ `NEXT_PUBLIC_*` = public — ห้ามใส่ secret
- ✅ Server-only secret อ่านผ่าน `src/lib/env.ts`
- ✅ `.env.local` git-ignored, `.env.example` track

### Dependency Security

- `npm audit` ก่อน merge
- Dependabot / Renovate alert
- Pin major version, auto-bump minor/patch

---

## Accessibility (WCAG AA)

### Non-negotiable

- Semantic HTML first
- Keyboard navigation ครบทุก flow
- Visible focus state
- Alt text on images
- Form labels associated
- Color contrast ≥ 4.5:1 (text), ≥ 3:1 (UI)
- Heading hierarchy (no skip levels)

### Tools

- `eslint-plugin-jsx-a11y` — catch ใน CI
- Lighthouse accessibility audit
- Manual test: keyboard-only, screen reader (NVDA/VoiceOver)

### Component Baseline

- shadcn/Radix primitives handle a11y ใน common case
- Custom component ต้อง implement เอง — ดู ARIA Authoring Practices

---

## Anti-patterns (ห้ามทำ)

รวมทุกข้อที่กระจายอยู่ — checklist สำหรับ code review:

### Server/Client Boundary
- ❌ `'use client'` ที่ root layout
- ❌ `useEffect` สำหรับ initial data fetch (ใช้ Server Component)
- ❌ Pass function จาก Server → Client component (not serializable)
- ❌ Import server-only code (db, secrets) ใน client component

### Data Fetching
- ❌ Fetch โดยไม่ผ่าน `apiClient`
- ❌ Client fetch ที่ควรเป็น Server Component fetch
- ❌ ไม่ handle loading/error state

### State
- ❌ Zustand สำหรับ server data (ใช้ TanStack Query)
- ❌ useState สำหรับ URL-shareable filter
- ❌ Prop drilling เกิน 2 ชั้น → ใช้ context / Zustand

### Styling
- ❌ Arbitrary Tailwind value (`p-[13px]`)
- ❌ Hardcode color/spacing ใน inline style
- ❌ Custom CSS นอก Tailwind (ยกเว้น keyframe)
- ❌ Conditional `className` concat ยาว — ใช้ CVA

### i18n
- ❌ Hardcode user-facing string
- ❌ Concat string แทนใช้ interpolation
- ❌ Fallback ภาษาตรงใน code (ใช้ i18next fallback config)

### Forms
- ❌ Controlled input ทุกตัวโดยไม่จำเป็น
- ❌ Validation ใน onChange manually (ใช้ zod)
- ❌ Submit โดยไม่ disable ระหว่าง loading

### Security
- ❌ Secret ใน `NEXT_PUBLIC_*`
- ❌ Token ใน localStorage
- ❌ `dangerouslySetInnerHTML` โดยไม่ sanitize
- ❌ อ่าน `process.env.X` ตรง (ผ่าน `env`)

### TypeScript
- ❌ `any`
- ❌ `@ts-ignore` (ใช้ `@ts-expect-error`)
- ❌ Non-null assertion `!` โดยไม่ comment

### Performance
- ❌ Import entire lib
- ❌ Large list ไม่ virtualize (> 100 items)
- ❌ Heavy component ไม่ `dynamic()` import

### Code Quality
- ❌ File > 400 บรรทัด (refactor)
- ❌ Component > 150 บรรทัด (split)
- ❌ Deeply nested ternary (> 2 levels)
- ❌ Skip test ใน `/build` production feature (ใช้ `--no-test` เฉพาะ prototype)

---

## Pending Decisions

เรื่องที่ยังไม่ decide — บันทึกไว้เพื่อ visibility:

### Dark Mode
- **Status**: Structure พร้อม (CSS variable + HSL) แต่ยังไม่ enable UI toggle
- **Trigger ที่จะ revisit**: user feedback หรือ brand guideline
- **Note**: `globals.css` มี `.dark` class setup แล้ว — enable โดยเพิ่ม theme switcher

### Multi-brand Theming
- **Status**: รองรับผ่าน CSS variable ได้ — ยังไม่ได้ implement switcher
- **Trigger ที่จะ revisit**: ถ้าต้องรองรับ white-label
- **Concern**: brand-specific asset (logo, font) ต้อง isolate ด้วย

### Analytics / Tracking
- **Status**: ยังไม่มี
- **Trigger ที่จะ revisit**: product requirement
- **Options**: Vercel Analytics, PostHog, Mixpanel

### Error Monitoring
- **Status**: ยังไม่มี integration
- **Trigger ที่จะ revisit**: ก่อน production
- **Options**: Sentry, Datadog RUM

### Deploy & CI/CD
- **Status**: ยังไม่มี formal strategy
- **Next step**: เลือก platform (Vercel / self-host / container)
- **Requirement**: preview deploy, env isolation, migration safety

### Storybook
- **Status**: ยังไม่มี
- **Trigger ที่จะ revisit**: เมื่อ component library โตพอ (> 30 components)

---

## Decision Log

เมื่อมี decision ใหม่หรือเปลี่ยน decision เดิม → เพิ่ม entry ที่นี่:

| Date | Decision | Reason |
|---|---|---|
| (template) | Next.js App Router | RSC + streaming + built-in optimization |
| (template) | Hybrid backend (external API + Next BFF) | Reuse API + Next ทำ session/webhook ได้ดี |
| (template) | Tailwind + shadcn + CVA | Design system discipline + headless a11y |
| (template) | TanStack Query + Zustand | Clear separation: server state vs client state |
| (template) | zod everywhere | Single validation layer ทุก boundary |
| (template) | react-i18next | Framework-agnostic, rich features |

> เพิ่ม entry เมื่อ: decision ใหม่ / decision เปลี่ยน / decision deprecated
>
> Format: `| YYYY-MM-DD | Decision | Reason |`
