# Deal Closer — Design System (`DESIGN_SYSTEM.md`)

**Aesthetic direction:** Financial SaaS precision — inspired by the clarity of Stripe, organization of Linear, hierarchy of Notion, and calm trust of Mercury/Ramp. No neon gradients, excessive glassmorphism, or decorative emoji icons.

---

## 1. Typography

- **Primary Font:** `Inter` (loaded via `next/font/google`, fallback `system-ui, sans-serif`)
- **Tabular Numerals:** `font-variant-numeric: tabular-nums;` on all INR amounts, deal IDs, dates, and counters.
- **Scale:**
  - Display: `text-4xl md:text-5xl font-semibold tracking-tight`
  - Page Heading: `text-2xl font-semibold tracking-tight`
  - Section Heading: `text-lg font-semibold tracking-tight`
  - Body: `text-sm leading-6` (dashboard) / `text-base leading-7` (marketing & client readability)
  - Supporting / Metadata: `text-xs text-muted-foreground`
  - Financial Figure (Hero/Summary): `text-2xl md:text-3xl font-semibold tabular-nums tracking-tight`

---

## 2. Color Tokens (Light & Dark Themes)

Implemented as CSS custom properties in `src/app/globals.css`, switched via `.dark` class on `<html>` with zero-flicker inline head script and persisted in `localStorage` + system preference fallback.

| Token | Light Mode | Dark Mode | Purpose |
|---|---|---|---|
| `--background` | `#F8FAFC` | `#0E1116` | Page canvas (deep charcoal in dark, not pure black) |
| `--surface` | `#FFFFFF` | `#151921` | Cards, panels, tables, modals |
| `--surface-muted` | `#F1F5F9` | `#1C222D` | Subtle headers, muted pills, table stripes |
| `--border` | `#E2E8F0` | `#262D3B` | Hairline structural borders |
| `--foreground` | `#0F172A` | `#F1F5F9` | Primary text (deep navy / slate) |
| `--muted-foreground` | `#64748B` | `#94A3B8` | Supporting labels & metadata |
| `--primary` | `#0F172A` | `#F8FAFC` | Primary buttons & strong emphasis |
| `--primary-foreground` | `#FFFFFF` | `#0F172A` | Text on primary button |
| `--accent` | `#4F46E5` | `#6366F1` | Restrained indigo accent (focus rings, active links, key CTA highlights) |
| `--success` | `#15803D` | `#4ADE80` | **Reserved strictly** for verified payments, approved previews, completed deals |
| `--warning` | `#B45309` | `#FBBF24` | Pending verification, balance due, revision requests |
| `--danger` | `#B91C1C` | `#F87171` | Failed payments, destructive actions, errors |

---

## 3. Spacing, Radius & Elevation

- **Border Radius:** Consistent, restrained (`rounded-lg` for cards/containers, `rounded-md` for inputs/buttons, `rounded-full` only for status dots/avatars/pills).
- **Elevation:** Prefer `1px` borders (`border border-border`) over heavy shadows. Subtle `shadow-xs` on interactive cards and `shadow-lg` on modals/popovers only.
- **Whitespace:** Generous padding (`p-5` / `p-6` on desktop cards, `p-4` on mobile client screens).

---

## 4. Reusable Component Primitives (`src/components/ui/`)

- `Button` (variants: `primary`, `secondary`, `outline`, `ghost`, `danger`; sizes: `sm`, `md`, `lg`; loading spinner)
- `Input`, `Textarea`, `Select`, `Label`, `FormError`
- `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`
- `Badge` / `DealStatusBadge` / `PaymentStatusBadge` (semantic dot + label)
- `Dialog` (accessible modal confirmation replacing `alert()`/`confirm()`)
- `Skeleton` (loading placeholders)
- `EmptyState` (icon + concise explanation + single CTA)
- `Toast` provider (non-blocking success/error/info notifications)
- `ThemeToggle` (light/dark switcher respecting system preference)
- `Stepper` (used in 6-step deal wizard and client workflow progress)
- `Money` (formats integer paise as `₹10,000` with `tabular-nums`)

---

## 5. Accessibility & Motion

- All interactive controls have visible keyboard focus rings (`focus-visible:ring-2 focus-visible:ring-accent`).
- Icon-only buttons include `aria-label`.
- Mobile client view (`/d/[publicToken]`) targets 44px+ touch targets and zero horizontal overflow at 360px width.
- Transitions respect `prefers-reduced-motion`.
