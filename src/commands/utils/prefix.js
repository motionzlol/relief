const { container, section, text, thumbnail } = require('../../../api/components')
const { color } = require('../../../handlers/config')
const { server } = require('../../../handlers/database')
const { option } = require('../../../api/slash')

module.exports = {
    name: 'prefix',
    aliases: ['setprefix', 'serverprefix'],
    description: 'Set the server prefix.',
    options: [
        option('prefix', 'The new prefix for this server.', option.string, false)
    ],

    async execute(ctx) {
        if (!ctx.guildId) {
            return ctx.reply('This command can only be used in a server.', true)
        }

        const newPrefix = ctx.getArg('prefix', 0)
        const avatar = ctx.bot.user.avatar ? `https://cdn.discordapp.com/avatars/${ctx.bot.user.id}/${ctx.bot.user.avatar}.png` : 'https://cdn.discordapp.com/embed/avatars/0.png'

        if (!newPrefix) {
            const settings = await server.getSettings(ctx.guildId)
            const current = settings?.prefix || ','

            return ctx.reply({
                components: [
                    container([
                        section(
                            [text(`**Server Prefix**\n${current}`)],
                            thumbnail(avatar)
                        )
                    ], { color })
                ],
                flags: 32768
            })
        }

        await server.setPrefix(ctx.guildId, newPrefix)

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
