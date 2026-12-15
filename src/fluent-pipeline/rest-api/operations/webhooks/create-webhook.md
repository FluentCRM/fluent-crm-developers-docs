---
title: Create Webhook
description: "Creates a secret URL that any service can POST leads to; see [Receive Webhook](/fluent-pipeline/rest-api/operations/public/receive-webhook). The response carries the full `url`. 422 errors: `title` / `required`, `pipeline_id` / `not_found`, `stage_id` / `not_found`, `owner_mode` / `in`, `owner_id` / `not_member`, `pool` / `required`. `owner_mode` `default` with no default owner set is 422 (`owner_mode` / `default_owner_missing`)."
outline: false
aside: false
---
<OAOperation operationId="createWebhook" specUrl="/openapi/pipeline/webhooks/create-webhook.json" />
