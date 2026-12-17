---
title: Database
description: "Fluent Pipeline's fpl_* tables: naming, column conventions, and what lives in FluentCRM's tables instead."
---

# Fluent Pipeline Database

<Badge type="tip" vertical="top" text="Fluent Pipeline" />

Fluent Pipeline keeps its own records in tables prefixed `fpl_`. Contacts and companies are FluentCRM's, in `fc_subscribers` and `fc_companies`. Fluent Pipeline links to them from [`fpl_contacts` and `fpl_organizations`](/fluent-pipeline/database/contacts), which keep only a small cached copy (a contact's email, name and phone; a company's name) so its own lists and reports can join on them. The deal record reads the live values from FluentCRM.

::: info Table prefix
Table names are shown without the WordPress prefix. On a default install `fpl_deals` is stored as `wp_fpl_deals`; use `$wpdb->prefix` in code.
:::

::: warning Write through the API
Reading these tables directly is fine. Writing them directly is not: deal values, weighted values, rotting dates and stage history are kept in step by the plugin, and a direct `UPDATE` leaves them wrong. Use the [REST API](/fluent-pipeline/rest-api/).
:::

## Column conventions

| Kind | Stored as | Notes |
|---|---|---|
| Ids and foreign keys | `bigint unsigned` | |
| Money | `bigint` | Integer minor units of the record's currency. See [Money](/fluent-pipeline/getting-started/#money-is-an-integer-in-minor-units) |
| Instants (`*_at`) | `datetime` | UTC. Not `timestamp`, so no connection time-zone conversion |
| Calendar dates | `date` | The site's time zone, such as `expected_close_date` |
| Positions | `decimal(20,10)` | Sort keys; lower comes first. Gaps are normal |
| Percentages | `decimal(5,2)` | 0.00 to 100.00 |
| Flags | `tinyint(1)` | `0` or `1` |
| Settings | `longtext` | JSON object, or `NULL` |
| Archived | `archived_at datetime` | `NULL` while active. Archived rows are kept, not deleted |

## Tables

- [Pipelines & Stages](/fluent-pipeline/database/pipelines): `fpl_pipelines`, `fpl_stages`, `fpl_pipeline_users`, `fpl_lost_reasons`
- [Deals](/fluent-pipeline/database/deals): `fpl_deals`, `fpl_stage_transitions`, `fpl_deal_items`, `fpl_deal_contacts`
- [Activities](/fluent-pipeline/database/activities): `fpl_activities`, `fpl_files`
- [Contacts & Organizations](/fluent-pipeline/database/contacts): `fpl_contacts`, `fpl_organizations`
- [Reports & Notifications](/fluent-pipeline/database/reports): `fpl_snapshots`, `fpl_notifications`, `fpl_notification_state`
- [Settings & Integrations](/fluent-pipeline/database/settings): `fpl_meta`, `fpl_team_access`, `fpl_custom_fields`, `fpl_custom_field_values`, `fpl_inbound_hooks`, `fpl_relations`, `fpl_event_receipts`, `fpl_import_runs`, `fpl_payment_requests`
