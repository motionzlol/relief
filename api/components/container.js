function container(components, options = {}) {
    const obj = {
        type: 17,
        components
    }
    if (options.color != null) obj.accent_color = options.color
    if (options.spoiler) obj.spoiler = true
    return obj
}

module.exports = container
