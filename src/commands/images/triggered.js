const { processImage } = require('../../../utils/image')

module.exports = {
    name: 'triggered',
    aliases: ['trigger'],
    description: 'Triggered effect.',

    async execute(ctx) {
        const mention = ctx.args[0]
        const targetId = mention?.replace(/[<@!>]/g, '') || ctx.userId

        if (!/^\d+$/.test(targetId)) return ctx.reply('Invalid user.')

        const user = await ctx.bot.getUser(targetId).catch(() => null)
        if (!user || user.code) return ctx.reply('User not found.')

        const buffer = await processImage(user, 'triggered').catch(() => null)
        if (!buffer) return ctx.reply('Failed to process image.')

        await ctx.reply({
            content: `**${user.username}**`,
            files: [{ name: 'triggered.png', data: buffer }]
        })
    }
}
