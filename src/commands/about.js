const { container, section, text, separator, row, button, thumbnail } = require('../../api/components')

module.exports = {
    name: 'about',
    description: 'Information about Relief.',
    run: ctx => {
        const avatar = `https://cdn.discordapp.com/avatars/${ctx.bot.user.id}/${ctx.bot.user.avatar}.png`

        ctx.reply({
            components: [
                container([
                    section(
                        [text('## Relief\nMade for managing community servers.\n\n> Levelling\n> Moderation\n> Fun commands\n> Custom prefixes')],
                        thumbnail(avatar)
                    ),
                    separator(),
                    row([
                        button({ label: 'Support', style: button.link, url: 'https://discord.gg/byaRQxhJY4' })
                    ])
                ], { color: 0xf49cb4 })
            ],
            flags: 32768
        })
    }
}
