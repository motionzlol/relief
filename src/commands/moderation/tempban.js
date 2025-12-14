const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')
const cases = require('../../../handlers/cases')
const duration = require('../../../utils/duration')
const { canBan } = require('../../../utils/permissions')

module.exports = {
    name: 'tempban',
    aliases: ['tb', 'tban'],
    description: 'Temporarily ban a user.',

    async execute(ctx) {
        if (!ctx.guildId) return ctx.reply('This command can only be used in a server.')
        if (!canBan(await ctx.getPermissions())) return ctx.reply('You need the Ban Members permission.')

        const reply = ctx.message?.referenced_message
        let targetId = null
        let reason = null
        let proof = null
        let time = null

        if (reply) {
            targetId = reply.author.id
            time = duration.parse(ctx.args[0])
            reason = ctx.args.slice(1).join(' ') || null
            proof = {
                content: reply.content?.slice(0, 100) || 'Attachment/Embed',
                link: `https://discord.com/channels/${ctx.guildId}/${ctx.channelId}/${reply.id}`
            }
        } else {
            const mention = ctx.args[0]
            if (!mention) return ctx.reply('Please mention a user or reply to their message.')
            targetId = mention.replace(/[<@!>]/g, '')
            time = duration.parse(ctx.args[1])
            reason = ctx.args.slice(2).join(' ') || null
        }

        if (!/^\d+$/.test(targetId)) return ctx.reply('Invalid user.')
        if (!time) return ctx.reply('Please provide a valid duration. Example: 1d, 2h, 30m')

        const target = await ctx.bot.getUser(targetId).catch(() => null)
        if (!target || target.code) return ctx.reply('User not found.')

        const expiresAt = Date.now() + time

        const caseData = await cases.create(ctx.guildId, {
            type: 'tempban',
            userId: targetId,
            moderatorId: ctx.userId,
            reason,
            proof,
            expiresAt
        }, true, ctx.channelId)

        const result = await ctx.bot.ban(ctx.guildId, targetId, reason)
        if (result?.code) return ctx.reply('Failed to ban user. Check permissions.')

        let content = `### Temporarily banned ${target.username}`
        content += `\n-# ${duration.format(time)}`
        if (reason) content += `\n${reason}`
        content += `\n-# Case \`${caseData.id}\``

        await ctx.reply({
            components: [container([text(content)], { color })],
            flags: 32768
        })
    }
}
