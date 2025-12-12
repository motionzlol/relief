const { option } = require('../../../api/slash')
const { PERMISSIONS, canModerate } = require('../../../utils/context')
const { error } = require('../../../utils/errors')
const { server } = require('../../../handlers/database')
const { container, text, separator, row, button, select, modal, textInput } = require('../../../api/components')
const { registerComponent, registerModal } = require('../../events/interaction')

function isUserId(str) {
    return /^\d{17,19}$/.test(str)
}

function buildSingleCase(c, guildId, showEditSelect = false) {
    const relTime = c.timestamp ? `<t:${Math.floor(c.timestamp / 1000)}:R>` : 'unknown'
    const expires = c.expiresAt ? `<t:${Math.floor(c.expiresAt / 1000)}:f>` : 'never'
    const status = c.revoked ? ' ~~revoked~~' : ''

    const components = [
        container([
            text(`### \`${c.id}\` ${c.type || 'unknown'}${status}`),
            separator({ divider: false, spacing: separator.small }),
            text(`**user:** <@${c.userId}>\n**reason:** ${c.reason || 'no reason'}\n**moderator:** <@${c.moderatorId || 'unknown'}>\n**created:** ${relTime}\n**expires:** ${expires}`)
        ], { color: c.revoked ? 0x5865f2 : 0x2b2d31 }),
        row([
            button({ label: c.revoked ? 'Revoked' : 'Revoke', style: button.secondary, id: `case_revoke_${guildId}_${c.id}`, disabled: c.revoked }),
            button({ label: 'Edit', style: button.secondary, id: `case_edit_${guildId}_${c.id}` })
        ])
    ]

    if (showEditSelect) {
        components.push(row([
            select({
                id: `case_editsel_${guildId}_${c.id}`,
                placeholder: 'choose field to edit...',
                options: [
                    select.option('Reason', 'reason', 'edit the case reason'),
                    select.option('Expires', 'expires', 'edit expiry date')
                ]
            })
        ]))
    }

    return { components, flags: 32768 }
}

function buildCasePage(cases, page, label, cacheKey, showSelect = false) {
    const c = cases[page]
    const total = cases.length
    const relTime = c.timestamp ? `<t:${Math.floor(c.timestamp / 1000)}:R>` : 'unknown'
    const expires = c.expiresAt ? `<t:${Math.floor(c.expiresAt / 1000)}:f>` : 'never'
    const status = c.revoked ? ' ~~revoked~~' : ''

    const components = [
        container([
            text(`## ${label}`),
            separator({ spacing: separator.small }),
            text(`### \`${c.id}\` ${c.type || 'unknown'}${status}`),
            separator({ divider: false, spacing: separator.small }),
            text(`**user:** <@${c.userId}>\n**reason:** ${c.reason || 'no reason'}\n**moderator:** <@${c.moderatorId || 'unknown'}>\n**created:** ${relTime}\n**expires:** ${expires}`)
        ], { color: c.revoked ? 0x5865f2 : 0x2b2d31 }),
        row([
            button({ label: 'Previous', style: button.secondary, id: `cases_btn_${cacheKey}_${page - 1}`, disabled: page === 0 }),
            button({ label: `${page + 1}/${total}`, style: button.secondary, id: `cases_jump_${cacheKey}_${page}` }),
            button({ label: 'Next', style: button.secondary, id: `cases_btn_${cacheKey}_${page + 1}`, disabled: page >= total - 1 })
        ])
    ]

    if (showSelect) {
        const pageOptions = cases.map((cs, i) => 
            select.option(`Page ${i + 1} - ${cs.id}`, `${i}`, cs.reason?.slice(0, 50) || 'no reason', i === page)
        )
        components.push(row([
            select({ id: `cases_sel_${cacheKey}`, placeholder: 'jump to page...', options: pageOptions })
        ]))
    }

    return { components, flags: 32768 }
}

const casesCache = new Map()
const labelCache = new Map()
const singleCaseCache = new Map()

async function getCachedCases(cacheKey) {
    return casesCache.get(cacheKey)
}

function setCachedCases(cacheKey, cases, label) {
    casesCache.set(cacheKey, cases)
    labelCache.set(cacheKey, label)
    setTimeout(() => {
        casesCache.delete(cacheKey)
        labelCache.delete(cacheKey)
    }, 300000)
}

