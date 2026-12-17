---
title: Settings, Access & Integration Tables
description: "Columns of fpl_meta, fpl_team_access, fpl_custom_fields, fpl_custom_field_values, fpl_inbound_hooks, fpl_relations, fpl_event_receipts, fpl_import_runs and fpl_payment_requests."
pageClass: db-schema-page
---

# Settings, Access & Integration Tables

<Badge type="tip" vertical="top" text="Fluent Pipeline" />

Fluent Pipeline keeps its settings in its own `fpl_meta` table, not in `wp_options`.

### fpl_meta

A key/value store. Workspace settings use `object_type` `global` and `object_id` 0; per-user values use `user` and the user id.

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | NO | — | auto_increment |
| `object_type` | varchar(40) | NO | — | Such as `global`, `user`, `report_cache` |
| `object_id` | bigint unsigned | NO | 0 | |
| `meta_key` | varchar(191) | NO | — | |
| `meta_value` | longtext | YES | NULL | Usually JSON |
| `created_at` | datetime | YES | NULL | |
| `updated_at` | datetime | YES | NULL | |

**Indexes:** primary `id`; unique `uk_object_key (object_type, object_id, meta_key)`.

Keys you may meet: `global` `default_owner_id`, `capture_ip`, `base_currency`, `notification_defaults`, `report_generation`; `user` `preferences`, `last_seen`, `digest_sent_on`; and `report_cache` rows, cached report results.

### fpl_team_access

One row per person given access. WordPress administrators have access without a row.

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | NO | — | auto_increment |
| `user_id` | bigint unsigned | NO | — | WordPress user; unique |
| `access_role` | enum('admin','manager','rep','viewer') | NO | `viewer` | |
| `visibility` | enum('own','team','pipeline','all') | YES | NULL | `NULL`: the role's default. Only `own` and `all` are used today |
| `extra_caps` | text | YES | NULL | JSON list of capabilities added to the role |
| `editing_enabled` | tinyint(1) | NO | 0 | `0` for viewers |
| `granted_at` | datetime | YES | NULL | |
| `granted_by` | bigint unsigned | YES | NULL | |
| `updated_at` | datetime | YES | NULL | |

**Indexes:** primary `id`; unique `uk_user (user_id)`; `idx_editing (editing_enabled)`.

### fpl_custom_fields

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | NO | — | auto_increment |
| `pipeline_id` | bigint unsigned | NO | 0 | `0`: every pipeline |
| `object_type` | varchar(40) | NO | `deal` | `deal`, `contact` or `organization` |
| `field_key` | varchar(191) | NO | — | |
| `label` | varchar(192) | NO | — | |
| `type` | varchar(40) | NO | — | |
| `options` | longtext | YES | NULL | JSON list, for `select` and `multiselect` |
| `is_required` | tinyint(1) | NO | 0 | |
| `show_on_card` | tinyint(1) | NO | 0 | |
| `position` | decimal(20,10) | NO | 0 | |
| `settings` | longtext | YES | NULL | Not used yet |
| `archived_at` | datetime | YES | NULL | |
| `created_at` | datetime | YES | NULL | |
| `updated_at` | datetime | YES | NULL | |

**Indexes:** primary `id`; unique `uk_scope_key (pipeline_id, object_type, field_key)`.

### fpl_custom_field_values

One row per field per record. Only the column for the field's type is filled: `value_text` for text-like types (longer than 191 characters spills to `value_long`), `value_long` for `textarea`, `multiselect` (JSON) and `ai`, `value_number` for `number`, `value_money` for `money` (minor units of the deal's currency), `value_date` for `date`.

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | NO | — | auto_increment |
| `field_id` | bigint unsigned | NO | — | → `fpl_custom_fields.id` |
| `object_type` | varchar(40) | NO | — | |
| `object_id` | bigint unsigned | NO | — | |
| `value_text` | varchar(191) | YES | NULL | |
| `value_number` | decimal(19,4) | YES | NULL | |
| `value_money` | bigint | YES | NULL | |
| `value_date` | datetime | YES | NULL | |
| `value_long` | longtext | YES | NULL | |

**Indexes:** primary `id`; unique `uk_field_object (field_id, object_type, object_id)`; `idx_field_number (field_id, value_number)`; `idx_field_money (field_id, value_money)`; `idx_field_date (field_id, value_date)`; `idx_field_text (field_id, value_text)`; `idx_object (object_type, object_id)`.

### fpl_inbound_hooks

