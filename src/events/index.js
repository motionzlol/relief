const ready = require('./ready')
const message = require('./message')
const interaction = require('./interaction')

module.exports = (bot, prefix) => {
    bot.on('ready', () => ready(bot))
    bot.on('message', msg => message(bot, msg, prefix))
    bot.on('interaction', i => interaction(bot, i))
}
