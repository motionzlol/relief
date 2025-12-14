const { container, text, section, thumbnail } = require('../../../api/components')
const { color } = require('../../../handlers/config')

const BADGES = {
    1: 'Discord Staff',
    2: 'Partnered Server Owner',
    4: 'HypeSquad Events',
    8: 'Bug Hunter Level 1',
    64: 'HypeSquad Bravery',
    128: 'HypeSquad Brilliance',
    256: 'HypeSquad Balance',
    512: 'Early Supporter',
    16384: 'Bug Hunter Level 2',
    131072: 'Verified Bot Developer',
    4194304: 'Active Developer'
}

module.exports = {
    name: 'whois',
    aliases: ['who', 'userinfo', 'ui'],
    description: 'Detailed user lookup.',

    async execute(ctx) {
        const mention = ctx.args[0]
        const targetId = mention?.replace(/[<@!>]/g, '') || ctx.userId

        if (!/^\d+$/.test(targetId)) return ctx.reply('Invalid user.')

        const user = await ctx.bot.getUser(targetId).catch(() => null)
        if (!user || user.code) return ctx.reply('User not found.')

        const created = Number((BigInt(user.id) >> 22n) + 1420070400000n) / 1000 | 0

        const badges = []
        if (user.public_flags) {
            for (const [flag, name] of Object.entries(BADGES)) {
                if (user.public_flags & parseInt(flag)) badges.push(name)
            }
        }

        const ext = user.avatar?.startsWith('a_') ? 'gif' : 'png'
        const avatar = user.avatar
            ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=256`
            : `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(user.id) >> 22n) % 6n)}.png`

        let content = `## ${user.username}`
        if (user.discriminator && user.discriminator !== '0') {
            content = `## ${user.username}#${user.discriminator}`
        }
        content += `\n-# ${user.id}\n`
        content += `**Created** <t:${created}:D> (<t:${created}:R>)`

        if (ctx.guildId) {
            const member = await ctx.bot.getGuildMember(ctx.guildId, targetId).catch(() => null)
            if (member && !member.code) {
                if (member.joined_at) {
                    const joined = Math.floor(new Date(member.joined_at).getTime() / 1000)
                    content += `\n**Joined** <t:${joined}:D> (<t:${joined}:R>)`
                }
                if (member.roles?.length) {
                    content += `\n**Roles** ${member.roles.length}`
                }
            }
        }

        if (badges.length) {
            content += `\n**Badges** ${badges.join(', ')}`
        }

        await ctx.reply({
            components: [
                container([
                    section([text(content)], thumbnail(avatar))
                ], { color })
            ],
            flags: 32768
        })
    }
}
