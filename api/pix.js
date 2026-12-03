const product = require('../js/produto')
const calcularTotal = require('../js/precos')
const {signOrder} = require('../lib/pedido-token')

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({error: 'Método não permitido.'})
  }
  const apiKey = process.env.HORIZON_API_KEY
  if (!apiKey) {
    console.error('HORIZON_API_KEY não configurada.')
    return res.status(503).json({error: 'Pagamento Pix não configurado. Entre em contato com a loja.'})
  }
  const {quantity, coupon, customer, utm, requestId} = req.body || {}
  const coupons = ['', 'VERTICE40', 'VERTICE24', 'VERTICE50', 'LOJA15', 'DUPLA']
  const maxQuantity = Math.max(1, Math.floor(35000 / product.priceCents))
  const text = value => typeof value === 'string' ? value.trim() : ''
  const digits = value => text(value).replace(/\D/g, '')
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > maxQuantity ||
      !coupons.includes(coupon) || !customer || typeof customer !== 'object' ||
      typeof requestId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId)) {
    return res.status(400).json({error: 'Dados do pedido inválidos.'})
  }
  const name = text(customer.nome)
  const email = text(customer.email)
  const phone = digits(customer.telefone)
  const document = digits(customer.cpf)
  const zipcode = digits(customer.cep)
  const state = text(customer.uf)
  const addressFields = ['rua', 'numero', 'complemento', 'bairro', 'cidade']
  if (!name || name.length > 100 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !/^\d{10,11}$/.test(phone) || !/^\d{11}$/.test(document) ||
      !/^\d{8}$/.test(zipcode) || !/^(AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO)$/.test(state) ||
      !text(customer.rua) || !text(customer.numero) || !text(customer.cidade) ||
      addressFields.some(field => text(customer[field]).length > 255)) {
    return res.status(400).json({error: 'Confira os dados do cliente e o endereço de entrega.'})
  }
  const amount = calcularTotal(product.priceCents, quantity, coupon).total
  const tracking = {}
  const utmFields = {utm_source: 'source', utm_medium: 'medium', utm_campaign: 'campaign', utm_content: 'content', utm_term: 'term', src: 'src', sck: 'sck'}
  if (utm !== undefined && (!utm || typeof utm !== 'object' || Array.isArray(utm))) {
    return res.status(400).json({error: 'Parâmetros de rastreamento inválidos.'})
  }
  for (const [field, target] of Object.entries(utmFields)) {
    if (utm && Object.prototype.hasOwnProperty.call(utm, field)) {
      if (typeof utm[field] !== 'string' || utm[field].length > 255) {
        return res.status(400).json({error: 'Parâmetros de rastreamento inválidos.'})
      }
      if (utm[field]) tracking[target] = utm[field]
    }
  }
  const reference = requestId
  const request = {
    amountCents: amount,
    description: `${product.title} (${quantity} ${quantity === 1 ? 'unidade' : 'unidades'})`,
    externalRef: reference,
    customer: {name, email, phone, document},
    address: {
      street: text(customer.rua), number: text(customer.numero),
      complement: text(customer.complemento), neighborhood: text(customer.bairro),
      city: text(customer.cidade), state, zipcode
    },
    utm: tracking
  }
  try {
    const response = await fetch('https://app.horizonpags.com/api/v1/transactions', {
      method: 'POST',
      headers: {'Content-Type': 'application/json', 'x-api-key': apiKey, 'Idempotency-Key': reference},
      body: JSON.stringify(request),
      signal: AbortSignal.timeout(15000)
    })
    if (!response.ok) {
      console.error('Horizon recusou a criação da transação:', response.status)
      return res.status(502).json({error: 'Não foi possível gerar o Pix. Consulte o painel Horizon antes de tentar novamente.'})
    }
    const transaction = await response.json()
    const qrCode = transaction && transaction.pix && transaction.pix.code
    const qrCodeImage = transaction && transaction.pix && transaction.pix.qrCodeDataUrl
    if (!transaction || typeof transaction.id !== 'string' || !/^[a-zA-Z0-9_-]{1,128}$/.test(transaction.id) ||
        transaction.status !== 'PENDING' || transaction.method !== 'PIX' || transaction.amountCents !== amount ||
        typeof qrCode !== 'string' || !qrCode || typeof qrCodeImage !== 'string' ||
        !/^data:image\/png;base64,[a-zA-Z0-9+/=\r\n]+$/.test(qrCodeImage)) {
      console.error('Resposta de criação de Pix inválida.')
      return res.status(502).json({error: 'A resposta do pagamento foi inválida. Consulte o painel Horizon antes de tentar novamente.'})
    }
    const orderToken = signOrder({reference, transactionId: transaction.id, amount, description: request.description, customer: request.customer, address: request.address}, apiKey)
    return res.status(200).json({
      reference, amount, qrCode, qrCodeImage, orderToken, expiresAt: null
    })
  } catch (error) {
    console.error('Falha ao criar transação Horizon:', error.name)
    return res.status(502).json({error: 'Não foi possível confirmar a criação do Pix. Consulte o painel Horizon antes de tentar novamente.'})
  }
}
