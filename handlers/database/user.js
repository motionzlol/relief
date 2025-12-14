const db = require('../../utils/db')

async function getSettings(userId) {
    return db.user(userId)?.findOne({ _id: 'settings' })
}

async function setPrefix(userId, prefix) {
    return db.user(userId).updateOne(
        { _id: 'settings' },
        { $set: { prefix } },
        { upsert: true }
    )
}

async function getMessages(userId, guildId) {
    return db.user(userId)?.findOne({ _id: `messages:${guildId}` })
}

async function incrementMessages(userId, guildId) {
    const today = new Date().toISOString().split('T')[0]
    const col = db.user(userId)
    if (!col) return null

    const doc = await col.findOne({ _id: `messages:${guildId}` })
    const currentDay = doc?.today_date

    if (currentDay === today) {
        return col.updateOne(
            { _id: `messages:${guildId}` },
            { $inc: { total: 1, today: 1 } }
        )
    } else {
        return col.updateOne(
            { _id: `messages:${guildId}` },
            { $set: { today: 1, today_date: today }, $inc: { total: 1 } },
            { upsert: true }
        )
    }
}

async function setAfk(userId, data, guildId = null) {
    if (guildId) {
        return db.user(userId).updateOne(
            { _id: `afk:${guildId}` },
            { $set: data },
            { upsert: true }
        )
    }
    return db.user(userId).updateOne(
        { _id: 'settings' },
        { $set: { afk: data } },
        { upsert: true }
    )
}

async function getGuildAfk(userId, guildId) {
    const doc = await db.user(userId)?.findOne({ _id: `afk:${guildId}` })
    return doc || null
}

async function removeAfk(userId) {
    return db.user(userId).updateOne(
        { _id: 'settings' },
        { $unset: { afk: '' } }
    )
}

async function removeGuildAfk(userId, guildId) {
    return db.user(userId).deleteOne({ _id: `afk:${guildId}` })
}

module.exports = { getSettings, setPrefix, getMessages, incrementMessages, setAfk, getGuildAfk, removeAfk, removeGuildAfk }
