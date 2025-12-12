const fs = require('fs')
const path = require('path')

const commands = new Map()

fs.readdirSync(__dirname)
    .filter(f => f !== 'index.js' && f.endsWith('.js'))
    .forEach(f => {
        const cmd = require(path.join(__dirname, f))
        commands.set(cmd.name, cmd)
    })

module.exports = commands
