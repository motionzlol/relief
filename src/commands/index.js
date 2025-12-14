const fs = require('fs')
const path = require('path')

const commands = new Map()
const aliases = new Map()

function load() {
    const categories = fs.readdirSync(__dirname).filter(f => {
        const stat = fs.statSync(path.join(__dirname, f))
        return stat.isDirectory()
    })

    for (const category of categories) {
        const files = fs.readdirSync(path.join(__dirname, category)).filter(f => f.endsWith('.js'))
        for (const file of files) {
            const filePath = path.join(__dirname, category, file)
            delete require.cache[require.resolve(filePath)]
            const command = require(filePath)
            command.category = category.charAt(0).toUpperCase() + category.slice(1)
            commands.set(command.name, command)

            if (command.aliases) {
                for (const alias of command.aliases) {
                    aliases.set(alias, command.name)
                }
            }
        }
    }

    return commands
}

function reload(name = null) {
    if (name) {
        for (const category of fs.readdirSync(__dirname)) {
            const catPath = path.join(__dirname, category)
            if (!fs.statSync(catPath).isDirectory()) continue
            
            const filePath = path.join(catPath, `${name}.js`)
            if (fs.existsSync(filePath)) {
                delete require.cache[require.resolve(filePath)]
                const command = require(filePath)
                commands.set(command.name, command)
                return command
            }
        }
        return null
    }
    
    commands.clear()
    aliases.clear()
    return load()
}

function getAll() {
    return Array.from(commands.values())
}

function get(name) {
    return commands.get(name) || commands.get(aliases.get(name))
}

module.exports = { load, reload, getAll, get }
