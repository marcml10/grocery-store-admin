---
name: staff-ops-patterns
description: Staff-only role gating, live incoming order queue, packing checklist transitions, and partial refund triggers for grocery-store-admin. Do not trigger for customer checkout/browsing.
---

# Staff Ops Patterns
- Guard all routes for `STAFF` / `ADMIN` roles; redirect or block unauthorized sessions.
- Keep order transitions aligned with `@marcml10/shared-contracts` (`PLACED` -> `PACKING` -> `READY` -> `PICKED_UP`).
- Packing actions clearly distinguish `PACKED` vs. `UNAVAILABLE` items and show live refund totals.
