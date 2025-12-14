const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')
const { processImage } = require('../../../utils/image')

module.exports = {
    name: 'wanted',
    aliases: [],
    description: 'Create a wanted poster.',

    async execute(ctx) {
        const mention = ctx.args[0]
        const targetId = mention?.replace(/[<@!>]/g, '') || ctx.userId

        if (!/^\d+$/.test(targetId)) return ctx.reply('Invalid user.')

        const user = await ctx.bot.getUser(targetId).catch(() => null)
        if (!user || user.code) return ctx.reply('User not found.')

        const buffer = await processImage(user, 'wanted').catch(e => {
            console.error('Image processing error:', e.message)
            return null
        })
        if (!buffer) return ctx.reply('Failed to process image.')

        await ctx.reply({
            content: `**${user.username}**`,
            files: [{ name: 'wanted.png', data: buffer }]
        })
    }
}
