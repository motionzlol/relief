const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')

module.exports = {
    name: 'gay',
    aliases: ['howgay'],
    description: 'Gay percentage.',

    async execute(ctx) {
        const mention = ctx.args[0]
        const targetId = mention?.replace(/[<@!>]/g, '') || ctx.userId

        if (!/^\d+$/.test(targetId)) return ctx.reply('Invalid user.')

        const hash = targetId.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
        const percent = hash % 101

        await ctx.reply({
            components: [
                container([text(`<@${targetId}> is **${percent}%** gay.`)], { color })
            ],
            flags: 32768
        })
    }
}
