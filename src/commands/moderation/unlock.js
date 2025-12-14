const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')
const { canManageChannels } = require('../../../utils/permissions')

module.exports = {
    name: 'unlock',
    aliases: [],
    description: 'Unlock the current channel.',

    async execute(ctx) {
        if (!ctx.guildId) return ctx.reply('This command can only be used in a server.')
        if (!canManageChannels(await ctx.getPermissions())) return ctx.reply('You need the Manage Channels permission.')

        const everyoneRole = ctx.guildId

        await ctx.bot.request('DELETE', `/channels/${ctx.channelId}/permissions/${everyoneRole}`)

        await ctx.reply({
            components: [
                container([text('Channel unlocked.')], { color })
            ],
            flags: 32768
        })
    }
}
