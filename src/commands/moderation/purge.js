const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')
const { canManageMessages } = require('../../../utils/permissions')

module.exports = {
    name: 'purge',
    aliases: ['clear', 'prune', 'clean'],
    description: 'Delete multiple messages at once.',

    async execute(ctx) {
        if (!ctx.guildId) return ctx.reply('This command can only be used in a server.')
        if (!canManageMessages(await ctx.getPermissions())) return ctx.reply('You need the Manage Messages permission.')

        const amount = parseInt(ctx.args[0])
        if (!amount || amount < 1 || amount > 100) {
            return ctx.reply('Please provide a number between 1 and 100.')
        }

        const messages = await ctx.bot.request('GET', `/channels/${ctx.channelId}/messages?limit=${amount + 1}`)
        if (!messages || messages.code) return ctx.reply('Failed to fetch messages.')

        const toDelete = messages.slice(1).map(m => m.id)
        if (!toDelete.length) return ctx.reply('No messages to delete.')

        const twoWeeksAgo = Date.now() - 14 * 24 * 60 * 60 * 1000
        const recent = toDelete.filter(id => {
            const timestamp = Number(BigInt(id) >> 22n) + 1420070400000
            return timestamp > twoWeeksAgo
        })

        if (!recent.length) return ctx.reply('No messages young enough to delete.')

        if (recent.length === 1) {
            await ctx.bot.request('DELETE', `/channels/${ctx.channelId}/messages/${recent[0]}`)
        } else {
            await ctx.bot.request('POST', `/channels/${ctx.channelId}/messages/bulk-delete`, {
                messages: recent
            })
        }

        await ctx.reply({
            components: [
                container([
                    text(`Deleted ${recent.length} message${recent.length === 1 ? '' : 's'}.`)
                ], { color })
            ],
            flags: 32768
        })
    }
}
