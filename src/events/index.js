const ready = require('./ready')
const message = require('./message')
const interaction = require('./interaction')
const memberAdd = require('./memberAdd')

module.exports = (bot, prefix) => {
    bot.on('ready', () => ready(bot))
    bot.on('message', msg => message(bot, msg, prefix))
    bot.on('interaction', i => interaction(bot, i))
    bot.on('guild_member_add', member => memberAdd(bot, member))
}
