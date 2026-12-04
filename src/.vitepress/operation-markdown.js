import fs from 'node:fs'

const component = /<OAOperation operationId="([^"]+)" specUrl="(\/openapi\/[\w/-]+\.json)"\s*\/>/

/** Follow required parents only. Array item paths apply to each supplied item. */
function requiredBodyFields(schema, definitions, prefix = '', ancestors = []) {
    if (schema?.$ref?.startsWith('#/components/schemas/')) {
        schema = definitions?.[schema.$ref.slice('#/components/schemas/'.length)]
    }
    if (!schema || ancestors.includes(schema)) return []
    const visited = [...ancestors, schema]
    if (schema.items) return requiredBodyFields(schema.items, definitions, prefix + '[]', visited)

    return (schema.required || []).flatMap(name => {
        const field = prefix ? prefix + '.' + name : name
        return [field, ...requiredBodyFields(schema.properties?.[name], definitions, field, visited)]
    })
}

/** Use the operation's OpenAPI contract for both the page introduction and plain Markdown. */
export function operationMarkdown(source, plainText = false) {
    return source.replace(component, (tag, operationId, specUrl) => {
        const specFile = new URL('../public' + specUrl, import.meta.url)
        const spec = JSON.parse(fs.readFileSync(specFile, 'utf8'))
        for (const [route, pathItem] of Object.entries(spec.paths)) {
            for (const [method, operation] of Object.entries(pathItem)) {
                if (operation.operationId !== operationId) continue

                const groups = []
                const fieldNames = names => names.map(name => '`' + name + '`').join(', ')
                const parameters = [...(pathItem.parameters || []), ...(operation.parameters || [])]
                for (const location of ['path', 'query', 'header', 'cookie']) {
                    const names = parameters.filter(p => p.in === location && p.required).map(p => p.name)
                    if (names.length) groups.push([location, fieldNames(names)])
                }
                const bodies = Object.entries(operation.requestBody?.content || {})
                for (const [type, body] of bodies) {
                    const names = requiredBodyFields(body.schema, spec.components?.schemas)
                    if (names.length) groups.push([bodies.length > 1 ? 'body (' + type + ')' : 'body', fieldNames(names)])
                }

                const requirements = groups.map(([label, names]) =>
                    '- **' + label[0].toUpperCase() + label.slice(1) + '** ' + names
                ).join('\n')
                const summary = requirements ? '**Required inputs**\n\n' + requirements : ''

                if (plainText) {
                    return [
                        '# ' + operation.summary,
                        '`' + method.toUpperCase() + ' ' + route + '`',
                        operation.description?.replace(/<!--[^>]*-->/g, '').trim(),
                        summary,
                        '[Full OpenAPI specification](https://developers.fluentcrm.com' + specUrl + ')'
                    ].filter(Boolean).join('\n\n')
                }
                if (!summary) return tag
                return tag.replace(/\s*\/>$/, '>') + '\n<template #description="{ operation }">\n' +
                    '<OAMarkdown v-if="operation.description" :content="operation.description" />\n\n' +
                    '<section class="api-required-inputs">\n\n' + summary +
                    '\n\n</section>\n</template>\n</OAOperation>'
            }
        }
        throw new Error('Missing OpenAPI operation ' + operationId + ' in ' + specUrl)
    })
}
