function thumbnail(url, options = {}) {
    return {
        type: 11,
        media: { url },
        description: options.description || null,
        spoiler: options.spoiler || false
    }
}

module.exports = thumbnail
