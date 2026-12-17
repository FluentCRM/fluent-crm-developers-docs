---
title: Deal Hooks
description: "Action hooks Fluent Pipeline fires when a deal is created, changed, moved, won, lost, reopened, archived, goes stale or passes its close date."
---

# Deal Hooks

<Badge type="tip" vertical="top" text="Fluent Pipeline" />

These actions fire as a deal changes. Each passes one keyed array; the shared `context` block is described in [Hooks](/fluent-pipeline/hooks/#the-context-block).

## The `deal` payload

`deal` is a read-only `FluentPipeline\App\Services\DealPayload`: the deal row as it was when the change committed. Read it as an array or as properties:

```php
$deal['title'];      // or $deal->title
$deal['value'];      // int, minor units of $deal['currency']
$deal['contact'];    // primary contact array, or null
```

It holds every column of the deal, typed as in the [REST Deal object](/fluent-pipeline/rest-api/operations/deals/get-deal): ids and money are integers, instants are RFC 3339 UTC strings, `probability`, `exchange_rate` and `position` are decimal strings. It also always has `crm_contact_id` (the FluentCRM subscriber id or `null`) and `contact` (`id`, `crm_contact_id`, `email`, `first_name`, `last_name`, `organization_id`, or `null`).

Writing to it throws a `LogicException`. Change a deal through the [REST API](/fluent-pipeline/rest-api/) instead.

## Order

One write can fire several hooks. They fire in this order: `deal_created`, then `deal_updated`, then the specific ones (`deal_value_changed`, `deal_owner_changed`, `deal_stage_changed`, `deal_items_changed`), then the outcome (`deal_won`, `deal_lost`, `deal_reopened`, `deal_archived`). A listener on `deal_won` can rely on the others for that write having run.

## Lifecycle

### `fluent_pipeline/deal_created`

Fires when a deal is created, from any source: the admin, the REST API, a form, an import. A Pipedrive import fires no Fluent Pipeline hooks at all unless **Run automations and webhooks for imported deals** is ticked for that import (it is off by default).

| Key | Type | |
|---|---|---|
| `deal` | `DealPayload` | The new deal |
| `context` | array | `changed_fields` lists every column written |

A deal created straight into a won or lost stage (an import) also fires `deal_won` or `deal_lost`.

**Source:** `app/Services/DealMutationService.php` (`insert()`)

---

### `fluent_pipeline/deal_updated`

Fires on every change to a deal, alongside any of the specific hooks below. A write that changes nothing fires nothing.

| Key | Type | |
|---|---|---|
| `deal` | `DealPayload` | The deal after the change |
| `old_data` | array | The changed columns' values before the change, raw from the database |
| `context` | array | `changed_fields` lists the columns written |

**Source:** `app/Services/DealMutationService.php`

---

### `fluent_pipeline/deal_archived`

Fires when a deal is archived.

| Key | Type | |
|---|---|---|
| `deal` | `DealPayload` | The deal, with `archived_at` set |
| `context` | array | |

**Source:** `app/Services/DealMutationService.php`

## Changes

### `fluent_pipeline/deal_stage_changed`

Fires when a deal moves to another stage, including into or out of a won or lost stage, and when stage archiving moves it.

| Key | Type | |
|---|---|---|
| `deal` | `DealPayload` | The deal after the move |
| `from_stage` | `Stage` model | The stage it left |
| `to_stage` | `Stage` model | The stage it entered |
| `user_id` | int\|null | The user who moved it; `null` for system work |
| `context` | array | |

```php
add_action('fluent_pipeline/deal_stage_changed', function (array $payload) {
    if ($payload['to_stage']->slug === 'proposal-sent') {
        // e.g. start a follow-up sequence
    }
});
```

**Source:** `app/Services/DealMutationService.php`

---

### `fluent_pipeline/deal_value_changed`

Fires when a deal's value changes, typed in or recalculated from its line items.

| Key | Type | |
|---|---|---|
| `deal` | `DealPayload` | The deal after the change |
| `old_value` | int | Previous value, minor units |
| `new_value` | int | New value, minor units |
| `context` | array | |

**Source:** `app/Services/DealMutationService.php`

---

### `fluent_pipeline/deal_owner_changed`

Fires when a deal is given to another owner.

| Key | Type | |
|---|---|---|
| `deal` | `DealPayload` | The deal after the change |
| `old_owner_id` | int\|null | Previous owner's user id |
| `new_owner_id` | int\|null | New owner's user id |
| `context` | array | |

**Source:** `app/Services/DealMutationService.php`

---

### `fluent_pipeline/deal_items_changed`

Fires when a deal's line items change.

| Key | Type | |
|---|---|---|
| `deal` | `DealPayload` | The deal after the change |
| `item` | array\|null | The item as the REST API returns it, including its `deal` key; `null` for a reorder |
| `change` | string | `created`, `updated`, `archived`, `restored` or `reordered` |
| `context` | array | |

When the deal's value follows its items (`value_source` is `items`), a change that alters the total also fires `deal_updated` and `deal_value_changed`. Adding the first item to a deal with a typed-in value switches it to `items`.

**Source:** `app/Services/DealItemService.php`

## Outcome

### `fluent_pipeline/deal_won`

Fires when a deal's status becomes `won`, however it got there: the Win action, a drag onto a won stage, an edit of `stage_id`.

| Key | Type | |
|---|---|---|
| `deal` | `DealPayload` | The won deal; `won_at` is set |
| `user_id` | int\|null | The user who won it |
| `context` | array | |

**Source:** `app/Services/DealMutationService.php`

---

### `fluent_pipeline/deal_lost`

Fires when a deal's status becomes `lost`.

| Key | Type | |
|---|---|---|
| `deal` | `DealPayload` | The lost deal; `lost_at` is set |
| `reason` | `LostReason` model\|null | The reason chosen, or `null` when none was given |
| `user_id` | int\|null | The user who lost it |
| `context` | array | |

**Source:** `app/Services/DealMutationService.php`

---

### `fluent_pipeline/deal_reopened`

Fires when a won or lost deal goes back to an open stage.

| Key | Type | |
|---|---|---|
| `deal` | `DealPayload` | The reopened deal |
| `user_id` | int\|null | The user who reopened it |
| `context` | array | |

**Source:** `app/Services/DealMutationService.php`

## Daily checks

A daily scheduled job looks for open deals that need attention. Each hook fires **once per episode**: once when a deal starts rotting (until activity resets `rotting_at`), once per expected close date that passes. `context.source` is `automation`, `context.source_id` is `daily_notification_sweep`, and `actor_user_id` is `null`.

### `fluent_pipeline/deal_stalled`

Fires when an open deal is past its `rotting_at`: no activity for the stage's rotting threshold.

| Key | Type | |
|---|---|---|
| `deal` | `DealPayload` | The rotting deal |
| `days_rotting` | int | Whole days since `rotting_at` |
| `context` | array | |

**Source:** `app/Hooks/Handlers/NotificationHandler.php`

---

### `fluent_pipeline/deal_close_date_passed`

Fires when an open deal's `expected_close_date` is before today in the site's time zone.

| Key | Type | |
|---|---|---|
| `deal` | `DealPayload` | The overdue deal |
| `context` | array | |

**Source:** `app/Hooks/Handlers/NotificationHandler.php`
