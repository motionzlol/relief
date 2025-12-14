const { container, section, text, thumbnail } = require('../../../api/components')
const { color } = require('../../../handlers/config')

module.exports = {
    name: 'ping',
    aliases: ['latency', 'pong'],
    description: 'Check the bot latency.',
    options: [],

    async execute(ctx) {
        const start = Date.now()

        if (ctx.isInteraction) {
            await ctx.defer()
            const latency = Date.now() - start

            await ctx.reply({
                components: [
                    container([
                        section(
                            [text(`**Latency**\n${latency}ms`)],
                            thumbnail(ctx.bot.user.avatar ? `https://cdn.discordapp.com/avatars/${ctx.bot.user.id}/${ctx.bot.user.avatar}.png` : 'https://cdn.discordapp.com/embed/avatars/0.png')
                        )
                    ], { color })
                ],
                flags: 32768
            })
        } else {
            const msg = await ctx.reply({
                components: [
                    container([
                        section(
                            [text(`**Latency**\nPinging...`)],
                            thumbnail(ctx.bot.user.avatar ? `https://cdn.discordapp.com/avatars/${ctx.bot.user.id}/${ctx.bot.user.avatar}.png` : 'https://cdn.discordapp.com/embed/avatars/0.png')
                        )
                    ], { color })
                ],
                flags: 32768
            })

            const latency = Date.now() - start

            await ctx.bot.request('PATCH', `/channels/${ctx.channelId}/messages/${msg.id}`, {
                components: [
                    container([
                        section(
                            [text(`**Latency**\n${latency}ms`)],
                            thumbnail(ctx.bot.user.avatar ? `https://cdn.discordapp.com/avatars/${ctx.bot.user.id}/${ctx.bot.user.avatar}.png` : 'https://cdn.discordapp.com/embed/avatars/0.png')
                        )
                    ], { color })
                ],
                flags: 32768
            })
        }
    }
}
