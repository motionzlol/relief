const { container, section, text, thumbnail } = require('../../../api/components')
const { color } = require('../../../handlers/config')
const { user } = require('../../../handlers/database')
const { option } = require('../../../api/slash')

module.exports = {
    name: 'selfprefix',
    aliases: ['sp', 'myprefix'],
    description: 'Set your personal prefix.',
    options: [
        option('prefix', 'Your personal prefix.', option.string, false)
    ],

    async execute(ctx) {
        const newPrefix = ctx.getArg('prefix', 0)
        const avatar = ctx.user.avatar ? `https://cdn.discordapp.com/avatars/${ctx.userId}/${ctx.user.avatar}.png` : 'https://cdn.discordapp.com/embed/avatars/0.png'

        if (!newPrefix) {
            const settings = await user.getSettings(ctx.userId)
            const current = settings?.prefix || 'Not set'

            return ctx.reply({
                components: [
                    container([
                        section(
                            [text(`**Personal Prefix**\n${current}`)],
                            thumbnail(avatar)
                        )
                    ], { color })
                ],
                flags: 32768
            })
        }

        await user.setPrefix(ctx.userId, newPrefix)

        await ctx.reply({
            components: [
                container([
                    section(
                        [text(`**Prefix Updated**\n${newPrefix}`)],
                        thumbnail(avatar)
                    )
                ], { color })
            ],
            flags: 32768
        })
    }
}
