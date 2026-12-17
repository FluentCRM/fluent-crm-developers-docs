---
title: Contact Hooks
description: "Action hooks Fluent Pipeline fires when a Pipeline contact is created, linked to its FluentCRM subscriber or changed."
---

# Contact Hooks

<Badge type="tip" vertical="top" text="Fluent Pipeline" />

A Pipeline contact mirrors one FluentCRM subscriber. These actions fire when the Pipeline side changes. Each passes one keyed array; the shared `context` block is described in [Hooks](/fluent-pipeline/hooks/#the-context-block).

`contact` is a `FluentPipeline\App\Models\Contact` model. Read it like an array (`$contact['email']`) or call `$contact->toArray()` for the [Contact object](/fluent-pipeline/rest-api/operations/contacts/get-contact). Organizations fire no hooks.

::: tip FluentCRM's own hooks
When Pipeline changes a contact's email, name or phone, it writes them to the FluentCRM subscriber, and FluentCRM's `fluent_crm/contact_updated` (and `fluent_crm/contact_email_changed` for an email) fire with FluentCRM's own arguments. Listen there for changes to the person; listen here for changes to Pipeline's record.
:::

`context.source` says where the change came from:

| `source` | From |
|---|---|
| `manual` | The REST API, the Pipeline app, or the FluentCRM contact profile |
| `fluent_forms` | A Fluent Forms feed; `source_id` is the entry id |
| `import` | A CSV or Pipedrive import. A Pipedrive import fires hooks only when **Run automations and webhooks for imported deals** is ticked |
| `automation` | A FluentCRM automation action, or privacy erasure |

### `fluent_pipeline/contact_created`

Fires when a new Pipeline contact is created. [`contact_linked_to_crm`](#fluent-pipeline-contact-linked-to-crm) follows right after.

| Key | Type | |
|---|---|---|
| `contact` | `Contact` | The new contact |
| `context` | array | `changed_fields` lists every column written |

**Source:** `app/Services/ContactService.php`

---

### `fluent_pipeline/contact_linked_to_crm`

Fires when a new Pipeline contact is linked to its FluentCRM subscriber, which is at creation.

| Key | Type | |
|---|---|---|
| `contact` | `Contact` | The contact |
| `crm_contact_id` | int | The FluentCRM subscriber id |
| `context` | array | `changed_fields` is `['crm_contact_id']` |

```php
add_action('fluent_pipeline/contact_linked_to_crm', function (array $payload) {
    $subscriber = \FluentCrm\App\Models\Subscriber::find($payload['crm_contact_id']);

    // e.g. tag everyone who reaches the pipeline
});
```

**Source:** `app/Services/ContactService.php`

---

### `fluent_pipeline/contact_updated`

Fires when a contact's Pipeline record changes: an edit (REST, the app, a form feed, an import, erasure), or creating a contact that already existed when its details in FluentCRM had changed. A write that changes nothing fires nothing.

| Key | Type | |
|---|---|---|
| `contact` | `Contact` | The contact after the change |
| `context` | array | `changed_fields` lists the changed columns |

**Source:** `app/Services/ContactService.php`
