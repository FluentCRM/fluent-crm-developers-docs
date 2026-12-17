---
title: Fluent Pipeline REST API
description: "Fluent Pipeline REST API: base URL, authentication, permissions, the response envelope, pagination and error codes."
---

# Fluent Pipeline REST API

<Badge type="tip" vertical="top" text="Fluent Pipeline" />

Every reference page is generated from the plugin's own route table and checked against real responses, so what you read here is what the code does.

## Base URL

Fluent Pipeline serves its routes inside FluentCRM's REST namespace, under the `pipeline` prefix:

```
https://yourdomain.com/wp-json/fluent-crm/v2/pipeline
```

## Authentication

Use a **WordPress Application Password** with Basic auth, exactly as for the FluentCRM API. One password works for both.

```bash
curl "https://yourdomain.com/wp-json/fluent-crm/v2/pipeline/pipelines" \
  -H "Authorization: Basic $(echo -n 'username:application_password' | base64)"
```

See [Authentication](/rest-api/authentication) for how to create the password.

## Permissions

Each route requires one **permission**. A user has the permission when they hold any of the WordPress capabilities listed for it, **and** they hold `fpl_access`. A route with no permission, or an unknown one, is denied.

| Permission | Granted by any of |
|---|---|
| `pipelines/view` | `fpl_view_own_deals`, `fpl_view_all_deals`, `fpl_manage_pipelines` |
| `pipelines/manage` | `fpl_manage_pipelines` |
| `deals/view` | `fpl_view_own_deals`, `fpl_view_all_deals` |
| `deals/create` | `fpl_edit_own_deals`, `fpl_edit_all_deals` |
| `deals/edit` | `fpl_edit_own_deals`, `fpl_edit_all_deals` |
| `deals/delete` | `fpl_delete_deals` |
| `activities/view` | `fpl_view_own_deals`, `fpl_view_all_deals` |
| `activities/edit` | `fpl_edit_own_deals`, `fpl_edit_all_deals` |
| `contacts/view` | `fpl_view_own_deals`, `fpl_view_all_deals` |
| `contacts/edit` | `fpl_edit_own_deals`, `fpl_edit_all_deals` |
| `reports/view` | `fpl_view_reports` |
| `settings/manage` | `fpl_manage_settings` |

Administrators get every capability when the plugin is activated.

::: tip Permission is not visibility
A permission decides whether a user may call a route. Which deals they then see is decided separately: a user with `fpl_view_own_deals` only gets back the deals they own, on every list, report and search.
:::

## Response envelope

Every successful response has the same shape. A single record:

```json
{
  "data": { "id": 12, "title": "Website redesign" },
  "meta": { "request_id": "4f1c…" }
}
```

A page of a list:

```json
{
  "data": [ { "id": 12 }, { "id": 13 } ],
  "meta": { "total": 48, "page": 1, "per_page": 25, "request_id": "4f1c…" }
}
```

A cursor page, used where a list is read a page at a time from the top (the cards in a board column):

```json
{
  "data": [ { "id": 12 }, { "id": 13 } ],
  "meta": { "next_cursor": "eyJwb3NpdGlvbiI6IjEzMTA3Mi4wMDAwMDAwMDAwIiwiaWQiOjU4fQ", "has_more": true, "per_page": 25, "request_id": "4f1c…" }
}
```

A create returns **`201`** with the new record in `data`.

Every response also carries the request id in the `X-Fpl-Request-Id` header. Quote it when you report a problem.

## Pagination

Paged lists take `page` (from 1) and `per_page` (default `25`, maximum `100`) and return `total`, `page` and `per_page` in `meta`. A value out of range falls back to the default or the maximum instead of failing. [My Day](/fluent-pipeline/rest-api/operations/activities/get-my-day) defaults `per_page` to `20`.

Two lists page differently:

- [List Stage Deals](/fluent-pipeline/rest-api/operations/stages/list-stage-deals) takes a `cursor` instead of `page`. Send back the `next_cursor` from the previous page until `has_more` is `false`. There is no `total`.
- The [board](/fluent-pipeline/rest-api/operations/pipelines/get-pipeline-board) ignores `page`: it returns the first cursor page of every stage, and you read further with List Stage Deals.

Some short lists, such as lost reasons and custom fields, are not paged at all: `data` is the whole list.

## Deal filters

[List Deals](/fluent-pipeline/rest-api/operations/deals/list-deals), the [board](/fluent-pipeline/rest-api/operations/pipelines/get-pipeline-board) and [List Stage Deals](/fluent-pipeline/rest-api/operations/stages/list-stage-deals) accept a `filters` object, sent as `filters[key]=value`. Filters combine with AND. A value that does not fit is ignored rather than rejected.

| Key | Value | Matches |
|---|---|---|
| `pipeline_id`, `stage_id`, `owner_id`, `organization_id` | id | That pipeline, stage, owner or organization |
| `contact_id` | id | That primary Pipeline contact (not a FluentCRM subscriber id) |
| `status` | `open`, `won` or `lost` | That status |
| `source` | text, up to 60 characters | That exact source |
| `value_min`, `value_max` | number in **major** units, such as `2500` or `2500.50` | `base_value` at least / at most this, in each pipeline's currency |
| `expected_close_from`, `expected_close_to` | `YYYY-MM-DD` | Expected close date on or after / on or before |
| `rotting` | `1` | Open deals past their `rotting_at` |
| `no_next_activity` | `1` | Open deals with no upcoming activity |
| `archived` | `1` | Archived deals **only**, on List Deals. Without it, archived deals are left out. The board and List Stage Deals never show archived deals, so this filter returns nothing there |
| `search` | text | Title contains this text |

Flags are on for any non-empty value other than `0`: `filters[rotting]=false` turns the filter **on**. Leave a flag out to turn it off.

```bash
curl -u "user:application-password" \
  "https://example.com/wp-json/fluent-crm/v2/pipeline/deals?filters[status]=open&filters[value_min]=1000&sort=expected_close_date&order=asc"
```

## Errors

Every error has the same shape:

```json
{
  "code": "fpl_conflict",
  "message": "This record was changed by someone else while you were editing it.",
  "data": { "status": 409, "request_id": "4f1c…", "current": { } }
}
```

| Status | `code` | When |
|---|---|---|
| 401 / 403 | `fpl_forbidden` | Not authenticated (401), or missing the permission (403) |
| 404 | `fpl_not_found` | The record does not exist, or you cannot see it |
| 409 | `fpl_conflict` | Your `lock_version` is stale. `data.current` holds the current record. See [Optimistic locking](/fluent-pipeline/getting-started/#optimistic-locking-with-lock-version) |
| 400 / 422 | `fpl_invalid_input` | The request did not validate. `data.errors` lists the problems by field |
| 429 | `fpl_rate_limited` | Too many requests. Only the public [incoming webhook](/fluent-pipeline/rest-api/operations/public/receive-webhook) URL is rate limited |
| 500 | `fpl_server_error` | Something failed on the server |

A validation error lists each field with the rule it broke:

```json
{
  "code": "fpl_invalid_input",
  "message": "…",
  "data": {
    "status": 422,
    "errors": {
      "lock_version": [ { "rule": "required", "message": "Send the lock_version you read with the deal, so we can tell whether someone else changed it first." } ]
    }
  }
}
```
