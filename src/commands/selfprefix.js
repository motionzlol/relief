const { user } = require('../../handlers/database')
const { option } = require('../../api/slash')

module.exports = {
    name: 'selfprefix',
    description: 'set your personal prefix',
    options: [
        option('prefix', 'new prefix to set', option.string, false)
    ],
    run: async ctx => {
        const newPrefix = ctx.getOption('prefix')
        if (!newPrefix) {
            const data = await user.getSettings(ctx.userId)
            const current = data?.prefix || null
            return ctx.reply(current ? `your prefix: \`${current}\`` : 'you have no self prefix set')
        }

        await user.setPrefix(ctx.userId, newPrefix)
        ctx.reply(`your prefix set to \`${newPrefix}\``)
    }
}
