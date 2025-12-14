const commands = require('../commands')
const { fromInteraction } = require('../../handlers/context')
const { container, text, separator, row, button } = require('../../api/components')
const { color } = require('../../handlers/config')
const duration = require('../../utils/duration')
const afk = require('../../handlers/afk')

async function interaction(bot, data) {
    if (data.type === 2) {
        const command = commands.get(data.data.name)
        if (!command) return

        const ctx = fromInteraction(bot, data)

        try {
            await command.execute(ctx)
        } catch (err) {
            console.error(`Error executing ${data.data.name}:`, err)
        }
        return
    }

    if (data.type === 3) {
        const customId = data.data.custom_id
        if (customId?.startsWith('cases_')) {
            await handleCasesPagination(bot, data)
        } else if (customId?.startsWith('cmds_')) {
            await handleCommandsPagination(bot, data)
        } else if (customId?.startsWith('afk_')) {
            await handleAfkSetup(bot, data)
        } else if (customId?.startsWith('snipe_')) {
            await handleSnipePagination(bot, data)
        }
    }
}

async function handleCasesPagination(bot, data) {
    const messageId = data.message?.id
    const userId = data.member?.user?.id || data.user?.id
    const customId = data.data.custom_id

    bot.casesPagination = bot.casesPagination || new Map()
    const state = bot.casesPagination.get(messageId)

    if (!state) {
        return bot.reply(data, { content: 'This pagination has expired.', flags: 64 })
    }

    if (state.userId !== userId) {
        return bot.reply(data, { content: 'You cannot use this.', flags: 64 })
    }

    if (Date.now() > state.expires) {
        bot.casesPagination.delete(messageId)
        return bot.reply(data, { content: 'This pagination has expired.', flags: 64 })
    }

    let newPage = state.page
    if (customId === 'cases_prev') newPage--
    if (customId === 'cases_next') newPage++

    if (newPage < 1) newPage = 1
    if (newPage > state.totalPages) newPage = state.totalPages

    state.page = newPage
    state.expires = Date.now() + 300000

    const embed = await buildCasesPage(bot, state.cases, newPage, state.totalPages, state.title)

    await bot.request('POST', `/interactions/${data.id}/${data.token}/callback`, {
        type: 7,
        data: embed
    })
}

async function buildCasesPage(bot, allCases, page, totalPages, title) {
    const c = allCases[page - 1]

    const typeLabels = {
        warn: 'Warning',
        mute: 'Timeout',
        unmute: 'Timeout Removed',
        kick: 'Kick',
        ban: 'Ban',
        tempban: 'Temporary Ban',
        unban: 'Unban'
    }

    const target = await bot.getUser(c.userId).catch(() => null)
    const mod = await bot.getUser(c.moderatorId).catch(() => null)

    const dur = c.expiresAt ? ` • ${duration.format(c.expiresAt - c.timestamp)}` : ''

    let content = `## ${typeLabels[c.type] || c.type}${dur}\n`
    content += `-# Case \`${c.id}\` • <t:${Math.floor(c.timestamp / 1000)}:f>\n`
    content += `**User** ${target?.username || 'Unknown'} \`${c.userId}\`\n`
    content += `**Moderator** ${mod?.username || 'Unknown'}\n`
    content += `**Reason** ${c.reason || 'No reason provided.'}`

    if (c.proof) {
        content += `\n**Proof** [View Message](${c.proof.link})`
    }

    const components = [container([text(content)], { color })]

    if (totalPages > 1) {
        components.push(
            row([
                button({ label: 'Previous', id: 'cases_prev', style: button.secondary, disabled: page <= 1 }),
                button({ label: `${page}/${totalPages}`, id: 'cases_page', style: button.secondary, disabled: true }),
                button({ label: 'Next', id: 'cases_next', style: button.secondary, disabled: page >= totalPages })
            ])
        )
    }

    return { components, flags: 32768 }
}

