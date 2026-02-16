# KodNest Premium Build System — Design System Foundation

Production-grade B2C SaaS design system. System foundation only; no product features.

## Structure

- **`src/design-system/tokens/`** — Design tokens (colors, typography, spacing, radius, transitions, borders)
- **`src/design-system/styles/`** — Base styles, reset, typography scale, spacing utilities
- **`src/design-system/components/`** — Reusable components

## Components

| Component | Purpose |
|-----------|---------|
| `PageShell` | Global layout wrapper (flex column, min-height 100vh) |
| `TopBar` | Project name, step progress, status badge |
| `ContextHeader` | Large serif headline + one-line subtext |
| `MainLayout` | 70% primary + 30% secondary split |
| `SecondaryPanel` | Step explanation, copyable prompt, actions (Copy, Build in Lovable, It Worked, Error, Add Screenshot) |
| `ProofFooter` | Persistent checklist (UI Built, Logic Working, Test Passed, Deployed) with proof input |
| `Button` | Primary (solid #8B0000), Secondary (outlined), Utility |
| `Input` / `Textarea` | Label, hint, error, focus state |
| `Card` | Subtle border, padding variants |
| `StatusBadge` | Not Started, In Progress, Shipped |
| `Checklist` | Checkboxes with proof input per item |
| `ErrorState` | What happened + how to fix (calm, instructional) |
| `EmptyState` | Message + optional action |

## Run

```bash
npm install
npm run dev
```

Build: `npm run build`
