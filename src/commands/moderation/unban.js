const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')
const cases = require('../../../handlers/cases')
const { canBan } = require('../../../utils/permissions')

module.exports = {
    name: 'unban',
    aliases: ['ub'],
    description: 'Unban a user from the server.',

    async execute(ctx) {
        if (!ctx.guildId) return ctx.reply('This command can only be used in a server.')
        if (!canBan(await ctx.getPermissions())) return ctx.reply('You need the Ban Members permission.')

        const targetId = ctx.args[0]?.replace(/[<@!>]/g, '')
        const reason = ctx.args.slice(1).join(' ') || null

        if (!targetId || !/^\d+$/.test(targetId)) return ctx.reply('Please provide a valid user ID.')

        const target = await ctx.bot.getUser(targetId).catch(() => null)
        if (!target || target.code) return ctx.reply('User not found.')

        const result = await ctx.bot.unban(ctx.guildId, targetId)
        if (result?.code) return ctx.reply('Failed to unban user. They may not be banned.')

        const caseData = await cases.create(ctx.guildId, {
            type: 'unban',
            userId: targetId,
            moderatorId: ctx.userId,
            reason
        }, false)

        let content = `### Unbanned ${target.username}`
        if (reason) content += `\n${reason}`
        content += `\n-# Case \`${caseData.id}\``

        await ctx.reply({
            components: [container([text(content)], { color })],
            flags: 32768
        })
    }
}
