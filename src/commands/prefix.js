const { server } = require('../../handlers/database')
const { option } = require('../../api/slash')
const { PERMISSIONS, canModerate } = require('../../utils/context')

module.exports = {
    name: 'prefix',
    description: 'Set server prefix.',
    options: [
        option('prefix', 'New prefix to set.', option.string, false)
    ],
    run: async ctx => {
        if (!ctx.guildId) {
            return ctx.reply('This command only works in servers.')
        }

        const newPrefix = ctx.getOption('prefix')
        if (!newPrefix) {
            const data = await server.getSettings(ctx.guildId)
            const current = data?.prefix || ','
            return ctx.reply(`Current prefix: \`${current}\``)
        }

        if (!await canModerate(ctx, PERMISSIONS.MANAGE_GUILD)) {
            return ctx.reply('You need Manage Server permission to change the prefix.')
        }

        await server.setPrefix(ctx.guildId, newPrefix)
        ctx.reply(`Prefix set to \`${newPrefix}\`.`)
    }
}
