module.exports = {
    name: 'ping',
    description: 'check bot latency',
    run: (bot, msg) => {
        const start = Date.now()
        bot.send(msg.channel_id, 'pong').then(sent => {
            const latency = Date.now() - start
            bot.request('PATCH', `/channels/${msg.channel_id}/messages/${sent.id}`, {
                content: `pong \`${latency}ms\``
            })
        })
    }
}
