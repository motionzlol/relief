const { server } = require('./database')

let bot = null
let checkInterval = null

function init(client) {
    bot = client
    checkInterval = setInterval(checkExpiredBans, 60000)
    checkExpiredBans()
}

async function checkExpiredBans() {
    if (!bot) return

    const db = require('../utils/db')
    const servers = await db.listServers().catch(() => [])

    for (const serverId of servers) {
        const cases = await server.getCases(serverId)
        const now = Date.now()

        for (const c of cases) {
            if ((c.type === 'tempban') && c.expiresAt && c.expiresAt <= now && !c.unbanned) {
                await bot.unban(serverId, c.userId).catch(() => {})
                await server.updateCase(serverId, c.id, { unbanned: true }).catch(() => {})
            }
        }
    }
}

function stop() {
    if (checkInterval) {
        clearInterval(checkInterval)
        checkInterval = null
    }
}

module.exports = { init, stop, checkExpiredBans }
