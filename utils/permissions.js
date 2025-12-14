const PERMISSIONS = {
    KICK_MEMBERS: 1n << 1n,
    BAN_MEMBERS: 1n << 2n,
    MANAGE_CHANNELS: 1n << 4n,
    MANAGE_MESSAGES: 1n << 13n,
    MODERATE_MEMBERS: 1n << 40n
}

function has(permissions, flag) {
    const perms = BigInt(permissions || 0)
    const admin = 1n << 3n
    if (perms & admin) return true
    return (perms & flag) === flag
}

function canKick(permissions) {
    return has(permissions, PERMISSIONS.KICK_MEMBERS)
}

function canBan(permissions) {
    return has(permissions, PERMISSIONS.BAN_MEMBERS)
}

function canTimeout(permissions) {
    return has(permissions, PERMISSIONS.MODERATE_MEMBERS)
}

function canManageMessages(permissions) {
    return has(permissions, PERMISSIONS.MANAGE_MESSAGES)
}

function canManageChannels(permissions) {
    return has(permissions, PERMISSIONS.MANAGE_CHANNELS)
}

module.exports = { PERMISSIONS, has, canKick, canBan, canTimeout, canManageMessages, canManageChannels }
