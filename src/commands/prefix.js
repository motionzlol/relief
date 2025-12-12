const { server } = require('../../handlers/database')
const { option } = require('../../api/slash')
const { PERMISSIONS, canModerate } = require('../../utils/context')

module.exports = {
    name: 'prefix',
    description: 'set server prefix',
    options: [
        option('prefix', 'new prefix to set', option.string, false)
    ],
    run: async ctx => {
        if (!ctx.guildId) {
            return ctx.reply('this command only works in servers')
        }

        const newPrefix = ctx.getOption('prefix')
        if (!newPrefix) {
            const data = await server.getSettings(ctx.guildId)
            const current = data?.prefix || ','
            return ctx.reply(`current prefix: \`${current}\``)
        }

        if (!await canModerate(ctx, PERMISSIONS.MANAGE_GUILD)) {
            return ctx.reply('you need manage server permission to change the prefix')
        }

        await server.setPrefix(ctx.guildId, newPrefix)
        ctx.reply(`prefix set to \`${newPrefix}\``)
    }
}
