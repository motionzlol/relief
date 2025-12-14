const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')

module.exports = {
    name: 'reverse',
    aliases: ['rev'],
    description: 'Reverse text.',

    async execute(ctx) {
        const input = ctx.args.join(' ')
        if (!input) return ctx.reply('Give me something to reverse.')

        const reversed = input.split('').reverse().join('')

        await ctx.reply({
            components: [container([text(reversed)], { color })],
            flags: 32768
        })
    }
}
