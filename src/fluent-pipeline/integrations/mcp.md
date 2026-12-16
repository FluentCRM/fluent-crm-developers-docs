---
title: AI Assistants (MCP)
description: "The deal tools Fluent Pipeline adds to FluentCRM's MCP server, so an AI assistant can find, create and update deals."
---

# AI Assistants (MCP)

<Badge type="tip" vertical="top" text="Fluent Pipeline" />

FluentCRM runs an MCP server, so an AI assistant such as Claude can work with your CRM. Fluent Pipeline adds nine deal tools to that server. There is no separate Pipeline server.

## Requirements

- FluentCRM's MCP server switched on, in **FluentCRM → Settings → MCP** (on by default).
- The WordPress Abilities API and the WordPress MCP adapter, which FluentCRM's MCP server needs.
- A WordPress application password for the person the assistant acts as.

## Connecting

The MCP endpoint is FluentCRM's: `https://your-site.com/wp-json/fluent-crm/mcp`. Fluent Pipeline's **Settings → API** screen shows it, with a ready configuration for an MCP client. [Get API Access](/fluent-pipeline/rest-api/operations/settings/get-api-access) returns the same.

```json
{
  "mcpServers": {
    "fluent-crm": {
      "command": "npx",
      "args": ["-y", "@automattic/mcp-wordpress-remote@latest"],
      "env": {
        "WP_API_URL": "https://your-site.com/wp-json/fluent-crm/mcp",
        "WP_API_USERNAME": "<your-username>",
        "WP_API_PASSWORD": "<your-application-password>",
        "OAUTH_ENABLED": "false"
      }
    }
  }
}
```

## Tools

The assistant acts as the signed-in user. Each tool calls Fluent Pipeline's [REST API](/fluent-pipeline/rest-api/), so the user's permissions and which deals they can see apply exactly as they would in the app. Money is in minor units, as everywhere in the API.

| Tool | What it does | Reads only | Permission |
|---|---|---|---|
| `fluent-pipeline/find-deals` | Search deals by text, status, pipeline or owner | yes | `deals/view` |
| `fluent-pipeline/get-deal` | A deal and its 30 latest history entries | yes | `deals/view` |
| `fluent-pipeline/create-deal` | Create a deal | | `deals/create` |
| `fluent-pipeline/update-deal` | Change title, value, close date, probability or owner | | `deals/edit` |
| `fluent-pipeline/move-deal-stage` | Move a deal to a stage | | `deals/edit` |
| `fluent-pipeline/close-deal` | Mark a deal won or lost | | `deals/edit` |
| `fluent-pipeline/log-activity` | Add a note, call, meeting, task or email log | | `activities/edit` |
| `fluent-pipeline/list-my-activities` | The user's My Day list: overdue, today, this week, deals with no next step, rotting | yes | `deals/view` |
| `fluent-pipeline/pipeline-totals` | Summary report figures; defaults to the last 30 days | yes | `reports/view` |

### Inputs

| Tool | Inputs (`*` required) |
|---|---|
| `find-deals` | `search`, `status` (`open`, `won`, `lost`), `pipeline_id`, `owner_id`, `page`, `per_page` (up to 50, default 20) |
| `get-deal` | `deal_id`* |
| `create-deal` | `title`*, `pipeline_id`, `stage_id`, `value`, `expected_close_date` (`YYYY-MM-DD`), `owner_id` |
| `update-deal` | `deal_id`*, `title`, `value`, `expected_close_date`, `probability` (0–100 or `null`), `owner_id`, `lock_version` |
| `move-deal-stage` | `deal_id`*, `stage_id`*, `lock_version` |
| `close-deal` | `deal_id`*, `outcome`* (`won`, `lost`), `lost_reason_id`, `note` (lost only, up to 500 characters), `lock_version` |
| `log-activity` | `deal_id`*, `type`* (`note`, `call`, `meeting`, `task`, `email`), `title`*, `description`, `due_at` (RFC 3339 UTC) |
| `list-my-activities` | `group` (`overdue`, `today`, `this_week`, `no_next`, `rotting`), `page`, `per_page` (up to 100, default 20) |
| `pipeline-totals` | `pipeline_id`, `from`, `to` (`YYYY-MM-DD`), `currency` |

::: warning lock_version
When `lock_version` is left out, the tool reads the deal first and uses its current version. A change someone made in between is then overwritten without a conflict. Pass the `lock_version` from `get-deal` to get a 409 instead.
:::

A tool returns the REST response, or an error carrying the REST error's `code`, `message`, HTTP status and field `errors`. Writes fire the usual [hooks](/fluent-pipeline/hooks/), recorded like a change made in the app: `context.source` is `manual` and `actor_user_id` is the user.
