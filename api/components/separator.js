function separator(options = {}) {
    return {
        type: 14,
        divider: options.divider !== false,
        spacing: options.spacing || 1
    }
}

separator.small = 1
separator.large = 2

module.exports = separator
