const { container, section, text, separator, row, button, thumbnail } = require('../../api/components')

module.exports = {
    name: 'about',
    description: 'information about relief',
    run: ctx => {
        const avatar = `https://cdn.discordapp.com/avatars/${ctx.bot.user.id}/${ctx.bot.user.avatar}.png`

        ctx.reply({
            components: [
                container([
                    section(
                        [text('## relief\nmade for managing community servers\n\n> levelling\n> moderation\n> fun commands\n> custom prefixes')],
                        thumbnail(avatar)
                    ),
                    separator(),
                    row([
                        button({ label: 'support', style: button.link, url: 'https://discord.gg/byaRQxhJY4' })
                    ])
                ], { color: 0x2b2d31 })
            ],
            flags: 32768
        })
    }
}
