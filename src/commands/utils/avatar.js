const { container, text, row, button, media } = require('../../../api/components')
const { color } = require('../../../handlers/config')

module.exports = {
    name: 'avatar',
    aliases: ['av', 'pfp'],
    description: 'Get a user\'s avatar.',

    async execute(ctx) {
        const mention = ctx.args[0]
        const targetId = mention?.replace(/[<@!>]/g, '') || ctx.userId

        if (!/^\d+$/.test(targetId)) return ctx.reply('Invalid user.')

        const user = await ctx.bot.getUser(targetId).catch(() => null)
        if (!user || user.code) return ctx.reply('User not found.')

        const ext = user.avatar?.startsWith('a_') ? 'gif' : 'png'
        const url = user.avatar
            ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=4096`
            : `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(user.id) >> 22n) % 6n)}.png`

        await ctx.reply({
            components: [
                container([
                    text(`## ${user.username}'s Avatar`),
                    media(url)
                ], { color }),
                row([
                    button({ label: 'Open in Browser', style: button.link, url })
                ])
            ],
            flags: 32768
        })
    }
}
