const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')

module.exports = {
    name: 'iq',
    aliases: ['howsmart'],
    description: 'IQ rating.',

    async execute(ctx) {
        const mention = ctx.args[0]
        const targetId = mention?.replace(/[<@!>]/g, '') || ctx.userId

        if (!/^\d+$/.test(targetId)) return ctx.reply('Invalid user.')

        const hash = targetId.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
        const iq = 50 + (hash % 151)

        await ctx.reply({
            components: [
                container([text(`<@${targetId}> has an IQ of **${iq}**.`)], { color })
            ],
            flags: 32768
        })
    }
}
