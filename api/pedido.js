const {verifyOrder} = require('../lib/pedido-token')

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({error: 'Método não permitido.'})
  }
  const reference = req.body && req.body.reference
  if (typeof reference !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(reference)) {
    return res.status(400).json({error: 'Referência de pagamento inválida.'})
  }
  const apiKey = process.env.HORIZON_API_KEY
  if (!apiKey || !process.env.RASTROCODE_API_KEY) {
    console.error('Chave da Horizon ou da RastroCode não configurada.')
    return res.status(503).json({error: 'A consulta do pedido não está configurada. Entre em contato com a loja.'})
  }
  const order = verifyOrder(req.body.orderToken, apiKey)
  if (!order || order.reference !== reference || typeof order.transactionId !== 'string' ||
      !/^[a-zA-Z0-9_-]{1,128}$/.test(order.transactionId)) {
    return res.status(400).json({error: 'Dados de confirmação do pedido inválidos.'})
  }
  let transaction
  try {
    const response = await fetch(`https://app.horizonpags.com/api/v1/transactions/${encodeURIComponent(order.transactionId)}`, {
      headers: {'x-api-key': apiKey},
      signal: AbortSignal.timeout(15000)
    })
    if (!response.ok) throw new Error('Consulta Horizon HTTP ' + response.status)
    transaction = await response.json()
  } catch (error) {
    console.error('Falha ao consultar pagamento:', error.message)
    return res.status(502).json({error: 'Não foi possível consultar o pagamento. Tente novamente.'})
  }
  if (!transaction || transaction.id !== order.transactionId ||
      transaction.amountCents !== order.amount || typeof transaction.status !== 'string') {
    console.error('Resposta de consulta Horizon inválida.')
    return res.status(502).json({error: 'Não foi possível confirmar o pagamento. Entre em contato com a loja.'})
  }
  if (transaction.status !== 'PAID') {
    return res.status(200).json({status: transaction.status.toLowerCase()})
  }

  const match = order && typeof order.description === 'string' && order.description.match(/^(.+) \((\d+) unidades?\)$/)
  const quantity = match ? Number(match[2]) : 0
  const customer = order && order.customer
  const address = order && order.address
  const amount = transaction.amountCents
  const validText = value => typeof value === 'string' && value.trim().length > 0
  if (!match || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 1000 ||
      !Number.isSafeInteger(amount) || amount <= 0 || order.amount !== amount ||
      order.reference !== reference || !customer || !address ||
      !validText(customer.name) || !validText(customer.email) ||
      !/^\d{10,11}$/.test(customer.phone) || !/^(?:\d{11}|\d{14})$/.test(customer.document) ||
      !validText(address.street) || !validText(address.number) || !validText(address.city) ||
      !/^[A-Z]{2}$/.test(address.state) || !/^\d{8}$/.test(address.zipcode)) {
    console.error('Dados do pedido aprovado inválidos na Horizon.')
    return res.status(502).json({status: 'approved', error: 'Pagamento aprovado, mas os dados do pedido precisam ser conferidos pela loja.'})
  }
  const unitCents = Math.floor(amount / quantity)
  const remainder = amount % quantity
  const products = []
  if (quantity - remainder) products.push({name: match[1], quantity: quantity - remainder, price: unitCents / 100})
  if (remainder) products.push({name: match[1], quantity: remainder, price: (unitCents + 1) / 100})
  const payload = {
    transaction_id: reference,
    paid_at: new Date().toISOString(),
    customer: {name: customer.name, email: customer.email, phone: customer.phone, document: customer.document},
    address: {
      street: address.street, number: address.number, complement: address.complement || '',
      neighborhood: address.neighborhood || '', city: address.city, state: address.state, zipcode: address.zipcode
    },
    products, total: amount / 100
  }
  try {
    const response = await fetch('https://app.rastrocode.site/api/v1/orders', {
      method: 'POST',
      headers: {'Content-Type': 'application/json', 'X-API-Key': process.env.RASTROCODE_API_KEY},
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000)
    })
    if (!response.ok) throw new Error('RastroCode HTTP ' + response.status)
    return res.status(200).json({status: 'registered'})
  } catch (error) {
    console.error('Falha ao registrar pedido:', error.message)
    return res.status(502).json({status: 'approved', error: 'Pagamento aprovado, mas o envio do pedido não foi confirmado. Entre em contato com a loja antes de pagar novamente.'})
  }
}
