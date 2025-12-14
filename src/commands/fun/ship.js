const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')

module.exports = {
    name: 'ship',
    aliases: ['love', 'compatibility'],
    description: 'Ship two users.',

    async execute(ctx) {
        const user1 = ctx.args[0]
        const user2 = ctx.args[1]

        if (!user1 || !user2) return ctx.reply('Mention two users.')

        const id1 = user1.replace(/[<@!>]/g, '')
        const id2 = user2.replace(/[<@!>]/g, '')

        if (!/^\d+$/.test(id1) || !/^\d+$/.test(id2)) return ctx.reply('Invalid users.')

        const combined = [id1, id2].sort().join('')
        const hash = combined.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
        const percent = hash % 101

        let bar = ''
        const filled = Math.floor(percent / 10)
        bar = '\u2588'.repeat(filled) + '\u2591'.repeat(10 - filled)

        await ctx.reply({
            components: [
                container([
                    text(`<@${id1}> x <@${id2}>`),
                    text(`**${percent}%**\n\`${bar}\``)
                ], { color })
            ],
            flags: 32768
        })
    }
}
