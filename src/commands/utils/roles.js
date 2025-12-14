const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')

module.exports = {
    name: 'roles',
    aliases: ['rolelist'],
    description: 'View user roles or server role list.',

    async execute(ctx) {
        if (!ctx.guildId) return ctx.reply('This command can only be used in a server.')

        const mention = ctx.args[0]

        if (mention) {
            const targetId = mention.replace(/[<@!>]/g, '')
            if (!/^\d+$/.test(targetId)) return ctx.reply('Invalid user.')

            const member = await ctx.bot.getGuildMember(ctx.guildId, targetId).catch(() => null)
            if (!member || member.code) return ctx.reply('User not found in this server.')

            const user = member.user
            const roleCount = member.roles?.length || 0

            if (!roleCount) {
                return ctx.reply({
                    components: [container([text(`### ${user.username}\nNo roles.`)], { color })],
                    flags: 32768
                })
            }

            const roleList = member.roles.map(r => `<@&${r}>`).join(' ')

            await ctx.reply({
                components: [
                    container([
                        text(`### ${user.username}`),
                        text(`**${roleCount}** roles\n${roleList}`)
                    ], { color })
                ],
                flags: 32768
            })
        } else {
            const roles = await ctx.bot.getGuildRoles(ctx.guildId).catch(() => null)
            if (!roles || roles.code) return ctx.reply('Failed to fetch roles.')

            const sorted = roles.filter(r => r.id !== ctx.guildId).sort((a, b) => b.position - a.position)
            const display = sorted.slice(0, 30).map(r => `<@&${r.id}>`).join(' ')

            let content = `### Roles\n**${sorted.length}** roles\n\n${display}`
            if (sorted.length > 30) content += `\n-# And ${sorted.length - 30} more...`

            await ctx.reply({
                components: [container([text(content)], { color })],
                flags: 32768
            })
        }
    }
}
