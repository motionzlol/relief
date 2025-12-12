const commands = require('../commands')
const db = require('../../utils/db')

module.exports = async (bot, msg, defaultPrefix) => {
    if (msg.author.bot) return

    const userData = await db.user(msg.author.id)?.findOne({ _id: 'settings' })
    const serverData = msg.guild_id ? await db.server(msg.guild_id)?.findOne({ _id: 'settings' }) : null

    const selfPrefix = userData?.prefix
    const serverPrefix = serverData?.prefix || defaultPrefix
    const mention = `<@${bot.user.id}>`

    let content = null

    if (selfPrefix && msg.content.startsWith(selfPrefix)) {
        content = msg.content.slice(selfPrefix.length).trim()
    } else if (msg.content.startsWith(defaultPrefix)) {
        content = msg.content.slice(defaultPrefix.length).trim()
    } else if (msg.content.startsWith(serverPrefix)) {
        content = msg.content.slice(serverPrefix.length).trim()
    } else if (msg.content.startsWith(mention)) {
        content = msg.content.slice(mention.length).trim()
    }

    if (!content) return

    const args = content.split(/\s+/)
    const name = args.shift().toLowerCase()
    const cmd = commands.get(name)

    if (cmd) cmd.run(bot, msg, args)
}
