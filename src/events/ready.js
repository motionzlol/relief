const presence = require('../../api/presence')

module.exports = bot => {
    console.log(`logged in as ${bot.user.username}`)

    presence(bot, {
        status: presence.status.dnd,
        activities: [
            presence.activity('development', presence.activity.streaming, 'https://twitch.tv/relief')
        ]
    })
}
