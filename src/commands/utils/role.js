const { option } = require('../../../api/slash')
const { PERMISSIONS, canModerate } = require('../../../utils/context')
const { error } = require('../../../utils/errors')
const { container, text } = require('../../../api/components')

module.exports = {
    name: 'role',
    description: 'Add or remove a role from a user.',
    options: [
        option('user', 'User to modify.', option.user, true),
        option('role', 'Role to add or remove.', option.role, true)
    ],
    run: async ctx => {
        if (!ctx.guildId) {
            return error(ctx, 'serverOnly')
        }

        if (!await canModerate(ctx, PERMISSIONS.MANAGE_ROLES)) {
            return error(ctx, 'noPermission')
        }

        const targetId = ctx.getOption('user') || ctx.args[0]?.replace(/[<@!>]/g, '')
        const roleArg = ctx.getOption('role') || ctx.args.slice(1).join(' ')

        if (!targetId || !roleArg) {
            return ctx.reply('Usage: `role <@user> <role>`')
        }

        const [member, roles, executor] = await Promise.all([
            ctx.bot.getGuildMember(ctx.guildId, targetId).catch(() => null),
            ctx.bot.getGuildRoles(ctx.guildId).catch(() => []),
            ctx.bot.getGuildMember(ctx.guildId, ctx.userId).catch(() => null)
        ])

        if (!member) {
            return ctx.reply('User not found.')
        }

        const roleId = roleArg.replace(/[<@&>]/g, '')
        const roleName = roleArg.toLowerCase()
        const targetRole = roles.find(r => r.id === roleId || r.name.toLowerCase() === roleName)
        if (!targetRole) {
            return ctx.reply('Role not found.')
        }

        const executorRoles = executor?.roles || []
        const executorHighest = Math.max(0, ...roles.filter(r => executorRoles.includes(r.id)).map(r => r.position))

        if (targetRole.position >= executorHighest && !ctx.hasPermission(PERMISSIONS.ADMINISTRATOR)) {
            return ctx.reply('That role is above your highest role.')
        }

        const hasRole = member.roles?.includes(targetRole.id)
        let action, result

        if (hasRole) {
            result = await ctx.bot.removeRole(ctx.guildId, targetId, targetRole.id).catch(e => e)
            action = 'Removed'
        } else {
            result = await ctx.bot.addRole(ctx.guildId, targetId, targetRole.id).catch(e => e)
            action = 'Added'
        }

        if (result?.code) {
            return ctx.reply('Failed to modify role.')
        }

        const displayName = member.user?.global_name || member.user?.username || targetId
        const username = member.user?.username || targetId
        const userDisplay = member.user?.global_name ? `${displayName} (${username})` : username

        ctx.reply({
            components: [
                container([
                    text(`${action} ${targetRole.name} ${action === 'Added' ? 'to' : 'from'} ${userDisplay}.`)
                ], { color: 0xf49cb4 })
            ],
            flags: 32768
        }).catch(e => console.error('role error:', e))
    }
}
