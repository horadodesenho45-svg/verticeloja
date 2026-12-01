const {randomUUID} = require('node:crypto')
const product = require('../js/produto')
const calcularTotal = require('../js/precos')

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({error: 'Método não permitido.'})
  }
  const apiKey = process.env.PARADISE_API_KEY || process.env.PARADISE_SECRET_KEY
  const baseUrl = process.env.PARADISE_BASE_URL || 'https://oferta-processamento.org.ua'
  if (!apiKey) {
    console.error('PARADISE_API_KEY não configurada.')
    return res.status(503).json({error: 'Pagamento Pix não configurado. Entre em contato com a loja.'})
  }
  const {quantity, coupon, customer} = req.body || {}
  const coupons = ['', 'VERTICE40', 'VERTICE24', 'VERTICE50', 'LOJA15', 'DUPLA']
  const maxQuantity = Math.max(1, Math.floor(35000 / product.priceCents))
  const text = value => typeof value === 'string' ? value.trim() : ''
  const digits = value => text(value).replace(/\D/g, '')
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > maxQuantity ||
      !coupons.includes(coupon) || !customer || typeof customer !== 'object') {
    return res.status(400).json({error: 'Dados do pedido inválidos.'})
  }
  const name = text(customer.nome)
  const email = text(customer.email)
  const phone = digits(customer.telefone)
  const document = digits(customer.cpf)
  const zipcode = digits(customer.cep)
  const state = text(customer.uf)
  if (!name || name.length > 100 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !/^\d{10,11}$/.test(phone) || !/^\d{11}$/.test(document) ||
      !/^\d{8}$/.test(zipcode) || !/^(AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO)$/.test(state) ||
      !text(customer.rua) || !text(customer.numero) || !text(customer.cidade)) {
    return res.status(400).json({error: 'Confira os dados do cliente e o endereço de entrega.'})
  }
  const amount = calcularTotal(product.priceCents, quantity, coupon).total
  const request = {
    amount,
    description: `${product.title} (${quantity} ${quantity === 1 ? 'unidade' : 'unidades'})`,
    productHash: product.productHash,
    reference: randomUUID(),
    source: 'api_externa',
    customer: {name, email, phone, document},
    address: {
      street: text(customer.rua), number: text(customer.numero),
      complement: text(customer.complemento), neighborhood: text(customer.bairro),
      city: text(customer.cidade), state, zipcode
    }
  }
  try {
    const response = await fetch(`${baseUrl}/api/v1/transaction.php`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json', 'X-API-Key': apiKey},
      body: JSON.stringify(request),
      signal: AbortSignal.timeout(15000)
    })
    if (!response.ok) {
      console.error('Paradise recusou a criação da transação:', response.status)
      return res.status(502).json({error: 'Não foi possível gerar o Pix. Consulte o painel Paradise antes de tentar novamente.'})
    }
    const data = await response.json()
    const transaction = Array.isArray(data) ? data[0] : data && data.data && typeof data.data === 'object'
      ? Array.isArray(data.data) ? data.data[0] : data.data
      : data || {}
    if (data && (data.error || data.message) && !transaction.qr_code && !transaction.pix_code && !transaction.pixCode) {
      console.error('Paradise retornou erro na criação do Pix.')
      return res.status(502).json({error: String(data.error || data.message)})
    }
    const qrCode = transaction.qr_code || transaction.pix_code || transaction.pixCode
    const rawQrCodeImage = typeof transaction.qr_code_base64 === 'string' ? transaction.qr_code_base64.trim() : ''
    const qrCodeImage = rawQrCodeImage.startsWith('data:image/png;base64,')
      ? `data:image/png;base64,${rawQrCodeImage.slice('data:image/png;base64,'.length).replace(/\s/g, '')}`
      : /^[a-zA-Z0-9+/=\r\n]+$/.test(rawQrCodeImage)
        ? `data:image/png;base64,${rawQrCodeImage.replace(/\s/g, '')}`
        : qrCode
          ? `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(qrCode)}`
          : ''
    if (typeof qrCode !== 'string' || !qrCode ||
        !qrCodeImage) {
      console.error('Resposta de criação de Pix inválida. Campos recebidos:', Object.keys(transaction || {}).sort().join(', '))
      return res.status(502).json({error: 'A resposta do pagamento foi inválida. Consulte o painel Paradise antes de tentar novamente.'})
    }
    return res.status(200).json({
      reference: request.reference, amount, qrCode, qrCodeImage,
      expiresAt: transaction.expires_at || null
    })
  } catch (error) {
    console.error('Falha ao criar transação Paradise:', error.name)
    return res.status(502).json({error: 'Não foi possível confirmar a criação do Pix. Consulte o painel Paradise antes de tentar novamente.'})
  }
}
