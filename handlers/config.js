require('../utils/env').load('./src/.env')

const name = 'Relief'
const color = 0x5f72a2

const token = process.env.token
const db = process.env.db
const id = process.env.id

module.exports = { name, color, token, db, id }
