const https = require('https')
const crypto = require('crypto')
const { EventEmitter } = require('events')

class websocket extends EventEmitter {
    constructor(url) {
        super()
        this.url = new URL(url)
        this.socket = null
        this.readyState = 0
    }

    static get OPEN() { return 1 }
    static get CLOSED() { return 3 }

    connect() {
        const key = crypto.randomBytes(16).toString('base64')

        const options = {
            hostname: this.url.hostname,
            port: 443,
            path: this.url.pathname + this.url.search,
            method: 'GET',
            headers: {
                'Upgrade': 'websocket',
                'Connection': 'Upgrade',
                'Sec-WebSocket-Key': key,
                'Sec-WebSocket-Version': '13'
            }
        }

        const req = https.request(options)

        req.on('upgrade', (res, socket) => {
            this.socket = socket
            this.readyState = 1
            this.emit('open')

            let buffer = Buffer.alloc(0)

            socket.on('data', chunk => {
                buffer = Buffer.concat([buffer, chunk])
                buffer = this.processFrames(buffer)
            })

            socket.on('close', () => {
                this.readyState = 3
                this.emit('close', 1000)
            })

            socket.on('error', err => this.emit('error', err))
        })

        req.on('error', err => this.emit('error', err))
        req.end()
    }

    processFrames(buffer) {
        while (buffer.length >= 2) {
            const firstByte = buffer[0]
            const secondByte = buffer[1]

            const opcode = firstByte & 0x0f
            const masked = (secondByte & 0x80) !== 0
            let payloadLength = secondByte & 0x7f
            let offset = 2

            if (payloadLength === 126) {
                if (buffer.length < 4) break
                payloadLength = buffer.readUInt16BE(2)
                offset = 4
            } else if (payloadLength === 127) {
                if (buffer.length < 10) break
                payloadLength = Number(buffer.readBigUInt64BE(2))
                offset = 10
            }

            if (masked) offset += 4

            if (buffer.length < offset + payloadLength) break

            const payload = buffer.slice(offset, offset + payloadLength)

            if (opcode === 0x01) {
                this.emit('message', payload.toString('utf8'))
            } else if (opcode === 0x08) {
                const code = payload.length >= 2 ? payload.readUInt16BE(0) : 1000
                this.readyState = 3
                this.emit('close', code)
                this.socket.end()
            } else if (opcode === 0x09) {
                this.sendFrame(0x0a, payload)
            }

            buffer = buffer.slice(offset + payloadLength)
        }
        return buffer
    }

    send(data) {
        if (this.readyState !== 1) return
        const payload = Buffer.from(data, 'utf8')
        this.sendFrame(0x01, payload)
    }

    sendFrame(opcode, payload) {
        const mask = crypto.randomBytes(4)
        let header

        if (payload.length < 126) {
            header = Buffer.alloc(6)
            header[0] = 0x80 | opcode
            header[1] = 0x80 | payload.length
            mask.copy(header, 2)
        } else if (payload.length < 65536) {
            header = Buffer.alloc(8)
            header[0] = 0x80 | opcode
            header[1] = 0x80 | 126
            header.writeUInt16BE(payload.length, 2)
            mask.copy(header, 4)
        } else {
            header = Buffer.alloc(14)
            header[0] = 0x80 | opcode
            header[1] = 0x80 | 127
            header.writeBigUInt64BE(BigInt(payload.length), 2)
            mask.copy(header, 10)
        }

        const masked = Buffer.alloc(payload.length)
        for (let i = 0; i < payload.length; i++) {
            masked[i] = payload[i] ^ mask[i % 4]
        }

        this.socket.write(Buffer.concat([header, masked]))
    }

    close() {
        if (this.readyState !== 1) return
        this.sendFrame(0x08, Buffer.alloc(0))
        this.readyState = 3
    }
}

module.exports = websocket
