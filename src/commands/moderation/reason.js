const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')
const { server } = require('../../../handlers/database')
const { canTimeout } = require('../../../utils/permissions')

module.exports = {
    name: 'reason',
    aliases: ['editcase', 'updatereason'],
    description: 'Update the reason for a case.',

    async execute(ctx) {
        if (!ctx.guildId) return ctx.reply('This command can only be used in a server.')
        if (!canTimeout(await ctx.getPermissions())) return ctx.reply('You need the Moderate Members permission.')

        const caseId = ctx.args[0]
        const newReason = ctx.args.slice(1).join(' ')

        if (!caseId) return ctx.reply('Please provide a case ID.')
        if (!newReason) return ctx.reply('Please provide a new reason.')

        const updated = await server.updateCase(ctx.guildId, caseId, { reason: newReason })
        if (!updated) return ctx.reply('Case not found.')

        await ctx.reply({
            components: [
                container([text(`Case \`${caseId}\` reason updated.`)], { color })
            ],
            flags: 32768
        })
    }
}
