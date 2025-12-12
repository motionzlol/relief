const { container, text, separator, row, button } = require('../api/components')

let bot = null

function init(client) {
    bot = client
}

async function createDM(userId) {
    if (!bot) return null
    const channel = await bot.request('POST', '/users/@me/channels', { recipient_id: userId })
    if (channel?.code) return null
    return channel?.id || null
}

async function sendDM(userId, content) {
    if (!bot) return null
    const channelId = await createDM(userId)
    if (!channelId) return null
    return bot.send(channelId, content).catch(() => null)
}

function buildCaseDM(c, guildName, guildId, channelId) {
    const color = 0xf49cb4

    const typeLabels = {
        warn: 'You got warned',
        mute: 'You got muted',
        unmute: 'You got unmuted',
        kick: 'You got kicked',
        ban: 'You got banned',
        tempban: 'You got temporarily banned',
        unban: 'You got unbanned'
    }
    const title = typeLabels[c.type] || `Action: ${c.type}`

    let details = `**Reason:** ${c.reason || 'No reason provided.'}`
    
    if (c.expiresAt && ['mute', 'tempban'].includes(c.type)) {
        const duration = formatDuration(c.expiresAt - (c.timestamp || Date.now()))
        details += `\n**Duration:** ${duration}`
    }
    
    if (c.proof) {
        details += `\n**Proof:** ${c.proof.content || 'Message'} ([Link](${c.proof.link}))`
    }
    
    if (c.responsibleRole) {
        details += `\n**Responsible Role:** ${c.responsibleRole}`
    }

    const channelUrl = guildId && channelId 
        ? `https://discord.com/channels/${guildId}/${channelId}`
        : 'https://discord.com'

    return {
        components: [
            container([
                text(`## ${title}`),
                separator({ divider: false, spacing: separator.small }),
                text(details)
            ], { color }),
            row([
                button({ label: `Sent from ${guildName}`, style: button.link, url: channelUrl })
            ])
        ],
        flags: 32768
    }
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

async function notifyCase(c, guildId, channelId) {
    if (!bot || !c?.userId) return

    let guildName = 'Unknown'
    try {
        const guild = await bot.getGuild(guildId)
        guildName = guild?.name || 'Unknown'
    } catch {}

    await sendDM(c.userId, buildCaseDM(c, guildName, guildId, channelId))
}

module.exports = { init, createDM, sendDM, notifyCase }
