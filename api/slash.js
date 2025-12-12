function register(client, commands) {
    const body = commands.map(cmd => ({
        name: cmd.name,
        description: cmd.description || 'no description',
        options: cmd.options || []
    }))

    return client.request('PUT', `/applications/${client.user.id}/commands`, body)
}

function option(name, description, type, required = false, choices = null) {
    const opt = { name, description, type, required }
    if (choices) opt.choices = choices
    return opt
}

option.subcommand = 1
option.subcommandGroup = 2
option.string = 3
option.integer = 4
option.boolean = 5
option.user = 6
option.channel = 7
option.role = 8
option.mentionable = 9
option.number = 10
option.attachment = 11

module.exports = { register, option }
