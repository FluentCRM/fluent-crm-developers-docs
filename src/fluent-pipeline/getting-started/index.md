---
title: Getting Started
description: "The conventions every part of the Fluent Pipeline API shares: money in minor units, UTC timestamps, optimistic locking with lock_version, and archiving."
---

# Getting Started

<Badge type="tip" vertical="top" text="Fluent Pipeline" />

The same rules apply in the REST API, in hook payloads and in the database. Read this page once before you use any of them.

## Requirements

- FluentCRM must be active. Fluent Pipeline boots on FluentCRM's `fluentcrm_loaded` action and does nothing without it.
- Your code should wait for `fluent_pipeline/loaded` before calling into Fluent Pipeline classes.

## Money is an integer in minor units

Every amount (`value`, `base_value`, `weighted_base_value`, line item prices) is an **integer in the currency's ISO 4217 minor units**, paired with a three-letter `currency` code.

| Currency | Exponent | Amount | Stored as |
|---|---|---|---|
| `USD` | 2 | $12.50 | `1250` |
| `JPY` | 0 | ¥1000 | `1000` |
| `KWD` | 3 | 1.250 KWD | `1250` |

::: warning Do not assume two decimal places
The exponent comes from the currency. Dividing every amount by 100 shows a ¥1000 deal as ¥10. Look the exponent up by currency code.
:::

Decimal values that are not money, such as `probability` and `exchange_rate`, are sent as **strings** (for example `"25.00"`) so they never pass through a binary float.

## Dates and times

| Kind | Columns | Format |
|---|---|---|
| A moment in time | `created_at`, `updated_at`, `won_at`, `lost_at`, `archived_at`, `rotting_at`, `stage_entered_at`, `last_activity_at`, `next_activity_at` | RFC 3339 in UTC, for example `2026-12-15T09:30:00+00:00` |
| A calendar date | `expected_close_date` | `YYYY-MM-DD`, in the site's timezone (**Settings → General** in WordPress) |

Send moments in UTC. Compare `expected_close_date` against today's date **in the site's timezone**, not against UTC.

## Optimistic locking with `lock_version`

Every deal carries an integer `lock_version`. A change to the deal record itself must send the `lock_version` you last read:

1. Read the deal. It has, say, `"lock_version": 4`.
2. Send your change with `"lock_version": 4`.
3. If nobody changed the deal in between, the change succeeds and the deal comes back with `"lock_version": 5`.
4. If somebody else changed it first, the request fails with **`409 fpl_conflict`**. The current deal is in `data.current`. Re-apply your change to it and try again.

This is required for every change to the deal record: update, patch, move between stages, win, lose, reopen and archive, plus unlinking or relinking the deal's value from its items. There is no last-write-wins route for these.

Other writes that touch a deal treat it differently:

| Write | `lock_version` |
|---|---|
| Activities, and deal items other than unlink and relink | Optional. Send it to make the write fail with 409 if the deal changed; leave it out and the write applies to the current deal |
| Participants and custom field values | Not read. These writes do not check the deal's version |

## Probability

A deal's `probability` is `null` by default, which means it **inherits the stage's probability**. A number means somebody set it on purpose for this deal. To go back to inheriting, set it to `null`.

## Archiving

Deleting a deal through the API **archives** it: `archived_at` is set and the deal drops out of lists and reports. The row and its history stay in the database. Activities, deal items and memberships are archived the same way; each module's reference says which of them can be restored.

## Next

- [REST API](/fluent-pipeline/rest-api/): base URL, authentication, permissions, the response envelope and error codes.
