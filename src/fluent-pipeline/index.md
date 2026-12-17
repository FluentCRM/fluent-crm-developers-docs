---
title: Fluent Pipeline
description: "Developer documentation for Fluent Pipeline, the deal and sales pipeline addon for FluentCRM: REST API, hooks, database schema and integrations."
---

# Fluent Pipeline

<Badge type="tip" vertical="top" text="FluentCRM Addon" />

Fluent Pipeline adds deals and sales pipelines to FluentCRM. A deal is a time-boxed, valued and owned attempt to turn a contact into an order. Fluent Pipeline owns the deal, its stage history and the work around it (activities, notes, line items). Contacts and companies stay in FluentCRM. Pipeline gives each one it uses its own id, so a `contact_id` in this API is a Pipeline contact id, not a FluentCRM subscriber id.

| Record | Owned by |
|---|---|
| Deals, pipelines, stages, stage history, activities, deal items | **Fluent Pipeline** (`fpl_*` tables) |
| Contacts and companies | **FluentCRM** (`fc_subscribers`, `fc_companies`) |
| A deal's links to them | **Fluent Pipeline** (`fpl_contacts`, `fpl_organizations`): a Pipeline id for each person and company on a deal, pointing at the FluentCRM record, with a small cached copy for lists and reports |

## How it runs

Fluent Pipeline is not a standalone plugin. It requires FluentCRM and boots on FluentCRM's `fluentcrm_loaded` action. It runs on FluentCRM's framework, so its models, routing and policies work the same way as FluentCRM's own.

- **REST API.** The routes live inside FluentCRM's namespace, under the `pipeline` prefix: `/wp-json/fluent-crm/v2/pipeline/`. The same Application Password works for both.
- **Hooks.** Every action and filter starts with `fluent_pipeline/`.
- **Database.** Every table starts with `fpl_`. Fluent Pipeline reads FluentCRM's `fc_*` tables directly but only writes to them through FluentCRM's own API.

## Where to start

- [Getting Started](/fluent-pipeline/getting-started/): the conventions every part of the API shares (money, dates, concurrency, archiving).
- [REST API](/fluent-pipeline/rest-api/): base URL, authentication, permissions, the response envelope and error codes.
- [Hooks](/fluent-pipeline/hooks/): actions and filters, with the keys each passes.
- [Database](/fluent-pipeline/database/): every `fpl_*` table and column.
- [FluentCRM Automations](/fluent-pipeline/integrations/fluentcrm): deal triggers, deal steps and <code v-pre>{{deal.*}}</code> smart codes.
- [AI Assistants (MCP)](/fluent-pipeline/integrations/mcp): the deal tools on FluentCRM's MCP server.
