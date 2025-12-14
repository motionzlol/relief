const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')

module.exports = {
    name: 'mock',
    aliases: ['spongebob'],
    description: 'Mock text.',

    async execute(ctx) {
        const input = ctx.args.join(' ')
        if (!input) return ctx.reply('Give me something to mock.')

        const mocked = input.split('').map((c, i) => i % 2 ? c.toUpperCase() : c.toLowerCase()).join('')

        await ctx.reply({
            components: [container([text(mocked)], { color })],
            flags: 32768
        })
    }
}
