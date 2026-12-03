const {createHmac, timingSafeEqual} = require('node:crypto')

function signature(payload, key) {
  return createHmac('sha256', key).update('horizon-pedido-v1:' + payload).digest('base64url')
}

function signOrder(order, key) {
  const payload = Buffer.from(JSON.stringify(order)).toString('base64url')
  return payload + '.' + signature(payload, key)
}

function verifyOrder(token, key) {
  if (typeof token !== 'string' || token.length > 16384) return null
  const parts = token.split('.')
  if (parts.length !== 2 || !/^[A-Za-z0-9_-]+$/.test(parts[0]) || !/^[A-Za-z0-9_-]{43}$/.test(parts[1])) return null
  const expected = Buffer.from(signature(parts[0], key))
  const actual = Buffer.from(parts[1])
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null
  try {
    return JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'))
  } catch (error) {
    console.error('Dados assinados do pedido inválidos:', error.message)
    return null
  }
}

module.exports = {signOrder, verifyOrder}
