const deleted = new Map()
const maxPerChannel = 10

function add(channelId, message) {
    if (!deleted.has(channelId)) {
        deleted.set(channelId, [])
    }

    const messages = deleted.get(channelId)
    messages.unshift({
        content: message.content,
        author: message.author,
        attachments: message.attachments,
        timestamp: Date.now()
    })

    if (messages.length > maxPerChannel) {
        messages.pop()
    }
}

function get(channelId, index = 0) {
    const messages = deleted.get(channelId)
    if (!messages || !messages.length) return null
    return messages[index] || null
}

function getAll(channelId) {
    return deleted.get(channelId) || []
}

function clear(channelId) {
    deleted.delete(channelId)
}

module.exports = { add, get, getAll, clear }
