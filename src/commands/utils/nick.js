const { option } = require('../../../api/slash')
const { PERMISSIONS, canModerate } = require('../../../utils/context')
const { error } = require('../../../utils/errors')
const { container, text } = require('../../../api/components')

module.exports = {
    name: 'nick',
    description: 'Change a user\'s nickname.',
    options: [
        option('user', 'User to modify.', option.user, true),
        option('nickname', 'New nickname (leave empty to reset).', option.string, false)
    ],
    run: async ctx => {
        if (!ctx.guildId) {
            return error(ctx, 'serverOnly')
        }

        if (!await canModerate(ctx, PERMISSIONS.MANAGE_NICKNAMES)) {
            return error(ctx, 'noPermission')
        }

        const targetId = ctx.getOption('user') || ctx.args[0]?.replace(/[<@!>]/g, '')
        let nickname = ctx.getOption('nickname')

        if (!ctx.isSlash && ctx.args.length > 1) {
            nickname = ctx.args.slice(1).join(' ')
        }

        if (!targetId) {
            return ctx.reply('Usage: `nick <@user> [nickname]`')
        }

        const result = await ctx.bot.setNickname(ctx.guildId, targetId, nickname || null).catch(e => e)

        if (result?.code) {
            return ctx.reply('Failed to change nickname.')
        }

        const msg = nickname 
            ? `Changed <@${targetId}>'s nickname to **${nickname}**.`
            : `Reset <@${targetId}>'s nickname.`

        ctx.reply({
            components: [
                container([text(msg)], { color: 0xf49cb4 })
            ],
            flags: 32768
        }).catch(e => console.error('nick error:', e))
    }
}
