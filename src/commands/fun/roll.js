const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')

module.exports = {
    name: 'roll',
    aliases: ['dice', 'r'],
    description: 'Roll dice.',

    async execute(ctx) {
        const input = ctx.args[0] || '1d6'
        const match = input.toLowerCase().match(/^(\d+)?d(\d+)$/)

        if (!match) return ctx.reply('Invalid format. Use `1d6`, `2d20`, etc.')

        const count = Math.min(parseInt(match[1]) || 1, 100)
        const sides = parseInt(match[2])

        if (sides < 2 || sides > 1000) return ctx.reply('Sides must be between 2 and 1000.')

        const rolls = []
        for (let i = 0; i < count; i++) {
            rolls.push(Math.floor(Math.random() * sides) + 1)
        }

        const total = rolls.reduce((a, b) => a + b, 0)
        let content = `**${total}**`
        if (count > 1) content += `\n-# ${rolls.join(', ')}`

        await ctx.reply({
            components: [container([text(content)], { color })],
            flags: 32768
        })
    }
}
