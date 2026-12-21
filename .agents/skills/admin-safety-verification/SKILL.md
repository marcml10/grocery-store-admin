---
name: admin-safety-verification
description: Safety verification checklist for destructive or financial staff actions (marking items unavailable, issuing partial refunds, closing pickup slots, stock updates). Do not trigger for customer storefront tasks.
---

# Admin Safety Verification
- Financial and destructive actions (partial refunds, cancelling orders, closing slots) require explicit confirmation before firing.
- Prevent double-submission (disable buttons while pending / idempotent mutations).
- Show clear error recovery if the backend rejects a state transition or refund cap.
