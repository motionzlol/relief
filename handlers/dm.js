const { container, text, separator, row, button } = require('../api/components')

let bot = null

function init(client) {
    bot = client
}

async function createDM(userId) {
    if (!bot) return null
    const channel = await bot.request('POST', '/users/@me/channels', { recipient_id: userId })
    return channel?.id || null
}

async function sendDM(userId, content) {
    if (!bot) return null
    const channelId = await createDM(userId)
    if (!channelId) return null
    return bot.send(channelId, content).catch(() => null)
}

function buildCaseDM(c, guildName) {
    const relTime = c.timestamp ? `<t:${Math.floor(c.timestamp / 1000)}:R>` : 'unknown'
    const expires = c.expiresAt ? `<t:${Math.floor(c.expiresAt / 1000)}:f>` : 'never'

    return {
        components: [
            container([
                text(`### \`${c.id}\` ${c.type || 'unknown'}`),
                separator({ divider: false, spacing: separator.small }),
                text(`**reason:** ${c.reason || 'no reason'}\n**created:** ${relTime}\n**expires:** ${expires}`)
            ], { color: 0x2b2d31 }),
            row([
                button({ label: `server: ${guildName}`, style: button.secondary, id: 'dm_server', disabled: true })
            ])
        ],
        flags: 32768
    }
}

async function notifyCase(c, guildId) {
    if (!bot || !c?.userId) return

    let guildName = 'unknown'
    try {
        const guild = await bot.getGuild(guildId)
        guildName = guild?.name || 'unknown'
    } catch {}

    await sendDM(c.userId, buildCaseDM(c, guildName))
}

module.exports = { init, createDM, sendDM, notifyCase }