Incoming webhooks. The token itself is never stored in plain text.

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | NO | — | auto_increment |
| `title` | varchar(192) | NO | — | |
| `token_hash` | char(64) | NO | — | SHA-256 of the token; unique |
| `token_hint` | char(4) | NO | — | Last 4 characters, for display |
| `token_secret` | text | YES | NULL | The token, encrypted, so admins can copy the URL again |
| `pipeline_id` | bigint unsigned | NO | — | |
| `stage_id` | bigint unsigned | YES | NULL | `NULL`: the first stage |
| `owner_mode` | enum('user','round_robin','default') | NO | `default` | |
| `owner_id` | bigint unsigned | YES | NULL | For `user` |
| `pool` | text | YES | NULL | JSON user ids, for `round_robin` |
| `use_count` | int unsigned | NO | 0 | |
| `last_used_at` | datetime | YES | NULL | |
| `created_by` | bigint unsigned | YES | NULL | |
| `revoked_at` | datetime | YES | NULL | |
| `created_at` | datetime | YES | NULL | |
| `updated_at` | datetime | YES | NULL | |

**Indexes:** primary `id`; unique `uk_token (token_hash)`.

### fpl_relations

Links a deal to something in another system, such as the Fluent Forms entry that created it or the Pipedrive deal it was imported from.

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | NO | — | auto_increment |
| `deal_id` | bigint unsigned | NO | — | → `fpl_deals.id` |
| `provider` | varchar(40) | NO | — | Such as `fluent_forms`, `pipedrive` |
| `object_type` | varchar(40) | NO | — | Such as `entry`, `deal` |
| `object_id` | varchar(255) | NO | — | The other system's id, as given |
| `object_key` | char(64) | NO | `''` | SHA-256 of `object_id` as lowercase hex, so matching is exact and case-sensitive. The unique index is on this column, not on `object_id` |
| `relation` | varchar(40) | NO | — | Such as `source`, `imported_from` |
| `meta` | longtext | YES | NULL | JSON |
| `created_at` | datetime | YES | NULL | |

**Indexes:** primary `id`; unique `uk_relation_key (deal_id, provider, object_type, object_key)`; `idx_lookup_key (provider, object_type, object_key)`.

### fpl_event_receipts

Records events from other systems, such as a Fluent Forms submission, so each is handled once. It also holds Fluent Pipeline's own failed deal sweeps (`provider` `fluent_pipeline`, `event_name` `structural_sweep_failed`, `status` `failed`), kept for reconciliation.

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | NO | — | auto_increment |
| `provider` | varchar(40) | NO | — | |
| `event_name` | varchar(80) | NO | — | |
| `external_event_id` | varchar(255) | NO | — | As given |
| `external_event_key` | char(64) | NO | `''` | SHA-256 of `external_event_id` as lowercase hex, so matching is exact and case-sensitive |
| `object_type` | varchar(40) | YES | NULL | |
| `object_id` | varchar(255) | YES | NULL | |
| `deal_id` | bigint unsigned | YES | NULL | |
| `payload_hash` | char(64) | YES | NULL | |
| `status` | enum('pending','processed','failed') | NO | `pending` | |
| `attempts` | smallint unsigned | NO | 0 | |
| `occurred_at` | datetime | YES | NULL | |
| `processed_at` | datetime | YES | NULL | |
| `error` | text | YES | NULL | |

**Indexes:** primary `id`; unique `uk_event_key (provider, event_name, external_event_key)`; `idx_deal (deal_id)`.

### fpl_import_runs

Background Pipedrive imports.

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | NO | — | auto_increment |
| `source` | varchar(40) | NO | — | |
| `status` | enum('queued','running','done','failed') | NO | `queued` | |
| `file_ref` | varchar(64) | YES | NULL | |
| `mapping` | longtext | YES | NULL | JSON |
| `totals` | longtext | YES | NULL | JSON: `{imported, duplicates, skipped, deals}` |
| `skipped` | longtext | YES | NULL | JSON list |
| `cursor` | int unsigned | NO | 0 | |
| `error` | text | YES | NULL | |
| `created_by` | bigint unsigned | YES | NULL | |
| `created_at` | datetime | YES | NULL | |
| `started_at` | datetime | YES | NULL | |
| `finished_at` | datetime | YES | NULL | |

**Indexes:** primary `id`; `idx_created (created_at)`.

### fpl_payment_requests

Reserved for payment links on deals. Created on install, but nothing reads or writes it yet.

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | bigint unsigned | NO | — |
| `deal_id` | bigint unsigned | NO | — |
| `provider` | varchar(40) | NO | — |
| `order_ref` | varchar(191) | NO | — |
| `token_hash` | char(64) | NO | — |
| `amount` | bigint | NO | — |
| `currency` | char(3) | NO | — |
| `status` | enum('active','revoked','paid','expired') | NO | `active` |
| `expires_at` | datetime | YES | NULL |
| `last_sent_at` | datetime | YES | NULL |
| `sent_count` | smallint unsigned | NO | 0 |
| `created_by` | bigint unsigned | YES | NULL |
| `created_at` | datetime | YES | NULL |
| `updated_at` | datetime | YES | NULL |

**Indexes:** primary `id`; unique `uk_token (token_hash)`; `idx_deal_status (deal_id, status)`.
