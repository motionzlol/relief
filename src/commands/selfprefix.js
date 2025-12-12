const db = require('../../utils/db')

module.exports = {
    name: 'selfprefix',
    description: 'set your personal prefix',
    run: async (bot, msg, args) => {
        const newPrefix = args[0]
        if (!newPrefix) {
            const data = await db.user(msg.author.id).findOne({ _id: 'settings' })
            const current = data?.prefix || null
            return bot.send(msg.channel_id, current ? `your prefix: \`${current}\`` : 'you have no self prefix set')
        }

        await db.user(msg.author.id).updateOne(
            { _id: 'settings' },
            { $set: { prefix: newPrefix } },
            { upsert: true }
        )

        bot.send(msg.channel_id, `your prefix set to \`${newPrefix}\``)
    }
}
