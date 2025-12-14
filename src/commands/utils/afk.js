const { container, text, row, button } = require('../../../api/components')
const { color } = require('../../../handlers/config')
const afk = require('../../../handlers/afk')

module.exports = {
    name: 'afk',
    aliases: [],
    description: 'Set your AFK status.',

    async execute(ctx) {
        const reason = ctx.args.join(' ') || 'AFK'

        const existing = await afk.get(ctx.userId, ctx.guildId)
        if (existing) {
            await afk.remove(ctx.userId, ctx.guildId)
            return ctx.reply({
                components: [container([text(`Welcome back. You were AFK for <t:${Math.floor(existing.timestamp / 1000)}:R>.`)], { color })],
                flags: 32768
            })
        }

        await ctx.reply({
            components: [
                container([text(`**Set AFK:** ${reason}\nWhere should this apply?`)], { color }),
                row([
                    button({ label: 'This Server', id: 'afk_server', style: button.secondary }),
                    button({ label: 'All Servers', id: 'afk_global', style: button.primary })
                ])
            ],
            flags: 32768
        }).then(msg => {
            if (msg?.id) {
                ctx.bot.afkSetup = ctx.bot.afkSetup || new Map()
                ctx.bot.afkSetup.set(msg.id, {
                    userId: ctx.userId,
                    guildId: ctx.guildId,
                    reason,
                    expires: Date.now() + 60000
                })
            }
        })
    }
}
