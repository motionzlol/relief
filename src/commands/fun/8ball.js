const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')

const responses = [
    'It is certain.',
    'It is decidedly so.',
    'Without a doubt.',
    'Yes, definitely.',
    'You may rely on it.',
    'As I see it, yes.',
    'Most likely.',
    'Outlook good.',
    'Yes.',
    'Signs point to yes.',
    'Reply hazy, try again.',
    'Ask again later.',
    'Better not tell you now.',
    'Cannot predict now.',
    'Concentrate and ask again.',
    'Don\'t count on it.',
    'My reply is no.',
    'My sources say no.',
    'Outlook not so good.',
    'Very doubtful.'
]

module.exports = {
    name: '8ball',
    aliases: ['8b', 'magic8ball'],
    description: 'Ask the magic 8-ball a question.',

    async execute(ctx) {
        const question = ctx.args.join(' ')
        if (!question) return ctx.reply('Ask me a question.')

        const answer = responses[Math.floor(Math.random() * responses.length)]

        await ctx.reply({
            components: [
                container([
                    text(`**${question}**\n${answer}`)
                ], { color })
            ],
            flags: 32768
        })
    }
}
