const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')

module.exports = {
    name: 'clap',
    aliases: [],
    description: 'Add claps between words.',

    async execute(ctx) {
        const input = ctx.args.join(' ')
        if (!input) return ctx.reply('Give me something to clap.')

        const result = input.split(/\s+/).join(' :clap: ')

        await ctx.reply({
            components: [container([text(result)], { color })],
            flags: 32768
        })
    }
}
