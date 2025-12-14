const https = require('https')
const { EventEmitter } = require('events')
const websocket = require('../utils/websocket')

const agent = new https.Agent({
    keepAlive: true,
    maxSockets: 10,
    keepAliveMsecs: 30000
})

class client extends EventEmitter {
    constructor(token) {
        super()
        this.token = token
        this.ws = null
        this.heartbeatInterval = null
        this.sequence = null
        this.sessionId = null
        this.resumeUrl = null
        this.user = null
        this.reconnecting = false
    }

    login() {
        return new Promise((resolve, reject) => {
            this.getGateway()
                .then(url => this.connectWebSocket(url))
                .then(() => resolve(this))
                .catch(reject)
        })
    }

    getGateway() {
        return new Promise((resolve, reject) => {
            const req = https.request({
                hostname: 'discord.com',
                path: '/api/v10/gateway',
                method: 'GET',
                headers: {
                    'Authorization': `Bot ${this.token}`
                }
            }, res => {
                let data = ''
                res.on('data', chunk => data += chunk)
                res.on('end', () => {
                    try {
                        const json = JSON.parse(data)
                        resolve(json.url)
                    } catch (e) {
                        reject(e)
                    }
                })
            })
            req.on('error', reject)
            req.end()
        })
    }

    connectWebSocket(url) {
        return new Promise((resolve, reject) => {
            this.ws = new websocket(`${url}/?v=10&encoding=json`)

            this.ws.on('open', () => resolve())
            this.ws.on('error', reject)
            this.ws.on('message', raw => this.handleMessage(JSON.parse(raw)))
            this.ws.on('close', code => this.handleClose(code))

            this.ws.connect()
        })
    }

    handleMessage(payload) {
        const { op, d, s, t } = payload

        if (s) this.sequence = s

        switch (op) {
            case 10:
                this.startHeartbeat(d.heartbeat_interval)
                this.identify()
                break
            case 11:
                break
            case 0:
                this.handleDispatch(t, d)
                break
        }
    }

    startHeartbeat(interval) {
        this.heartbeatInterval = setInterval(() => {
            this.ws.send(JSON.stringify({ op: 1, d: this.sequence }))
        }, interval)
    }

    identify() {
        this.ws.send(JSON.stringify({
            op: 2,
            d: {
                token: this.token,
                intents: 33281 | 32768,
                properties: {
                    os: process.platform,
                    browser: 'relief',
                    device: 'relief'
                }
            }
        }))
    }

    handleDispatch(name, data) {
        switch (name) {
            case 'READY':
                this.sessionId = data.session_id
                this.resumeUrl = data.resume_gateway_url
                this.user = data.user
                this.emit('ready')
                break
            case 'RESUMED':
                this.emit('resumed')
                break
            case 'MESSAGE_CREATE':
                this.emit('message', data)
                break
            case 'INTERACTION_CREATE':
                this.emit('interaction', data)
                break
            default:
                this.emit(name.toLowerCase(), data)
        }
    }

    handleClose(code) {
        clearInterval(this.heartbeatInterval)
        this.heartbeatInterval = null
        this.emit('close', code)

        const noReconnect = [4004, 4010, 4011, 4012, 4013, 4014]
        if (noReconnect.includes(code)) {
            console.error('Fatal close code, not reconnecting:', code)
            return
        }

        if (!this.reconnecting) {
            this.reconnecting = true
            console.log('Connection closed, reconnecting in 5s...')
            setTimeout(() => this.reconnect(), 5000)
        }
    }

    async reconnect() {
        try {
            if (this.sessionId && this.resumeUrl) {
                await this.resume()
            } else {
                await this.login()
            }
            this.reconnecting = false
            console.log('Reconnected successfully')
        } catch (e) {
            console.error('Reconnect failed, retrying in 10s...', e.message)
            setTimeout(() => this.reconnect(), 10000)
        }
    }

    resume() {
        return new Promise((resolve, reject) => {
            const url = this.resumeUrl || 'wss://gateway.discord.gg'
            this.ws = new websocket(`${url}/?v=10&encoding=json`)

            this.ws.on('open', () => {
                this.ws.send(JSON.stringify({
                    op: 6,
                    d: {
                        token: this.token,
                        session_id: this.sessionId,
                        seq: this.sequence
                    }
                }))
                resolve()
            })
            this.ws.on('error', reject)
            this.ws.on('message', raw => this.handleMessage(JSON.parse(raw)))
            this.ws.on('close', code => this.handleClose(code))

            this.ws.connect()
        })
    }

    request(method, path, body = null, extraHeaders = {}) {
        return new Promise((resolve, reject) => {
            const headers = {
                'Authorization': `Bot ${this.token}`,
                ...extraHeaders
            }
            if (body) headers['Content-Type'] = 'application/json'

            const options = {
                hostname: 'discord.com',
                path: `/api/v10${path}`,
                method,
                agent,
                headers
            }

            const req = https.request(options, res => {
                let data = ''
                res.on('data', chunk => data += chunk)
                res.on('end', () => {
                    try {
                        if (!data) return resolve(null)
                        if (!data.startsWith('{') && !data.startsWith('[')) {
                            return resolve({ code: res.statusCode, message: data })
                        }
                        const parsed = JSON.parse(data)
                        const ignoreCodes = [50007]
                        if ((parsed?.code || parsed?.errors) && !ignoreCodes.includes(parsed?.code)) {
                            console.error('Discord API error:', method, path, JSON.stringify(parsed, null, 2))
                        }
                        resolve(parsed)
                    } catch (e) {
                        resolve({ code: res.statusCode, message: data, parseError: true })
                    }
                })
            })

            req.on('error', reject)
            if (body) req.write(JSON.stringify(body))
            req.end()
        })
    }

