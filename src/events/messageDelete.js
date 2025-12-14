const snipe = require('../../handlers/snipe')

async function messageDelete(bot, data) {
    if (!data.guild_id) return
    if (!data.author) return
    if (data.author.bot) return

    snipe.add(data.channel_id, data)
}

module.exports = messageDelete
