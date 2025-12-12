const fs = require('fs')

function load(filepath) {
    const file = fs.readFileSync(filepath, 'utf8')
    const lines = file.split('\n')

    for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed || trimmed.startsWith('#')) continue

        const idx = trimmed.indexOf('=')
        if (idx === -1) continue

        const key = trimmed.slice(0, idx).trim()
        const value = trimmed.slice(idx + 1).trim()

        process.env[key] = value
    }

}

module.exports = { load }
