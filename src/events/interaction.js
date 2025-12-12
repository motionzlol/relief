const { fromInteraction } = require('../../utils/context')

let commands = null
const componentHandlers = new Map()
const modalHandlers = new Map()

function getCommands() {
    if (!commands) commands = require('../commands')
    return commands
}

function registerComponent(prefix, handler) {
    componentHandlers.set(prefix, handler)
}

function registerModal(prefix, handler) {
    modalHandlers.set(prefix, handler)
}

module.exports = (bot, interaction) => {
    if (interaction.type === 2) {
        const name = interaction.data.name
        const cmd = getCommands().get(name)
        if (cmd) cmd.run(fromInteraction(bot, interaction))
        return
    }

    if (interaction.type === 3) {
        const customId = interaction.data.custom_id
        const values = interaction.data.values || []
        for (const [prefix, handler] of componentHandlers) {
            if (customId.startsWith(prefix)) {
                handler(bot, interaction, customId, values)
                return
            }
        }
    }

    if (interaction.type === 5) {
        const customId = interaction.data.custom_id
        const fields = {}
        for (const row of interaction.data.components || []) {
            for (const comp of row.components || []) {
                fields[comp.custom_id] = comp.value
            }
        }
        for (const [prefix, handler] of modalHandlers) {
            if (customId.startsWith(prefix)) {
                handler(bot, interaction, customId, fields)
                return
            }
        }
    }
}

module.exports.registerButton = registerComponent
module.exports.registerComponent = registerComponent
module.exports.registerModal = registerModal
