---
title: Complete Activity
description: "Marks the activity done, now unless `completed_at` says otherwise. When you leave `completed_at` out, the assignee may complete their own dated activity even on a deal they cannot edit; sending `completed_at` needs permission to edit the deal (403 otherwise). `deal.can_edit` in the response says whether they may do more."
outline: false
aside: false
---
<OAOperation operationId="completeActivity" specUrl="/openapi/pipeline/activities/complete-activity.json" />
