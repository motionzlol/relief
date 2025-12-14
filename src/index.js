const Client = require('../api/client')
const { token } = require('../handlers/config')
const ready = require('./events/ready')
const interaction = require('./events/interaction')
const message = require('./events/message')
const messageDelete = require('./events/messageDelete')
const commands = require('./commands')

commands.load()

const bot = new Client(token)

bot.on('ready', () => ready(bot))
bot.on('interaction', data => interaction(bot, data))
bot.on('message', data => message(bot, data))
bot.on('message_delete', data => messageDelete(bot, data))

bot.login().catch(console.error)
