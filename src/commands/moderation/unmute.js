const { option } = require('../../../api/slash')
const { PERMISSIONS, canModerate } = require('../../../utils/context')
const { error } = require('../../../utils/errors')
const cases = require('../../../handlers/cases')
const { container, text, separator } = require('../../../api/components')

module.exports = {
    name: 'unmute',
    description: 'Remove timeout from a user.',
    options: [
        option('user', 'User to unmute.', option.user, true),
        option('reason', 'Reason for unmute.', option.string, false)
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
            return ctx.reply('Usage: `unmute <@user> [reason]`')
        }

        const userId = targetId.replace(/[<@!>]/g, '')
        if (!userId || !/^\d+$/.test(userId)) {
            return ctx.reply('Usage: `unmute <@user> [reason]`')
        }

        let reason
        if (ctx.isSlash) {
            reason = ctx.getOption('reason') || null
        } else {
            reason = ctx.args.slice(1).join(' ') || null
        }

        const result = await ctx.bot.timeout(ctx.guildId, userId, null, reason).catch(e => e)

        if (result?.code) {
            return ctx.reply('Failed to unmute user.')
        }

        const targetUser = await ctx.bot.getUser(userId).catch(() => null)
        const displayName = targetUser?.global_name || targetUser?.username || userId
        const username = targetUser?.username || userId
        const userDisplay = targetUser?.global_name ? `${displayName} (${username})` : username

        try {
            await cases.create(ctx.guildId, {
                type: 'unmute',
                userId,
                moderatorId: ctx.userId,
                reason
            }, false)
        } catch (e) {
            console.error('unmute case create error:', e)
        }

        const modUser = await ctx.bot.getUser(ctx.userId).catch(() => null)
        const modDisplayName = modUser?.global_name || modUser?.username || ctx.userId
        const modUsername = modUser?.username || ctx.userId
        const modDisplay = modUser?.global_name ? `${modDisplayName} (${modUsername})` : modUsername

        let details = `**Reason:** ${reason || 'No reason provided.'}`
        details += `\n**Responsible User:** ${modDisplay}`

        ctx.reply({
            components: [
                container([
                    text(`## Unmuted ${userDisplay}`),
                    separator({ divider: false, spacing: separator.small }),
                    text(details)
                ], { color: 0xf49cb4 })
            ],
            flags: 32768
        }).catch(e => console.error('unmute reply error:', e))
    }
}
