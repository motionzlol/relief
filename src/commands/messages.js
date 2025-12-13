const { container, text, separator } = require('../../api/components')
const { user } = require('../../handlers/database')

module.exports = {
    name: 'messages',
    description: 'View your message count in this server.',
    options: [],
    run: async ctx => {
        if (!ctx.guildId) {
            return ctx.reply('This command can only be used in a server.')
        }

        const arg = ctx.args[0]?.replace(/[<@!>]/g, '')
        const targetId = ctx.getOption('user') || (arg && arg.length > 0 ? arg : null) || ctx.userId
        const member = await ctx.bot.getGuildMember(ctx.guildId, targetId).catch(() => null)

        if (!member) {
            return ctx.reply('User not found.')
        }

        const displayName = member.nick || member.user.global_name || member.user.username
        const data = await user.getMessages(targetId, ctx.guildId)

        const total = data?.total || 0
        const today = data?.today || 0

        ctx.reply({
            components: [
                container([
                    text(`## ${displayName}'s Messages`),
                    separator({ spacing: separator.small }),
                    text(`All time • **${total.toLocaleString()}** messages in this server.`),
                    text(`Today • **${today.toLocaleString()}** messages in this server.`),
                    separator({ spacing: separator.small }),
                    text('-# Messages are updated in real time.')
                ], { color: 0xf49cb4 })
            ],
            flags: 32768
        }).catch(e => console.error('messages reply error:', e))
    }
}
