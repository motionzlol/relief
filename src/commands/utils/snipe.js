const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')
const snipe = require('../../../handlers/snipe')

module.exports = {
    name: 'snipe',
    aliases: ['s'],
    description: 'View the last deleted message.',

    async execute(ctx) {
        if (!ctx.guildId) return ctx.reply('This command can only be used in a server.')

        const index = parseInt(ctx.args[0]) - 1 || 0
        const msg = snipe.get(ctx.channelId, index)

        if (!msg) return ctx.reply('Nothing to snipe.')

        let content = `## ${msg.author.username}\n`
        content += `-# Deleted <t:${Math.floor(msg.timestamp / 1000)}:R>\n`
        content += msg.content || '-# No text content'

        if (msg.attachments?.length) {
            content += `\n-# ${msg.attachments.length} attachment${msg.attachments.length > 1 ? 's' : ''}`
        }

        await ctx.reply({
            components: [container([text(content)], { color })],
            flags: 32768
        })
    }
}
