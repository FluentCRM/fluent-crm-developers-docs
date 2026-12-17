---
title: Replace Activity
description: "**Full replacement:** `object_type`, `object_id`, `type` and `title` are required, and every optional field you leave out is cleared, except the pin, which stays until you send `pinned: false`. A PUT without `completed_at` reopens the activity, and one without `assigned_to` unassigns it. Use PATCH to change some fields."
outline: false
aside: false
---
<OAOperation operationId="replaceActivity" specUrl="/openapi/pipeline/activities/update-activity.json" />
