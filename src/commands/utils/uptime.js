const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')

const startTime = Date.now()

function format(ms) {
    const seconds = Math.floor(ms / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    const parts = []
    if (days) parts.push(`${days}d`)
    if (hours % 24) parts.push(`${hours % 24}h`)
    if (minutes % 60) parts.push(`${minutes % 60}m`)
    if (seconds % 60 || !parts.length) parts.push(`${seconds % 60}s`)

    return parts.join(' ')
}

module.exports = {
    name: 'uptime',
    aliases: ['up'],
    description: 'View bot uptime.',

    async execute(ctx) {
        const uptime = format(Date.now() - startTime)

        await ctx.reply({
            components: [container([text(`**${uptime}**`)], { color })],
            flags: 32768
        })
    }
}
