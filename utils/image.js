const { applyEffect } = require('../api/image')

function getAvatarUrl(user) {
    return user.avatar
        ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=512`
        : `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(user.id) >> 22n) % 6n)}.png`
}

async function processImage(user, effect) {
    const url = getAvatarUrl(user)
    return applyEffect(url, effect)
}

module.exports = { getAvatarUrl, processImage }
