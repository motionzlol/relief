const { container, text, row, button } = require('../../../api/components')
const { color } = require('../../../handlers/config')
const commands = require('../index')

module.exports = {
    name: 'commands',
    aliases: ['cmds', 'help'],
    description: 'View all available commands.',

    async execute(ctx) {
        const allCommands = commands.getAll()
        const categories = {}

        for (const cmd of allCommands) {
            const category = cmd.category || 'Other'
            if (!categories[category]) categories[category] = []
            categories[category].push(cmd)
        }

        const pages = []
        for (const [cat, cmds] of Object.entries(categories)) {
            let content = `## ${cat}\n`
            for (const cmd of cmds) {
                const aliases = cmd.aliases?.length ? ` \`${cmd.aliases.join('\` \`')}\`` : ''
                content += `**${cmd.name}**${aliases}\n-# ${cmd.description || 'No description.'}\n`
            }
            pages.push({ title: cat, content: content.trim() })
        }

        if (!pages.length) return ctx.reply('No commands found.')

        const totalPages = pages.length
        const page = 1

        const embed = buildPage(pages, page, totalPages)
        const msg = await ctx.reply(embed)

        if (totalPages > 1 && msg?.id) {
            ctx.bot.commandsPagination = ctx.bot.commandsPagination || new Map()
            ctx.bot.commandsPagination.set(msg.id, {
                pages,
                page,
                totalPages,
                userId: ctx.userId,
                expires: Date.now() + 300000
            })
        }
    }
}

function buildPage(pages, page, totalPages) {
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

module.exports.buildPage = buildPage
