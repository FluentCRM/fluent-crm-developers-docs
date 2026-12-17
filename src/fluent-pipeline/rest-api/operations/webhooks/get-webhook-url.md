---
title: Get Webhook URL
description: "The full secret URL, to copy it again. Treat it like a password. 409 when it can no longer be shown (the webhook was made before URLs could be copied again, or the site's `AUTH_SALT` changed): the URL still works, but to get a copyable one, create a new webhook."
outline: false
aside: false
---
<OAOperation operationId="getWebhookUrl" specUrl="/openapi/pipeline/webhooks/get-webhook-url.json" />
