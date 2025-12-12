function modal(id, title, components) {
    return {
        custom_id: id,
        title,
        components
    }
}

function textInput(options) {
    return {
        type: 4,
        custom_id: options.id,
        label: options.label,
        style: options.style || 1,
        placeholder: options.placeholder || null,
        value: options.value || null,
        required: options.required !== false,
        min_length: options.min || null,
        max_length: options.max || null
    }
}

textInput.short = 1
textInput.paragraph = 2

module.exports = { modal, textInput }
