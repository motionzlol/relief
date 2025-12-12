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

module.exports = { getSettings, setPrefix }
