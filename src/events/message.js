const commands = require('../commands')
const { user, server } = require('../../handlers/database')
const { fromMessage } = require('../../utils/context')

module.exports = async (bot, msg, defaultPrefix) => {
    if (msg.author.bot) return

    if (msg.guild_id) {
        user.incrementMessages(msg.author.id, msg.guild_id).catch(() => {})
    }

    const userData = await user.getSettings(msg.author.id)
    const serverData = msg.guild_id ? await server.getSettings(msg.guild_id) : null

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

    if (cmd) cmd.run(fromMessage(bot, msg, args))
}
