const { container, text, row, button } = require('../../../api/components')
const { color } = require('../../../handlers/config')

module.exports = {
    name: 'firstmsg',
    aliases: ['firstmessage', 'first'],
    description: 'Get the first message in a channel.',

    async execute(ctx) {
        if (!ctx.guildId) return ctx.reply('This command can only be used in a server.')

        const channelId = ctx.args[0]?.replace(/[<#>]/g, '') || ctx.channelId

        const messages = await ctx.bot.request('GET', `/channels/${channelId}/messages?limit=1&after=0`)
        if (!messages || messages.code || !messages.length) {
            return ctx.reply('Could not find the first message.')
        }

        const msg = messages[0]
        const url = `https://discord.com/channels/${ctx.guildId}/${channelId}/${msg.id}`

        let content = `## First Message\n`
        content += `-# By ${msg.author.username} • <t:${Math.floor(new Date(msg.timestamp).getTime() / 1000)}:R>\n`
        if (msg.content) {
            content += `${msg.content.slice(0, 200)}${msg.content.length > 200 ? '...' : ''}`
        } else {
            content += `-# No text content`
        }

        await ctx.reply({
            components: [
                container([text(content)], { color }),
                row([button({ label: 'Jump to Message', style: button.link, url })])
            ],
            flags: 32768
        })
    }
}
