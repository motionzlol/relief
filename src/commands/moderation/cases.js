const { container, text, row, button } = require('../../../api/components')
const { color } = require('../../../handlers/config')
const { server } = require('../../../handlers/database')
const { canTimeout } = require('../../../utils/permissions')
const duration = require('../../../utils/duration')

module.exports = {
    name: 'cases',
    aliases: ['history', 'modlogs', 'infractions'],
    description: 'View cases for a user or the entire server.',

    async execute(ctx) {
        if (!ctx.guildId) return ctx.reply('This command can only be used in a server.')
        if (!canTimeout(await ctx.getPermissions())) return ctx.reply('You need the Moderate Members permission.')

        const mention = ctx.args[0]
        const targetId = mention?.replace(/[<@!>]/g, '')
        const isUser = targetId && /^\d+$/.test(targetId)

        const allCases = await server.getCases(ctx.guildId, isUser ? targetId : null)
        if (!allCases.length) return ctx.reply(isUser ? 'No cases found for this user.' : 'No cases found.')

        const totalPages = allCases.length
        const page = 1

        const target = isUser ? await ctx.bot.getUser(targetId).catch(() => null) : null
        const title = target ? `Cases for ${target.username}` : 'Server Cases'

        const embed = await buildPage(ctx.bot, allCases, page, totalPages, title)
        const msg = await ctx.reply(embed)

        if (totalPages > 1 && msg?.id) {
            ctx.bot.casesPagination = ctx.bot.casesPagination || new Map()
            ctx.bot.casesPagination.set(msg.id, {
                cases: allCases,
                page,
                totalPages,
                title,
                userId: ctx.userId,
                expires: Date.now() + 300000
            })
        }
    }
}

async function buildPage(bot, allCases, page, totalPages, title) {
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

module.exports.buildPage = buildPage
