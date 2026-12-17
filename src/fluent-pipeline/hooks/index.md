---
title: Hooks
description: "How Fluent Pipeline's action and filter hooks are shaped: one keyed array, fired after the database commit, with a shared context block."
---

# Fluent Pipeline Hooks

<Badge type="tip" vertical="top" text="Fluent Pipeline" />

Every Fluent Pipeline hook name starts with `fluent_pipeline/`. Hook names and payload keys are public API that integrations and FluentCRM automations depend on, so they do not get renamed.

## One argument, a keyed array

Every action passes **exactly one argument**: an associative array. Read what you need by key.

```php
add_action('fluent_pipeline/pipeline_created', function (array $payload) {
    $pipeline = $payload['pipeline'];   // FluentPipeline\App\Models\Pipeline
    $context  = $payload['context'];

    error_log("Pipeline {$pipeline->title} created by user {$context['actor_user_id']}");
});
```

Filters pass the value first, then (where there is any) one keyed array of context.

## Fired after the commit

Actions fire **after** the database transaction commits, never in the middle of it. When your listener runs, the row is saved and a fresh read sees it.

If a listener throws, the exception is passed to the `fluent_pipeline/exception` action and the request carries on: the change is not undone. Listeners registered after yours on the same hook do not run for that event, so catch your own exceptions.

## The `context` block

Most actions carry a `context` key with the same fields:

| Key | Type | Meaning |
|---|---|---|
| `source` | string | Where the change came from: `manual` (the admin screens and the REST API), `api`, `automation`, `import`, `fluent_forms` or `fluent_cart` |
| `source_id` | string\|null | An id within that source, such as the automation or form id |
| `actor_user_id` | int\|null | The WordPress user who made the change. `null` for system work such as cron |
| `user_id` | int\|null | Same value as `actor_user_id` |
| `request_id` | string | Correlation id. Matches the REST response's `meta.request_id` |
| `idempotency_key` | string\|null | The `Idempotency-Key` the request sent, if any |
| `occurred_at` | string | RFC 3339, UTC |
| `changed_fields` | string[] | The columns this change wrote |

## Records in payloads

A payload key such as `pipeline` or `stage` holds the model as it was written, read inside the same transaction. The hook itself fires after the commit, so the values are the committed ones. Its attributes are the database columns, documented in [Database](/fluent-pipeline/database/).

An `old_data` key holds the **raw database values** of the changed columns before the change, keyed by column name. They are strings, as MySQL returns them.

## Reference

- [Pipelines & Stages](/fluent-pipeline/hooks/actions/pipelines)
- [Deals](/fluent-pipeline/hooks/actions/deals)
- [Activities](/fluent-pipeline/hooks/actions/activities)
- [Contacts](/fluent-pipeline/hooks/actions/contacts)
- [Team Access & Import](/fluent-pipeline/hooks/actions/settings)
- [App Lifecycle](/fluent-pipeline/hooks/actions/app)
- [Filters](/fluent-pipeline/hooks/filters/)
