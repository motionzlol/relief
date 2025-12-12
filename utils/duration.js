function parse(str) {
    if (!str) return null
    
    const lower = str.toLowerCase().trim()
    let total = 0
    
    const regex = /(\d+)\s*(s|m|h|d|w)/g
    let match
    let found = false
    
    while ((match = regex.exec(lower)) !== null) {
        found = true
        const num = parseInt(match[1])
        const unit = match[2]
        
        switch (unit) {
            case 's': total += num * 1000; break
            case 'm': total += num * 60 * 1000; break
            case 'h': total += num * 60 * 60 * 1000; break
            case 'd': total += num * 24 * 60 * 60 * 1000; break
            case 'w': total += num * 7 * 24 * 60 * 60 * 1000; break
        }
    }
    
    if (!found) {
        const num = parseInt(lower)
        if (!isNaN(num)) return num * 24 * 60 * 60 * 1000
        return null
    }
    
    return total || null
}

function format(ms) {
    if (!ms) return 'never'
    
    const seconds = Math.floor(ms / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)
    
    if (days > 0) return `${days}d`
    if (hours > 0) return `${hours}h`
    if (minutes > 0) return `${minutes}m`
    return `${seconds}s`
}

module.exports = { parse, format }