registerComponent('cases_btn_', async (bot, interaction, customId) => {
    const parts = customId.replace('cases_btn_', '').split('_')
    const page = parseInt(parts.pop())
    const cacheKey = parts.join('_')

    if (isNaN(page)) {
        return bot.request('POST', `/interactions/${interaction.id}/${interaction.token}/callback`, { type: 6 })
    }

    const cases = await getCachedCases(cacheKey)
    const label = labelCache.get(cacheKey) || 'cases'
    if (!cases || !cases[page]) {
        return bot.request('POST', `/interactions/${interaction.id}/${interaction.token}/callback`, { type: 6 })
    }

    bot.request('POST', `/interactions/${interaction.id}/${interaction.token}/callback`, {
        type: 7,
        data: buildCasePage(cases, page, label, cacheKey)
    })
})

registerComponent('cases_sel_', async (bot, interaction, customId, values) => {
    const cacheKey = customId.replace('cases_sel_', '')
    const page = parseInt(values[0])

    if (isNaN(page)) {
        return bot.request('POST', `/interactions/${interaction.id}/${interaction.token}/callback`, { type: 6 })
    }

    const cases = await getCachedCases(cacheKey)
    const label = labelCache.get(cacheKey) || 'cases'
    if (!cases || !cases[page]) {
        return bot.request('POST', `/interactions/${interaction.id}/${interaction.token}/callback`, { type: 6 })
    }

    bot.request('POST', `/interactions/${interaction.id}/${interaction.token}/callback`, {
        type: 7,
        data: buildCasePage(cases, page, label, cacheKey, false)
    })
})

registerComponent('cases_jump_', async (bot, interaction, customId) => {
    const parts = customId.replace('cases_jump_', '').split('_')
    const page = parseInt(parts.pop())
    const cacheKey = parts.join('_')

    const cases = await getCachedCases(cacheKey)
    const label = labelCache.get(cacheKey) || 'cases'
    if (!cases) {
        return bot.request('POST', `/interactions/${interaction.id}/${interaction.token}/callback`, { type: 6 })
    }

    bot.request('POST', `/interactions/${interaction.id}/${interaction.token}/callback`, {
        type: 7,
        data: buildCasePage(cases, page || 0, label, cacheKey, true)
    })
})

registerComponent('case_revoke_', async (bot, interaction, customId) => {
    const parts = customId.replace('case_revoke_', '').split('_')
    const caseId = parts.pop()
    const guildId = parts.join('_')

    const updated = await server.updateCase(guildId, caseId, { revoked: true })
    if (!updated) {
        return bot.request('POST', `/interactions/${interaction.id}/${interaction.token}/callback`, { type: 6 })
    }

    singleCaseCache.set(`${guildId}_${caseId}`, updated)

    bot.request('POST', `/interactions/${interaction.id}/${interaction.token}/callback`, {
        type: 7,
        data: buildSingleCase(updated, guildId)
    })
})

registerComponent('case_edit_', async (bot, interaction, customId) => {
    const parts = customId.replace('case_edit_', '').split('_')
    const caseId = parts.pop()
    const guildId = parts.join('_')

    let c = singleCaseCache.get(`${guildId}_${caseId}`)
    if (!c) {
        c = await server.getCase(guildId, caseId)
        if (c) singleCaseCache.set(`${guildId}_${caseId}`, c)
    }

    if (!c) {
        return bot.request('POST', `/interactions/${interaction.id}/${interaction.token}/callback`, { type: 6 })
    }

    bot.request('POST', `/interactions/${interaction.id}/${interaction.token}/callback`, {
        type: 7,
        data: buildSingleCase(c, guildId, true)
    })
})

