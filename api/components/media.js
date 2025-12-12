function media(url, options = {}) {
    return {
        type: 12,
        items: [{ media: { url } }],
        description: options.description || null,
        spoiler: options.spoiler || false
    }
}

module.exports = media
