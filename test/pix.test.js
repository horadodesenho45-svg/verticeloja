const test = require('node:test')
const assert = require('node:assert/strict')
const handler = require('../api/pix')
const consultarPedido = require('../api/pedido')
const calcularTotal = require('../js/precos')
const {verifyOrder} = require('../lib/pedido-token')

function response() {
  return {
    headers: {},
    setHeader(name, value) { this.headers[name] = value },
    status(code) { this.statusCode = code; return this },
    json(body) { this.body = body; return this }
  }
}
const customer = {
  nome: 'Cliente Exemplo', email: 'cliente@example.com', cpf: '123.456.789-00',
  telefone: '(11) 99999-9999', rua: 'Rua Exemplo', numero: '1',
  cidade: 'São Paulo', uf: 'SP', cep: '01234-567'
}
const requestId = '24f2e7af-f275-45c2-b5d0-04e113fa5c9e'
async function withMock(fn) {
  const originalFetch = global.fetch
  const previousKey = process.env.HORIZON_API_KEY
  process.env.HORIZON_API_KEY = 'chave-teste'
  try { await fn() } finally {
    global.fetch = originalFetch
    if (previousKey === undefined) delete process.env.HORIZON_API_KEY
    else process.env.HORIZON_API_KEY = previousKey
  }
}

test('cálculo dos cupons respeita valores mínimos e arredondamento', () => {
  assert.equal(calcularTotal(2352, 1, 'VERTICE24').total, 2352)
  assert.equal(calcularTotal(2352, 2, 'VERTICE24').total, 4140)
  assert.equal(calcularTotal(2352, 1, 'VERTICE50').total, 2352)
  assert.equal(calcularTotal(2352, 2, 'VERTICE50').total, 4092)
  assert.equal(calcularTotal(2352, 2, 'DUPLA').total, 4657)
})

test('criação Horizon envia preço, cliente e UTMs e preserva o pedido assinado', async () => withMock(async () => {
  global.fetch = async (url, options) => {
    const body = JSON.parse(options.body)
    assert.equal(url, 'https://app.horizonpags.com/api/v1/transactions')
    assert.equal(options.headers['x-api-key'], 'chave-teste')
    assert.equal(options.headers['Idempotency-Key'], body.externalRef)
    assert.match(body.externalRef, /^[0-9a-f-]{36}$/)
    assert.equal(body.amountCents, 2352)
    assert.equal(body.customer.phone, '11999999999')
    assert.equal(body.customer.document, '12345678900')
    assert.equal(body.address.zipcode, '01234567')
    assert.match(body.description, /Shorts Modelador Feminino 818/)
    assert.deepEqual(body.utm, {source: 'teste', medium: 'teste', campaign: 'teste_utmify', content: 'anuncio_teste', term: 'termo_teste', src: 'origem_teste', sck: 'identificador_teste'})
    return {ok: true, json: async () => ({
      id: 'cms94test', status: 'PENDING', method: 'PIX', amountCents: 2352,
      pix: {code: 'pix-copia-cola', qrCodeDataUrl: 'data:image/png;base64,YQ=='}
    })}
  }
  const res = response()
  await handler({method: 'POST', body: {requestId, quantity: 1, coupon: 'VERTICE24', amount: 1, customer, utm: {
    utm_source: 'teste', utm_medium: 'teste', utm_campaign: 'teste_utmify', utm_content: 'anuncio_teste',
    utm_term: 'termo_teste', src: 'origem_teste', sck: 'identificador_teste'
  }}}, res)
  assert.equal(res.statusCode, 200)
  assert.equal(res.body.amount, 2352)
  assert.equal(res.body.qrCode, 'pix-copia-cola')
  assert.equal(res.body.qrCodeImage, 'data:image/png;base64,YQ==')
  const order = verifyOrder(res.body.orderToken, 'chave-teste')
  assert.equal(order.reference, res.body.reference)
  assert.equal(order.transactionId, 'cms94test')
  assert.equal(order.amount, 2352)
  assert.equal(order.customer.name, customer.nome)
  assert.equal(res.headers['Cache-Control'], 'no-store')
}))

test('rejeita pedido ou UTM inválidos e resposta incorreta do provedor', async () => withMock(async () => {
  let calls = 0
  global.fetch = async () => {
    calls++
    return {ok: true, json: async () => ({status: 'PENDING', amountCents: 1})}
  }
  const invalid = response()
  await handler({method: 'POST', body: {requestId, quantity: 999, coupon: '', customer}}, invalid)
  assert.equal(invalid.statusCode, 400)
  const badUtm = response()
  await handler({method: 'POST', body: {requestId, quantity: 1, coupon: '', customer, utm: {utm_source: 'x'.repeat(256)}}}, badUtm)
  assert.equal(badUtm.statusCode, 400)
  const badAddress = response()
  await handler({method: 'POST', body: {requestId, quantity: 1, coupon: '', customer: {...customer, rua: 'x'.repeat(256)}}}, badAddress)
  assert.equal(badAddress.statusCode, 400)
  assert.equal(calls, 0)
  const badProvider = response()
  await handler({method: 'POST', body: {requestId, quantity: 1, coupon: '', customer}}, badProvider)
  assert.equal(badProvider.statusCode, 502)
  assert.match(badProvider.body.error, /painel Horizon/)
}))

test('cobrança criada é consultada e registrada após a aprovação', async () => withMock(async () => {
  const previousRastro = process.env.RASTROCODE_API_KEY
  process.env.RASTROCODE_API_KEY = 'rastro-teste'
  try {
    let stage = 0
    global.fetch = async (url, options) => {
      stage++
      if (stage === 1) {
        assert.equal(JSON.parse(options.body).externalRef, requestId)
        return {ok: true, json: async () => ({
          id: 'cms94test', status: 'PENDING', method: 'PIX', amountCents: 2352,
          pix: {code: 'pix-copia-cola', qrCodeDataUrl: 'data:image/png;base64,YQ=='}
        })}
      }
      if (stage === 2) {
        assert.equal(url, 'https://app.horizonpags.com/api/v1/transactions/cms94test')
        return {ok: true, json: async () => ({id: 'cms94test', status: 'PAID', amountCents: 2352})}
      }
      assert.equal(url, 'https://app.rastrocode.site/api/v1/orders')
      const body = JSON.parse(options.body)
      assert.equal(body.transaction_id, requestId)
      assert.equal(body.total, 23.52)
      assert.equal(body.customer.name, customer.nome)
      return {ok: true}
    }
    const created = response()
    await handler({method: 'POST', body: {requestId, quantity: 1, coupon: '', customer}}, created)
    assert.equal(created.statusCode, 200)
    const result = response()
    await consultarPedido({method: 'POST', body: {reference: created.body.reference, orderToken: created.body.orderToken}}, result)
    assert.equal(result.statusCode, 200)
    assert.equal(result.body.status, 'registered')
    assert.equal(stage, 3)
  } finally {
    if (previousRastro === undefined) delete process.env.RASTROCODE_API_KEY
    else process.env.RASTROCODE_API_KEY = previousRastro
  }
}))
