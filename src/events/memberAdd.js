const { server } = require('../../handlers/database')

module.exports = async (bot, member) => {
    if (!member.guild_id) return

    const autorole = await server.getAutorole(member.guild_id)
    if (!autorole) return

    bot.addRole(member.guild_id, member.user.id, autorole).catch(() => {})
}
