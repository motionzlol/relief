const ready = require('./ready')
const message = require('./message')

module.exports = (bot, prefix) => {
    bot.on('ready', () => ready(bot))
    bot.on('message', msg => message(bot, msg, prefix))
}
