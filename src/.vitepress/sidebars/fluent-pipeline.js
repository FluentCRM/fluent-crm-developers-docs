import restOperations from './fluent-pipeline-rest.js'

export default [
    {
        text: 'Fluent Pipeline',
        items: [
            { text: 'Overview', link: '/fluent-pipeline/' },
            { text: 'Getting Started', link: '/fluent-pipeline/getting-started/' }
        ]
    },
    {
        text: 'REST API',
        items: [
            { text: 'Introduction', link: '/fluent-pipeline/rest-api/' }
        ]
    },
    ...restOperations,
    {
        text: 'Hooks',
        items: [
            { text: 'Overview', link: '/fluent-pipeline/hooks/' },
            { text: 'Pipelines & Stages', link: '/fluent-pipeline/hooks/actions/pipelines' },
            { text: 'Deals', link: '/fluent-pipeline/hooks/actions/deals' },
            { text: 'Activities', link: '/fluent-pipeline/hooks/actions/activities' },
            { text: 'Contacts', link: '/fluent-pipeline/hooks/actions/contacts' },
            { text: 'Team Access & Import', link: '/fluent-pipeline/hooks/actions/settings' },
            { text: 'App Lifecycle', link: '/fluent-pipeline/hooks/actions/app' },
            { text: 'Filters', link: '/fluent-pipeline/hooks/filters/' }
        ]
    },
    {
        text: 'Database',
        items: [
            { text: 'Overview', link: '/fluent-pipeline/database/' },
            { text: 'Pipelines & Stages', link: '/fluent-pipeline/database/pipelines' },
            { text: 'Deals', link: '/fluent-pipeline/database/deals' },
            { text: 'Activities', link: '/fluent-pipeline/database/activities' },
            { text: 'Contacts & Organizations', link: '/fluent-pipeline/database/contacts' },
            { text: 'Reports & Notifications', link: '/fluent-pipeline/database/reports' },
            { text: 'Settings & Integrations', link: '/fluent-pipeline/database/settings' }
        ]
    },
    {
        text: 'Integrations',
        items: [
            { text: 'FluentCRM Automations', link: '/fluent-pipeline/integrations/fluentcrm' },
            { text: 'AI Assistants (MCP)', link: '/fluent-pipeline/integrations/mcp' }
        ]
    }
]
