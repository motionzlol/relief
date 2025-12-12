const { option } = require('../../../api/slash')
const { container, text, section, thumbnail } = require('../../../api/components')

function snowflakeToDate(id) {
    return new Date(Number(BigInt(id) >> 22n) + 1420070400000)
}

module.exports = {
    name: 'userinfo',
    description: 'View user information.',
    options: [
        option('user', 'User to view.', option.user, false)
    ],
    run: async ctx => {
        const targetId = ctx.getOption('user') || ctx.args[0]?.replace(/[<@!>]/g, '') || ctx.userId

        const member = ctx.guildId ? await ctx.bot.getGuildMember(ctx.guildId, targetId).catch(() => null) : null
        const user = member?.user || await ctx.bot.getUser(targetId).catch(() => null)

        if (!user) {
            return ctx.reply('User not found.')
        }

        const created = snowflakeToDate(user.id)
        const createdTs = Math.floor(created.getTime() / 1000)
        const avatar = user.avatar 
            ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=256`
            : `https://cdn.discordapp.com/embed/avatars/${(BigInt(user.id) >> 22n) % 6n}.png`

        const flags = user.public_flags || 0
        const badges = []
        if (flags & 1) badges.push('Staff')
        if (flags & 2) badges.push('Partner')
        if (flags & 4) badges.push('HypeSquad')
        if (flags & 64) badges.push('Bravery')
        if (flags & 128) badges.push('Brilliance')
        if (flags & 256) badges.push('Balance')
        if (flags & 512) badges.push('Early Supporter')
        if (flags & 131072) badges.push('Verified Bot Dev')
        if (flags & 4194304) badges.push('Active Dev')
        if (user.bot) badges.push('Bot')

        let general = `> ID: ${user.id}\n> Created: <t:${createdTs}:R>`
        if (badges.length) general += `\n> Badges: ${badges.join(', ')}`

        const components = [
            section(
                [text(`## ${user.username}\n\n**General**\n${general}`)],
                thumbnail(avatar)
            )
        ]

        if (member) {
            const joinedTs = Math.floor(new Date(member.joined_at).getTime() / 1000)
            const roleCount = member.roles?.length || 0
            const nick = member.nick || 'None'
            const topRoles = member.roles?.slice(0, 3).map(r => `<@&${r}>`).join(' ') || 'None'

            components.push(
                text(`**Server**\n> Nickname: ${nick}\n> Joined: <t:${joinedTs}:R>\n> Roles: ${roleCount}\n> Top roles: ${topRoles}`)
            )
        }

        ctx.reply({
            components: [container(components, { color: 0xf49cb4 })],
            flags: 32768
        }).catch(e => console.error('userinfo error:', e))
    }
}
