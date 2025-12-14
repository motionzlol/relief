const zlib = require('zlib')

function decodePNG(buffer) {
    if (buffer[0] !== 0x89 || buffer[1] !== 0x50) {
        throw new Error('Not a PNG file')
    }

    let offset = 8
    let width = 0
    let height = 0
    let bitDepth = 0
    let colorType = 0
    let compressed = []

    while (offset < buffer.length) {
        const length = buffer.readUInt32BE(offset)
        const type = buffer.slice(offset + 4, offset + 8).toString('ascii')
        const data = buffer.slice(offset + 8, offset + 8 + length)

        if (type === 'IHDR') {
            width = data.readUInt32BE(0)
            height = data.readUInt32BE(4)
            bitDepth = data[8]
            colorType = data[9]
        } else if (type === 'IDAT') {
            compressed.push(data)
        } else if (type === 'IEND') {
            break
        }

        offset += 12 + length
    }

    const compressedData = Buffer.concat(compressed)
    const decompressed = zlib.inflateSync(compressedData)

    const bytesPerPixel = colorType === 6 ? 4 : colorType === 2 ? 3 : 1
    const scanlineLength = width * bytesPerPixel + 1
    const pixels = Buffer.alloc(width * height * 4)

    let prevRow = Buffer.alloc(width * bytesPerPixel)

    for (let y = 0; y < height; y++) {
        const filterType = decompressed[y * scanlineLength]
        const row = decompressed.slice(y * scanlineLength + 1, (y + 1) * scanlineLength)
        const unfiltered = Buffer.alloc(width * bytesPerPixel)

        for (let i = 0; i < row.length; i++) {
            const a = i >= bytesPerPixel ? unfiltered[i - bytesPerPixel] : 0
            const b = prevRow[i]
            const c = i >= bytesPerPixel ? prevRow[i - bytesPerPixel] : 0

            let val = row[i]
            switch (filterType) {
                case 0: break
                case 1: val = (val + a) & 0xff; break
                case 2: val = (val + b) & 0xff; break
                case 3: val = (val + Math.floor((a + b) / 2)) & 0xff; break
                case 4: val = (val + paethPredictor(a, b, c)) & 0xff; break
            }
            unfiltered[i] = val
        }

        for (let x = 0; x < width; x++) {
            const srcIdx = x * bytesPerPixel
            const dstIdx = (y * width + x) * 4

            if (colorType === 6) {
                pixels[dstIdx] = unfiltered[srcIdx]
                pixels[dstIdx + 1] = unfiltered[srcIdx + 1]
                pixels[dstIdx + 2] = unfiltered[srcIdx + 2]
                pixels[dstIdx + 3] = unfiltered[srcIdx + 3]
            } else if (colorType === 2) {
                pixels[dstIdx] = unfiltered[srcIdx]
                pixels[dstIdx + 1] = unfiltered[srcIdx + 1]
                pixels[dstIdx + 2] = unfiltered[srcIdx + 2]
                pixels[dstIdx + 3] = 255
            } else {
                pixels[dstIdx] = unfiltered[srcIdx]
                pixels[dstIdx + 1] = unfiltered[srcIdx]
                pixels[dstIdx + 2] = unfiltered[srcIdx]
                pixels[dstIdx + 3] = 255
            }
        }

        prevRow = unfiltered
    }

    const { Image } = require('./index')
    return new Image(width, height, pixels)
}

function paethPredictor(a, b, c) {
    const p = a + b - c
    const pa = Math.abs(p - a)
    const pb = Math.abs(p - b)
    const pc = Math.abs(p - c)
    if (pa <= pb && pa <= pc) return a
    if (pb <= pc) return b
    return c
}

function encodePNG(width, height, pixels) {
    const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

    const ihdr = Buffer.alloc(13)
    ihdr.writeUInt32BE(width, 0)
    ihdr.writeUInt32BE(height, 4)
    ihdr[8] = 8
    ihdr[9] = 6
    ihdr[10] = 0
    ihdr[11] = 0
    ihdr[12] = 0

    const rawData = Buffer.alloc(height * (1 + width * 4))
    for (let y = 0; y < height; y++) {
        rawData[y * (1 + width * 4)] = 0
        for (let x = 0; x < width; x++) {
            const srcIdx = (y * width + x) * 4
            const dstIdx = y * (1 + width * 4) + 1 + x * 4
            rawData[dstIdx] = pixels[srcIdx]
            rawData[dstIdx + 1] = pixels[srcIdx + 1]
            rawData[dstIdx + 2] = pixels[srcIdx + 2]
            rawData[dstIdx + 3] = pixels[srcIdx + 3]
        }
    }

    const compressed = zlib.deflateSync(rawData, { level: 6 })

    const chunks = [
        signature,
        createChunk('IHDR', ihdr),
        createChunk('IDAT', compressed),
        createChunk('IEND', Buffer.alloc(0))
    ]

    return Buffer.concat(chunks)
}

function createChunk(type, data) {
    const chunk = Buffer.alloc(12 + data.length)
    chunk.writeUInt32BE(data.length, 0)
    chunk.write(type, 4, 'ascii')
    data.copy(chunk, 8)
    chunk.writeUInt32BE(crc32(chunk.slice(4, 8 + data.length)), 8 + data.length)
    return chunk
}

const crcTable = (() => {
    const table = new Uint32Array(256)
    for (let n = 0; n < 256; n++) {
        let c = n
        for (let k = 0; k < 8; k++) {
            c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1)
        }
        table[n] = c
    }
    return table
})()

function crc32(buffer) {
    let crc = 0xffffffff
    for (let i = 0; i < buffer.length; i++) {
        crc = crcTable[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8)
    }
    return (crc ^ 0xffffffff) >>> 0
}

module.exports = { decodePNG, encodePNG }
