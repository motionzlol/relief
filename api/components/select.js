function select(options) {
    return {
        type: 3,
        custom_id: options.id,
        placeholder: options.placeholder || 'Select an option',
        min_values: options.min || 1,
        max_values: options.max || 1,
        disabled: options.disabled || false,
        options: options.options || []
    }
}

select.option = (label, value, description = null, isDefault = false) => {
    const opt = { label, value }
    if (description) opt.description = description
    if (isDefault) opt.default = true
    return opt
}

module.exports = select
