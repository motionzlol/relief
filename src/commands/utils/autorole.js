const { option } = require('../../../api/slash')
const { PERMISSIONS, canModerate } = require('../../../utils/context')
const { error } = require('../../../utils/errors')
const { server } = require('../../../handlers/database')
const { container, text, separator, row, button } = require('../../../api/components')
const { registerComponent } = require('../../events/interaction')

function buildAutoroleEmbed(roleId, guildId) {
    if (roleId) {
        return {
            components: [
                container([
                    text(`## autorole`),
                    separator({ spacing: separator.small }),
                    text(`new members will receive <@&${roleId}>`),
                    separator({ divider: false, spacing: separator.small }),
                    text(`-# use \`/autorole\` to change or disable`)
                ], { color: 0x2b2d31 }),
                row([
                    button({ label: 'disable', style: button.secondary, id: `autorole_disable_${guildId}` })
                ])
            ],
            flags: 32768
        }
    }

    return {
        components: [
            container([
                text(`## autorole`),
                separator({ spacing: separator.small }),
                text(`automatically assign a role to new members`),
                separator({ divider: false, spacing: separator.small }),
                text(`**status:** disabled\n\n-# use \`/autorole <role>\` to enable`)
            ], { color: 0x2b2d31 })
        ],
        flags: 32768
    }
}

registerComponent('autorole_disable_', async (bot, interaction, customId) => {
    const guildId = customId.replace('autorole_disable_', '')

    await server.setAutorole(guildId, null)

    bot.request('POST', `/interactions/${interaction.id}/${interaction.token}/callback`, {
        type: 7,
        data: {
            components: [
                container([
                    text(`## autorole`),
                    separator({ spacing: separator.small }),
                    text(`autorole has been disabled`),
                    separator({ divider: false, spacing: separator.small }),
                    text(`-# use \`/autorole <role>\` to enable`)
                ], { color: 0x2b2d31 })
            ],
            flags: 32768
        }
    })
})

module.exports = {
    name: 'autorole',
    description: 'set a role to give new members',
    options: [
        option('role', 'role to assign (leave empty to view current)', option.role, false)
    ],
    run: async ctx => {
        if (!ctx.guildId) {
            return error(ctx, 'serverOnly')
        }

        if (!await canModerate(ctx, PERMISSIONS.MANAGE_ROLES)) {
            return error(ctx, 'noPermission')
        }

        const roleArg = ctx.getOption('role') || ctx.args[0]

        if (!roleArg) {
            const current = await server.getAutorole(ctx.guildId)
            return ctx.reply(buildAutoroleEmbed(current, ctx.guildId)).catch(e => console.error('autorole error:', e))
        }

        const roles = await ctx.bot.getGuildRoles(ctx.guildId).catch(() => [])
        const roleId = roleArg.replace(/[<@&>]/g, '')
        const roleName = roleArg.toLowerCase()
        const targetRole = roles.find(r => r.id === roleId || r.name.toLowerCase() === roleName)

        if (!targetRole) {
            return ctx.reply('role not found')
        }

        await server.setAutorole(ctx.guildId, targetRole.id)

        ctx.reply(buildAutoroleEmbed(targetRole.id, ctx.guildId)).catch(e => console.error('autorole error:', e))
    }
}
