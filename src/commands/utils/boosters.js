const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')

module.exports = {
    name: 'boosters',
    aliases: ['boosts'],
    description: 'View server boosters.',

    async execute(ctx) {
        if (!ctx.guildId) return ctx.reply('This command can only be used in a server.')

        const guild = await ctx.bot.getGuild(ctx.guildId).catch(() => null)
        if (!guild || guild.code) return ctx.reply('Failed to fetch server info.')

        const boostCount = guild.premium_subscription_count || 0
        const boostTier = guild.premium_tier || 0

        await ctx.reply({
            components: [
                container([
                    text(`### ${guild.name}`),
                    text(`**${boostCount}** boosts\nLevel **${boostTier}**`)
                ], { color })
            ],
            flags: 32768
        })
    }
}
