---
name: "FreshPick Ops"
description: "Clean, calm, high-contrast operational design system for grocery store click-and-collect fulfillment."
source: "Stitch project projects/10254943863028336105 (FreshPick Grocery Operations Portal)"
designSystem: "assets/canvas_node_node_4223527679843604628 (FreshPick Ops - Design System)"
---

# FreshPick Ops — Design System (`grocery-store-admin`)

Calm, high-contrast operational web portal for grocery store staff managing click-and-collect takeaway orders on counter tablets or desktop monitors. Prioritizes rapid visual scanning, clear status hierarchy, and zero decorative clutter.

## Palette

Soft off-white canvas (`#F7F8FA`) with pure white cards (`#FFFFFF`) separated by subtle slate borders (`#E2E8F0`). Primary actions and packed/ready states use deep emerald (`#047857`). Semantic colors are reserved strictly for status badges and operational alerts—never decorative. Light mode only (surface tokens define `#F7F8FA` / `#FFFFFF` / `#0F172A`).

| Token | Hex | Usage |
| --- | --- | --- |
| `primary` | `#047857` | Primary actions, active nav, Packed / Ready / Store Open indicators |
| `on-primary` | `#FFFFFF` | Text/icons on `primary` |
| `primary-container` | `#ECFDF5` | Ready / success badge & highlight background |
| `on-primary-container` | `#065F46` | Text/icons on `primary-container` |
| `secondary` | `#334155` | Secondary emphasis |
| `on-secondary` | `#FFFFFF` | Text on `secondary` |
| `secondary-container` | `#F1F5F9` | Subtle secondary fill |
| `on-secondary-container` | `#1E293B` | Text on `secondary-container` |
| `surface` | `#F7F8FA` | App canvas background |
| `on-surface` | `#0F172A` | Primary text |
| `surface-container-lowest` | `#FFFFFF` | Cards, sidebar, top bar, table surface |
| `surface-container-low` | `#F8FAFC` | Table header row, row hover tint |
| `surface-container` | `#F1F5F9` | Tab track, numeric badge, hover surface |
| `surface-container-high` | `#E2E8F0` | Disabled button fill |
| `on-surface-variant` | `#475569` | Secondary/muted text, table headers, icons |
| `outline` | `#CBD5E1` | Strong border / input focus base |
| `outline-variant` | `#E2E8F0` | Default `1px` structural borders & dividers |
| `info` / `on-info` | `#1D4ED8` / `#FFFFFF` | `PLACED` / new order status dot & accent |
| `info-container` / `on-info-container` | `#EFF6FF` / `#1E40AF` | `PLACED` / new status pill fill & text |
| `warning` / `on-warning` | `#B45309` / `#FFFFFF` | `PACKING` / low stock / near-cap accent |
| `warning-container` / `on-warning-container` | `#FFFBEB` / `#92400E` | `PACKING` / low stock / near-cap pill fill & text |
| `error` / `on-error` | `#BE123C` / `#FFFFFF` | `UNAVAILABLE` / refund / cancelled / destructive hover |
| `error-container` / `on-error-container` | `#FFF1F2` / `#9F1239` | `UNAVAILABLE` / refund / destructive button default |
| `neutral-badge` / `on-neutral-badge` | `#475569` / `#FFFFFF` | `PICKED_UP` status dot |
| `neutral-badge-container` / `on-neutral-badge-container` | `#F1F5F9` / `#334155` | `PICKED_UP` status pill fill & text |

## Typography

- **Primary UI / Headings / Body / Labels:** `Inter` (`400`, `500`, `600`)
- **Fixed-width IDs / SKUs / Bin locations:** `Spline Sans Mono` (`500`)
- **Icons:** `Material Symbols Outlined` (`wght 100..700`, `FILL 0..1`, `18px–20px` inline/icon buttons)
- **Numeric rule:** Apply `font-variant-numeric: tabular-nums` (`tabular-nums`) to **all** prices, quantities, SKUs, capacities, slot ranges, counts, and order IDs.

```css
/* Google Fonts reference */
/* Inter: wght@400;500;600 */
/* Spline Sans Mono: wght@500 */
/* Material Symbols Outlined: wght,FILL@100..700,0..1 */
```

| Token | Family | Size | Weight | Line Height | Letter Spacing |
| --- | --- | --- | --- | --- | --- |
| `headline-lg` | Inter | `24px` | `600` | `32px` | `-0.4px` |
| `headline-md` | Inter | `18px` | `600` | `26px` | `-0.2px` |
| `title-lg` | Inter | `16px` | `600` | `24px` | `-0.1px` |
| `title-md` | Inter | `14px` | `600` | `20px` | `0px` |
| `body-md` | Inter | `14px` | `400` | `20px` | `0px` |
| `body-sm` | Inter | `13px` | `400` | `18px` | `0px` |
| `label-lg` | Inter | `14px` | `500` | `20px` | `0px` |
| `label-md` | Inter | `12px` | `500` | `16px` | `0.1px` |
| `label-sm` | Inter | `12px` | `600` | `16px` | `0.3px` |
| `mono-sm` | Spline Sans Mono | `12px` | `500` | `16px` | `0px` |

## Layout & Spacing

Persistent desktop shell designed at `1280px` viewport width (fluid workspace):

