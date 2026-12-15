---
title: Pipeline & Stage Hooks
description: "Action hooks Fluent Pipeline fires when pipelines and stages are created, changed, archived or have their access changed."
---

# Pipeline & Stage Hooks

<Badge type="tip" vertical="top" text="Fluent Pipeline" />

These actions fire when a pipeline or one of its stages changes. Each passes one keyed array; the shared `context` block is described in [Hooks](/fluent-pipeline/hooks/#the-context-block).

## Pipelines

### `fluent_pipeline/pipeline_created`

Fires when a pipeline is created. The pipeline's default stages are created in the same transaction, so they exist when this runs; each also fires [`stage_created`](#fluent-pipeline-stage-created).

| Key | Type | |
|---|---|---|
| `pipeline` | `Pipeline` model | The new pipeline |
| `context` | array | See [context](/fluent-pipeline/hooks/#the-context-block). `changed_fields` lists every column written |

```php
add_action('fluent_pipeline/pipeline_created', function (array $payload) {
    $pipeline = $payload['pipeline'];
    // $pipeline->id, $pipeline->title, $pipeline->currency …
});
```

**Source:** `app/Services/PipelineService.php` (`create()`)

---

### `fluent_pipeline/pipeline_updated`

Fires when a pipeline is updated and when it is archived. An update that sends no fields does not fire it; one that sends a field with its current value does.

| Key | Type | |
|---|---|---|
| `pipeline` | `Pipeline` model | The pipeline after the change. When archived, `archived_at` is set |
| `old_data` | array | The changed columns' values before the change, raw from the database |
| `context` | array | `changed_fields` lists the columns written |

To react only to archiving:

```php
add_action('fluent_pipeline/pipeline_updated', function (array $payload) {
    if (in_array('archived_at', $payload['context']['changed_fields'], true)) {
        // the pipeline was archived
    }
});
```

**Source:** `app/Services/PipelineService.php` (`update()`, `archive()`)

---

### `fluent_pipeline/pipeline_access_changed`

Fires when a pipeline's visibility or access list is replaced and something actually changed.

| Key | Type | |
|---|---|---|
| `pipeline_id` | int | The pipeline |
| `visibility` | string | The new visibility: `everyone`, `members` or `owner_only` |
| `added_user_ids` | int[] | Users given access |
| `removed_user_ids` | int[] | Users who lost access |
| `context` | array | `changed_fields` is empty |

A role change for an existing member (`member` to `viewer`) fires this hook with both lists empty.

**Source:** `app/Services/PipelineService.php` (`updateAccess()`)

## Stages

### `fluent_pipeline/stage_created`

Fires when a stage is created, including each default stage of a new pipeline.

| Key | Type | |
|---|---|---|
| `stage` | `Stage` model | The new stage |
| `context` | array | `changed_fields` lists every column written |

**Source:** `app/Services/StageService.php` (`create()`)

---

### `fluent_pipeline/stage_updated`

Fires when a stage is updated, when stages are reordered (once per stage in the pipeline), and when a stage is archived. An update that sends no fields does not fire it; one that sends a field with its current value does.

| Key | Type | |
|---|---|---|
| `stage` | `Stage` model | The stage after the change |
| `old_data` | array | The changed columns' values before the change, raw from the database |
| `context` | array | `changed_fields`: the columns written. A reorder writes `position` and `updated_at`; an archive writes `archived_at` and `updated_at` |

When a stage is archived, its deals are moved to the destination stage first, and each move fires that deal's own events.

**Source:** `app/Services/StageService.php` (`update()`, `reorder()`, `archive()`)
