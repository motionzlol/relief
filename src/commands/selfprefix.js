const { user } = require('../../handlers/database')
const { option } = require('../../api/slash')

module.exports = {
    name: 'selfprefix',
    description: 'Set your personal prefix.',
    options: [
        option('prefix', 'New prefix to set.', option.string, false)
    ],
    run: async ctx => {
        const newPrefix = ctx.getOption('prefix') || ctx.args[0]
        if (!newPrefix) {
            const data = await user.getSettings(ctx.userId)
            const current = data?.prefix || null
            return ctx.reply(current ? `Your prefix: \`${current}\`` : 'You have no self prefix set.')
        }

        await user.setPrefix(ctx.userId, newPrefix)
        ctx.reply(`Your prefix set to \`${newPrefix}\`.`)
    }
}
