const { server } = require('./database')
const dm = require('./dm')

const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'

function generateId(length = 6) {
    let id = ''
    for (let i = 0; i < length; i++) {
        id += chars[Math.floor(Math.random() * chars.length)]
    }
    return id
}

async function create(guildId, data, notify = true, channelId = null) {
    const id = generateId()
    const newCase = await server.addCase(guildId, { id, ...data })
    
    if (notify && newCase) {
        await dm.notifyCase(newCase, guildId, channelId).catch(() => {})
    }
    
    return newCase
}

async function get(guildId, userId) {
    return server.getCases(guildId, userId)
}

async function find(guildId, caseId) {
    const db = require('../utils/db')
    const data = await db.server(guildId)?.findOne({ _id: 'cases' })
    if (!data?.cases) return null
    return data.cases.find(c => c.id === caseId) || null
}

module.exports = { create, get, find, generateId }