registerComponent('case_editsel_', async (bot, interaction, customId, values) => {
    const parts = customId.replace('case_editsel_', '').split('_')
    const caseId = parts.pop()
    const guildId = parts.join('_')
    const field = values[0]

    let c = singleCaseCache.get(`${guildId}_${caseId}`)
    if (!c) {
        c = await server.getCase(guildId, caseId)
    }

    if (field === 'reason') {
        bot.request('POST', `/interactions/${interaction.id}/${interaction.token}/callback`, {
            type: 9,
            data: modal(`case_modal_reason_${guildId}_${caseId}`, 'edit reason', [
                row([textInput({ id: 'reason', label: 'reason', style: textInput.paragraph, value: c?.reason || '', max: 500 })])
            ])
        })
    } else if (field === 'expires') {
        bot.request('POST', `/interactions/${interaction.id}/${interaction.token}/callback`, {
            type: 9,
            data: modal(`case_modal_expires_${guildId}_${caseId}`, 'edit expiry', [
                row([textInput({ id: 'expires', label: 'expires in days (0 = never)', style: textInput.short, value: '', max: 10 })])
            ])
        })
    }
})

registerModal('case_modal_reason_', async (bot, interaction, customId, fields) => {
    const parts = customId.replace('case_modal_reason_', '').split('_')
    const caseId = parts.pop()
    const guildId = parts.join('_')

    const updated = await server.updateCase(guildId, caseId, { reason: fields.reason })
    if (!updated) {
        return bot.request('POST', `/interactions/${interaction.id}/${interaction.token}/callback`, { type: 6 })
    }

    singleCaseCache.set(`${guildId}_${caseId}`, updated)

    bot.request('POST', `/interactions/${interaction.id}/${interaction.token}/callback`, {
        type: 7,
        data: buildSingleCase(updated, guildId)
    })
})

registerModal('case_modal_expires_', async (bot, interaction, customId, fields) => {
    const parts = customId.replace('case_modal_expires_', '').split('_')
    const caseId = parts.pop()
    const guildId = parts.join('_')

    const days = parseInt(fields.expires) || 0
    const expiresAt = days > 0 ? Date.now() + (days * 24 * 60 * 60 * 1000) : null

    const updated = await server.updateCase(guildId, caseId, { expiresAt })
    if (!updated) {
        return bot.request('POST', `/interactions/${interaction.id}/${interaction.token}/callback`, { type: 6 })
    }

    singleCaseCache.set(`${guildId}_${caseId}`, updated)

    bot.request('POST', `/interactions/${interaction.id}/${interaction.token}/callback`, {
        type: 7,
        data: buildSingleCase(updated, guildId)
    })
})

module.exports = {
    name: 'cases',
    description: 'view moderation cases',
    options: [
        option('case_id', 'specific case ID to view', option.string, false),
        option('user', 'user to view cases for', option.user, false)
    ],
    run: async ctx => {
        if (!ctx.guildId) {
            return error(ctx, 'serverOnly')
        }

        if (!await canModerate(ctx, PERMISSIONS.TIMEOUT_MEMBERS)) {
            return error(ctx, 'noPermission')
        }

        const arg = ctx.getOption('case_id') || ctx.args[0]
        const targetId = ctx.getOption('user')

        if (arg && !arg.startsWith('<@')) {
            if (isUserId(arg)) {
                const cases = await server.getCases(ctx.guildId, arg)
                if (!cases || cases.length === 0) {
                    return ctx.reply('no cases found')
                }
                const cacheKey = `${ctx.guildId}_${arg}`
                const label = `cases for <@${arg}>`
                setCachedCases(cacheKey, cases, label)
                return ctx.reply(buildCasePage(cases, 0, label, cacheKey)).catch(e => console.error('cases reply error:', e))
            }

            const singleCase = await server.getCase(ctx.guildId, arg)
            if (singleCase) {
                singleCaseCache.set(`${ctx.guildId}_${arg}`, singleCase)
                return ctx.reply(buildSingleCase(singleCase, ctx.guildId)).catch(e => console.error('cases reply error:', e))
            }
            return ctx.reply('case not found')
        }

        const userId = targetId ? targetId.replace(/[<@!>]/g, '') : null
        const cases = await server.getCases(ctx.guildId, userId)

        if (!cases || cases.length === 0) {
            return ctx.reply('no cases found')
        }

        const cacheKey = `${ctx.guildId}_${userId || 'all'}`
        const label = userId ? `cases for <@${userId}>` : 'all server cases'
        setCachedCases(cacheKey, cases, label)

        ctx.reply(buildCasePage(cases, 0, label, cacheKey)).catch(e => console.error('cases reply error:', e))
    }
}
