---
title: Reorder Custom Fields
description: "Puts the fields in the order of `ids`. They must all belong to the same pipeline and object type; fields left out keep their place. Returns that list, archived fields included. A missing or empty `ids` is 422 (`ids` / `required`); an unknown id or mixed lists is 422 (`custom_field` / `invalid`)."
outline: false
aside: false
---
<OAOperation operationId="reorderCustomFields" specUrl="/openapi/pipeline/custom-fields/reorder-custom-fields.json" />
