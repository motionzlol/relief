const { container, section, text, thumbnail } = require('../../../api/components')
const { color, id } = require('../../../handlers/config')
const commands = require('../index')
const { option } = require('../../../api/slash')

module.exports = {
    name: 'reload',
    aliases: ['rl'],
    description: 'Reload commands.',
    options: [
        option('command', 'Specific command to reload.', option.string, false)
    ],

    async execute(ctx) {
        if (ctx.userId !== id) {
            return ctx.reply('No permission.', true)
        }

        const cmdName = ctx.getArg('command', 0)
        const avatar = ctx.bot.user.avatar ? `https://cdn.discordapp.com/avatars/${ctx.bot.user.id}/${ctx.bot.user.avatar}.png` : 'https://cdn.discordapp.com/embed/avatars/0.png'

        if (cmdName) {
            const reloaded = commands.reload(cmdName)
            if (!reloaded) {
                return ctx.reply({
                    components: [
                        container([
                            section(
                                [text(`**Reload Failed**\n-# Command not found.`)],
                                thumbnail(avatar)
                            )
                        ], { color })
                    ],
                    flags: 32768
                })
            }

            return ctx.reply({
                components: [
                    container([
                        section(
                            [text(`**Reloaded**\n-# ${cmdName}`)],
                            thumbnail(avatar)
                        )
                    ], { color })
                ],
                flags: 32768
            })
        }

        commands.reload()

        await ctx.reply({
            components: [
                container([
                    section(
                        [text(`**Reloaded**\n-# All commands`)],
                        thumbnail(avatar)
                    )
                ], { color })
            ],
            flags: 32768
        })
    }
}
