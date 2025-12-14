const commands = require('../commands')
const { server, user } = require('../../handlers/database')
const { fromMessage } = require('../../handlers/context')
const afk = require('../../handlers/afk')

async function message(bot, data) {
    if (data.author.bot) return
    if (!data.content) return

    const userId = data.author.id
    const guildId = data.guild_id

    if (guildId) {
        user.incrementMessages(userId, guildId).catch(() => {})
        server.incrementMessages(guildId).catch(() => {})

        const userAfk = await afk.get(userId, guildId).catch(() => null)
        if (userAfk) {
            await afk.remove(userId, guildId)
            bot.send(data.channel_id, `Welcome back <@${userId}>. You were AFK for <t:${Math.floor(userAfk.timestamp / 1000)}:R>.`).catch(() => {})
        }

        const mentions = data.mentions || []
        for (const mentioned of mentions) {
            if (mentioned.id === userId) continue
            const mentionedAfk = await afk.get(mentioned.id, guildId).catch(() => null)
            if (mentionedAfk) {
                bot.send(data.channel_id, `**${mentioned.username}** is AFK: ${mentionedAfk.reason} (<t:${Math.floor(mentionedAfk.timestamp / 1000)}:R>)`).catch(() => {})
            }
        }
    }

    const userSettings = await user.getSettings(userId).catch(() => null)
    const serverSettings = guildId ? await server.getSettings(guildId).catch(() => null) : null

    const selfPrefix = userSettings?.prefix
    const serverPrefix = serverSettings?.prefix || ','

    let prefix = null
    let content = data.content

    if (selfPrefix && content.startsWith(selfPrefix)) {
        prefix = selfPrefix
    } else if (content.startsWith(serverPrefix)) {
        prefix = serverPrefix
    }

    if (!prefix) return

    const args = content.slice(prefix.length).trim().split(/\s+/)
    const commandName = args.shift()?.toLowerCase()

    if (!commandName) return

    const command = commands.get(commandName)
    if (!command) return

    const ctx = fromMessage(bot, data, args, prefix)

    try {
        await command.execute(ctx)
    } catch (err) {
        console.error(`Error executing ${commandName}:`, err)
    }
}

module.exports = message
