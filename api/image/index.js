const https = require('https')
const http = require('http')
const { decodePNG, encodePNG } = require('./png')

function fetch(url) {
    return new Promise((resolve, reject) => {
        const client = url.startsWith('https') ? https : http
        client.get(url, res => {
            if (res.statusCode === 301 || res.statusCode === 302) {
                return fetch(res.headers.location).then(resolve).catch(reject)
            }
            const chunks = []
            res.on('data', chunk => chunks.push(chunk))
            res.on('end', () => resolve(Buffer.concat(chunks)))
            res.on('error', reject)
        }).on('error', reject)
    })
}

class Image {
    constructor(width, height, pixels) {
        this.width = width
        this.height = height
        this.pixels = pixels
    }

    static async fromUrl(url) {
        const buffer = await fetch(url)
        return Image.decode(buffer)
    }

    static decode(buffer) {
        if (buffer[0] === 0x89 && buffer[1] === 0x50) {
            return decodePNG(buffer)
        }
        throw new Error('Unsupported format. Only PNG supported.')
    }

    getPixel(x, y) {
        const idx = (y * this.width + x) * 4
        return {
            r: this.pixels[idx],
            g: this.pixels[idx + 1],
            b: this.pixels[idx + 2],
            a: this.pixels[idx + 3]
        }
    }

    setPixel(x, y, r, g, b, a = 255) {
        const idx = (y * this.width + x) * 4
        this.pixels[idx] = r
        this.pixels[idx + 1] = g
        this.pixels[idx + 2] = b
        this.pixels[idx + 3] = a
    }

    grayscale() {
        for (let i = 0; i < this.pixels.length; i += 4) {
            const gray = Math.round(this.pixels[i] * 0.299 + this.pixels[i + 1] * 0.587 + this.pixels[i + 2] * 0.114)
            this.pixels[i] = gray
            this.pixels[i + 1] = gray
            this.pixels[i + 2] = gray
        }
        return this
    }

    invert() {
        for (let i = 0; i < this.pixels.length; i += 4) {
            this.pixels[i] = 255 - this.pixels[i]
            this.pixels[i + 1] = 255 - this.pixels[i + 1]
            this.pixels[i + 2] = 255 - this.pixels[i + 2]
        }
        return this
    }

    blur(radius = 3) {
        const result = Buffer.alloc(this.pixels.length)
        const size = radius * 2 + 1
        const div = size * size

        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                let r = 0, g = 0, b = 0, a = 0

                for (let ky = -radius; ky <= radius; ky++) {
                    for (let kx = -radius; kx <= radius; kx++) {
                        const px = Math.min(this.width - 1, Math.max(0, x + kx))
                        const py = Math.min(this.height - 1, Math.max(0, y + ky))
                        const idx = (py * this.width + px) * 4

                        r += this.pixels[idx]
                        g += this.pixels[idx + 1]
                        b += this.pixels[idx + 2]
                        a += this.pixels[idx + 3]
                    }
                }

                const idx = (y * this.width + x) * 4
                result[idx] = Math.round(r / div)
                result[idx + 1] = Math.round(g / div)
                result[idx + 2] = Math.round(b / div)
                result[idx + 3] = Math.round(a / div)
            }
        }

        this.pixels = result
        return this
    }

    pixelate(size = 8) {
        for (let y = 0; y < this.height; y += size) {
            for (let x = 0; x < this.width; x += size) {
                let r = 0, g = 0, b = 0, a = 0, count = 0

                for (let dy = 0; dy < size && y + dy < this.height; dy++) {
                    for (let dx = 0; dx < size && x + dx < this.width; dx++) {
                        const idx = ((y + dy) * this.width + (x + dx)) * 4
                        r += this.pixels[idx]
                        g += this.pixels[idx + 1]
                        b += this.pixels[idx + 2]
                        a += this.pixels[idx + 3]
                        count++
                    }
                }

                r = Math.round(r / count)
                g = Math.round(g / count)
                b = Math.round(b / count)
                a = Math.round(a / count)

                for (let dy = 0; dy < size && y + dy < this.height; dy++) {
                    for (let dx = 0; dx < size && x + dx < this.width; dx++) {
                        const idx = ((y + dy) * this.width + (x + dx)) * 4
                        this.pixels[idx] = r
                        this.pixels[idx + 1] = g
                        this.pixels[idx + 2] = b
                        this.pixels[idx + 3] = a
                    }
                }
            }
        }
        return this
    }

    jail() {
        const barWidth = Math.max(4, Math.floor(this.width / 20))
        const spacing = Math.max(12, Math.floor(this.width / 8))

        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                if (x % spacing < barWidth) {
                    const idx = (y * this.width + x) * 4
                    this.pixels[idx] = Math.round(this.pixels[idx] * 0.2) + 30
                    this.pixels[idx + 1] = Math.round(this.pixels[idx + 1] * 0.2) + 30
                    this.pixels[idx + 2] = Math.round(this.pixels[idx + 2] * 0.2) + 30
                }
            }
        }
        return this
    }

    sepia() {
        for (let i = 0; i < this.pixels.length; i += 4) {
            const r = this.pixels[i]
            const g = this.pixels[i + 1]
            const b = this.pixels[i + 2]

            this.pixels[i] = Math.min(255, Math.round(r * 0.393 + g * 0.769 + b * 0.189))
            this.pixels[i + 1] = Math.min(255, Math.round(r * 0.349 + g * 0.686 + b * 0.168))
            this.pixels[i + 2] = Math.min(255, Math.round(r * 0.272 + g * 0.534 + b * 0.131))
        }
        return this
    }

    brightness(factor) {
        for (let i = 0; i < this.pixels.length; i += 4) {
            this.pixels[i] = Math.min(255, Math.max(0, this.pixels[i] + factor))
            this.pixels[i + 1] = Math.min(255, Math.max(0, this.pixels[i + 1] + factor))
            this.pixels[i + 2] = Math.min(255, Math.max(0, this.pixels[i + 2] + factor))
        }
        return this
    }

    redTint() {
        for (let i = 0; i < this.pixels.length; i += 4) {
            this.pixels[i] = Math.min(255, this.pixels[i] + 50)
            this.pixels[i + 1] = Math.round(this.pixels[i + 1] * 0.6)
            this.pixels[i + 2] = Math.round(this.pixels[i + 2] * 0.6)
        }
        return this
    }

    encode() {
        return encodePNG(this.width, this.height, this.pixels)
    }

    toBuffer() {
        return this.encode()
    }
}

async function applyEffect(avatarUrl, effect) {
    const img = await Image.fromUrl(avatarUrl)

    switch (effect) {
        case 'grayscale': img.grayscale(); break
        case 'invert': img.invert(); break
        case 'blur': img.blur(8); break
        case 'pixelate': img.pixelate(16); break
        case 'jail': img.jail(); break
        case 'sepia': img.sepia(); break
        case 'triggered': img.redTint(); break
        case 'wanted': img.sepia(); break
        case 'trash': img.grayscale().brightness(-50); break
        default: break
    }

    return img.toBuffer()
}

module.exports = { Image, fetch, applyEffect }
