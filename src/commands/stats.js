const os = require('os')
const { container, text, separator } = require('../../api/components')

function formatBytes(bytes) {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`
}

function formatUptime(ms) {
    const seconds = Math.floor(ms / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    const parts = []
    if (days > 0) parts.push(`${days}d`)
    if (hours % 24 > 0) parts.push(`${hours % 24}h`)
    if (minutes % 60 > 0) parts.push(`${minutes % 60}m`)
    if (seconds % 60 > 0 || parts.length === 0) parts.push(`${seconds % 60}s`)
    return parts.join(' ')
}

function getCpuUsage() {
    const cpus = os.cpus()
    let totalIdle = 0
    let totalTick = 0

    for (const cpu of cpus) {
        for (const type in cpu.times) {
            totalTick += cpu.times[type]
        }
        totalIdle += cpu.times.idle
    }

    return ((1 - totalIdle / totalTick) * 100).toFixed(1)
}

function getLoadAvg() {
    const load = os.loadavg()
    return load.map(l => l.toFixed(2)).join(' / ')
}

module.exports = {
    name: 'stats',
    description: 'View bot statistics and system information.',
    options: [],
    run: async ctx => {
        const mem = process.memoryUsage()
        const systemMem = {
            total: os.totalmem(),
            free: os.freemem(),
            used: os.totalmem() - os.freemem()
        }

        const processStats = [
            `Memory: ${formatBytes(mem.rss)}`,
            `Heap: ${formatBytes(mem.heapUsed)} / ${formatBytes(mem.heapTotal)}`,
            `External: ${formatBytes(mem.external)}`,
            `Uptime: ${formatUptime(process.uptime() * 1000)}`
        ].join('\n')

        const systemStats = [
            `CPU: ${os.cpus()[0]?.model?.trim() || 'Unknown'}`,
            `Cores: ${os.cpus().length}`,
            `Usage: ${getCpuUsage()}%`,
            `Load: ${getLoadAvg()}`,
            `Memory: ${formatBytes(systemMem.used)} / ${formatBytes(systemMem.total)}`,
            `Free: ${formatBytes(systemMem.free)}`
        ].join('\n')

        const envStats = [
            `Platform: ${os.platform()} ${os.arch()}`,
            `OS: ${os.type()} ${os.release()}`,
            `Node: ${process.version}`,
            `V8: ${process.versions.v8}`,
            `Hostname: ${os.hostname()}`,
            `PID: ${process.pid}`
        ].join('\n')

        ctx.reply({
            components: [
                container([
                    text('## Bot Statistics'),
                    separator({ spacing: separator.small }),
                    text(`### Process\n${processStats}`),
                    separator({ divider: false, spacing: separator.small }),
                    text(`### System\n${systemStats}`),
                    separator({ divider: false, spacing: separator.small }),
                    text(`### Environment\n${envStats}`)
                ], { color: 0xf49cb4 })
            ],
            flags: 32768
        }).catch(e => console.error('stats reply error:', e))
    }
}