    send(channelId, content) {
        const body = typeof content === 'string' ? { content } : content
        if (body.files?.length) {
            console.log('Sending with files:', body.files.map(f => f.name))
            return this.sendWithFiles(channelId, body)
        }
        return this.request('POST', `/channels/${channelId}/messages`, body)
    }

    sendWithFiles(channelId, content) {
        return new Promise((resolve, reject) => {
            const boundary = '----Relief' + Date.now().toString(16)
            const files = content.files || []
            delete content.files

            const parts = []

            const attachments = files.map((f, i) => ({ id: i, filename: f.name }))
            content.attachments = attachments

            parts.push(
                `--${boundary}\r\n`,
                'Content-Disposition: form-data; name="payload_json"\r\n',
                'Content-Type: application/json\r\n\r\n',
                JSON.stringify(content),
                '\r\n'
            )

            files.forEach((file, i) => {
                parts.push(
                    `--${boundary}\r\n`,
                    `Content-Disposition: form-data; name="files[${i}]"; filename="${file.name}"\r\n`,
                    'Content-Type: image/png\r\n\r\n'
                )
                parts.push(file.data)
                parts.push('\r\n')
            })

            parts.push(`--${boundary}--\r\n`)

            const buffers = parts.map(p => Buffer.isBuffer(p) ? p : Buffer.from(p))
            const body = Buffer.concat(buffers)

            const options = {
                hostname: 'discord.com',
                path: `/api/v10/channels/${channelId}/messages`,
                method: 'POST',
                agent,
                headers: {
                    'Authorization': `Bot ${this.token}`,
                    'Content-Type': `multipart/form-data; boundary=${boundary}`,
                    'Content-Length': body.length
                }
            }

            const req = https.request(options, res => {
                let data = ''
                res.on('data', chunk => data += chunk)
                res.on('end', () => {
                    try {
                        const parsed = JSON.parse(data)
                        if (parsed.code || parsed.errors) {
                            console.error('File upload error:', JSON.stringify(parsed, null, 2))
                        }
                        resolve(parsed)
                    } catch (e) {
                        console.error('File upload parse error:', data)
                        resolve({ code: res.statusCode, message: data })
                    }
                })
            })

            req.on('error', reject)
            req.write(body)
            req.end()
        })
    }

    reply(interaction, content, ephemeral = false) {
        const body = typeof content === 'string' ? { content } : content
        if (ephemeral) body.flags = (body.flags || 0) | 64
        return this.request('POST', `/interactions/${interaction.id}/${interaction.token}/callback`, {
            type: 4,
            data: body
        })
    }

    defer(interaction, ephemeral = false, flags = 0) {
        const data = {}
        if (ephemeral || flags) data.flags = (flags || 0) | (ephemeral ? 64 : 0)
        return this.request('POST', `/interactions/${interaction.id}/${interaction.token}/callback`, {
            type: 5,
            data
        })
    }

    followup(interaction, content) {
        const body = typeof content === 'string' ? { content } : content
        return this.request('POST', `/webhooks/${this.user.id}/${interaction.token}`, body)
    }

    getGuild(guildId) {
        return this.request('GET', `/guilds/${guildId}?with_counts=true`)
    }

    getGuildMember(guildId, userId) {
        return this.request('GET', `/guilds/${guildId}/members/${userId}`)
    }

    getUser(userId) {
        return this.request('GET', `/users/${userId}`)
    }

    getGuildRoles(guildId) {
        return this.request('GET', `/guilds/${guildId}/roles`)
    }

    addRole(guildId, userId, roleId) {
        return this.request('PUT', `/guilds/${guildId}/members/${userId}/roles/${roleId}`)
    }

    removeRole(guildId, userId, roleId) {
        return this.request('DELETE', `/guilds/${guildId}/members/${userId}/roles/${roleId}`)
    }

    setNickname(guildId, userId, nick) {
        return this.request('PATCH', `/guilds/${guildId}/members/${userId}`, { nick })
    }

    kick(guildId, userId, reason = null) {
        const headers = reason ? { 'X-Audit-Log-Reason': reason } : {}
        return this.request('DELETE', `/guilds/${guildId}/members/${userId}`, null, headers)
    }

    ban(guildId, userId, reason = null, deleteSeconds = 0) {
        const body = {}
        if (deleteSeconds) body.delete_message_seconds = deleteSeconds
        return this.request('PUT', `/guilds/${guildId}/bans/${userId}`, body, reason ? { 'X-Audit-Log-Reason': reason } : {})
    }

    unban(guildId, userId) {
        return this.request('DELETE', `/guilds/${guildId}/bans/${userId}`)
    }

    timeout(guildId, userId, until, reason = null) {
        const body = { communication_disabled_until: until }
        return this.request('PATCH', `/guilds/${guildId}/members/${userId}`, body, reason ? { 'X-Audit-Log-Reason': reason } : {})
    }
}

module.exports = client
