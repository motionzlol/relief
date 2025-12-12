const { option } = require('../../../api/slash')
const { PERMISSIONS, canModerate } = require('../../../utils/context')
const { error } = require('../../../utils/errors')
const cases = require('../../../handlers/cases')
const { container, text, separator } = require('../../../api/components')

module.exports = {
    name: 'warn',
    description: 'warn a user',
    options: [
        option('user', 'user to warn', option.user, true),
        option('reason', 'reason for warning', option.string, false),
        option('expires', 'expiry in days', option.integer, false)
    ],
    run: async ctx => {
        if (!ctx.guildId) {
            return error(ctx, 'serverOnly')
        }

        if (!await canModerate(ctx, PERMISSIONS.TIMEOUT_MEMBERS)) {
            return error(ctx, 'noPermission')
        }

        const targetId = ctx.getOption('user') || ctx.args[0]
        if (!targetId) {
            if (!ctx.isSlash) {
                return ctx.reply('usage: `warn <@user> [reason] [days]`')
            }
            return ctx.reply('please specify a user')
        }

        const userId = targetId.replace(/[<@!>]/g, '')
        if (!userId || !/^\d+$/.test(userId)) {
            return ctx.reply('usage: `warn <@user> [reason] [days]`')
        }

        let reason, expiresDays
        if (ctx.isSlash) {
            reason = ctx.getOption('reason') || null
            expiresDays = ctx.getOption('expires') || null
        } else {
            const remaining = ctx.args.slice(1)
            const lastArg = remaining[remaining.length - 1]
            if (lastArg && /^\d+d?$/.test(lastArg)) {
                expiresDays = parseInt(lastArg)
                reason = remaining.slice(0, -1).join(' ') || null
            } else {
                reason = remaining.join(' ') || null
                expiresDays = null
            }
        }

        const expiresAt = expiresDays ? Date.now() + (expiresDays * 24 * 60 * 60 * 1000) : null

        let newCase
        try {
            newCase = await cases.create(ctx.guildId, {
                type: 'warn',
                userId,
                moderatorId: ctx.userId,
                reason,
                expiresAt
            })
        } catch (e) {
            console.error('warn case create error:', e)
            return ctx.reply('failed to create case')
        }

        const expiry = expiresAt ? `<t:${Math.floor(expiresAt / 1000)}:R>` : 'never'

        ctx.reply({
            components: [
                container([
                    text(`## warned <@${userId}>`),
                    separator({ spacing: separator.small }),
                    text(`### \`${newCase.id}\` warn`),
                    separator({ divider: false, spacing: separator.small }),
                    text(`**reason:** ${reason || 'no reason'}\n**expires:** ${expiry}`)
                ], { color: 0x2b2d31 })
            ],
            flags: 32768
        }).catch(e => console.error('warn reply error:', e))
    }
}
