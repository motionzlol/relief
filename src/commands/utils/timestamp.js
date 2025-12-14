const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')

module.exports = {
    name: 'timestamp',
    aliases: ['ts', 'time'],
    description: 'Generate Discord timestamps.',

    async execute(ctx) {
        const input = ctx.args.join(' ')
        let timestamp

        if (!input) {
            timestamp = Math.floor(Date.now() / 1000)
        } else if (/^\d+$/.test(input)) {
            timestamp = parseInt(input)
            if (timestamp > 9999999999) timestamp = Math.floor(timestamp / 1000)
        } else {
            const parsed = Date.parse(input)
            if (isNaN(parsed)) return ctx.reply('Invalid date. Use a timestamp or date string.')
            timestamp = Math.floor(parsed / 1000)
        }

        let content = `### Timestamps for <t:${timestamp}:F>\n`
        content += `\`<t:${timestamp}:t>\` <t:${timestamp}:t>\n`
        content += `\`<t:${timestamp}:T>\` <t:${timestamp}:T>\n`
        content += `\`<t:${timestamp}:d>\` <t:${timestamp}:d>\n`
        content += `\`<t:${timestamp}:D>\` <t:${timestamp}:D>\n`
        content += `\`<t:${timestamp}:f>\` <t:${timestamp}:f>\n`
        content += `\`<t:${timestamp}:F>\` <t:${timestamp}:F>\n`
        content += `\`<t:${timestamp}:R>\` <t:${timestamp}:R>`

        await ctx.reply({
            components: [container([text(content)], { color })],
            flags: 32768
        })
    }
}
