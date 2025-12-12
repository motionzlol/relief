const errors = {
    noPermission: 'you don\'t have permission to use this command',
    serverOnly: 'this command only works in servers',
    userNotFound: 'couldn\'t find that user',
    invalidUser: 'please provide a valid user'
}

function error(ctx, key) {
    return ctx.reply(errors[key] || key)
}

module.exports = { errors, error }
