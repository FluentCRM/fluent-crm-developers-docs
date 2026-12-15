---
title: Update Custom Field
description: "Changes only the keys sent, despite the method. `field_key`, `pipeline_id` and `object_type` cannot change. `type` can change only to a type stored the same way (`text` to `url`, say, but not to `number`). Invalid input is 422 with field `custom_field` and rule `invalid`; the message says what is wrong. No hook fires."
outline: false
aside: false
---
<OAOperation operationId="updateCustomField" specUrl="/openapi/pipeline/custom-fields/update-custom-field.json" />
