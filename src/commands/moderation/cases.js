const { option } = require('../../../api/slash')
const { PERMISSIONS, canModerate } = require('../../../utils/context')
const { error } = require('../../../utils/errors')
const { server } = require('../../../handlers/database')

module.exports = {
    name: 'cases',
    description: 'view moderation cases',
    options: [
        option('user', 'user to view cases for', option.user, false)
    ],
    run: async ctx => {
        if (!ctx.guildId) {
            return error(ctx, 'serverOnly')
        }

        if (!await canModerate(ctx, PERMISSIONS.TIMEOUT_MEMBERS)) {
            return error(ctx, 'noPermission')
        }

        const targetId = ctx.getOption('user') || ctx.args[0]
        const userId = targetId ? targetId.replace(/[<@!>]/g, '') : ctx.userId

        const cases = await server.getCases(ctx.guildId, userId)

        if (!cases || cases.length === 0) {
            return ctx.reply('no cases found')
        }

        const list = cases.map(c => {
            const time = c.timestamp ? `<t:${Math.floor(c.timestamp / 1000)}:R>` : ''
            return `\`${c.id || '?'}\` ${c.type || 'unknown'} - ${c.reason || 'no reason'} ${time}`
        }).join('\n')

        ctx.reply({
            embeds: [{
                description: `cases for <@${userId}>\n\n${list}`,
                color: 0x2b2d31
            }]
        })
    }
}
