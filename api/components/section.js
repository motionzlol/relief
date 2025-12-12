function section(components, accessory) {
    if (!accessory) {
        throw new Error('section requires an accessory (thumbnail, button, or image)')
    }
    return {
        type: 9,
        components,
        accessory
    }
}

module.exports = section
