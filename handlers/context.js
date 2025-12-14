class Context {
    constructor(bot, data, isInteraction = false) {
        this.bot = bot
        this.raw = data
        this.isInteraction = isInteraction

        if (isInteraction) {
            this.userId = data.member?.user?.id || data.user?.id
            this.guildId = data.guild_id
            this.channelId = data.channel_id
            this.user = data.member?.user || data.user
            this.member = data.member
            this.args = this._parseInteractionArgs(data)
        } else {
            this.userId = data.author.id
            this.guildId = data.guild_id
            this.channelId = data.channel_id
            this.user = data.author
            this.member = data.member
            this.message = data
            this.args = data._args || []
            this.prefix = data._prefix
        }

        this._deferred = false
        this._replied = false
        this._permissions = null
    }

    async getPermissions() {
        if (this._permissions !== null) return this._permissions

        if (this.isInteraction && this.member?.permissions) {
            this._permissions = this.member.permissions
            return this._permissions
        }

        if (!this.guildId) {
            this._permissions = '0'
            return this._permissions
        }

        const guild = await this.bot.getGuild(this.guildId).catch(() => null)
        if (guild?.owner_id === this.userId) {
            this._permissions = '8'
            return this._permissions
        }

        const member = await this.bot.getGuildMember(this.guildId, this.userId).catch(() => null)
        if (!member || member.code) {
            this._permissions = '0'
            return this._permissions
        }

        const roles = await this.bot.getGuildRoles(this.guildId).catch(() => [])
        if (!roles || roles.code) {
            this._permissions = '0'
            return this._permissions
        }

        let perms = 0n
        for (const roleId of member.roles) {
            const role = roles.find(r => r.id === roleId)
            if (role) perms |= BigInt(role.permissions)
        }

        const everyone = roles.find(r => r.id === this.guildId)
        if (everyone) perms |= BigInt(everyone.permissions)

        this._permissions = perms.toString()
        return this._permissions
    }

    _parseInteractionArgs(data) {
        const args = {}
        if (data.data?.options) {
            for (const opt of data.data.options) {
                args[opt.name] = opt.value
            }
        }
        return args
    }

    getArg(name, index = null) {
        if (this.isInteraction) {
            return this.args[name]
        }
        if (index !== null) {
            return this.args[index]
        }
        return this.args[0]
    }

    async defer(ephemeral = false) {
        if (this.isInteraction) {
            this._deferred = true
            return this.bot.defer(this.raw, ephemeral)
        }
    }

    async reply(content, ephemeral = false) {
        const body = typeof content === 'string' ? { content } : content

        if (this.isInteraction) {
            if (ephemeral) body.flags = (body.flags || 0) | 64
            if (this._deferred) {
                this._replied = true
                return this.bot.followup(this.raw, body)
            }
            this._replied = true
            return this.bot.reply(this.raw, body)
        }

        return this.bot.send(this.channelId, body)
    }
}

function fromInteraction(bot, data) {
    return new Context(bot, data, true)
}

function fromMessage(bot, data, args, prefix) {
    data._args = args
    data._prefix = prefix
    return new Context(bot, data, false)
}

module.exports = { Context, fromInteraction, fromMessage }
