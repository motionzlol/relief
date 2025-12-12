function button(options) {
    return {
        type: 2,
        style: options.style || 1,
        label: options.label || null,
        emoji: options.emoji || null,
        custom_id: options.id || null,
        url: options.url || null,
        disabled: options.disabled || false
    }
}

button.primary = 1
button.secondary = 2
button.success = 3
button.danger = 4
button.link = 5

module.exports = button
