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

async function getCases(serverId, userId = null) {
    const data = await db.server(serverId)?.findOne({ _id: 'cases' })
    if (!data?.cases) return []
    const cases = userId ? data.cases.filter(c => c.userId === userId) : data.cases
    return cases.slice().reverse()
}

async function getCase(serverId, caseId) {
    const data = await db.server(serverId)?.findOne({ _id: 'cases' })
    if (!data?.cases) return null
    return data.cases.find(c => c.id === caseId) || null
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

async function updateCase(serverId, caseId, updates) {
    const data = await db.server(serverId)?.findOne({ _id: 'cases' })
    if (!data?.cases) return null

    const idx = data.cases.findIndex(c => c.id === caseId)
    if (idx === -1) return null

    data.cases[idx] = { ...data.cases[idx], ...updates }

    await db.server(serverId).updateOne(
        { _id: 'cases' },
        { $set: { cases: data.cases } }
    )

    return data.cases[idx]
}

async function setAutorole(serverId, roleId) {
    return db.server(serverId).updateOne(
        { _id: 'settings' },
        { $set: { autorole: roleId } },
        { upsert: true }
    )
}

async function getAutorole(serverId) {
    const data = await getSettings(serverId)
    return data?.autorole || null
}

async function getMessages(serverId) {
    return db.server(serverId)?.findOne({ _id: 'messages' })
}

async function incrementMessages(serverId) {
    const today = new Date().toISOString().split('T')[0]
    const col = db.server(serverId)
    if (!col) return null

    const doc = await col.findOne({ _id: 'messages' })
    const currentDay = doc?.today_date

    if (currentDay === today) {
        return col.updateOne(
            { _id: 'messages' },
            { $inc: { total: 1, today: 1 } }
        )
    } else {
        return col.updateOne(
            { _id: 'messages' },
            { $set: { today: 1, today_date: today }, $inc: { total: 1 } },
            { upsert: true }
        )
    }
}

module.exports = { getSettings, setPrefix, getCases, getCase, addCase, updateCase, setAutorole, getAutorole, getMessages, incrementMessages }
