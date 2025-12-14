const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')

module.exports = {
    name: 'uwu',
    aliases: ['owo', 'uwuify'],
    description: 'UwU-ify text.',

    async execute(ctx) {
        const input = ctx.args.join(' ')
        if (!input) return ctx.reply('Give me something to uwu-ify.')

        const result = input
            .replace(/[rl]/g, 'w')
            .replace(/[RL]/g, 'W')
            .replace(/n([aeiou])/g, 'ny$1')
            .replace(/N([aeiou])/g, 'Ny$1')
            .replace(/N([AEIOU])/g, 'NY$1')
            .replace(/ove/g, 'uv')

        await ctx.reply({
            components: [container([text(result)], { color })],
            flags: 32768
        })
    }
}
