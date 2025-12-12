function container(components, options = {}) {
    return {
        type: 17,
        accent_color: options.color || null,
        spoiler: options.spoiler || false,
        components
    }
}

module.exports = container
