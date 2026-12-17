---
title: Deal Tables
description: "Columns of fpl_deals, fpl_stage_transitions, fpl_deal_items and fpl_deal_contacts."
pageClass: db-schema-page
---

# Deal Tables

<Badge type="tip" vertical="top" text="Fluent Pipeline" />

A deal sits in one stage of one pipeline. Every stage change is appended to `fpl_stage_transitions`; line items and the people on the deal have tables of their own.

<ZoomBox>

```mermaid
erDiagram
    direction LR
    fpl_pipelines ||--o{ fpl_deals : "pipeline_id"
    fpl_stages ||--o{ fpl_deals : "stage_id"
    fpl_deals ||--o{ fpl_stage_transitions : "deal_id"
    fpl_deals ||--o{ fpl_deal_items : "deal_id"
    fpl_deals ||--o{ fpl_deal_contacts : "deal_id"
    fpl_contacts ||--o{ fpl_deal_contacts : "contact_id"
    fpl_contacts ||--o{ fpl_deals : "contact_id"
    fpl_lost_reasons ||--o{ fpl_deals : "lost_reason_id"
```

</ZoomBox>

### fpl_deals

Several columns are **maintained** by the plugin and recalculated on every write: `status`, `base_value`, `weighted_base_value`, `rotting_at`, `last_activity_at`, `next_activity_at`. Read them freely; never write them.

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | NO | — | auto_increment |
| `title` | varchar(192) | NO | — | |
| `pipeline_id` | bigint unsigned | NO | — | → `fpl_pipelines.id` |
| `stage_id` | bigint unsigned | NO | — | → `fpl_stages.id` |
| `status` | enum(`open`,`won`,`lost`) | NO | `open` | The stage's type |
| `value` | bigint | NO | 0 | Minor units of `currency` |
| `value_source` | enum(`manual`,`items`,`commerce`) | NO | `manual` | `items`: `value` is the sum of the live line items |
| `currency` | char(3) | NO | — | The pipeline's currency |
| `exchange_rate` | decimal(20,10) | NO | 1 | Always 1: nothing is converted |
| `base_value` | bigint | NO | 0 | Equal to `value`. Totals and reports sum this |
| `probability` | decimal(5,2) | YES | NULL | NULL inherits the stage's probability; `0.00` is a deliberate zero |
| `weighted_base_value` | bigint | NO | 0 | `base_value` × effective probability |
| `recurring_value` | bigint | YES | NULL | Minor units |
| `recurring_interval` | varchar(20) | YES | NULL | |
| `expected_close_date` | date | YES | NULL | Calendar date in the site's time zone |
| `owner_id` | bigint unsigned | YES | NULL | WordPress user id |
| `contact_id` | bigint unsigned | YES | NULL | The primary contact, → `fpl_contacts.id` |
| `organization_id` | bigint unsigned | YES | NULL | → `fpl_organizations.id` |
| `source` | varchar(60) | YES | NULL | Such as `fluent_forms` |
| `source_id` | varchar(191) | YES | NULL | |
| `source_url` | text | YES | NULL | |
| `utm_source` … `utm_content` | varchar(191) | YES | NULL | Five columns. First touch: never overwritten once set |
| `country` | char(2) | YES | NULL | ISO 3166-1 alpha-2 |
| `ip_address` | varchar(45) | YES | NULL | Only when IP capture is on; anonymised with `wp_privacy_anonymize_ip()` |
| `stage_entered_at` | datetime | YES | NULL | |
| `rotting_at` | datetime | YES | NULL | Latest of `stage_entered_at` and `last_activity_at`, plus the stage's `rotting_days`, or the pipeline's `default_rotting_days` when the stage has none. NULL for closed deals and stages that never rot |
| `last_activity_at` | datetime | YES | NULL | |
| `next_activity_at` | datetime | YES | NULL | |
| `won_at` | datetime | YES | NULL | |
| `lost_at` | datetime | YES | NULL | |
| `lost_reason_id` | bigint unsigned | YES | NULL | → `fpl_lost_reasons.id` |
| `lost_reason_note` | text | YES | NULL | |
| `position` | decimal(20,10) | NO | 0 | Card order within the stage. May be negative |
| `lock_version` | int unsigned | NO | 0 | Goes up by one on every write |
| `is_sample` | tinyint(1) | NO | 0 | |
| `archived_at` | datetime | YES | NULL | |
| `created_by` | bigint unsigned | YES | NULL | WordPress user id |
| `created_at` | datetime | YES | NULL | |
| `updated_at` | datetime | YES | NULL | |