- **Left Sidebar (`<aside>`):** fixed `240px` width (`w-[240px] shrink-0 min-h-screen`), white surface (`#FFFFFF`), right border `1px solid #E2E8F0`. Nav container uses `p-3 flex flex-col gap-1`.
- **Top Header Bar (`<header>`):** `56px` height (`h-14 shrink-0`), white surface (`#FFFFFF`), bottom border `1px solid #E2E8F0`, horizontal padding `24px` (`px-gutter-lg`), `gap-gutter-md`.
- **Main Workspace (`<main>`):** fluid `flex-1`, `padding: 24px`, vertical section gap `24px`.
- **Content Grid:** 12-column CSS Grid with `16px` gutters (`gutter-md`) and `24px` section gaps (`gutter-lg`), strict `4px` / `8px` spacing scale.

| Token | Value |
| --- | --- |
| `gutter-xs` | `4px` |
| `gutter-sm` | `8px` |
| `gutter-md` | `16px` |
| `gutter-lg` | `24px` |
| `gutter-xl` | `32px` |
| `section` | `24px` |
| `page-margin` | `24px` |

## Elevation, Shapes & Motion

- **Elevation:** Low-contrast outlines only—no heavy drop shadows. Separate surfaces using `1px solid #E2E8F0` (`outline-variant`) and `#FFFFFF` cards over `#F7F8FA` canvas.
- **Border Radius:**
  - `sm`: `4px` (active tab pills inside track)
  - `DEFAULT` / `md`: `8px` (cards, buttons, inputs, tables, tab track)
  - `lg`: `12px`
  - `full`: `9999px` (status badges, numeric badges, dot indicators, role tags)
- **Motion:** Functional, zero decorative loops.
  - `state-change`: `100ms ease-out` (button hovers, row highlights, checkboxes)
  - `surface-enter`: `180ms cubic-bezier(0.2, 0, 0, 1)` (modals/panels)

## Core Component Patterns

- **Status Badge (`role="status"`):** pill (`rounded-full px-2.5 py-0.5`), `label-sm`, leading `6px` dot (`w-1.5 h-1.5 rounded-full`):
  - `READY` (`Ready for Pickup`): `primary-container` / `on-primary-container`, dot `primary`
  - `PACKING`: `warning-container` / `on-warning-container`, dot `warning`
  - `PLACED`: `info-container` / `on-info-container`, dot `info`
  - `UNAVAILABLE`: `error-container` / `on-error-container`, dot `error`
  - `PICKED_UP`: `neutral-badge-container` / `on-neutral-badge-container`, dot `neutral-badge`
- **Numeric Badge:** `min-w-[22px] px-1.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant text-label-sm tabular-nums`.
- **Store Open Dot:** `w-2 h-2 rounded-full bg-primary` with `role="status"` and `aria-label`.
- **Buttons (`rounded-md px-4 py-2 text-label-lg`, `focus-visible:ring-2`):**
  - Primary: `bg-primary text-on-primary`, `hover:opacity-90`
  - Disabled: `bg-surface-container-high text-on-surface-variant cursor-not-allowed opacity-70`
  - Secondary: `bg-surface-container-lowest border border-outline-variant text-on-surface hover:bg-surface-container`
  - Destructive: `bg-error-container border border-outline-variant text-on-error-container hover:bg-error hover:text-on-error`
  - Icon button: `w-9 h-9 rounded-md` outlined, `20px` icon, `aria-label` required
- **Cards:** `bg-surface-container-lowest border border-outline-variant rounded-md p-4`; interactive cards add `hover:border-primary focus-visible:ring-2 focus-visible:ring-primary`.
- **Tables:** outer `rounded-md border border-outline-variant overflow-hidden`, header `bg-surface-container-low border-b`, rows `divide-y divide-outline-variant hover:bg-surface-container-low`, cell padding `px-4 py-3`, right-aligned numeric/total columns, `mono-sm tabular-nums` for SKUs/order IDs.
- **Tabs (`role="tablist"` / `role="tab"` / `role="tabpanel"`):** `p-1 rounded-md bg-surface-container border border-outline-variant`; active tab `rounded-sm bg-surface-container-lowest border border-outline-variant text-on-surface`.

## Voice & Content Rules

- **Tone:** Direct, operational, calm. State facts/outcomes (`"Mark Order Ready"`, `"8 / 12 items picked"`, `"Out of stock"`). No marketing copy or exclamation marks.
- **Capitalisation:** Sentence case for table headers, alerts, body copy. Title Case for nav items, page titles, primary action buttons.
- **Terminology:** Use consistent terms for orders, bins, SKUs, and customers.
- **Formatting:** Always `tabular-nums` for prices (`$48.60`), quantities (`2x`), SKUs (`FP-4092`), slot ranges (`17:30–18:00`), order IDs (`#ORD-8419`).

## Stitch Reference Screens (`1280px` Desktop)

1. `Live Order Queue` (`node_9389321574171822413`)
2. `Order Packing Detail View` (`node_10039721796642528457`)
3. `Inventory & Stock Management` (`node_1676683224313885306`)
4. `Pickup Time-Slot Capacity Manager` (`node_13387591079589594276`)
5. `Pickup Handover` (`node_17731937055162556220`)
6. `Staff Sign-In` (`node_13032088369039290746`)
7. `Mark Item Unavailable & Partial Refund Modal` (`node_12815086756695421876`)
