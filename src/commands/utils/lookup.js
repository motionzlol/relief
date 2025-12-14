const { container, text, section, thumbnail } = require('../../../api/components')
const { color } = require('../../../handlers/config')

module.exports = {
    name: 'lookup',
    aliases: ['id', 'snowflake'],
    description: 'Look up any Discord ID.',

    async execute(ctx) {
        const id = ctx.args[0]
        if (!id || !/^\d{17,20}$/.test(id)) return ctx.reply('Please provide a valid Discord ID.')

        const timestamp = Number((BigInt(id) >> 22n) + 1420070400000n)
        const created = Math.floor(timestamp / 1000)

        const user = await ctx.bot.getUser(id).catch(() => null)

        if (user && !user.code) {
            const avatar = user.avatar
                ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=256`
                : `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(user.id) >> 22n) % 6n)}.png`

            let content = `## ${user.username}\n`
            content += `-# User • Created <t:${created}:R>\n`
            content += `**ID** \`${user.id}\`\n`
            content += `**Bot** ${user.bot ? 'Yes' : 'No'}`

            if (user.banner) {
                const ext = user.banner.startsWith('a_') ? 'gif' : 'png'
                content += `\n**Banner** [View](https://cdn.discordapp.com/banners/${user.id}/${user.banner}.${ext})`
            }

            return ctx.reply({
                components: [container([section([text(content)], thumbnail(avatar))], { color })],
                flags: 32768
            })
        }

        let content = `## Unknown Entity\n`
        content += `-# Created <t:${created}:R>\n`
        content += `**ID** \`${id}\`\n`
        content += `**Timestamp** <t:${created}:f>`

        await ctx.reply({
            components: [container([text(content)], { color })],
            flags: 32768
        })
    }
}
