const test = require('node:test')
const assert = require('node:assert/strict')
const handler = require('../api/pedido')

const reference = '24f2e7af-f275-45c2-b5d0-04e113fa5c9e'
const order = {
  reference, amount: 14747, description: 'Produto Exemplo (6 unidades)',
  customer: {name: 'Cliente Exemplo', email: 'cliente@example.com', phone: '11999999999', document: '12345678900'},
  address: {street: 'Rua Exemplo', number: '1', complement: '', neighborhood: 'Centro', city: 'São Paulo', state: 'SP', zipcode: '01234567'}
}
function response() {
  return {
    setHeader() {},
    status(code) { this.statusCode = code; return this },
    json(body) { this.body = body; return this }
  }
}
async function withMock(fn) {
  const originalFetch = global.fetch
  const paradiseKey = process.env.PARADISE_API_KEY
  const rastroKey = process.env.RASTROCODE_API_KEY
  process.env.PARADISE_API_KEY = 'paradise-teste'
  process.env.RASTROCODE_API_KEY = 'rastro-teste'
  try { await fn() } finally {
    global.fetch = originalFetch
    if (paradiseKey === undefined) delete process.env.PARADISE_API_KEY
    else process.env.PARADISE_API_KEY = paradiseKey
    if (rastroKey === undefined) delete process.env.RASTROCODE_API_KEY
    else process.env.RASTROCODE_API_KEY = rastroKey
  }
}
test('pagamento pendente não envia pedido à RastroCode', async () => withMock(async () => {
  let calls = 0
  global.fetch = async (url, options) => {
    calls++
    assert.equal(options.headers['X-API-Key'], 'paradise-teste')
    assert.equal(url.pathname, '/api/v1/query.php')
    assert.equal(url.searchParams.get('action'), 'list_transactions')
    assert.equal(url.searchParams.get('external_id'), reference)
    return {ok: true, json: async () => ({external_id: reference, status: 'pending'})}
  }
  const res = response()
  await handler({method: 'POST', body: {reference}}, res)
  assert.equal(calls, 1)
  assert.deepEqual(res.body, {status: 'pending'})
}))
test('pagamento aprovado envia pedido e divide os centavos sem alterar total', async () => withMock(async () => {
  let calls = 0
  global.fetch = async (url, options) => {
    calls++
    if (calls === 1) return {ok: true, json: async () => ({data: [{external_id: reference, status: 'approved', amount: 14747, customer_data: order}]})}
    assert.equal(url, 'https://app.rastrocode.site/api/v1/orders')
    assert.equal(options.headers['X-API-Key'], 'rastro-teste')
    assert.equal(options.headers.Authorization, undefined)
    const body = JSON.parse(options.body)
    assert.equal(body.transaction_id, reference)
    assert.ok(Number.isFinite(Date.parse(body.paid_at)))
    assert.deepEqual(body.customer, order.customer)
    assert.deepEqual(body.address, order.address)
    assert.deepEqual(body.products, [
      {name: 'Produto Exemplo', quantity: 1, price: 24.57},
      {name: 'Produto Exemplo', quantity: 5, price: 24.58}
    ])
    assert.equal(body.total, 147.47)
    assert.equal(body.products.reduce((sum, item) => sum + Math.round(item.price * 100) * item.quantity, 0), 14747)
    return {ok: true}
  }
  const res = response()
  await handler({method: 'POST', body: {reference}}, res)
  assert.equal(calls, 2)
  assert.deepEqual(res.body, {status: 'registered'})
}))
test('dados inconsistentes ou falha da RastroCode não confirmam registro', async () => withMock(async () => {
  let calls = 0
  global.fetch = async () => {
    calls++
    return {ok: true, json: async () => ({external_id: reference, status: 'approved', amount: 1, customer_data: order})}
  }
  let res = response()
  await handler({method: 'POST', body: {reference}}, res)
  assert.equal(calls, 1)
  assert.equal(res.statusCode, 502)
  assert.equal(res.body.status, 'approved')
  calls = 0
  global.fetch = async () => {
    calls++
    if (calls === 1) return {ok: true, json: async () => ({external_id: reference, status: 'approved', amount: order.amount, customer_data: order})}
    return {ok: false, status: 500}
  }
  res = response()
  await handler({method: 'POST', body: {reference}}, res)
  assert.equal(res.statusCode, 502)
  assert.equal(res.body.status, 'approved')
}))
