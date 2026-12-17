import { operationMarkdown } from './operation-markdown.js'
import dbSchemaSidebar from './sidebars/db-schema.js'
import globalFunctionsSidebar from './sidebars/global-functions.js'
import hooksSidebar from './sidebars/hooks.js'
import helpersSidebar from './sidebars/helpers.js'
import modulesSidebar from './sidebars/modules.js'
import restApiSidebar from './sidebars/rest-api.js'
import fluentPipelineSidebar from './sidebars/fluent-pipeline.js'

import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'
import { fileURLToPath, URL } from 'node:url'
import fs from 'node:fs'
import path from 'node:path'

const srcDir = fileURLToPath(new URL('..', import.meta.url))

// Patch globalThis.fetch so that relative URLs (e.g. "/openapi/…")
// resolve from the public directory during SSR / build.
// vitepress-openapi's OAOperation component fetches specUrl at setup
// time, which fails in Node.js because relative URLs have no host.
const _originalFetch = globalThis.fetch
globalThis.fetch = function (input, init) {
    if (typeof input === 'string' && input.startsWith('/') && !input.startsWith('//')) {
        const localPath = path.join(srcDir, 'public', input)
        if (fs.existsSync(localPath)) {
            const content = fs.readFileSync(localPath, 'utf-8')
            return Promise.resolve(new Response(content, {
                status: 200,
                headers: { 'Content-Type': 'application/json' },
            }))
        }
    }
    return _originalFetch.call(this, input, init)
}

function stripFrontmatter(content) {
    return operationMarkdown(content, true).replace(/^---[\s\S]*?---\s*/, '').trim()
}

// Vite plugin: serve /raw/*.md as plain text in dev mode
function rawMarkdownPlugin() {
    return {
        name: 'raw-markdown-serve',
        configureServer(server) {
            server.middlewares.use((req, res, next) => {
                if (req.url?.startsWith('/raw/') && req.url.endsWith('.md')) {
                    const relativePath = req.url.slice(5)
                    const filePath = path.resolve(srcDir, relativePath)
                    try {
                        const content = stripFrontmatter(fs.readFileSync(filePath, 'utf-8'))
                        res.setHeader('Content-Type', 'text/plain; charset=utf-8')
                        res.end(content)
                    } catch {
                        next()
                    }
                    return
                }
                next()
            })
        }
    }
}

