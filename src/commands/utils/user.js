const { container, section, text, thumbnail } = require('../../../api/components')
const { color } = require('../../../handlers/config')
const { user } = require('../../../handlers/database')

module.exports = {
    name: 'user',
    aliases: ['settings', 'me'],
    description: 'View your personal settings.',
    options: [],

    async execute(ctx) {
        const settings = await user.getSettings(ctx.userId)
        const avatar = ctx.user.avatar ? `https://cdn.discordapp.com/avatars/${ctx.userId}/${ctx.user.avatar}.png` : 'https://cdn.discordapp.com/embed/avatars/0.png'

        const prefix = settings?.prefix || 'Not set'

        await ctx.reply({
            components: [
                container([
                    section(
                        [text(`**Your Settings**\n-# Prefix: ${prefix}`)],
                        thumbnail(avatar)
                    )
                ], { color })
            ],
            flags: 32768
        })
    }
}
