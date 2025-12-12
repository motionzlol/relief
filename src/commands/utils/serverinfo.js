const { container, text, separator, section, thumbnail } = require('../../../api/components')
const { error } = require('../../../utils/errors')

function snowflakeToDate(id) {
    return new Date(Number(BigInt(id) >> 22n) + 1420070400000)
}

module.exports = {
    name: 'serverinfo',
    description: 'view server information',
    run: async ctx => {
        if (!ctx.guildId) {
            return error(ctx, 'serverOnly')
        }

        const guild = await ctx.bot.getGuild(ctx.guildId).catch(() => null)

        if (!guild) {
            return ctx.reply('failed to fetch server info')
        }

        const created = snowflakeToDate(guild.id)
        const createdTs = Math.floor(created.getTime() / 1000)
        const icon = guild.icon 
            ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png?size=256`
            : null

        const info = [
            `**id:** ${guild.id}`,
            `**owner:** <@${guild.owner_id}>`,
            `**created:** <t:${createdTs}:R>`,
            `**members:** ${guild.approximate_member_count || '?'}`,
            `**boosts:** ${guild.premium_subscription_count || 0}`
        ].join('\n')

        const components = icon
            ? [section([text(`## ${guild.name}\n${info}`)], thumbnail(icon))]
            : [text(`## ${guild.name}\n${info}`)]

        ctx.reply({
            components: [container(components, { color: 0x2b2d31 })],
            flags: 32768
        }).catch(e => console.error('serverinfo error:', e))
    }
}
