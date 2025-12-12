function section(components, accessory = null) {
    const obj = {
        type: 9,
        components
    }
    if (accessory) obj.accessory = accessory
    return obj
}

module.exports = section
