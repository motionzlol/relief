module.exports = {
    name: 'ping',
    description: 'Check bot latency.',
    run: ctx => {
        const start = Date.now()
        ctx.reply('Pong.').then(() => {
            const latency = Date.now() - start
            ctx.edit(`Pong. \`${latency}ms\``)
        })
    }
}
