---
title: Report & Notification Tables
description: "Columns of fpl_snapshots, fpl_notifications and fpl_notification_state."
pageClass: db-schema-page
---

# Report & Notification Tables

<Badge type="tip" vertical="top" text="Fluent Pipeline" />

Most reports are worked out from `fpl_deals` and `fpl_stage_transitions` when they are asked for. The `trend` report needs to know what the pipeline looked like on past days, so a daily job writes one row per pipeline, stage and owner to `fpl_snapshots`. The bell and notification emails use the other two tables.

### fpl_snapshots

One row per pipeline, stage and owner per business day, written by the daily `fluent_pipeline/jobs_daily_snapshot` job. Groups with nothing in them are skipped. Money is in minor units of the pipeline's currency.

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | NO | — | auto_increment |
| `pipeline_id` | bigint unsigned | NO | — | → `fpl_pipelines.id` |
| `stage_id` | bigint unsigned | NO | 0 | → `fpl_stages.id` |
| `owner_id` | bigint unsigned | NO | 0 | WordPress user; `0` for unowned deals |
| `snapshot_date` | date | NO | — | Business day, in the site's time zone |
| `open_count` | int unsigned | NO | 0 | |
| `open_base_value` | bigint | NO | 0 | |
| `weighted_base_value` | bigint | NO | 0 | |
| `won_count` | int unsigned | NO | 0 | |
| `won_base_value` | bigint | NO | 0 | |
| `lost_count` | int unsigned | NO | 0 | |
| `lost_base_value` | bigint | NO | 0 | |
| `created_at` | datetime | YES | NULL | |

**Indexes:** primary `id`; unique `uk_snapshot (pipeline_id, stage_id, owner_id, snapshot_date)`; `idx_date (snapshot_date)`.

### fpl_notifications

One row per notification sent to a user. Rows older than 90 days are deleted.

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | NO | — | auto_increment |
| `user_id` | bigint unsigned | NO | — | The recipient |
| `type` | varchar(40) | NO | — | Such as `deal_assigned`; see [notification types](/fluent-pipeline/rest-api/operations/me/get-my-notification-settings) |
| `deal_id` | bigint unsigned | YES | NULL | → `fpl_deals.id` |
| `actor_id` | bigint unsigned | YES | NULL | The user who caused it |
| `payload` | longtext | YES | NULL | JSON: what the sentence needs, such as `deal_title` and `actor_name` |
| `read_at` | datetime | YES | NULL | |
| `in_app` | tinyint(1) | NO | 1 | Shown in the bell; an email-only notice is stored with `0` |
| `email_mode` | varchar(10) | NO | `off` | `now`, `digest` or `off` |
| `emailed_at` | datetime | YES | NULL | When the email went out, right away or in a digest |
| `created_at` | datetime | NO | — | |

**Indexes:** primary `id`; `idx_user_read (user_id, read_at)`; `idx_user_created (user_id, created_at)`; `idx_digest (email_mode, emailed_at)`; `idx_created (created_at)`.

### fpl_notification_state

Makes sure the daily check fires each "deal stalled", "close date passed" and "activity overdue" event once. A row records that an event fired for an object at a given value; when that value changes, such as a new due date, the event can fire again.

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | NO | — | auto_increment |
| `object_type` | varchar(40) | NO | — | `deal` or `activity` |
| `object_id` | bigint unsigned | NO | — | |
| `event_key` | varchar(60) | NO | — | Which check |
| `episode_key` | varchar(191) | NO | — | The value it fired for: `rotting_at`, `expected_close_date` or `due_at` |
| `fired_at` | datetime | NO | — | |

**Indexes:** primary `id`; unique `uk_episode (object_type, object_id, event_key, episode_key)`.
