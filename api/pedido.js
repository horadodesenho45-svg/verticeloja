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
  const paradiseApiKey = process.env.PARADISE_API_KEY || process.env.PARADISE_SECRET_KEY
  const baseUrl = process.env.PARADISE_BASE_URL || 'https://oferta-processamento.org.ua'
  if (!paradiseApiKey || !process.env.RASTROCODE_API_KEY) {
    console.error('Chave da Paradise ou da RastroCode não configurada.')
    return res.status(503).json({error: 'A consulta do pedido não está configurada. Entre em contato com a loja.'})
  }
  let transaction
  try {
    const url = new URL(`${baseUrl}/api/v1/query.php`)
    url.searchParams.set('action', 'list_transactions')
    url.searchParams.set('external_id', reference)
    const response = await fetch(url, {
      headers: {'X-API-Key': paradiseApiKey},
      signal: AbortSignal.timeout(15000)
    })
    if (!response.ok) throw new Error('Consulta Paradise HTTP ' + response.status)
    const data = await response.json()
    transaction = Array.isArray(data) ? data[0] : data && Array.isArray(data.data) ? data.data[0] : data && data.data || data
  } catch (error) {
    console.error('Falha ao consultar pagamento:', error.message)
    return res.status(502).json({error: 'Não foi possível consultar o pagamento. Tente novamente.'})
  }
  if (!transaction || transaction.external_id !== reference || typeof transaction.status !== 'string') {
    console.error('Resposta de consulta Paradise inválida.')
    return res.status(502).json({error: 'Não foi possível confirmar o pagamento. Entre em contato com a loja.'})
  }
  if (transaction.status !== 'approved') {
    return res.status(200).json({status: transaction.status})
  }

  const order = transaction.customer_data
  const match = order && typeof order.description === 'string' && order.description.match(/^(.+) \((\d+) unidades?\)$/)
  const quantity = match ? Number(match[2]) : 0
  const customer = order && order.customer
  const address = order && order.address
  const amount = transaction.amount
  const validText = value => typeof value === 'string' && value.trim().length > 0
  if (!match || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 1000 ||
      !Number.isSafeInteger(amount) || amount <= 0 || order.amount !== amount ||
      order.reference !== reference || !customer || !address ||
      !validText(customer.name) || !validText(customer.email) ||
      !/^\d{10,11}$/.test(customer.phone) || !/^(?:\d{11}|\d{14})$/.test(customer.document) ||
      !validText(address.street) || !validText(address.number) || !validText(address.city) ||
      !/^[A-Z]{2}$/.test(address.state) || !/^\d{8}$/.test(address.zipcode)) {
    console.error('Dados do pedido aprovado inválidos na Paradise.')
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
