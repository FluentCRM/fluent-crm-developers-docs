---
title: Replace Deal
description: "**Full replacement:** an editable field you leave out is cleared (`value` to 0, the rest to `null`). `currency` and `stage_id` are kept, as are UTM values already set. On a deal whose value follows its items (`value_source` `items`), send the current `value` back: leaving it out asks for 0 and fails with 422 (`value` / `value_locked_to_items`). Use [Update Deal](/fluent-pipeline/rest-api/operations/deals/patch-deal) to change only some fields."
outline: false
aside: false
---
<OAOperation operationId="replaceDeal" specUrl="/openapi/pipeline/deals/update-deal.json" />
