module.exports = {
    name: 'ping',
    description: 'check bot latency',
    run: ctx => {
        const start = Date.now()
        ctx.reply('pong').then(() => {
            const latency = Date.now() - start
            ctx.edit(`pong \`${latency}ms\``)
        })
    }
}
