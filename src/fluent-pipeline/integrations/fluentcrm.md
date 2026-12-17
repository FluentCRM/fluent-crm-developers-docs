---
title: FluentCRM Automations
description: "What Fluent Pipeline adds to FluentCRM: deal automation triggers, three deal steps, deal smart codes, and deal events on the contact's timeline."
---

# FluentCRM Automations

<Badge type="tip" vertical="top" text="Fluent Pipeline" />

Fluent Pipeline adds a **Fluent Pipeline** category to FluentCRM's automation builder: five triggers that start an automation from a deal event, and three steps that create or update deals. It also adds <code v-pre>{{deal.*}}</code> smart codes, and writes deal events to the contact's timeline.

FluentCRM automations are per contact. A deal with no FluentCRM contact (a lead with only a name, say) starts no automation and writes nothing to a timeline.

## Triggers

| Trigger | Starts when |
|---|---|
| Deal Created | A deal is created with a FluentCRM contact |
| Deal Stage Changed | A deal moves to another stage |
| Deal Won | A deal enters a won stage |
| Deal Lost | A deal enters a lost stage |
| Deal Stalled | The daily check finds an open deal past its `rotting_at` (once per rotting spell), so it can come up to a day after the deal starts rotting |

Each trigger is the action hook of the same name: `fluent_pipeline/deal_created`, `deal_stage_changed`, `deal_won`, `deal_lost`, `deal_stalled`. These names are permanent because saved automations depend on them. Their payloads are documented under [Deal hooks](/fluent-pipeline/hooks/actions/deals).

**Conditions.** Every trigger has the same three filters. Each is a list, and an empty list matches everything:

| Condition | Matches the deal's |
|---|---|
| Pipelines | `pipeline_id` |
| Stages | `stage_id`, after the event |
| Deal owners | `owner_id`; empty also matches unassigned deals |

**Restart.** By default a contact already in the automation is not added again. With **Restart this automation for later matching deals** on, the contact is removed and added again for the new deal.

Only published automations listen. A trigger does not change the contact's subscription status.

## Steps

All three steps run as the person who added the step to the automation. That person needs the `fpl_edit_all_deals` capability, both to save the step and when it runs. If they lose it, the step is skipped. Each step writes with `context.source` `automation`.

### Create Deal

Creates a deal for the automation's contact.

| Setting | |
|---|---|
| Deal title | Required. Basic smart codes allowed, such as <code v-pre>{{contact.first_name}}</code> |
| Pipeline and stage | Required: an open stage |
| Deal value | Optional, in the pipeline's currency, like `125.50` |

A Create Deal step never restarts the automation that created the deal, even when that automation starts on **Deal Created**. A Create Deal step in an automation started by an automation-created deal does nothing, so automations cannot create deals in a loop.

### Add Deal Activity

Adds a task, or logs a call, meeting or email, on the run's deal.

| Setting | |
|---|---|
| Activity type | `task`, `call`, `meeting` or `email` (an email log; nothing is sent) |
| Activity title | Required. Basic smart codes allowed |
| Description | Optional |
| Days until due | Tasks only. `0` is today; blank is no due date |

### Add Deal Note

Adds a note to the run's deal. The text is plain text, and line breaks are kept.

### Which deal a step uses

Add Deal Activity and Add Deal Note use the latest deal a Create Deal step made in this run. If no step made one, they use the deal that started the automation. The step is skipped when that deal is archived, belongs to another contact, or is in a pipeline the step's owner can only view.

## Smart codes

The **Pipeline Deal** group works in emails and automation steps.

| Code | Value |
|---|---|
| <code v-pre>{{deal.title}}</code> | Title |
| <code v-pre>{{deal.value}}</code> | Value, formatted with its currency, like `$1,250.00` |
| <code v-pre>{{deal.currency}}</code> | Currency code |
| <code v-pre>{{deal.status}}</code> | Open, Won or Lost |
| <code v-pre>{{deal.pipeline}}</code> | Pipeline title |
| <code v-pre>{{deal.stage}}</code> | Stage title |
| <code v-pre>{{deal.expected_close_date}}</code> | In the site's date format |
| <code v-pre>{{deal.owner_name}}</code> | Owner's display name |
| <code v-pre>{{deal.owner_email}}</code> | Owner's email |
| <code v-pre>{{deal.lost_reason}}</code> | Lost reason, for lost deals |
| <code v-pre>{{deal.id}}</code> | Deal id |
| <code v-pre>{{deal.url}}</code> | Link to the deal in the admin |

In an automation, the codes read the run's deal, chosen the same way as for steps. Anywhere else, they read the contact's most recent unarchived deal. An empty value falls back to the default you give, as in <code v-pre>{{deal.stage|No stage}}</code>.

<code v-pre>{{deal.url}}</code> is at FluentCRM's `private` smart code level, so it is not filled in where text is parsed at the `basic` level, such as the titles in the steps above. The others are `basic` and work everywhere. The link opens the admin, so only staff can follow it.

## Contact timeline

Four deal events are written as notes on the contact's FluentCRM profile, with these note types:

| Note type | Written on | Text |
|---|---|---|
| `deal_created` | `deal_created` | Deal created: *title* |
| `deal_stage_changed` | `deal_stage_changed` | Deal stage changed: *title*, with *from → to* |
| `deal_won` | `deal_won` | Deal won: *title* |
| `deal_lost` | `deal_lost` | Deal lost: *title*, with the reason |

Each event is written exactly once, even if the hook runs again. Each note fires FluentCRM's own `fluent_crm/note_added` with FluentCRM's usual arguments.

The contact's profile also gets a **Deals** tab that lists their deals and lets staff add one.
