const db = require('../../utils/db')

module.exports = {
    name: 'prefix',
    description: 'set server prefix',
    run: async (bot, msg, args) => {
        if (!msg.guild_id) {
            return bot.send(msg.channel_id, 'this command only works in servers')
        }

        const newPrefix = args[0]
        if (!newPrefix) {
            const data = await db.server(msg.guild_id).findOne({ _id: 'settings' })
            const current = data?.prefix || ','
            return bot.send(msg.channel_id, `current prefix: \`${current}\``)
        }

        await db.server(msg.guild_id).updateOne(
            { _id: 'settings' },
            { $set: { prefix: newPrefix } },
            { upsert: true }
        )

        bot.send(msg.channel_id, `prefix set to \`${newPrefix}\``)
    }
}
