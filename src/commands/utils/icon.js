const { container, text, row, button, media } = require('../../../api/components')
const { color } = require('../../../handlers/config')

module.exports = {
    name: 'icon',
    aliases: ['servericon', 'guildicon'],
    description: 'View server icon.',

    async execute(ctx) {
        if (!ctx.guildId) return ctx.reply('This command can only be used in a server.')

        const guild = await ctx.bot.getGuild(ctx.guildId).catch(() => null)
        if (!guild || guild.code) return ctx.reply('Failed to fetch server info.')

        if (!guild.icon) return ctx.reply('This server has no icon.')

        const ext = guild.icon.startsWith('a_') ? 'gif' : 'png'
        const url = `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.${ext}?size=4096`

        await ctx.reply({
            components: [
                container([
                    text(`## ${guild.name}`),
                    media(url)
                ], { color }),
                row([
                    button({ label: 'Open in Browser', style: button.link, url })
                ])
            ],
            flags: 32768
        })
    }
}
