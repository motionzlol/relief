# what we collect

## user data
- discord user id
- custom prefix (if set)

## server data
- discord server id
- custom prefix (if set)
- moderation cases (user id, moderator id, reason, timestamps, expiry)

## what we don't collect
- message content
- usernames
- avatars
- any other personal info

## direct messages
- relief may send you a dm when you receive a moderation action (warn, etc)
- this contains case details and the server name

## pii (personally identifiable information)
- we do not collect or store any pii
- discord ids are not considered pii as they cannot identify you outside of discord
- case reasons are user-provided and should not contain pii

all data is stored locally in mongodb and is not shared with anyone.
