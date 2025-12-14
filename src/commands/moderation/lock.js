const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')
const { canManageChannels } = require('../../../utils/permissions')

module.exports = {
    name: 'lock',
    aliases: ['lockdown'],
    description: 'Lock the current channel.',

    async execute(ctx) {
        if (!ctx.guildId) return ctx.reply('This command can only be used in a server.')
        if (!canManageChannels(await ctx.getPermissions())) return ctx.reply('You need the Manage Channels permission.')

        const guild = await ctx.bot.getGuild(ctx.guildId)
        if (!guild || guild.code) return ctx.reply('Failed to fetch server info.')

        const everyoneRole = ctx.guildId

        await ctx.bot.request('PUT', `/channels/${ctx.channelId}/permissions/${everyoneRole}`, {
            type: 0,
            deny: '2048'
        })

        await ctx.reply({
            components: [
                container([text('Channel locked.')], { color })
            ],
            flags: 32768
        })
    }
}
