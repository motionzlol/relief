const { container, text } = require('../../../api/components')
const { color, id: ownerId } = require('../../../handlers/config')

module.exports = {
    name: 'pp',
    aliases: ['size', 'dick'],
    description: 'Size generator.',

    async execute(ctx) {
        const mention = ctx.args[0]
        const targetId = mention?.replace(/[<@!>]/g, '') || ctx.userId

        if (!/^\d+$/.test(targetId)) return ctx.reply('Invalid user.')

        let size
        if (targetId === ownerId) {
            size = 20
        } else {
            const hash = targetId.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
            size = hash % 16
        }

        await ctx.reply({
            components: [
                container([text(`<@${targetId}>\n8${'='.repeat(size)}D`)], { color })
            ],
            flags: 32768
        })
    }
}
