const { option } = require('../../../api/slash')
const { PERMISSIONS, canModerate } = require('../../../utils/context')
const { error } = require('../../../utils/errors')
const duration = require('../../../utils/duration')
const cases = require('../../../handlers/cases')
const { container, text, separator } = require('../../../api/components')

async function getHighestRole(bot, guildId, member) {
    if (!member?.roles?.length) return null
    const roles = await bot.getGuildRoles(guildId)
    if (!roles || roles.code) return null

    const memberRoles = roles.filter(r => member.roles.includes(r.id))
    if (!memberRoles.length) return null

    memberRoles.sort((a, b) => b.position - a.position)
    return memberRoles[0]?.name || null
}

function buildProof(referencedMessage, guildId, channelId) {
    if (!referencedMessage) return null
    
    const link = `https://discord.com/channels/${guildId}/${channelId}/${referencedMessage.id}`
    let content = referencedMessage.content?.slice(0, 100)
    
    if (!content && referencedMessage.attachments?.length > 0) {
        const attachment = referencedMessage.attachments[0]
        content = attachment.url
    } else if (!content && referencedMessage.embeds?.length > 0) {
        content = 'Embedded content'
    } else if (!content) {
        content = 'Media attachment'
    }
    
    return { content, link }
}

function formatDuration(ms) {
    const seconds = Math.floor(ms / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (days > 0) return `${days} day${days > 1 ? 's' : ''}`
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''}`
    if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''}`
    return `${seconds} second${seconds > 1 ? 's' : ''}`
}

module.exports = {
    name: 'ban',
    description: 'Ban a user from the server.',
    options: [
        option('user', 'User to ban.', option.user, true),
        option('reason', 'Reason for ban.', option.string, false),
        option('duration', 'Temp ban duration (e.g. 7d).', option.string, false),
        option('delete', 'Delete messages (days).', option.integer, false)
    ],
    run: async ctx => {
        if (!ctx.guildId) {
            return error(ctx, 'serverOnly')
        }

        if (!await canModerate(ctx, PERMISSIONS.BAN_MEMBERS)) {
            return error(ctx, 'noPermission')
        }

        let targetId = ctx.getOption('user')
        let proof = null
        const firstArgIsUser = ctx.args[0]?.match(/^<@!?\d+>$/) || /^\d{17,19}$/.test(ctx.args[0])

        if (firstArgIsUser) {
            targetId = ctx.args[0]
        }

        if (ctx.referencedMessage && !ctx.isSlash) {
            proof = buildProof(ctx.referencedMessage, ctx.guildId, ctx.channelId)
            if (!targetId) {
                targetId = ctx.referencedMessage.author?.id
            }
        }

        if (!targetId) {
            return ctx.reply('Usage: `ban <@user> [reason] [duration]` or reply to a message.')
        }

        const userId = String(targetId).replace(/[<@!>]/g, '')
        if (!userId || !/^\d+$/.test(userId)) {
            return ctx.reply('Usage: `ban <@user> [reason] [duration]` or reply to a message.')
        }

        let reason, durationStr, deleteDays
        if (ctx.isSlash) {
            reason = ctx.getOption('reason') || null
            durationStr = ctx.getOption('duration') || null
            deleteDays = ctx.getOption('delete') || 0
        } else {
            const remaining = firstArgIsUser ? ctx.args.slice(1) : ctx.args
            const lastArg = remaining[remaining.length - 1]
            const parsed = duration.parse(lastArg)
            if (parsed) {
                durationStr = lastArg
                reason = remaining.slice(0, -1).join(' ') || null
            } else {
                reason = remaining.join(' ') || null
                durationStr = null
            }
            deleteDays = 0
        }

        const deleteSeconds = Math.min(deleteDays, 7) * 24 * 60 * 60
        const ms = durationStr ? duration.parse(durationStr) : null
        const expiresAt = ms ? Date.now() + ms : null

        const responsibleRole = await getHighestRole(ctx.bot, ctx.guildId, ctx.member)
        const targetUser = await ctx.bot.getUser(userId).catch(() => null)
        const displayName = targetUser?.global_name || targetUser?.username || userId
        const username = targetUser?.username || userId
        const userDisplay = targetUser?.global_name ? `${displayName} (${username})` : username

        try {
            await cases.create(ctx.guildId, {
                type: expiresAt ? 'tempban' : 'ban',
                userId,
                moderatorId: ctx.userId,
                reason,
                expiresAt,
                proof,
                responsibleRole
            }, true, ctx.channelId)
        } catch (e) {
            console.error('ban case create error:', e)
        }

        const result = await ctx.bot.ban(ctx.guildId, userId, reason, deleteSeconds).catch(e => e)

        if (result?.code) {
            return ctx.reply('Failed to ban user.')
        }

        let details = `**Reason:** ${reason || 'No reason provided.'}`
        if (expiresAt) {
            details += `\n**Duration:** ${formatDuration(ms)}`
        }
        if (proof) {
            const proofText = proof.content.startsWith('http') 
                ? `[View attachment](${proof.content})`
                : proof.content
            details += `\n**Proof:** ${proofText} ([Jump](${proof.link}))`
        }
        const modUser = await ctx.bot.getUser(ctx.userId).catch(() => null)
        const modDisplayName = modUser?.global_name || modUser?.username || ctx.userId
        const modUsername = modUser?.username || ctx.userId
        const modDisplay = modUser?.global_name ? `${modDisplayName} (${modUsername})` : modUsername

        details += `\n**Responsible User:** ${modDisplay}`
        if (responsibleRole) {
            details += `\n**Responsible Role:** ${responsibleRole}`
        }

        ctx.reply({
            components: [
                container([
                    text(`## Banned ${userDisplay}`),
                    separator({ divider: false, spacing: separator.small }),
                    text(details)
                ], { color: 0xf49cb4 })
            ],
            flags: 32768
        }).catch(e => console.error('ban reply error:', e))
    }
}
