const { option } = require('../../../api/slash')
const { PERMISSIONS, canModerate } = require('../../../utils/context')
const { error } = require('../../../utils/errors')
const cases = require('../../../handlers/cases')
const { container, text, separator } = require('../../../api/components')

module.exports = {
    name: 'unban',
    description: 'Unban a user from the server.',
    options: [
        option('user', 'User ID to unban.', option.string, true),
        option('reason', 'Reason for unban.', option.string, false)
    ],
    run: async ctx => {
        if (!ctx.guildId) {
            return error(ctx, 'serverOnly')
        }

        if (!await canModerate(ctx, PERMISSIONS.BAN_MEMBERS)) {
            return error(ctx, 'noPermission')
        }

        const userId = ctx.getOption('user') || ctx.args[0]
        if (!userId || !/^\d+$/.test(userId)) {
            return ctx.reply('Usage: `unban <user_id> [reason]`')
        }

        let reason
        if (ctx.isSlash) {
            reason = ctx.getOption('reason') || null
        } else {
            reason = ctx.args.slice(1).join(' ') || null
        }

        const result = await ctx.bot.unban(ctx.guildId, userId).catch(e => e)

        if (result?.code) {
            return ctx.reply('Failed to unban user.')
        }

        const targetUser = await ctx.bot.getUser(userId).catch(() => null)
        const displayName = targetUser?.global_name || targetUser?.username || userId
        const username = targetUser?.username || userId
        const userDisplay = targetUser?.global_name ? `${displayName} (${username})` : username

        try {
            await cases.create(ctx.guildId, {
                type: 'unban',
                userId,
                moderatorId: ctx.userId,
                reason
            }, false)
        } catch (e) {
            console.error('unban case create error:', e)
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
                    text(`## Unbanned ${userDisplay}`),
                    separator({ divider: false, spacing: separator.small }),
                    text(details)
                ], { color: 0xf49cb4 })
            ],
            flags: 32768
        }).catch(e => console.error('unban reply error:', e))
    }
}
