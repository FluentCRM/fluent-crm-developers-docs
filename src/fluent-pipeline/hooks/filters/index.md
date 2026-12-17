---
title: Filter Hooks
description: "Filters Fluent Pipeline applies: permissions, custom field types, the starting currency, the upload folder, the CSV import page size and the admin app."
---

# Filter Hooks

<Badge type="tip" vertical="top" text="Fluent Pipeline" />

A filter passes the value first, then, where there is any, one keyed array of context. Return a value of the same shape.

### `fluent_pipeline/permissions`

Which WordPress capabilities grant a Pipeline permission. Every route check and every `can I…` check in the plugin asks this.

| Argument | Type | |
|---|---|---|
| `$caps` | string[] | Capabilities, any one of which grants the permission |
| `$context['permission']` | string | `pipelines/view`, `pipelines/manage`, `deals/view`, `deals/create`, `deals/edit`, `deals/delete`, `activities/view`, `activities/edit`, `contacts/view`, `contacts/edit`, `reports/view` or `settings/manage` |
| `$context['user_id']` | int | The user being checked |

Return the list of capabilities. Anything that is not an array denies. It runs only for users who already have `fpl_access`, so it can narrow or reshape access but not let in someone without Pipeline access.

```php
// Let only users who can also manage FluentCRM settings change Pipeline settings
add_filter('fluent_pipeline/permissions', function (array $caps, array $context) {
    if ($context['permission'] === 'settings/manage') {
        return user_can($context['user_id'], 'fcrm_manage_settings') ? $caps : [];
    }
    return $caps;
}, 10, 2);
```

**Source:** `app/Services/PermissionManager.php`

---

### `fluent_pipeline/custom_field_types`

The custom field types, as `type => storage column`.

| Argument | Type | |
|---|---|---|
| `$types` | array | `['text' => 'value_text', 'number' => 'value_number', …]` |

The storage column must be one of `value_text`, `value_long`, `value_number`, `value_money` or `value_date`, and a type key must start with a lowercase letter, followed by lowercase letters, digits or `_`. Invalid entries are dropped. If the filter returns something other than an array, or nothing valid is left, the built-in types are used.

::: warning
A type added here can be created as a field, but saving a value for it fails today: values are stored by built-in type name. Use it to rename or remove types, not to add new ones.
:::

**Source:** `app/Models/CustomField.php`

---

### `fluent_pipeline/default_currency`

The site's base currency on a fresh install.

| Argument | Type | |
|---|---|---|
| `$currency` | string | `USD` |

Applied once, when the first pipeline is created on a fresh install; the result is saved and the filter is not asked again. An unknown code falls back to `USD`.

```php
add_filter('fluent_pipeline/default_currency', fn () => 'EUR');
```

**Source:** `app/Services/PipelineService.php`

---

### `fluent_pipeline/upload_folder_name`

The folder under `wp-content/uploads` for deal files and CSV imports.

| Argument | Type | |
|---|---|---|
| `$folder` | string | `fluent-pipeline` |

The plugin protects the folder from direct access. Uninstall with data removal deletes it, so return the same name every time.

**Source:** `app/Support/ProtectedUploadFolder.php`

---

### `fluent_pipeline/csv_import_rows_per_request`

How many CSV rows one import request writes.

| Argument | Type | |
|---|---|---|
| `$rows` | int | `100` |

Lower it on slow hosts that time out during an import. At least 1.

**Source:** `app/Services/Importer/CsvImporter.php`

---

### `fluent_pipeline/app_vars`

The settings handed to the Fluent Pipeline admin app when it loads.

| Argument | Type | |
|---|---|---|
| `$vars` | array | Includes `version`, `base_url`, `rest`, `me`, `permissions`, `preferences`, `i18n` and `has_pro` |

Return the array. It is printed into the page for the signed-in user, so never put secrets in it.

**Source:** `app/Hooks/Handlers/AdminMenuHandler.php`

---

### `fluent_pipeline/admin_base_url`

The address of the Fluent Pipeline admin app, used to build its links.

| Argument | Type | |
|---|---|---|
| `$url` | string | `…/wp-admin/admin.php?page=fluent-pipeline#/` |

**Source:** `app/Hooks/Handlers/AdminMenuHandler.php`

---

### `fluent_pipeline/i18n_labels`

The translated text strings handed to the admin app.

| Argument | Type | |
|---|---|---|
| `$labels` | array | `key => translated text` |
| `$context` | string | Which screen: `admin` |

This filter passes the context as a string, not an array.

```php
add_filter('fluent_pipeline/i18n_labels', function (array $labels, $context) {
    return $labels;
}, 10, 2);
```

**Source:** `app/Hooks/Handlers/AdminMenuHandler.php`
