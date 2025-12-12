const PERMISSIONS = {
    ADMINISTRATOR: 0x8n,
    KICK_MEMBERS: 0x2n,
    BAN_MEMBERS: 0x4n,
    MANAGE_GUILD: 0x20n,
    MANAGE_ROLES: 0x10000000n,
    MANAGE_NICKNAMES: 0x8000000n,
    TIMEOUT_MEMBERS: 0x10000000000n
}

function hasPermission(permissions, flag) {
    return (BigInt(permissions) & flag) === flag
}

async function canModerate(ctx, requiredPerm) {
    if (ctx.hasPermission(PERMISSIONS.ADMINISTRATOR)) return true
    if (requiredPerm && ctx.hasPermission(requiredPerm)) return true
    if (ctx.guildId) {
        const guild = await ctx.bot.getGuild(ctx.guildId)
        if (guild?.owner_id === ctx.userId) return true
    }
    return false
}

function fromMessage(bot, msg, args) {
    let lastMessageId = null
    const perms = BigInt(msg.member?.permissions || 0)

    const ctx = {
        bot,
        args,
        guildId: msg.guild_id,
        channelId: msg.channel_id,
        userId: msg.author.id,
        member: msg.member,
        permissions: perms,
        hasPermission: flag => hasPermission(perms, flag),
        isSlash: false,
        getOption: idx => args[idx] || null,
        referencedMessage: msg.referenced_message || null,
        messageReference: msg.message_reference || null,
        reply: content => {
            return bot.send(msg.channel_id, content).then(sent => {
                lastMessageId = sent.id
                return sent
            })
        },
        edit: content => {
            if (!lastMessageId) return ctx.reply(content)
            return bot.request('PATCH', `/channels/${msg.channel_id}/messages/${lastMessageId}`, 
                typeof content === 'string' ? { content } : content
            )
        }
    }

    return ctx
}

function fromInteraction(bot, i) {
    const options = {}
    for (const opt of i.data.options || []) {
        options[opt.name] = opt.value
    }

    let replied = false

    const perms = BigInt(i.member?.permissions || 0)

    const ctx = {
        bot,
        args: Object.values(options),
        guildId: i.guild_id,
        channelId: i.channel_id,
        userId: i.member?.user?.id || i.user?.id,
        permissions: perms,
        hasPermission: flag => hasPermission(perms, flag),
        isSlash: true,
        getOption: name => options[name] ?? null,
        reply: (content, ephemeral = false) => {
            replied = true
            return bot.reply(i, content, ephemeral)
        },
        edit: content => {
            if (!replied) return ctx.reply(content)
            return bot.request('PATCH', `/webhooks/${bot.user.id}/${i.token}/messages/@original`,
                typeof content === 'string' ? { content } : content
            )
        }
    }

    return ctx
}

module.exports = { fromMessage, fromInteraction, PERMISSIONS, canModerate }
