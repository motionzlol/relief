const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')

module.exports = {
    name: 'emojis',
    aliases: ['emojilist', 'emotes'],
    description: 'View server emojis.',

    async execute(ctx) {
        if (!ctx.guildId) return ctx.reply('This command can only be used in a server.')

        const emojis = await ctx.bot.request('GET', `/guilds/${ctx.guildId}/emojis`)
        if (!emojis || emojis.code) return ctx.reply('Failed to fetch emojis.')

        if (!emojis.length) return ctx.reply('This server has no emojis.')

        const static_ = emojis.filter(e => !e.animated)
        const animated = emojis.filter(e => e.animated)

        let content = `### Emojis\n**${static_.length}** static, **${animated.length}** animated`

        const display = emojis.slice(0, 50).map(e => {
            const fmt = e.animated ? 'a' : ''
            return `<${fmt}:${e.name}:${e.id}>`
        }).join(' ')

        if (display) content += `\n\n${display}`
        if (emojis.length > 50) content += `\n-# And ${emojis.length - 50} more...`

        await ctx.reply({
            components: [container([text(content)], { color })],
            flags: 32768
        })
    }
}
