function send(client, channelId, content) {
    const body = typeof content === 'string' ? { content } : content
    return client.request('POST', `/channels/${channelId}/messages`, body)
}

function reply(client, message, content) {
    const body = typeof content === 'string' ? { content } : content
    body.message_reference = { message_id: message.id }
    return client.request('POST', `/channels/${message.channel_id}/messages`, body)
}

function edit(client, channelId, messageId, content) {
    const body = typeof content === 'string' ? { content } : content
    return client.request('PATCH', `/channels/${channelId}/messages/${messageId}`, body)
}

function del(client, channelId, messageId) {
    return client.request('DELETE', `/channels/${channelId}/messages/${messageId}`)
}

module.exports = { send, reply, edit, del }
