---
title: Activity Tables
description: "Columns of fpl_activities and fpl_files."
pageClass: db-schema-page
---

# Activity Tables

<Badge type="tip" vertical="top" text="Fluent Pipeline" />

Every entry in a deal's history is a row in `fpl_activities`: tasks, calls, meetings, notes, sent emails, uploaded files, and the system entries the plugin writes for stage changes. An uploaded file also has a row in `fpl_files`.

<ZoomBox>

```mermaid
erDiagram
    direction LR
    fpl_deals ||--o{ fpl_activities : "object_id (deal)"
    fpl_contacts ||--o{ fpl_activities : "object_id (contact)"
    fpl_organizations ||--o{ fpl_activities : "object_id (organization)"
    fpl_activities ||--o| fpl_files : "activity_id"
    fpl_deals ||--o{ fpl_files : "deal_id"
```

</ZoomBox>

### fpl_activities

`object_type` and `object_id` together say what the activity is on.

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | NO | — | auto_increment |
| `object_type` | varchar(40) | NO | — | `deal`, `contact` or `organization` |
| `object_id` | bigint unsigned | NO | — | → `fpl_deals.id`, `fpl_contacts.id` or `fpl_organizations.id` |
| `type` | varchar(40) | NO | — | `task`, `call`, `meeting`, `email`, `note`, `file` or `system` |
| `title` | varchar(255) | NO | — | |
| `description` | longtext | YES | NULL | Note and email HTML; JSON for system entries |
| `due_at` | datetime | YES | NULL | UTC. An all-day item stores 23:59:59 of its day in the site's time zone |
| `completed_at` | datetime | YES | NULL | NULL while open |
| `duration_minutes` | smallint unsigned | YES | NULL | |
| `outcome` | varchar(40) | YES | NULL | |
| `assigned_to` | bigint unsigned | YES | NULL | WordPress user id |
| `due_has_time` | tinyint(1) | NO | 0 | `0`: an all-day item |
| `remind_at` | datetime | YES | NULL | |
| `reminded_at` | datetime | YES | NULL | Set when the reminder is sent, so it goes once |
| `pinned_at` | datetime | YES | NULL | Notes only |
| `priority` | varchar(10) | YES | NULL | `low`, `medium` or `high` |
| `contact_id` | bigint unsigned | YES | NULL | → `fpl_contacts.id` |
| `location` | varchar(255) | YES | NULL | |
| `video_url` | varchar(500) | YES | NULL | |
| `is_system` | tinyint(1) | NO | 0 | Written by the plugin |
| `source` | varchar(60) | YES | NULL | Such as `manual` or `automation` |
| `source_id` | varchar(191) | YES | NULL | |
| `is_sample` | tinyint(1) | NO | 0 | |
| `created_by` | bigint unsigned | YES | NULL | WordPress user id |
| `archived_at` | datetime | YES | NULL | A deleted activity |
| `created_at` | datetime | YES | NULL | |
| `updated_at` | datetime | YES | NULL | |

**Indexes:** primary `id`; `idx_object (object_type, object_id, created_at)`; `idx_next_activity (object_type, object_id, completed_at, due_at, id)`; `idx_assignee (assigned_to, completed_at, due_at)`; `idx_due (due_at)`; `idx_reminder (reminded_at, remind_at)`.

### fpl_files

One row per uploaded file; the file itself is on disk, outside public reach.

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | NO | — | auto_increment |
| `activity_id` | bigint unsigned | NO | — | → `fpl_activities.id` |
| `deal_id` | bigint unsigned | NO | — | → `fpl_deals.id` |
| `stored_name` | char(32) | NO | — | Random name on disk, no extension |
| `original_name` | varchar(255) | NO | — | |
| `mime_type` | varchar(100) | NO | — | |
| `size` | bigint unsigned | NO | 0 | Bytes |
| `created_by` | bigint unsigned | YES | NULL | |
| `created_at` | datetime | YES | NULL | |

**Indexes:** primary `id`; unique `uk_activity (activity_id)`; `idx_deal (deal_id)`.

Files are stored in `wp-content/uploads/fluent-pipeline/files/`. The folder name can be changed with the `fluent_pipeline/upload_folder_name` filter.
