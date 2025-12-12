const commands = require('../commands')
const { fromInteraction } = require('../../utils/context')

module.exports = (bot, interaction) => {
    if (interaction.type !== 2) return

    const name = interaction.data.name
    const cmd = commands.get(name)

    if (cmd) cmd.run(fromInteraction(bot, interaction))
}
