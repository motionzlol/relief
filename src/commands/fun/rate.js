const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')

module.exports = {
    name: 'rate',
    aliases: [],
    description: 'Rate something.',

    async execute(ctx) {
        const thing = ctx.args.join(' ')
        if (!thing) return ctx.reply('Give me something to rate.')

        const hash = thing.toLowerCase().split('').reduce((a, c) => a + c.charCodeAt(0), 0)
        const rating = (hash % 11)

        await ctx.reply({
            components: [container([text(`I rate **${thing}** a **${rating}/10**.`)], { color })],
            flags: 32768
        })
    }
}
