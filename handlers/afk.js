const { user } = require('./database')

async function set(userId, reason, global = false, guildId = null) {
    const data = {
        reason: reason || 'AFK',
        timestamp: Date.now(),
        global
    }

    if (global) {
        await user.setAfk(userId, data)
    } else if (guildId) {
        await user.setAfk(userId, data, guildId)
    }

    return data
}

async function get(userId, guildId = null) {
    const settings = await user.getSettings(userId).catch(() => null)
    if (!settings?.afk) return null

    if (settings.afk.global) return settings.afk

    const guildAfk = await user.getGuildAfk(userId, guildId).catch(() => null)
    return guildAfk
}

async function remove(userId, guildId = null) {
    const settings = await user.getSettings(userId).catch(() => null)
    if (!settings?.afk) {
        const guildAfk = await user.getGuildAfk(userId, guildId).catch(() => null)
        if (guildAfk) {
            await user.removeGuildAfk(userId, guildId)
            return guildAfk
        }
        return null
    }

    if (settings.afk.global) {
        await user.removeAfk(userId)
        return settings.afk
    }

    const guildAfk = await user.getGuildAfk(userId, guildId).catch(() => null)
    if (guildAfk) {
        await user.removeGuildAfk(userId, guildId)
        return guildAfk
    }

    return null
}

module.exports = { set, get, remove }
