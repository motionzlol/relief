const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')

module.exports = {
    name: 'membercount',
    aliases: ['mc', 'members'],
    description: 'View server member count.',

    async execute(ctx) {
        if (!ctx.guildId) return ctx.reply('This command can only be used in a server.')

        const guild = await ctx.bot.getGuild(ctx.guildId).catch(() => null)
        if (!guild || guild.code) return ctx.reply('Failed to fetch server info.')

        const total = guild.approximate_member_count || 0
        const online = guild.approximate_presence_count || 0

        await ctx.reply({
            components: [
                container([
                    text(`### ${guild.name}`),
                    text(`**${total.toLocaleString()}** members\n**${online.toLocaleString()}** online`)
                ], { color })
            ],
            flags: 32768
        })
    }
}
