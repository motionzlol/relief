const { container, section, text, thumbnail } = require('../../../api/components')
const { color } = require('../../../handlers/config')
const { server } = require('../../../handlers/database')

module.exports = {
    name: 'gm',
    aliases: ['servermessages', 'guildmessages'],
    description: 'View total message count for this server.',
    options: [],

    async execute(ctx) {
        if (!ctx.guildId) {
            return ctx.reply('This command can only be used in a server.', true)
        }

        const messages = await server.getMessages(ctx.guildId)
        const avatar = ctx.bot.user.avatar ? `https://cdn.discordapp.com/avatars/${ctx.bot.user.id}/${ctx.bot.user.avatar}.png` : 'https://cdn.discordapp.com/embed/avatars/0.png'

        const total = messages?.total || 0
        const today = messages?.today || 0

        await ctx.reply({
            components: [
                container([
                    section(
                        [text(`**Server Messages**\n-# Total: ${total.toLocaleString()}\n-# Today: ${today.toLocaleString()}`)],
                        thumbnail(avatar)
                    )
                ], { color })
            ],
            flags: 32768
        })
    }
}
