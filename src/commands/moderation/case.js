const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')
const cases = require('../../../handlers/cases')
const duration = require('../../../utils/duration')
const { canTimeout } = require('../../../utils/permissions')

module.exports = {
    name: 'case',
    aliases: ['c', 'caseinfo'],
    description: 'View details of a specific case.',

    async execute(ctx) {
        if (!ctx.guildId) return ctx.reply('This command can only be used in a server.')
        if (!canTimeout(await ctx.getPermissions())) return ctx.reply('You need the Moderate Members permission.')

        const caseId = ctx.args[0]
        if (!caseId) return ctx.reply('Please provide a case ID.')

        const c = await cases.find(ctx.guildId, caseId)
        if (!c) return ctx.reply('Case not found.')

        const target = await ctx.bot.getUser(c.userId).catch(() => null)
        const mod = await ctx.bot.getUser(c.moderatorId).catch(() => null)

        const typeLabels = {
            warn: 'Warning',
            mute: 'Timeout',
            unmute: 'Timeout Removed',
            kick: 'Kick',
            ban: 'Ban',
            tempban: 'Temporary Ban',
            unban: 'Unban'
        }

        const dur = c.expiresAt ? ` • ${duration.format(c.expiresAt - c.timestamp)}` : ''

        let content = `## ${typeLabels[c.type] || c.type}${dur}\n`
        content += `-# Case \`${c.id}\` • <t:${Math.floor(c.timestamp / 1000)}:f>\n`
        content += `**User** ${target?.username || 'Unknown'} \`${c.userId}\`\n`
        content += `**Moderator** ${mod?.username || 'Unknown'}\n`
        content += `**Reason** ${c.reason || 'No reason provided.'}`

        if (c.proof) {
            content += `\n**Proof** [View Message](${c.proof.link})`
        }

        await ctx.reply({
            components: [container([text(content)], { color })],
            flags: 32768
        })
    }
}
