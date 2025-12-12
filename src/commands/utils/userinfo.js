const { option } = require('../../../api/slash')
const { container, text, separator, section, thumbnail } = require('../../../api/components')

function snowflakeToDate(id) {
    return new Date(Number(BigInt(id) >> 22n) + 1420070400000)
}

module.exports = {
    name: 'userinfo',
    description: 'view user information',
    options: [
        option('user', 'user to view', option.user, false)
    ],
    run: async ctx => {
        const targetId = ctx.getOption('user') || ctx.args[0]?.replace(/[<@!>]/g, '') || ctx.userId

        const member = ctx.guildId ? await ctx.bot.getGuildMember(ctx.guildId, targetId).catch(() => null) : null
        const user = member?.user || await ctx.bot.getUser(targetId).catch(() => null)

        if (!user) {
            return ctx.reply('user not found')
        }

        const created = snowflakeToDate(user.id)
        const createdTs = Math.floor(created.getTime() / 1000)
        const avatar = user.avatar 
            ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=256`
            : `https://cdn.discordapp.com/embed/avatars/${(BigInt(user.id) >> 22n) % 6n}.png`

        let info = `**id:** ${user.id}\n**created:** <t:${createdTs}:R>`

        if (member) {
            const joinedTs = Math.floor(new Date(member.joined_at).getTime() / 1000)
            const roles = member.roles?.length || 0
            info += `\n**joined:** <t:${joinedTs}:R>\n**roles:** ${roles}`
        }

        ctx.reply({
            components: [
                container([
                    section(
                        [text(`## ${user.username}\n${info}`)],
                        thumbnail(avatar)
                    )
                ], { color: 0x2b2d31 })
            ],
            flags: 32768
        }).catch(e => console.error('userinfo error:', e))
    }
}
