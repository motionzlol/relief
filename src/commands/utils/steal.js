const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')
const { canManageMessages } = require('../../../utils/permissions')

module.exports = {
    name: 'steal',
    aliases: ['addemoji', 'emojiadd'],
    description: 'Add an emoji from another server.',

    async execute(ctx) {
        if (!ctx.guildId) return ctx.reply('This command can only be used in a server.')
        if (!canManageMessages(await ctx.getPermissions())) {
            return ctx.reply('You need the Manage Messages permission.')
        }

        const emoji = ctx.args[0]
        const name = ctx.args[1]

        if (!emoji) return ctx.reply('Please provide an emoji to steal.')

        const match = emoji.match(/<(a)?:(\w+):(\d+)>/)
        if (!match) return ctx.reply('Please provide a valid custom emoji.')

        const animated = !!match[1]
        const emojiName = name || match[2]
        const emojiId = match[3]

        const ext = animated ? 'gif' : 'png'
        const url = `https://cdn.discordapp.com/emojis/${emojiId}.${ext}`

        const response = await fetch(url)
        if (!response.ok) return ctx.reply('Failed to fetch emoji.')

        const buffer = await response.arrayBuffer()
        const base64 = Buffer.from(buffer).toString('base64')
        const dataUri = `data:image/${ext};base64,${base64}`

        const result = await ctx.bot.request('POST', `/guilds/${ctx.guildId}/emojis`, {
            name: emojiName,
            image: dataUri
        })

        if (result?.code) {
            if (result.code === 30008) return ctx.reply('Server has reached the emoji limit.')
            return ctx.reply('Failed to add emoji.')
        }

        await ctx.reply({
            components: [
                container([text(`Added <${animated ? 'a' : ''}:${result.name}:${result.id}> as \`${result.name}\``)], { color })
            ],
            flags: 32768
        })
    }
}
