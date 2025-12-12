const path = require('path')
const env = require('../utils/env')
const db = require('../utils/db')
const client = require('../api/client')
const events = require('./events')
const dm = require('../handlers/dm')
const tempbans = require('../handlers/tempbans')

env.load(path.join(__dirname, '.env'))

const prefix = ','
const bot = new client(process.env.token)

dm.init(bot)
tempbans.init(bot)
events(bot, prefix)

bot.on('error', err => console.log('error:', err))
bot.on('close', code => console.log('closed:', code))

db.connect().then(() => {
    bot.login()
        .then(() => console.log('connected to gateway'))
        .catch(err => console.log('login failed:', err))
})
