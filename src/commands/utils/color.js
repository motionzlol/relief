const { container, text } = require('../../../api/components')

module.exports = {
    name: 'color',
    aliases: ['colour', 'hex'],
    description: 'Preview a hex color.',

    async execute(ctx) {
        let input = ctx.args[0]
        if (!input) return ctx.reply('Provide a hex color.')

        input = input.replace('#', '')
        if (!/^[0-9A-Fa-f]{6}$/.test(input)) return ctx.reply('Invalid hex color.')

        const decimal = parseInt(input, 16)

        await ctx.reply({
            components: [
                container([text(`#${input.toUpperCase()}`)], { color: decimal })
            ],
            flags: 32768
        })
    }
}
