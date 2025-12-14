const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')
const duration = require('../../../utils/duration')
const { canManageChannels } = require('../../../utils/permissions')

module.exports = {
    name: 'slowmode',
    aliases: ['slow', 'sm'],
    description: 'Set channel slowmode.',

    async execute(ctx) {
        if (!ctx.guildId) return ctx.reply('This command can only be used in a server.')
        if (!canManageChannels(await ctx.getPermissions())) return ctx.reply('You need the Manage Channels permission.')

        const input = ctx.args[0]

        if (!input || input === 'off' || input === '0') {
            await ctx.bot.request('PATCH', `/channels/${ctx.channelId}`, { rate_limit_per_user: 0 })
            return ctx.reply({
                components: [
                    container([text('Slowmode disabled.')], { color })
                ],
                flags: 32768
            })
        }

        const ms = duration.parse(input)
        if (!ms) return ctx.reply('Invalid duration. Example: 5s, 1m, 1h')

        const seconds = Math.floor(ms / 1000)
        if (seconds > 21600) return ctx.reply('Slowmode cannot exceed 6 hours.')

        await ctx.bot.request('PATCH', `/channels/${ctx.channelId}`, { rate_limit_per_user: seconds })

        await ctx.reply({
            components: [
                container([text(`Slowmode set to ${duration.format(ms)}.`)], { color })
            ],
            flags: 32768
        })
    }
}
