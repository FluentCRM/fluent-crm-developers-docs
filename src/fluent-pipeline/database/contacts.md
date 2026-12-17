---
title: Contact & Organization Tables
description: "Columns of fpl_contacts and fpl_organizations, and how they relate to FluentCRM's subscribers and companies."
pageClass: db-schema-page
---

# Contact & Organization Tables

<Badge type="tip" vertical="top" text="Fluent Pipeline" />

FluentCRM owns people and companies. Pipeline keeps a row for each one it uses, so deals, boards and reports can join on them:

- `fpl_contacts`: one row per FluentCRM subscriber on a deal, with a copy of the email, name and phone. The copy is refreshed whenever Pipeline writes the contact; the deal record reads the live values from FluentCRM.
- `fpl_organizations`: Pipeline's organizations. One linked to a FluentCRM company holds the company's id and a copy of its name; its other details stay in `fc_companies`.

<ZoomBox>

```mermaid
erDiagram
    direction LR
    fc_subscribers ||--o| fpl_contacts : "crm_contact_id"
    fc_companies ||--o{ fpl_organizations : "crm_company_id"
    fpl_organizations ||--o{ fpl_contacts : "organization_id"
    fpl_contacts ||--o{ fpl_deals : "contact_id"
    fpl_organizations ||--o{ fpl_deals : "organization_id"
```

</ZoomBox>

### fpl_contacts

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | NO | — | auto_increment |
| `crm_contact_id` | bigint unsigned | NO | — | → `fc_subscribers.id`; unique |
| `user_id` | bigint unsigned | YES | NULL | WordPress user, copied from the subscriber |
| `cart_customer_id` | bigint unsigned | YES | NULL | Stored as given |
| `wc_customer_id` | bigint unsigned | YES | NULL | Stored as given |
| `email` | varchar(191) | NO | — | Lowercase copy |
| `first_name` | varchar(96) | YES | NULL | Copy |
| `last_name` | varchar(96) | YES | NULL | Copy |
| `phone` | varchar(60) | YES | NULL | Copy |
| `job_title` | varchar(191) | YES | NULL | Pipeline's own |
| `organization_id` | bigint unsigned | YES | NULL | → `fpl_organizations.id` |
| `owner_id` | bigint unsigned | YES | NULL | WordPress user; decides who can see the contact |
| `status` | enum('active','archived') | NO | `active` | Archive state; there is no `archived_at` |
| `is_orphaned` | tinyint(1) | NO | 0 | `1`: the FluentCRM subscriber was deleted |
| `is_sample` | tinyint(1) | NO | 0 | |
| `created_at` | datetime | YES | NULL | |
| `updated_at` | datetime | YES | NULL | |

**Indexes:** primary `id`; unique `uk_crm_contact (crm_contact_id)`; `idx_email (email)`; `idx_owner (owner_id)`; `idx_organization (organization_id)`; `idx_cart_customer (cart_customer_id)`; `idx_user (user_id)`.

### fpl_organizations

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | NO | — | auto_increment |
| `name` | varchar(192) | NO | — | When linked, a copy of the company name |
| `slug` | varchar(191) | NO | — | Unique |
| `domain` | varchar(191) | YES | NULL | Bare domain; matches new contacts' emails |
| `phone` | varchar(60) | YES | NULL | |
| `address_line_1` | varchar(191) | YES | NULL | |
| `address_line_2` | varchar(191) | YES | NULL | |
| `city` | varchar(96) | YES | NULL | |
| `state` | varchar(96) | YES | NULL | |
| `postcode` | varchar(32) | YES | NULL | |
| `country` | char(2) | YES | NULL | ISO 3166-1 alpha-2 |
| `owner_id` | bigint unsigned | YES | NULL | WordPress user; decides who can see it |
| `crm_company_id` | bigint unsigned | YES | NULL | → `fc_companies.id`; not unique |
| `settings` | longtext | YES | NULL | JSON |
| `is_sample` | tinyint(1) | NO | 0 | |
| `archived_at` | datetime | YES | NULL | |
| `created_at` | datetime | YES | NULL | |
| `updated_at` | datetime | YES | NULL | |

**Indexes:** primary `id`; unique `uk_slug (slug)`; `idx_domain (domain)`; `idx_owner (owner_id)`.
