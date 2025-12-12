const fs = require('fs')
const path = require('path')

const commands = new Map()

function loadCommands(dir) {
    fs.readdirSync(dir).forEach(f => {
        const fullPath = path.join(dir, f)
        const stat = fs.statSync(fullPath)

        if (stat.isDirectory()) {
            loadCommands(fullPath)
        } else if (f.endsWith('.js') && f !== 'index.js') {
            const cmd = require(fullPath)
            commands.set(cmd.name, cmd)
        }
    })
}

loadCommands(__dirname)

module.exports = commands
