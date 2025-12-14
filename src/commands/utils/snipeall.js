const { container, text, row, button } = require('../../../api/components')
const { color } = require('../../../handlers/config')
const snipe = require('../../../handlers/snipe')

module.exports = {
    name: 'snipeall',
    aliases: ['sa', 'snipelist'],
    description: 'View all recently deleted messages.',

    async execute(ctx) {
        if (!ctx.guildId) return ctx.reply('This command can only be used in a server.')

        const messages = snipe.getAll(ctx.channelId)
        if (!messages.length) return ctx.reply('Nothing to snipe.')

        const page = 1
        const totalPages = messages.length

        const embed = buildPage(messages, page, totalPages)
        const msg = await ctx.reply(embed)

        if (totalPages > 1 && msg?.id) {
            ctx.bot.snipePagination = ctx.bot.snipePagination || new Map()
            ctx.bot.snipePagination.set(msg.id, {
                messages,
                page,
                totalPages,
                channelId: ctx.channelId,
                userId: ctx.userId,
                expires: Date.now() + 300000
            })
        }
    }
}

function buildPage(messages, page, totalPages) {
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

module.exports.buildPage = buildPage
