const { option } = require('../../../api/slash')
const { container, text, media } = require('../../../api/components')

module.exports = {
    name: 'avatar',
    description: 'Get a user\'s avatar.',
    options: [
        option('user', 'User to get avatar of.', option.user, false)
    ],
    run: async ctx => {
        const targetId = ctx.getOption('user') || ctx.args[0]?.replace(/[<@!>]/g, '') || ctx.userId

        const user = await ctx.bot.getUser(targetId).catch(() => null)

        if (!user) {
            return ctx.reply('User not found.')
        }

        const avatar = user.avatar 
            ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=1024`
            : `https://cdn.discordapp.com/embed/avatars/${(BigInt(user.id) >> 22n) % 6n}.png`

        ctx.reply({
            components: [
                container([
                    text(`## ${user.username}`),
                    media(avatar)
                ], { color: 0xf49cb4 })
            ],
            flags: 32768
        }).catch(e => console.error('avatar error:', e))
    }
}
