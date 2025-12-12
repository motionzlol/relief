const { MongoClient } = require('mongodb')

let client = null

async function connect() {
    if (!process.env.db) {
        console.log('no db connection string')
        return null
    }

    try {
        client = new MongoClient(process.env.db)
        await client.connect()
        console.log('connected to db')
        return client
    } catch (err) {
        console.log('db connection failed:', err.message)
        return null
    }
}

function user(userId) {
    return client ? client.db('users').collection(userId) : null
}

function server(serverId) {
    return client ? client.db('servers').collection(serverId) : null
}

async function close() {
    if (client) {
        await client.close()
        client = null
    }
}

async function listServers() {
    if (!client) return []
    const collections = await client.db('servers').listCollections().toArray()
    return collections.map(c => c.name)
}

module.exports = { connect, user, server, close, listServers }
