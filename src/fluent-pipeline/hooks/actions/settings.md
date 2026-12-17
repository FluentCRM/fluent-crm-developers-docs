---
title: Team Access & Import Hooks
description: "Action hooks Fluent Pipeline fires when someone is given, changed or removed from team access, and when a CSV import finishes."
---

# Team Access & Import Hooks

<Badge type="tip" vertical="top" text="Fluent Pipeline" />

Each passes one keyed array; the shared `context` block is described in [Hooks](/fluent-pipeline/hooks/#the-context-block). Access hooks fire for changes made in **Settings → Team** or through the [Team Access](/fluent-pipeline/rest-api/operations/access/list-members) endpoints. WordPress administrators always have access, so they never appear in these hooks.

### `fluent_pipeline/access_granted`

Fires when someone is given access.

| Key | Type | |
|---|---|---|
| `user_id` | int | The WordPress user |
| `role` | string | `admin`, `manager`, `rep` or `viewer` |
| `sees` | string | `own` or `all` |
| `context` | array | |

**Source:** `app/Services/Access/TeamAccessService.php`

---

### `fluent_pipeline/access_updated`

Fires on every update to someone's access, even when nothing changed. Compare with your own copy if you only want real changes. Same keys as [`access_granted`](#fluent-pipeline-access-granted).

**Source:** `app/Services/Access/TeamAccessService.php`

---

### `fluent_pipeline/access_revoked`

Fires when someone's access is removed, after their open deals were handed over (if asked) and their capabilities removed. Their WordPress account is untouched. Deleting a WordPress user does not fire it.

| Key | Type | |
|---|---|---|
| `user_id` | int | The WordPress user |
| `reassigned_to` | int\|null | Who got their open deals, or `null` |
| `reassigned_deals` | int | How many deals moved |
| `context` | array | |

```php
add_action('fluent_pipeline/access_revoked', function (array $payload) {
    if ($payload['reassigned_deals'] > 0) {
        // e.g. tell the new owner which deals they inherited
    }
});
```

**Source:** `app/Services/Access/TeamAccessService.php`

---

### `fluent_pipeline/import_completed`

Fires once when a CSV import from **Import** finishes its last page. Pipedrive imports do not fire it.

| Key | Type | |
|---|---|---|
| `import` | string | The import's file reference |
| `pipeline_id` | int | The pipeline the deals went to |
| `row_count` | int | Rows processed |
| `context` | array | `source` is `import`; `source_id` is the file reference |

Each imported deal also fires the usual [deal hooks](/fluent-pipeline/hooks/actions/deals) with `context.source` `import`.

**Source:** `app/Services/Importer/CsvImporter.php`
