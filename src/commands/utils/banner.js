const { container, text, row, button, media } = require('../../../api/components')
const { color } = require('../../../handlers/config')

module.exports = {
    name: 'banner',
    aliases: [],
    description: 'Get a user\'s banner.',

    async execute(ctx) {
        const mention = ctx.args[0]
        const targetId = mention?.replace(/[<@!>]/g, '') || ctx.userId

        if (!/^\d+$/.test(targetId)) return ctx.reply('Invalid user.')

        const user = await ctx.bot.getUser(targetId).catch(() => null)
        if (!user || user.code) return ctx.reply('User not found.')

        if (!user.banner) {
            if (user.accent_color) {
                const hex = user.accent_color.toString(16).padStart(6, '0')
                return ctx.reply({
                    components: [
                        container([
                            text(`## ${user.username}'s Banner\nNo banner, but their accent color is \`#${hex}\`.`)
                        ], { color: user.accent_color })
                    ],
                    flags: 32768
                })
            }
            return ctx.reply('This user has no banner.')
        }

        const ext = user.banner.startsWith('a_') ? 'gif' : 'png'
        const url = `https://cdn.discordapp.com/banners/${user.id}/${user.banner}.${ext}?size=4096`

        await ctx.reply({
            components: [
                container([
                    text(`## ${user.username}'s Banner`),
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
