const { container, text, row, button } = require('../../../api/components')
const { color } = require('../../../handlers/config')

module.exports = {
    name: 'botinvite',
    aliases: ['inv'],
    description: 'Get the bot invite link.',

    async execute(ctx) {
        const url = `https://discord.com/oauth2/authorize?client_id=${ctx.bot.user.id}&permissions=8&scope=bot`

        await ctx.reply({
            components: [
                container([text('Add Relief to your server.')], { color }),
                row([
                    button({ label: 'Invite', style: button.link, url })
                ])
            ],
            flags: 32768
        })
    }
}
