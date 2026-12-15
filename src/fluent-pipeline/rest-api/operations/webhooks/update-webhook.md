---
title: Update Webhook
description: "Changes only the keys sent. The URL stays the same; to replace it, revoke this webhook and create another. 422 errors: `title` / `required`, `pipeline_id` / `not_found`, `stage_id` / `not_found`, `owner_mode` / `in`, `owner_id` / `not_member`, `pool` / `required`. A revoked webhook is 404."
outline: false
aside: false
---
<OAOperation operationId="updateWebhook" specUrl="/openapi/pipeline/webhooks/update-webhook.json" />
