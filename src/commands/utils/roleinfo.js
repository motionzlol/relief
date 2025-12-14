const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')

module.exports = {
    name: 'roleinfo',
    aliases: ['ri', 'role'],
    description: 'View role information.',

    async execute(ctx) {
        if (!ctx.guildId) return ctx.reply('This command can only be used in a server.')

        const roleId = ctx.args[0]?.replace(/[<@&>]/g, '')
        if (!roleId) return ctx.reply('Please mention a role or provide a role ID.')

        const roles = await ctx.bot.getGuildRoles(ctx.guildId).catch(() => null)
        if (!roles || roles.code) return ctx.reply('Failed to fetch roles.')

        const role = roles.find(r => r.id === roleId)
        if (!role) return ctx.reply('Role not found.')

        const created = Number((BigInt(role.id) >> 22n) + 1420070400000n) / 1000 | 0
        const hex = role.color ? `#${role.color.toString(16).padStart(6, '0')}` : 'None'

        let content = `## ${role.name}\n`
        content += `-# Created <t:${created}:R>\n`
        content += `**ID** \`${role.id}\`\n`
        content += `**Color** ${hex}\n`
        content += `**Position** ${role.position}\n`
        content += `**Mentionable** ${role.mentionable ? 'Yes' : 'No'}\n`
        content += `**Hoisted** ${role.hoist ? 'Yes' : 'No'}`

        if (role.icon) {
            content += `\n**Icon** [View](https://cdn.discordapp.com/role-icons/${role.id}/${role.icon}.png)`
        }

        await ctx.reply({
            components: [container([text(content)], { color: role.color || color })],
            flags: 32768
        })
    }
}
