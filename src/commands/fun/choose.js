const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')

module.exports = {
    name: 'choose',
    aliases: ['pick', 'random'],
    description: 'Pick randomly from options.',

    async execute(ctx) {
        const input = ctx.args.join(' ')
        if (!input) return ctx.reply('Give me options separated by commas or "or".')

        let options = input.includes(',')
            ? input.split(',').map(o => o.trim()).filter(Boolean)
            : input.split(/\s+or\s+/i).map(o => o.trim()).filter(Boolean)

        if (options.length < 2) {
            return ctx.reply('Give me at least 2 options.')
        }

        const choice = options[Math.floor(Math.random() * options.length)]

        await ctx.reply({
            components: [
                container([text(`**${choice}**`)], { color })
            ],
            flags: 32768
        })
    }
}
