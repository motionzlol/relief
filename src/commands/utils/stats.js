const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')

const startTime = Date.now()

module.exports = {
    name: 'stats',
    aliases: ['botstats', 'botinfo'],
    description: 'View bot statistics.',

    async execute(ctx) {
        const uptime = formatUptime(Date.now() - startTime)
        const memory = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)

        let content = `### Relief\n`
        content += `**Uptime** ${uptime}\n`
        content += `**Memory** ${memory} MB\n`
        content += `**Node** ${process.version}`

        await ctx.reply({
            components: [container([text(content)], { color })],
            flags: 32768
        })
    }
}

function formatUptime(ms) {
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