async function handleCommandsPagination(bot, data) {
    const messageId = data.message?.id
    const userId = data.member?.user?.id || data.user?.id
    const customId = data.data.custom_id

    bot.commandsPagination = bot.commandsPagination || new Map()
    const state = bot.commandsPagination.get(messageId)

    if (!state) {
        return bot.reply(data, { content: 'This pagination has expired.', flags: 64 })
    }

    if (state.userId !== userId) {
        return bot.reply(data, { content: 'You cannot use this.', flags: 64 })
    }

    if (Date.now() > state.expires) {
        bot.commandsPagination.delete(messageId)
        return bot.reply(data, { content: 'This pagination has expired.', flags: 64 })
    }

    let newPage = state.page
    if (customId === 'cmds_prev') newPage--
    if (customId === 'cmds_next') newPage++

    if (newPage < 1) newPage = 1
    if (newPage > state.totalPages) newPage = state.totalPages

    state.page = newPage
    state.expires = Date.now() + 300000

    const embed = buildCommandsPage(state.pages, newPage, state.totalPages)

    await bot.request('POST', `/interactions/${data.id}/${data.token}/callback`, {
        type: 7,
        data: embed
    })
}

function buildCommandsPage(pages, page, totalPages) {
    const current = pages[page - 1]

    const components = [container([text(current.content)], { color })]

    if (totalPages > 1) {
        components.push(
            row([
                button({ label: 'Previous', id: 'cmds_prev', style: button.secondary, disabled: page <= 1 }),
                button({ label: `${page}/${totalPages}`, id: 'cmds_page', style: button.secondary, disabled: true }),
                button({ label: 'Next', id: 'cmds_next', style: button.secondary, disabled: page >= totalPages })
            ])
        )
    }

    return { components, flags: 32768 }
}

async function handleAfkSetup(bot, data) {
    const messageId = data.message?.id
    const userId = data.member?.user?.id || data.user?.id
    const customId = data.data.custom_id

    bot.afkSetup = bot.afkSetup || new Map()
    const state = bot.afkSetup.get(messageId)

    if (!state || state.userId !== userId) {
        return bot.reply(data, { content: 'You cannot use this.', flags: 64 })
    }

    if (Date.now() > state.expires) {
        bot.afkSetup.delete(messageId)
        return bot.reply(data, { content: 'This has expired.', flags: 64 })
    }

    const global = customId === 'afk_global'
    await afk.set(userId, state.reason, global, state.guildId)
    bot.afkSetup.delete(messageId)

    const scope = global ? 'all servers' : 'this server'

    await bot.request('POST', `/interactions/${data.id}/${data.token}/callback`, {
        type: 7,
        data: {
            components: [container([text(`You are now AFK: ${state.reason}\n-# Applies to ${scope}`)], { color })],
            flags: 32768
        }
    })
}

async function handleSnipePagination(bot, data) {
    const messageId = data.message?.id
    const userId = data.member?.user?.id || data.user?.id
    const customId = data.data.custom_id

    bot.snipePagination = bot.snipePagination || new Map()
    const state = bot.snipePagination.get(messageId)

    if (!state) {
        return bot.reply(data, { content: 'This pagination has expired.', flags: 64 })
    }

    if (state.userId !== userId) {
        return bot.reply(data, { content: 'You cannot use this.', flags: 64 })
    }

    if (Date.now() > state.expires) {
        bot.snipePagination.delete(messageId)
        return bot.reply(data, { content: 'This pagination has expired.', flags: 64 })
    }

    let newPage = state.page
    if (customId === 'snipe_prev') newPage--
    if (customId === 'snipe_next') newPage++

    if (newPage < 1) newPage = 1
    if (newPage > state.totalPages) newPage = state.totalPages

    state.page = newPage
    state.expires = Date.now() + 300000

    const embed = buildSnipePage(state.messages, newPage, state.totalPages)

    await bot.request('POST', `/interactions/${data.id}/${data.token}/callback`, {
        type: 7,
        data: embed
    })
}

function buildSnipePage(messages, page, totalPages) {
    const msg = messages[page - 1]

    let content = `## ${msg.author.username}\n`
    content += `-# Deleted <t:${Math.floor(msg.timestamp / 1000)}:R>\n`
    content += msg.content || '-# No text content'

    if (msg.attachments?.length) {
        content += `\n-# ${msg.attachments.length} attachment${msg.attachments.length > 1 ? 's' : ''}`
    }

    const components = [container([text(content)], { color })]

    if (totalPages > 1) {
        components.push(
            row([
                button({ label: 'Previous', id: 'snipe_prev', style: button.secondary, disabled: page <= 1 }),
                button({ label: `${page}/${totalPages}`, id: 'snipe_page', style: button.secondary, disabled: true }),
                button({ label: 'Next', id: 'snipe_next', style: button.secondary, disabled: page >= totalPages })
            ])
        )
    }

    return { components, flags: 32768 }
}

module.exports = interaction
