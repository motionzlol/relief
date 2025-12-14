const dm = require('../../handlers/dm')
const tempbans = require('../../handlers/tempbans')
const presence = require('../../api/presence')
const { name } = require('../../handlers/config')
const { register } = require('../../api/slash')
const commands = require('../commands')
const db = require('../../utils/db')

async function ready(bot) {
    console.log(`${name} is online.`)
    console.log(`Logged in as ${bot.user.username} (${bot.user.id})`)

    await db.connect()

    dm.init(bot)
    tempbans.init(bot)

    await register(bot, commands.getAll())
    console.log('Slash commands registered.')

    setTimeout(() => {
        presence(bot, {
            status: presence.status.dnd,
            activities: [{ name: 'development', type: presence.activity.custom, state: 'development' }]
        })
    }, 1000)
}

module.exports = ready
