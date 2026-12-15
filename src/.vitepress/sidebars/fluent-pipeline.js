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
            { text: 'Contacts', link: '/fluent-pipeline/hooks/actions/contacts' }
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
            { text: 'Reports & Notifications', link: '/fluent-pipeline/database/reports' }
        ]
    }
]
