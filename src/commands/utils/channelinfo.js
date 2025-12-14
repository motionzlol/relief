const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')

module.exports = {
    name: 'channelinfo',
    aliases: ['ci', 'channel'],
    description: 'View channel information.',

    async execute(ctx) {
        if (!ctx.guildId) return ctx.reply('This command can only be used in a server.')

        const channelId = ctx.args[0]?.replace(/[<#>]/g, '') || ctx.channelId

        const channel = await ctx.bot.request('GET', `/channels/${channelId}`).catch(() => null)
        if (!channel || channel.code) return ctx.reply('Channel not found.')

        const created = Number((BigInt(channel.id) >> 22n) + 1420070400000n) / 1000 | 0

        const types = {
            0: 'Text', 2: 'Voice', 4: 'Category', 5: 'Announcement',
            10: 'Thread', 11: 'Thread', 12: 'Thread', 13: 'Stage', 15: 'Forum'
        }

        let content = `## ${channel.name}\n`
        content += `-# Created <t:${created}:R>\n`
        content += `**ID** \`${channel.id}\`\n`
        content += `**Type** ${types[channel.type] || 'Unknown'}`

        if (channel.topic) {
            content += `\n**Topic** ${channel.topic.slice(0, 100)}${channel.topic.length > 100 ? '...' : ''}`
        }

        if (channel.rate_limit_per_user) {
            content += `\n**Slowmode** ${channel.rate_limit_per_user}s`
        }

        if (channel.nsfw) {
            content += `\n**NSFW** Yes`
        }

        await ctx.reply({
            components: [container([text(content)], { color })],
            flags: 32768
        })
    }
}
