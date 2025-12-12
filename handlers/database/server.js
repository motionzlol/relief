const db = require('../../utils/db')

async function getSettings(serverId) {
    return db.server(serverId)?.findOne({ _id: 'settings' })
}

async function setPrefix(serverId, prefix) {
    return db.server(serverId).updateOne(
        { _id: 'settings' },
        { $set: { prefix } },
        { upsert: true }
    )
}

async function getCases(serverId, userId) {
    const data = await db.server(serverId)?.findOne({ _id: 'cases' })
    if (!data?.cases) return []
    return data.cases.filter(c => c.userId === userId)
}

async function addCase(serverId, caseData) {
    const data = await db.server(serverId)?.findOne({ _id: 'cases' })
    const cases = data?.cases || []

    const newCase = { ...caseData, timestamp: Date.now() }
    cases.push(newCase)

    await db.server(serverId).updateOne(
        { _id: 'cases' },
        { $set: { cases } },
        { upsert: true }
    )

    return newCase
}

module.exports = { getSettings, setPrefix, getCases, addCase }
