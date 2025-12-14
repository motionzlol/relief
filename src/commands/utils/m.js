const { container, section, text, thumbnail } = require('../../../api/components')
const { color } = require('../../../handlers/config')
const { user } = require('../../../handlers/database')

module.exports = {
    name: 'm',
    aliases: ['messages', 'msgs'],
    description: 'View your message count in this server.',
    options: [],

    async execute(ctx) {
        if (!ctx.guildId) {
            return ctx.reply('This command can only be used in a server.', true)
        }

        const messages = await user.getMessages(ctx.userId, ctx.guildId)
        const avatar = ctx.user.avatar ? `https://cdn.discordapp.com/avatars/${ctx.userId}/${ctx.user.avatar}.png` : 'https://cdn.discordapp.com/embed/avatars/0.png'

        const total = messages?.total || 0
        const today = messages?.today || 0

        await ctx.reply({
            components: [
                container([
                    section(
                        [text(`**Your Messages**\n-# Total: ${total.toLocaleString()}\n-# Today: ${today.toLocaleString()}`)],
                        thumbnail(avatar)
                    )
                ], { color })
            ],
            flags: 32768
        })
    }
}
