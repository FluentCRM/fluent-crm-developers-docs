---
title: Pipelines & Stages Tables
description: "Columns of fpl_pipelines, fpl_stages, fpl_pipeline_users and fpl_lost_reasons."
pageClass: db-schema-page
---

# Pipelines & Stages Tables

<Badge type="tip" vertical="top" text="Fluent Pipeline" />

A pipeline is an ordered set of stages. Each deal sits in one stage of one pipeline. Who may use a pipeline is set by its `visibility` and, for `members`, by its rows in `fpl_pipeline_users`.

<ZoomBox>

```mermaid
erDiagram
    direction LR
    fpl_pipelines ||--o{ fpl_stages : "pipeline_id"
    fpl_pipelines ||--o{ fpl_pipeline_users : "pipeline_id"
    fpl_pipelines ||--o{ fpl_deals : "pipeline_id"
    fpl_stages ||--o{ fpl_deals : "stage_id"
    fpl_lost_reasons ||--o{ fpl_deals : "lost_reason_id"
```

</ZoomBox>

### fpl_pipelines

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | NO | — | auto_increment |
| `title` | varchar(192) | NO | — | |
| `slug` | varchar(191) | NO | — | Unique |
| `description` | text | YES | NULL | |
| `currency` | char(3) | NO | `USD` | ISO 4217. Fixed once the pipeline has a deal |
| `position` | decimal(20,10) | NO | 0 | Sort key |
| `is_default` | tinyint(1) | NO | 0 | Exactly one active pipeline is `1` |
| `visibility` | enum(`everyone`,`members`,`owner_only`) | NO | `everyone` | `owner_only`: only `created_by` may use it. Users with `fpl_manage_settings` see every pipeline |
| `default_rotting_days` | smallint unsigned | YES | NULL | Used by stages whose `rotting_days` is NULL. NULL or 0: never rots |
| `settings` | longtext | YES | NULL | JSON object |
| `is_sample` | tinyint(1) | NO | 0 | Part of the sample data |
| `created_by` | bigint unsigned | YES | NULL | WordPress user id |
| `archived_at` | datetime | YES | NULL | |
| `created_at` | datetime | YES | NULL | |
| `updated_at` | datetime | YES | NULL | |

**Indexes:** primary `id`; unique `uk_slug (slug)`; `idx_position (position)`.

### fpl_stages

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | NO | — | auto_increment |
| `pipeline_id` | bigint unsigned | NO | — | → `fpl_pipelines.id` |
| `title` | varchar(192) | NO | — | |
| `slug` | varchar(191) | NO | — | Unique within the pipeline |
| `type` | enum(`open`,`won`,`lost`) | NO | `open` | Fixed once the stage has held a deal. Every pipeline keeps at least one active stage of each type |
| `probability` | decimal(5,2) | NO | 0.00 | Inherited by deals whose own `probability` is NULL |
| `rotting_days` | smallint unsigned | YES | NULL | NULL: use the pipeline's `default_rotting_days`. 0: never rots |
| `color` | varchar(20) | YES | NULL | |
| `position` | decimal(20,10) | NO | 0 | Sort key within the pipeline |
| `settings` | longtext | YES | NULL | JSON object |
| `archived_at` | datetime | YES | NULL | An archived stage holds no deals |
| `created_at` | datetime | YES | NULL | |
| `updated_at` | datetime | YES | NULL | |

**Indexes:** primary `id`; unique `uk_pipeline_slug (pipeline_id, slug)`; `idx_pipeline_position (pipeline_id, position)`.

### fpl_pipeline_users

The access list of a pipeline whose `visibility` is `members`.

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | NO | — | auto_increment |
| `pipeline_id` | bigint unsigned | NO | — | → `fpl_pipelines.id` |
| `user_id` | bigint unsigned | NO | — | WordPress user id |
| `role` | enum(`admin`,`member`,`viewer`) | NO | `member` | `member` may edit deals; `viewer` may only look. The API writes only `member` and `viewer` |
| `created_at` | datetime | YES | NULL | |
| `updated_at` | datetime | YES | NULL | |

**Indexes:** primary `id`; unique `uk_pipeline_user (pipeline_id, user_id)`; `idx_user (user_id)`.

### fpl_lost_reasons

The reasons offered when a deal is marked lost. Shared by every pipeline.

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | NO | — | auto_increment |
| `title` | varchar(192) | NO | — | |
| `slug` | varchar(191) | NO | — | Unique |
| `position` | decimal(20,10) | NO | 0 | Sort key |
| `is_active` | tinyint(1) | NO | 1 | `0` once archived. Deals keep an archived reason |
| `created_at` | datetime | YES | NULL | |
| `updated_at` | datetime | YES | NULL | |

**Indexes:** primary `id`; unique `uk_slug (slug)`; `idx_active_position (is_active, position, id)`.

The two lost-reason rules are not columns: they are stored in `fpl_meta` (`object_type` `global`, keys `lost_reason_required` and `lost_reason_other`). Read them with [Get Lost Reason Settings](/fluent-pipeline/rest-api/operations/lost-reasons/get-lost-reason-settings).
