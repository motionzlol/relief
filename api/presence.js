function presence(client, options = {}) {
    const data = {
        op: 3,
        d: {
            since: options.since || null,
            activities: options.activities || [],
            status: options.status || 'online',
            afk: options.afk || false
        }
    }

    client.ws.send(JSON.stringify(data))
}

presence.status = {
    online: 'online',
    idle: 'idle',
    dnd: 'dnd',
    invisible: 'invisible'
}

presence.activity = (name, type = 0, url = null) => {
    const obj = { name, type }
    if (url) obj.url = url
    return obj
}

presence.activity.playing = 0
presence.activity.streaming = 1
presence.activity.listening = 2
presence.activity.watching = 3
presence.activity.custom = 4
presence.activity.competing = 5

module.exports = presence
