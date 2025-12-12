const { container, text, section, thumbnail } = require('../../../api/components')
const { error } = require('../../../utils/errors')

function snowflakeToDate(id) {
    return new Date(Number(BigInt(id) >> 22n) + 1420070400000)
}

const verificationLevels = ['None', 'Low', 'Medium', 'High', 'Very High']
const boostTiers = ['None', 'Tier 1', 'Tier 2', 'Tier 3']

module.exports = {
    name: 'serverinfo',
    description: 'View server information.',
    run: async ctx => {
        if (!ctx.guildId) {
            return error(ctx, 'serverOnly')
        }

        const guild = await ctx.bot.getGuild(ctx.guildId).catch(() => null)

        if (!guild) {
            return ctx.reply('Failed to fetch server info.')
        }

        const created = snowflakeToDate(guild.id)
        const createdTs = Math.floor(created.getTime() / 1000)
        const icon = guild.icon 
            ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png?size=256`
            : null

        const general = [
            `> ID: ${guild.id}`,
            `> Owner: <@${guild.owner_id}>`,
            `> Created: <t:${createdTs}:R>`
        ].join('\n')

        const stats = [
            `> Members: ${guild.approximate_member_count || '?'}`,
            `> Online: ${guild.approximate_presence_count || '?'}`,
            `> Roles: ${guild.roles?.length || '?'}`,
            `> Emojis: ${guild.emojis?.length || '?'}`
        ].join('\n')

        const boosts = [
            `> Level: ${boostTiers[guild.premium_tier] || 'None'}`,
            `> Boosts: ${guild.premium_subscription_count || 0}`,
            `> Verification: ${verificationLevels[guild.verification_level] || 'Unknown'}`
        ].join('\n')

        const content = `## ${guild.name}\n\n**General**\n${general}\n\n**Stats**\n${stats}\n\n**Boosts**\n${boosts}`

        const components = icon
            ? [section([text(content)], thumbnail(icon))]
            : [text(content)]

        ctx.reply({
            components: [container(components, { color: 0xf49cb4 })],
            flags: 32768
        }).catch(e => console.error('serverinfo error:', e))
    }
}
