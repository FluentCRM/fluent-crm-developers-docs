---
title: Activity Hooks
description: "Action hooks Fluent Pipeline fires when activities, notes, files and emails are created, changed, completed, deleted or become overdue."
---

# Activity Hooks

<Badge type="tip" vertical="top" text="Fluent Pipeline" />

These actions fire as activities change: tasks, calls, meetings, notes, uploaded files and emails sent from a deal. Each passes one keyed array; the shared `context` block is described in [Hooks](/fluent-pipeline/hooks/#the-context-block).

## The `activity` payload

Except in `activity_overdue`, `activity` is a plain array in the shape the REST API returns from a write: the [Activity object](/fluent-pipeline/rest-api/operations/activities/get-activity), plus

| Key | Type | |
|---|---|---|
| `deal` | array\|null | The deal after the change, or `null` when the activity is on a contact or organization |
| `affected_deals` | array | Every deal whose activity dates were recalculated |

## Deal hooks fire too

An activity on a deal changes the deal's `last_activity_at`, `next_activity_at` and `rotting_at`. When one of them changes, the deal's `lock_version` goes up and [`fluent_pipeline/deal_updated`](/fluent-pipeline/hooks/actions/deals#fluent-pipeline-deal-updated) fires as well, **before** the activity hooks of the same request.

### `fluent_pipeline/activity_created`

Fires when an activity is created, including uploaded files and emails sent from a deal.

| Key | Type | |
|---|---|---|
| `activity` | array | The new activity |
| `context` | array | `changed_fields` lists every column written |

Something logged as already done also fires [`activity_completed`](#fluent-pipeline-activity-completed) right after.

**Source:** `app/Services/ActivityService.php`

---

### `fluent_pipeline/activity_updated`

Fires when an activity changes. A write that changes nothing fires nothing.

| Key | Type | |
|---|---|---|
| `activity` | array | The activity after the change |
| `context` | array | `changed_fields` lists the changed columns |

**Source:** `app/Services/ActivityService.php`

---

### `fluent_pipeline/activity_completed`

Fires when an activity becomes done: created as done (a logged call, a note, a file, a sent email), or moved from open to done by an edit or by [Complete Activity](/fluent-pipeline/rest-api/operations/activities/complete-activity). It does not fire again for an activity that was already done.

| Key | Type | |
|---|---|---|
| `activity` | array | The completed activity |
| `user_id` | int\|null | The user who completed it |
| `context` | array | |

```php
add_action('fluent_pipeline/activity_completed', function (array $payload) {
    $activity = $payload['activity'];

    if ($activity['type'] === 'meeting' && $activity['outcome'] === 'no_show') {
        // e.g. tag the contact in FluentCRM
    }
});
```

**Source:** `app/Services/ActivityService.php`

---

### `fluent_pipeline/activity_deleted`

Fires when an activity is deleted. It is archived, not erased.

| Key | Type | |
|---|---|---|
| `activity` | array | The activity, with `archived_at` set |
| `context` | array | `changed_fields` is `['archived_at']` |

**Source:** `app/Services/ActivityService.php`

---

### `fluent_pipeline/activity_overdue`

Fires from the daily scheduled check for each open activity whose `due_at` has passed: on deals, contacts and organizations, assigned or not. It fires once per due time; moving `due_at` lets it fire again. `context.source` is `automation` and `actor_user_id` is `null`.

| Key | Type | |
|---|---|---|
| `activity` | `ActivityNotificationPayload` | Read-only; read it as `$activity->title` or `$activity->toArray()` |
| `context` | array | |

Unlike the other hooks, `activity` here is the raw database row: `id`, `object_id`, `duration_minutes`, `assigned_to` and `created_by` are integers; `due_at`, `completed_at`, `archived_at`, `created_at` and `updated_at` are RFC 3339; `is_system` and `is_sample` are booleans; every other column is the raw database string (`contact_id`, `due_has_time` and `remind_at` included). It has no `deal`, `details`, `description_html` or `due_date`.

**Source:** `app/Hooks/Handlers/NotificationHandler.php`
