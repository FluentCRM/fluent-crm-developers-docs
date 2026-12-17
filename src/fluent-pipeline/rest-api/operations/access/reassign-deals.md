---
title: Reassign Deals
description: "Moves every open deal owned by `from_user_id` to `to_user_id`, such as a leaver's. `to_user_id` must be able to edit deals; the error names the field `reassign_to` (rule `not_member`). Each moved deal fires the usual deal hooks."
outline: false
aside: false
---
<OAOperation operationId="reassignDeals" specUrl="/openapi/pipeline/access/reassign-deals.json" />
