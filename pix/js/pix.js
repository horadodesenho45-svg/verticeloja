const byId = id => document.getElementById(id)
let payment
try {
  payment = JSON.parse(sessionStorage.getItem('pixPayment'))
  if (payment && !Number.isFinite(payment.createdAt)) {
    payment.createdAt = Date.now()
    sessionStorage.setItem('pixPayment', JSON.stringify(payment))
  }
} catch (error) {
  console.error('Não foi possível ler o pagamento desta sessão:', error)
  payment = null
}

const validQrImage = value => typeof value === 'string' &&
  (/^data:image\/png;base64,[a-zA-Z0-9+/=\r\n]+$/.test(value) ||
   value.startsWith('https://api.qrserver.com/v1/create-qr-code/?size=220x220&data='))

if (!payment || !Number.isInteger(payment.amount) || payment.amount <= 0 ||
    typeof payment.qrCode !== 'string' || !payment.qrCode ||
    !validQrImage(payment.qrCodeImage)) {
  byId('statusTitle').textContent = 'Pagamento não encontrado'
  byId('message').textContent = 'Volte à loja para fazer um pedido. Se já tentou gerar um Pix, consulte a loja antes de criar outro.'
} else {
  byId('amount').textContent = new Intl.NumberFormat('pt-BR', {style: 'currency', currency: 'BRL'}).format(payment.amount / 100)
  byId('confirmedAmount').textContent = byId('amount').textContent
  byId('code').value = payment.qrCode
  byId('qrCode').src = payment.qrCodeImage
  byId('codeCard').hidden = false
  byId('instructions').hidden = false

  const rawExpiry = typeof payment.expiresAt === 'string' ? payment.expiresAt : ''
  const normalizedExpiry = /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(rawExpiry)
    ? rawExpiry.replace(' ', 'T') + '-03:00' : rawExpiry
  const providerExpiry = Date.parse(normalizedExpiry)
  const expiresAt = Math.min(payment.createdAt + 10 * 60 * 1000, Number.isFinite(providerExpiry) ? providerExpiry : Infinity)
  byId('expiry').hidden = false
  byId('deadline').textContent = new Intl.DateTimeFormat('pt-BR', {dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Sao_Paulo'}).format(expiresAt)
  let confirmed = false
  const renderTime = () => {
    if (confirmed) return
    const seconds = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000))
    byId('countdown').textContent = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(value => String(value).padStart(2, '0')).join(':')
    if (!seconds) {
      byId('statusTitle').textContent = 'Prazo de pagamento encerrado'
      byId('copyButton').disabled = true
      byId('codeCard').hidden = true
      byId('instructions').hidden = true
      byId('message').textContent = 'O prazo exibido pela loja terminou. Consulte a loja antes de gerar outro Pix.'
    }
  }
  renderTime()
  setInterval(renderTime, 1000)
  function showConfirmed(registered) {
    confirmed = true
    document.querySelector('.app').classList.add('paid')
    document.title = 'Pagamento confirmado'
    byId('headerTitle').textContent = 'Pagamento confirmado'
    byId('statusTitle').textContent = 'Pagamento confirmado'
    byId('statusIcon').setAttribute('href', '#check')
    for (const id of ['expiry', 'codeCard', 'instructions', 'checkPayment']) byId(id).hidden = true
    byId('confirmedCard').hidden = false
    byId('trackingSteps').hidden = !registered
    byId('message').textContent = registered ? '' : 'Pagamento aprovado, mas o envio do pedido não foi confirmado. Entre em contato com a loja antes de pagar novamente.'
    byId('statusTitle').focus()
  }
  byId('copyButton').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(payment.qrCode)
      byId('message').textContent = 'Código Pix copiado.'
    } catch (error) {
      byId('code').focus()
      byId('code').select()
      byId('message').textContent = 'Selecione e copie o código Pix.'
    }
  })

  if (typeof payment.reference === 'string') {
    const checkButton = byId('checkPayment')
    let checking = false
    let timer
    async function checkPayment() {
      if (checking) return
      checking = true
      checkButton.disabled = true
      clearTimeout(timer)
      try {
        const response = await fetch('/api/pedido', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({reference: payment.reference, orderToken: payment.orderToken})
        })
        const result = await response.json()
        if (!response.ok) {
          if (result.status === 'approved') {
            sessionStorage.setItem('pixApproved', payment.reference)
            showConfirmed(false)
          }
          byId('message').textContent = result.error || 'Não foi possível verificar o pedido. Entre em contato com a loja.'
          checkButton.hidden = result.status === 'approved'
          return
        }
        if (result.status === 'registered') {
          sessionStorage.setItem('pixConfirmed', payment.reference)
          showConfirmed(true)
        } else if (['pending', 'processing', 'under_review'].includes(result.status)) {
          byId('message').textContent = 'Aguardando confirmação do pagamento.'
          checkButton.hidden = false
          timer = setTimeout(checkPayment, 10000)
        } else {
          byId('message').textContent = 'O pagamento não foi aprovado. Consulte a loja antes de gerar outro Pix.'
          checkButton.hidden = true
        }
      } catch (error) {
        console.error('Falha ao verificar o pedido:', error)
        byId('message').textContent = 'Não foi possível confirmar o pedido. Consulte a loja antes de tentar novamente ou pagar outro Pix.'
        checkButton.hidden = true
      } finally {
        checking = false
        checkButton.disabled = false
      }
    }
    checkButton.addEventListener('click', checkPayment)
    if (sessionStorage.getItem('pixConfirmed') === payment.reference) showConfirmed(true)
    else if (sessionStorage.getItem('pixApproved') === payment.reference) showConfirmed(false)
    else checkPayment()
  } else {
    byId('message').textContent = 'A confirmação automática não está disponível para este Pix. Consulte a loja.'
  }
}