export default withMermaid(defineConfig({
    ignoreDeadLinks: false,

    markdown: {
        config(md) {
            md.core.ruler.before('block', 'operation-required-inputs', state => {
                state.src = operationMarkdown(state.src)
            })
        }
    },

    // Keep base64 for client-side "Copy for LLM"
    transformPageData(pageData) {
        try {
            const filePath = path.resolve(srcDir, pageData.relativePath)
            const content = fs.readFileSync(filePath, 'utf-8')
            pageData.rawMarkdownB64 = Buffer.from(stripFrontmatter(content)).toString('base64')
        } catch {
            pageData.rawMarkdownB64 = ''
        }
    },

    // Generate /raw/*.md plain text files on build
    async buildEnd(siteConfig) {
        const outDir = siteConfig.outDir
        for (const page of siteConfig.pages) {
            const srcPath = path.resolve(srcDir, page)
            const outPath = path.resolve(outDir, 'raw', page)
            try {
                const content = stripFrontmatter(fs.readFileSync(srcPath, 'utf-8'))
                fs.mkdirSync(path.dirname(outPath), { recursive: true })
                fs.writeFileSync(outPath, content, 'utf-8')
            } catch {}
        }
    },

    vite: {
        plugins: [rawMarkdownPlugin()],
        // Mermaid 11 imports this CJS-only package; pnpm hides it from Vite's pre-bundler unless listed
        optimizeDeps: { include: ['fastdom', 'fastdom/extensions/fastdom-promised.js'] },
        assetsInclude: ['**/*.json'],
        resolve: {
            alias: {
                '/assets': fileURLToPath(new URL('./public/assets', import.meta.url))
            }
        }
    },

    // Render ER diagrams at natural size (ZoomBox handles fit/zoom) with a readable font
    mermaid: {
        er: { layoutDirection: 'LR', useMaxWidth: false, fontSize: 16, minEntityWidth: 140, minEntityHeight: 50 },
        themeVariables: { fontSize: '16px' }
    },

    title: 'FluentCRM Developers',
    description: 'Resources and tutorials for FluentCRM developers',

    head: [
        ['link', { rel: 'icon', href: '/assets/img/icon.svg', type: 'image/svg+xml' }],
        ['link', { rel: 'manifest', href: '/manifest.json' }],
        ['link', { rel: 'mask-icon', href: '/assets/img/logo.svg', color: '#7742e6' }],
        ['link', { rel: 'apple-touch-icon', href: '/assets/img/logo.svg' }],
        ['meta', { name: 'theme-color', content: '#7742e6' }],
        ['meta', { name: 'mobile-web-app-capable', content: 'yes' }],
        ['meta', { name: 'apple-mobile-web-app-status-bar-style', content: 'black' }],
        ['meta', { name: 'msapplication-TileImage', content: '/assets/img/icon.svg' }],
        ['meta', { name: 'msapplication-TileColor', content: '#000000' }],
        ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
        ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
        ['link', {
            rel: 'stylesheet',
            href: 'https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,300;0,500;0,700;1,300;1,500;1,700&display=auto'
        }],
        ['script', { type: 'module', src: 'https://cdn.jsdelivr.net/gh/fluent-docai/chat-widget@latest/chat-widget.js' }],
        ['script', { type: 'module' }, 'FluentChatWidget.injectWidget("019b49b5-1345-70ba-aeb6-ead5a38e7b68");'],
    ],

    themeConfig: {
        logo: '/assets/img/icon.svg',

        nav: [
            {
                text: 'Getting Started',
                link: '/getting-started/'
            },
            {
                text: 'Database',
                items: [
                    {
                        text: 'Database Schema',
                        link: '/database/',
                    },
                    {
                        text: 'Database Models',
                        link: '/database/models/',
                    }
                ],
            },
            {
                text: 'Developer Hooks',
                items: [
                    {
                        text: 'Action Hooks',
                        link: '/hooks/actions/',
                    },
                    {
                        text: 'Filter Hooks',
                        link: '/hooks/filters/',
                    },
                    {
                        text: 'Global Functions',
                        link: '/global-functions/',
                    },
                    {
                        text: 'Helpers Classes',
                        link: '/helpers/',
                    },
                    {
                        text: 'CLI',
                        link: '/cli/',
                    }
                ],
            },
            {
                text: 'Modules',
                items: [
                    {
                        text: 'Extending FluentCRM',
                        link: '/modules/',
                    },
                    {
                        text: 'Smart Codes',
                        link: '/modules/smart-code',
                    },
                    {
                        text: "Contact's Profile",
                        link: '/modules/contact-profile-section',
                    },
                    {
                        text: 'Admin Top Menu',
                        link: '/modules/admin-menu',
                    },
                    {
                        text: 'Event Tracking',
                        link: '/modules/event-tracking',
                    }
                ],
            },
            {
                text: 'Blog',
                link: 'https://fluentcrm.com/blog/',
            },
            {
                text: 'REST API',
                items: [
                    { text: 'API Reference', link: '/rest-api/' },
                    { text: 'Authentication', link: '/rest-api/authentication' },
                    { text: 'Extending the REST API', link: '/rest-api/extending/' },
                ],
            },
            {
                text: 'Fluent Pipeline',
                items: [
                    { text: 'Overview', link: '/fluent-pipeline/' },
                    { text: 'Getting Started', link: '/fluent-pipeline/getting-started/' },
                    { text: 'REST API', link: '/fluent-pipeline/rest-api/' },
                    { text: 'Hooks', link: '/fluent-pipeline/hooks/' },
                    { text: 'Database', link: '/fluent-pipeline/database/' },
                    { text: 'FluentCRM Automations', link: '/fluent-pipeline/integrations/fluentcrm' },
                    { text: 'AI Assistants (MCP)', link: '/fluent-pipeline/integrations/mcp' },
                ],
            },
        ],

        sidebar: {
            '/database/': dbSchemaSidebar,
            '/global-functions/': globalFunctionsSidebar,
            '/hooks/': hooksSidebar,
            '/helpers/': helpersSidebar,
            '/modules/': modulesSidebar,
            '/rest-api/': restApiSidebar,
            '/fluent-pipeline/': fluentPipelineSidebar,
        },

        outline: {
            level: [2, 3]
        },

        socialLinks: [
            { icon: 'github', link: 'https://github.com/fluentcrm/fluent-crm-developers-docs' }
        ],

        editLink: {
            pattern: 'https://github.com/fluentcrm/fluent-crm-developers-docs/edit/master/src/:path',
            text: 'Edit this page on GitHub'
        },

        lastUpdated: {
            text: 'Last updated'
        },

        search: {
            provider: 'algolia',
            options: {
                appId: '2PWH5XIPGO',
                apiKey: '9d00a167e089bf90059b2085cc88559c',
                indexName: 'crawler_FluentCRM Developers Docs'
            }
        }
    },

}))
