const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')

module.exports = {
    name: 'coinflip',
    aliases: ['cf', 'flip', 'coin'],
    description: 'Flip a coin.',

    async execute(ctx) {
        const result = Math.random() < 0.5 ? 'Heads' : 'Tails'

        await ctx.reply({
            components: [
                container([text(`**${result}**`)], { color })
            ],
            flags: 32768
        })
    }
}