**Indexes:** primary `id`; `idx_board (stage_id, archived_at, position, id)`; `idx_rotting (pipeline_id, status, rotting_at, id)`; `idx_rotting_job (status, rotting_at, id)`; `idx_no_next (pipeline_id, status, next_activity_at, id)`; `idx_forecast (pipeline_id, status, expected_close_date, id)`; `idx_owner (owner_id, status, archived_at, expected_close_date, id)`; `idx_contact (contact_id, status, archived_at, created_at, id)`; `idx_organization (organization_id, archived_at, status, id)`; `idx_source (source, source_id)`; `idx_source_date (source, created_at)`.

### fpl_stage_transitions

One row per stage change, including the deal's creation. Append-only: rows are never updated.

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | NO | — | auto_increment |
| `deal_id` | bigint unsigned | NO | — | → `fpl_deals.id` |
| `pipeline_id` | bigint unsigned | NO | — | |
| `from_stage_id` | bigint unsigned | YES | NULL | NULL for the creation row |
| `to_stage_id` | bigint unsigned | NO | — | |
| `from_status` | enum(`open`,`won`,`lost`) | YES | NULL | |
| `to_status` | enum(`open`,`won`,`lost`) | NO | — | |
| `duration_seconds` | bigint unsigned | YES | NULL | Time spent in the previous stage |
| `base_value_at` | bigint | NO | 0 | `base_value` after the move |
| `is_forward` | tinyint(1) | NO | 1 | `0` for a move to an earlier stage and for a reopen |
| `user_id` | bigint unsigned | YES | NULL | Who moved it |
| `trigger_type` | varchar(40) | NO | `manual` | `manual`, `automation`, `import`, `payment` or `api` |
| `created_at` | datetime | NO | — | |

**Indexes:** primary `id`; `idx_deal_created (deal_id, created_at)`; `idx_pipeline_created (pipeline_id, created_at)`; `idx_to_stage_created (to_stage_id, created_at)`; `idx_pipeline_from_stage (pipeline_id, from_stage_id, created_at)`.

### fpl_deal_items

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | NO | — | auto_increment |
| `deal_id` | bigint unsigned | NO | — | → `fpl_deals.id` |
| `provider` | varchar(40) | NO | `manual` | |
| `product_id` | bigint unsigned | YES | NULL | |
| `variation_id` | bigint unsigned | YES | NULL | |
| `title` | varchar(255) | NO | — | |
| `quantity` | decimal(12,4) | NO | 1 | |
| `unit_price` | bigint | NO | 0 | Minor units |
| `list_price` | bigint | YES | NULL | Minor units. Not used in `line_total` |
| `discount_amount` | bigint | NO | 0 | Minor units, for the whole line |
| `tax_amount` | bigint | NO | 0 | Minor units, added on top |
| `line_total` | bigint | NO | 0 | quantity × unit_price − discount + tax |
| `is_recurring` | tinyint(1) | NO | 0 | |
| `billing_interval` | varchar(20) | YES | NULL | `month` or `year` |
| `position` | decimal(20,10) | NO | 0 | Order within the deal |
| `meta` | longtext | YES | NULL | JSON |
| `is_sample` | tinyint(1) | NO | 0 | |
| `archived_at` | datetime | YES | NULL | A removed line |
| `created_at` | datetime | YES | NULL | |
| `updated_at` | datetime | YES | NULL | |

**Indexes:** primary `id`; `idx_deal_position (deal_id, position)`.

### fpl_deal_contacts

The people on a deal. The primary contact also has a row here: one is created with `role` NULL when the contact was not already on the deal, and an existing row keeps its role. `fpl_deals.contact_id` says which one is primary.

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | NO | — | auto_increment |
| `deal_id` | bigint unsigned | NO | — | → `fpl_deals.id` |
| `contact_id` | bigint unsigned | NO | — | → `fpl_contacts.id` |
| `role` | varchar(60) | YES | NULL | `decision_maker`, `influencer`, `champion`, `blocker`, `other` |
| `archived_at` | datetime | YES | NULL | Removed from the deal |
| `created_at` | datetime | YES | NULL | |

**Indexes:** primary `id`; unique `uk_deal_contact (deal_id, contact_id)`; `idx_contact (contact_id)`.
