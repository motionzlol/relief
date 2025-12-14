const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')
const cases = require('../../../handlers/cases')
const duration = require('../../../utils/duration')
const { canTimeout } = require('../../../utils/permissions')

module.exports = {
    name: 'mute',
    aliases: ['m', 'timeout', 'to'],
    description: 'Timeout a user.',

    async execute(ctx) {
        if (!ctx.guildId) return ctx.reply('This command can only be used in a server.')
        if (!canTimeout(await ctx.getPermissions())) return ctx.reply('You need the Moderate Members permission.')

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

        const maxTimeout = 28 * 24 * 60 * 60 * 1000
        if (time > maxTimeout) return ctx.reply('Timeout duration cannot exceed 28 days.')

        const target = await ctx.bot.getUser(targetId).catch(() => null)
        if (!target || target.code) return ctx.reply('User not found.')

        const expiresAt = Date.now() + time
        const until = new Date(expiresAt).toISOString()

        const caseData = await cases.create(ctx.guildId, {
            type: 'mute',
            userId: targetId,
            moderatorId: ctx.userId,
            reason,
            proof,
            expiresAt
        }, true, ctx.channelId)

        const result = await ctx.bot.timeout(ctx.guildId, targetId, until, reason)
        if (result?.code) return ctx.reply('Failed to timeout user. Check permissions.')

        let content = `### Timed out ${target.username}`
        content += `\n-# ${duration.format(time)}`
        if (reason) content += `\n${reason}`
        content += `\n-# Case \`${caseData.id}\``

        await ctx.reply({
            components: [container([text(content)], { color })],
            flags: 32768
        })
    }
}
