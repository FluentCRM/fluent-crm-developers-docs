---
title: App Lifecycle Hooks
description: "Action hooks for Fluent Pipeline's boot, its admin screen, error reporting and background jobs."
---

# App Lifecycle Hooks

<Badge type="tip" vertical="top" text="Fluent Pipeline" />

Hooks for extending the plugin itself rather than reacting to records. Unlike the record hooks, `exception` and `job_fallback` pass positional arguments.

### `fluent_pipeline/loaded`

Fires once per request, after Fluent Pipeline has booted. Fluent Pipeline boots on FluentCRM's `fluentcrm_loaded`, so FluentCRM is always available here. Register add-on code on this hook.

| Argument | Type | |
|---|---|---|
| `$app` | object | The plugin's application container |

```php
add_action('fluent_pipeline/loaded', function ($app) {
    // Fluent Pipeline and FluentCRM are both ready
});
```

**Source:** `boot/app.php`

---

### `fluent_pipeline/exception`

Fires when Fluent Pipeline catches an error it does not let stop the request: a failing listener, a part of the plugin that could not start, a deal that could not be handed over, a background job that could not be queued. With `WP_DEBUG` on, the plugin also writes it to the PHP error log.

| Argument | Type | |
|---|---|---|
| `$e` | Throwable | The error |

```php
add_action('fluent_pipeline/exception', function (\Throwable $e) {
    // send to your error tracker
});
```

**Source:** `app/Hooks/actions.php` and wherever an error is caught

---

### `fluent_pipeline/job_fallback`

Fires when a background job could not be handed to Action Scheduler. A one-off job, immediate or delayed, then runs at once inside the current request; a recurring one does not run. `fluent_pipeline/exception` fires right after it with the same error.

| Argument | Type | |
|---|---|---|
| `$hook` | string | The job's Action Scheduler hook |
| `$warning` | RuntimeException | What went wrong; the underlying reason is its `getPrevious()` |

**Source:** `app/Services/Jobs.php`

---

### `fluent_pipeline/admin_booting`

Fires on the Fluent Pipeline admin screen, and on its Quick setup screen, before its scripts and styles are queued.

**Source:** `app/Hooks/Handlers/AdminMenuHandler.php`

---

### `fluent_pipeline/admin_booted`

Fires on the Fluent Pipeline admin screen, and on its Quick setup screen, after the shared styles and vendor scripts are queued and before the app's own entry script and `app_vars`. Queue your own admin assets here.

**Source:** `app/Hooks/Handlers/AdminMenuHandler.php`

---

### `fluent_pipeline/after_core_menu_items`

Fires after Fluent Pipeline's own admin menu items are added. Add submenu items here so they appear after the built-in ones.

```php
add_action('fluent_pipeline/after_core_menu_items', function () {
    add_submenu_page('fluent-pipeline', 'Forecast', 'Forecast', 'fpl_view_reports', 'my-forecast', 'my_forecast_page');
});
```

**Source:** `app/Hooks/Handlers/AdminMenuHandler.php`
