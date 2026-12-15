---
title: Update My Preferences
description: "Changes the signed-in user's preferences. Any key that is not a preference is 422 (rule `unknown_setting`); a pipeline that does not exist or is archived is 422 (`default_pipeline_id` / `not_found`). Send `null` to clear it."
outline: false
aside: false
---
<OAOperation operationId="updateMyPreferences" specUrl="/openapi/pipeline/me/update-my-preferences.json" />
