const { container, text, section, thumbnail } = require('../../../api/components')
const { color } = require('../../../handlers/config')

module.exports = {
    name: 'inviteinfo',
    aliases: ['ii', 'invinfo'],
    description: 'Get information about a Discord invite.',

    async execute(ctx) {
        let code = ctx.args[0]
        if (!code) return ctx.reply('Please provide an invite code or link.')

        code = code.replace(/https?:\/\/(www\.)?(discord\.(gg|com\/invite)|discordapp\.com\/invite)\//gi, '')

        const invite = await ctx.bot.request('GET', `/invites/${code}?with_counts=true&with_expiration=true`)
        if (!invite || invite.code === 10006) return ctx.reply('Invalid or expired invite.')
        if (invite.code) return ctx.reply('Failed to fetch invite.')

        const guild = invite.guild
        const icon = guild?.icon
            ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png?size=256`
            : null

        let content = `## ${guild?.name || 'Unknown Server'}\n`
        content += `-# ${invite.code}\n`

        if (guild) {
            content += `**ID** \`${guild.id}\`\n`
            content += `**Members** ${invite.approximate_member_count?.toLocaleString() || '?'} (${invite.approximate_presence_count?.toLocaleString() || '?'} online)\n`

            if (guild.description) {
                content += `**Description** ${guild.description.slice(0, 100)}\n`
            }

            const features = guild.features?.slice(0, 3).map(f => f.toLowerCase().replace(/_/g, ' ')).join(', ')
            if (features) content += `**Features** ${features}`
        }

        if (invite.inviter) {
            content += `\n**Inviter** ${invite.inviter.username}`
        }

        if (invite.expires_at) {
            content += `\n**Expires** <t:${Math.floor(new Date(invite.expires_at).getTime() / 1000)}:R>`
        }

        const components = icon
            ? [section([text(content)], thumbnail(icon))]
            : [text(content)]

        await ctx.reply({
            components: [container(components, { color })],
            flags: 32768
        })
    }
}
