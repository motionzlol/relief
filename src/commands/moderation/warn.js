const { container, text } = require('../../../api/components')
const { color } = require('../../../handlers/config')
const cases = require('../../../handlers/cases')
const { canTimeout } = require('../../../utils/permissions')

module.exports = {
    name: 'warn',
    aliases: ['w', 'warning'],
    description: 'Warn a user.',

    async execute(ctx) {
        if (!ctx.guildId) return ctx.reply('This command can only be used in a server.')
        if (!canTimeout(await ctx.getPermissions())) return ctx.reply('You need the Moderate Members permission.')

        const reply = ctx.message?.referenced_message
        let targetId = null
        let reason = null
        let proof = null

        if (reply) {
            targetId = reply.author.id
            reason = ctx.args.join(' ') || null
            proof = {
                content: reply.content?.slice(0, 100) || 'Attachment/Embed',
                link: `https://discord.com/channels/${ctx.guildId}/${ctx.channelId}/${reply.id}`
            }
        } else {
            const mention = ctx.args[0]
            if (!mention) return ctx.reply('Please mention a user or reply to their message.')
            targetId = mention.replace(/[<@!>]/g, '')
            reason = ctx.args.slice(1).join(' ') || null
        }

        if (!/^\d+$/.test(targetId)) return ctx.reply('Invalid user.')

        const target = await ctx.bot.getUser(targetId).catch(() => null)
        if (!target || target.code) return ctx.reply('User not found.')

        const caseData = await cases.create(ctx.guildId, {
            type: 'warn',
            userId: targetId,
            moderatorId: ctx.userId,
            reason,
            proof
        }, true, ctx.channelId)

        let content = `### Warned ${target.username}`
        if (reason) content += `\n${reason}`
        content += `\n-# Case \`${caseData.id}\``

        await ctx.reply({
            components: [container([text(content)], { color })],
            flags: 32768
        })
    }
}
