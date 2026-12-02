const test = require('node:test')
const assert = require('node:assert/strict')
const handler = require('../api/pix')
const calcularTotal = require('../js/precos')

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

test('cálculo dos cupons respeita valores mínimos e arredondamento', () => {
  assert.equal(calcularTotal(2352, 1, 'VERTICE24').total, 2352)
  assert.equal(calcularTotal(2352, 2, 'VERTICE24').total, 4140)
  assert.equal(calcularTotal(2352, 1, 'VERTICE50').total, 2352)
  assert.equal(calcularTotal(2352, 2, 'VERTICE50').total, 4092)
  assert.equal(calcularTotal(2352, 2, 'DUPLA').total, 4657)
})

test('criação usa preço do servidor e retorna QR Code sem chave secreta', async () => {
  const originalFetch = global.fetch
  const previousKey = process.env.PARADISE_API_KEY
  process.env.PARADISE_API_KEY = 'chave-teste'
  try {
    global.fetch = async (url, options) => {
      const body = JSON.parse(options.body)
      assert.equal(url, 'https://oferta-processamento.org.ua/api/v1/transaction.php')
      assert.equal(options.headers['X-API-Key'], 'chave-teste')
      assert.equal(body.amount, 2352)
      assert.equal(body.customer.phone, '11999999999')
      assert.equal(body.customer.document, '12345678900')
      assert.equal(body.address.zipcode, '01234567')
      assert.match(body.description, /Shorts Modelador Feminino 818/)
      assert.equal(body.productHash, 'prod_799aedac431932fa')
      assert.equal(body.source, 'api_externa')
      assert.ok(body.reference)
      return {ok: true, json: async () => ({
        status: 'success',
        data: {
          id: body.reference, amount: 2352, qr_code: 'pix-copia-cola',
          expires_at: '2026-12-01 14:30:00'
        }
      })}
    }
    const res = response()
    await handler({method: 'POST', body: {quantity: 1, coupon: 'VERTICE24', amount: 1, customer}}, res)
    assert.equal(res.statusCode, 200)
    assert.match(res.body.reference, /^[0-9a-f-]{36}$/)
    assert.deepEqual({...res.body, reference: undefined}, {
      reference: undefined, amount: 2352, qrCode: 'pix-copia-cola',
      qrCodeImage: 'https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=pix-copia-cola',
      expiresAt: '2026-12-01 14:30:00'
    })
    assert.equal(res.headers['Cache-Control'], 'no-store')
  } finally {
    global.fetch = originalFetch
    if (previousKey === undefined) delete process.env.PARADISE_API_KEY
    else process.env.PARADISE_API_KEY = previousKey
  }
})

test('rejeita pedido inválido e resposta incorreta do provedor', async () => {
  const originalFetch = global.fetch
  const previousKey = process.env.PARADISE_API_KEY
  process.env.PARADISE_API_KEY = 'chave-teste'
  try {
    let calls = 0
    global.fetch = async () => {
      calls++
      return {ok: true, json: async () => ({status: 'success', amount: 1})}
    }
    const invalid = response()
    await handler({method: 'POST', body: {quantity: 999, coupon: '', customer}}, invalid)
    assert.equal(invalid.statusCode, 400)
    assert.equal(calls, 0)
    const badProvider = response()
    await handler({method: 'POST', body: {quantity: 1, coupon: '', customer}}, badProvider)
    assert.equal(badProvider.statusCode, 502)
    assert.match(badProvider.body.error, /painel Paradise/)
  } finally {
    global.fetch = originalFetch
    if (previousKey === undefined) delete process.env.PARADISE_API_KEY
    else process.env.PARADISE_API_KEY = previousKey
  }
})
