const { container, text, section, thumbnail } = require('../../../api/components')
const { color } = require('../../../handlers/config')

module.exports = {
    name: 'serverinfo',
    aliases: ['si', 'server', 'guildinfo'],
    description: 'View server information.',

    async execute(ctx) {
        if (!ctx.guildId) return ctx.reply('This command can only be used in a server.')

        const guild = await ctx.bot.getGuild(ctx.guildId).catch(() => null)
        if (!guild || guild.code) return ctx.reply('Failed to fetch server info.')

        const created = Number((BigInt(guild.id) >> 22n) + 1420070400000n) / 1000 | 0
        const icon = guild.icon
            ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.${guild.icon.startsWith('a_') ? 'gif' : 'png'}?size=256`
            : null

        const boostTier = ['None', 'Tier 1', 'Tier 2', 'Tier 3'][guild.premium_tier] || 'None'

        let content = `## ${guild.name}\n`
        content += `-# Created <t:${created}:R>\n`
        content += `**Owner** <@${guild.owner_id}>\n`
        content += `**Members** ${guild.approximate_member_count?.toLocaleString() || 'Unknown'}\n`
        content += `**Boosts** ${guild.premium_subscription_count || 0} (${boostTier})\n`
        content += `**Verification** ${guild.verification_level}`

        if (guild.vanity_url_code) {
            content += `\n**Vanity** discord.gg/${guild.vanity_url_code}`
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
