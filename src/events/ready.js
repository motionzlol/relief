const presence = require('../../api/presence')
const { register } = require('../../api/slash')
const commands = require('../commands')

module.exports = bot => {
    console.log(`logged in as ${bot.user.username}`)

    presence(bot, {
        status: presence.status.dnd,
        activities: [
            presence.activity('development', presence.activity.streaming, 'https://twitch.tv/relief')
        ]
    })

    register(bot, [...commands.values()])
        .then(() => console.log('slash commands registered'))
        .catch(err => console.log('failed to register slash commands:', err))
}
