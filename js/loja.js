
const byId = id => document.getElementById(id)
const photos = productPhotos
const galleryFrame = byId('frame')
const gallerySlide = byId('gallerySlide')
const previewSlide = gallerySlide.cloneNode(true)
previewSlide.removeAttribute('id')
previewSlide.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'))
previewSlide.setAttribute('aria-hidden', 'true')
previewSlide.hidden = true
galleryFrame.insertBefore(previewSlide, byId('counter'))
let galleryDrag = null
let galleryTimer = null
let pendingPhoto = null
let activePhoto = 0
function resetGalleryMotion() {
  clearTimeout(galleryTimer)
  galleryTimer = null
  pendingPhoto = null
  galleryDrag = null
  for (const slide of [gallerySlide, previewSlide]) {
    slide.classList.remove('is-settling')
    slide.style.transform = ''
  }
  previewSlide.hidden = true
}
function showPhoto(index) {
  resetGalleryMotion()
  activePhoto = (index + photos.length) % photos.length
  const photo = photos[activePhoto]
  byId('photo').hidden = !photo.src
  byId('placeholder').hidden = Boolean(photo.src)
  if (photo.src) {
    byId('photo').src = photo.src
    byId('photo').alt = photo.alt
  }
  byId('counter').textContent = (activePhoto + 1) + ' / ' + photos.length
  byId('counter').classList.remove('counter-in-image')
  for (const offset of [-1, 1]) {
    const neighbor = photos[(activePhoto + offset + photos.length) % photos.length]
    if (neighbor.src) {
      const image = new Image()
      image.src = neighbor.src
    }
  }
}
byId('frame').addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  event.preventDefault()
  showPhoto(activePhoto + (event.key === 'ArrowRight' ? 1 : -1))
})
showPhoto(0)
const form = byId('order')
const format = new Intl.NumberFormat('pt-BR', {style: 'currency', currency: 'BRL'})
const money = cents => format.format(cents / 100)
let orderTotalCents = 0
const discountRate = Math.round((1 - productConfig.priceCents / productConfig.originalPriceCents) * 100)
const productLabels = {
  ...productConfig,
  price: money(productConfig.priceCents),
  originalPrice: money(productConfig.originalPriceCents),
  discount: '−' + discountRate + '%',
  installment: productConfig.installments + 'x ' + money(Math.round(productConfig.priceCents / productConfig.installments))
}
document.title = productConfig.shortTitle + ' | Molde de loja'
document.querySelectorAll('[data-product]').forEach(node => {
  node.textContent = productLabels[node.dataset.product]
})

function renderOptions() {
  const colorChoices = byId('colorOptions')
  const sizeChoices = byId('sizeOptions')
  const thumbnails = document.querySelector('.mini-models')
  for (const [index, variant] of productConfig.variants.entries()) {
    const image = new Image()
    image.src = variant.image
    image.alt = ''
    thumbnails.append(image)
    const label = document.createElement('label')
    const control = document.createElement('input')
    control.type = 'radio'
    control.name = 'cor'
    control.value = variant.label
    control.checked = index === 0
    const preview = new Image()
    preview.src = variant.image
    preview.alt = ''
    const text = document.createElement('span')
    text.textContent = variant.label
    label.append(control, preview, text)
    colorChoices.append(label)
  }
  for (const [index, size] of productConfig.sizes.entries()) {
    const label = document.createElement('label')
    const control = document.createElement('input')
    control.type = 'radio'
    control.name = 'tamanho'
    control.value = size
    control.checked = index === 0
    const text = document.createElement('span')
    text.textContent = size
    label.append(control, text)
    sizeChoices.append(label)
  }
  const count = productConfig.variants.length
  byId('variantCount').textContent = productConfig.variantSummary || (count === 1 ? '1 opção disponível' : count + ' opções disponíveis')
}
let selectedVariant = productConfig.variants[0]
let selectedSize = productConfig.sizes[0]
function updateSelectedModel() {
  byId('selectedModel').textContent = selectedVariant.label + ', ' + selectedSize
  byId('checkoutModelImage').src = selectedVariant.image
}
renderOptions()
updateSelectedModel()
const maxQuantity = Math.max(1, Math.floor(35000 / productConfig.priceCents))
let quantity = 1
let shippingTimerEnd = null
function renderShippingTimer() {
  if (shippingTimerEnd === null) return
  const shippingLabel = Number(form.elements.frete.value) === 0 ? 'Frete grátis' : 'Frete expresso'
  const seconds = Math.max(0, Math.ceil((shippingTimerEnd - Date.now()) / 1000))
  const time = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(part => String(part).padStart(2, '0')).join(':')
  byId('checkoutTimer').textContent = seconds ? 'Cupom expira em ' + time + ' | ' + shippingLabel : 'Exemplo: compre agora, o cupom será inválido caso feche esta aba | ' + shippingLabel
}
const shippingDateFormat = new Intl.DateTimeFormat('pt-BR', {weekday: 'short', day: 'numeric', month: 'short'})
function renderShippingEstimate() {
  const today = new Date()
  today.setHours(12, 0, 0, 0)
  const firstDay = Number(form.elements.frete.value) === 0 ? 6 : 3
  const dates = [firstDay, firstDay + 2].map(days => {
    const date = new Date(today)
    date.setDate(date.getDate() + days)
    return shippingDateFormat.format(date)
  })
  byId('checkoutShippingDescription').textContent = 'Receba entre ' + dates[0] + ' e ' + dates[1]
}
function updateSummary() {
  const {subtotal, discount, total} = calcularTotal(productConfig.priceCents, quantity, byId('coupon').value)
  const shipping = Number(form.elements.frete.value)
  const shippingDiscount = shipping === 0 ? 2494 : 0
  const shippingFee = shipping + shippingDiscount
  const coupon = byId('coupon').value
  byId('couponRule').textContent = coupon && !discount ? 'A compra ainda não atingiu o mínimo do cupom.' : ''
  byId('qty').value = quantity
  byId('less').disabled = quantity === 1
  byId('more').disabled = quantity >= maxQuantity
  byId('subtotal').textContent = money(quantity * productConfig.originalPriceCents)
  byId('productDiscount').textContent = '− ' + money(quantity * (productConfig.originalPriceCents - productConfig.priceCents))
  byId('shipping').textContent = money(shipping)
  byId('shippingFee').textContent = money(shippingFee)
  byId('shippingDiscountRow').hidden = !shippingDiscount
  byId('shippingDiscount').textContent = shippingDiscount ? '− ' + money(shippingDiscount) : ''
  renderShippingEstimate()
  byId('checkoutShippingPrice').textContent = shipping ? money(shipping) : 'Grátis'
  byId('checkoutCouponBadge').textContent = coupon ? (discount ? 'Cupom aplicado' : 'Mínimo não atingido') : (shipping ? 'Sem cupom' : 'Frete grátis')
  byId('discount').textContent = discount ? '− ' + money(discount) : money(0)
  byId('discountRow').hidden = !discount
  const savings = discount + shippingDiscount + quantity * (productConfig.originalPriceCents - productConfig.priceCents)
  byId('checkoutSavings').hidden = !savings
  byId('checkoutSavingsText').textContent = savings ? 'Você está economizando ' + money(savings) + ' nesse pedido.' : ''
  byId('total').textContent = money(total + shipping)
  orderTotalCents = total + shipping
  byId('footerTotal').textContent = byId('total').textContent
  byId('footerQuantity').textContent = quantity + (quantity === 1 ? ' item' : ' itens')
  renderShippingTimer()
  byId('confirmation').textContent = ''
}
function navigate(focus) {
  const checkout = location.hash === '#checkout'
  const addressPage = location.hash === '#endereco'
  if (checkout && shippingTimerEnd === null) shippingTimerEnd = Date.now() + 15 * 60 * 1000
  else if (!checkout && !addressPage) shippingTimerEnd = null
  byId('checkout').hidden = !checkout
  byId('addressPage').hidden = !addressPage
  byId('produto').hidden = checkout || addressPage
  document.body.classList.toggle('checkout-active', checkout || addressPage)
  document.querySelector('header [data-buy]').hidden = checkout || addressPage
  if (checkout) updateSummary()
  if (addressPage) restoreAddressForm()
  if (focus) {
    window.scrollTo(0, 0)
    if (checkout) byId('checkoutTitle').focus()
    else if (addressPage) byId('addressTitle').focus()
    else document.querySelector('.sticky [data-buy]').focus({preventScroll:true})
  }
}
let couponToastTimer
document.querySelectorAll('[data-coupon]').forEach(button => button.addEventListener('click', () => {
  byId('coupon').value = button.dataset.coupon
  const feedback = button.closest('#ofertas') ? 'offerStatus' : button.closest('#loja') ? 'storeCouponStatus' : 'couponStatus'
  byId(feedback).textContent = 'Cupom selecionado para o checkout.'
  byId('couponToast').textContent = 'Cupom resgatado'
  clearTimeout(couponToastTimer)
  couponToastTimer = setTimeout(() => { byId('couponToast').textContent = '' }, 2500)
  document.querySelectorAll('[data-coupon]').forEach(item => {
    const selected = item.dataset.coupon === button.dataset.coupon
    item.setAttribute('aria-pressed', String(selected))
    if (selected && item.matches('.ticket button, .store-ticket button') && !item.dataset.redeemed) {
      const label = item.getAttribute('aria-label')
      item.dataset.redeemed = 'true'
      item.textContent = 'Resgatado'
      item.setAttribute('aria-label', label ? label.replace(/^Resgatar /, 'Resgatado: ') + '. Selecionar para o checkout' : 'Cupom resgatado. Selecionar para o checkout')
    }
  })
}))
const modelSheet = byId('modelSheet')
let sheetQuantity = 1
function updateSheet() {
  modelSheet.querySelectorAll('input[name=cor]').forEach(input => { input.checked = input.value === selectedVariant.label })
  modelSheet.querySelectorAll('input[name=tamanho]').forEach(input => { input.checked = input.value === selectedSize })
  byId('sheetPrice').textContent = money(sheetQuantity * productConfig.priceCents)
  byId('sheetOriginalPrice').textContent = money(sheetQuantity * productConfig.originalPriceCents)
  byId('sheetQuantity').textContent = sheetQuantity
  byId('sheetLess').disabled = sheetQuantity <= 1
  byId('sheetMore').disabled = sheetQuantity >= maxQuantity
}
updateSheet()
document.querySelectorAll('[data-buy]').forEach(button => button.addEventListener('click', () => {
  sheetQuantity = quantity
  updateSheet()
  modelSheet.showModal()
}))
byId('closeSheet').addEventListener('click', () => modelSheet.close())
modelSheet.addEventListener('change', event => {
  if (event.target.name === 'cor') {
    selectedVariant = productConfig.variants.find(variant => variant.label === event.target.value)
    updateSelectedModel()
  }
  if (event.target.name === 'tamanho') {
    selectedSize = event.target.value
    updateSelectedModel()
  }
})
byId('sheetLess').addEventListener('click', () => { sheetQuantity -= 1; updateSheet() })
byId('sheetMore').addEventListener('click', () => { sheetQuantity += 1; updateSheet() })
byId('continueOrder').addEventListener('click', () => {
  quantity = sheetQuantity
  modelSheet.close()
  updateSummary()
  location.hash = 'checkout'
})
byId('back').addEventListener('click', () => { location.hash = 'produto' })
window.addEventListener('hashchange', () => navigate(['#checkout', '#produto', '#endereco'].includes(location.hash)))
byId('less').addEventListener('click', () => { quantity -= 1; updateSummary() })
byId('more').addEventListener('click', () => { quantity += 1; updateSummary() })
const addressForm = byId('addressForm')
const phoneInput = addressForm.elements.telefone
function formatPhone(digits) {
  if (!digits) return ''
  const area = '(' + digits.slice(0, 2) + (digits.length >= 2 ? ')' : '')
  const number = digits.slice(2)
  const split = digits.length > 10 ? 5 : 4
  return area + (number ? ' ' + number.slice(0, split) + (number.length > split ? '-' + number.slice(split) : '') : '')
}
function setupDigitMask(input, maxDigits, format, stripCountryCode = false) {
  input.addEventListener('beforeinput', event => {
    if (!['deleteContentBackward', 'deleteContentForward'].includes(event.inputType) || input.selectionStart !== input.selectionEnd) return
    const cursor = input.selectionStart
    const backwards = event.inputType === 'deleteContentBackward'
    let index = backwards ? cursor - 1 : cursor
    if (index < 0 || index >= input.value.length || /\d/.test(input.value[index])) return
    while (index >= 0 && index < input.value.length && !/\d/.test(input.value[index])) index += backwards ? -1 : 1
    if (index < 0 || index >= input.value.length) return
    event.preventDefault()
    input.setRangeText('', index, index + 1, 'start')
    input.dispatchEvent(new Event('input', {bubbles: true}))
  })
  input.addEventListener('input', () => {
    const raw = input.value
    let digits = raw.replace(/\D/g, '')
    let beforeCursor = raw.slice(0, input.selectionStart).replace(/\D/g, '').length
    if (stripCountryCode && digits.length > maxDigits && digits.startsWith('55')) {
      digits = digits.slice(2)
      beforeCursor = Math.max(0, beforeCursor - 2)
    }
    digits = digits.slice(0, maxDigits)
    const formatted = format(digits)
    input.value = formatted
    const target = Math.min(beforeCursor, digits.length)
    let position = 0
    let count = 0
    while (position < formatted.length && count < target) {
      if (/\d/.test(formatted[position])) count += 1
      position += 1
    }
    if (target === digits.length) position = formatted.length
    input.setSelectionRange(position, position)
  })
}
setupDigitMask(phoneInput, 11, formatPhone, true)
setupDigitMask(addressForm.elements.cep, 8, digits => digits.slice(0, 5) + (digits.length > 5 ? '-' + digits.slice(5) : ''))
setupDigitMask(addressForm.elements.cpf, 11, digits => [
  digits.slice(0, 3),
  digits.slice(3, 6),
  digits.slice(6, 9)
].filter(Boolean).join('.') + (digits.length > 9 ? '-' + digits.slice(9) : ''))
let savedAddress = null
function restoreAddressForm() {
  addressForm.reset()
  if (!savedAddress) return
  for (const [name, value] of Object.entries(savedAddress)) {
    if (name === 'padrao') addressForm.elements.padrao.checked = value
    else addressForm.elements[name].value = value
  }
}
function updateAddressSummary() {
  const hasAddress = Boolean(savedAddress)
  byId('checkoutAddress').classList.toggle('has-address', hasAddress)
  byId('checkoutAddressName').textContent = hasAddress ? savedAddress.nome.trim() : 'Endereço de envio'
  byId('checkoutAddressText').textContent = hasAddress ? [savedAddress.rua.trim(), savedAddress.numero.trim(), savedAddress.bairro.trim(), savedAddress.cidade.trim(), savedAddress.uf, savedAddress.cep.trim(), savedAddress.padrao ? 'Padrão' : ''].filter(Boolean).join(', ') : ''
  byId('checkoutAddressText').hidden = !hasAddress
  byId('checkoutAddressAdd').hidden = hasAddress
  byId('checkoutAddressChevron').hidden = !hasAddress
}
byId('openAddress').addEventListener('click', () => {
  byId('addressMessage').textContent = ''
  location.hash = 'endereco'
})
byId('addressBack').addEventListener('click', () => { location.hash = 'checkout' })
addressForm.addEventListener('submit', event => {
  event.preventDefault()
  savedAddress = Object.fromEntries(new FormData(addressForm))
  savedAddress.padrao = addressForm.elements.padrao.checked
  updateAddressSummary()
  byId('addressMessage').textContent = ''
  location.hash = 'checkout'
})
form.addEventListener('change', updateSummary)
let pixAttempt = null
form.addEventListener('submit', async event => {
  event.preventDefault()
  if (!savedAddress) {
    byId('addressMessage').textContent = 'Adicione um endereço para continuar.'
    location.hash = 'endereco'
    return
  }
  const submit = form.querySelector('button[type="submit"]')
  const expectedTotal = orderTotalCents
  submit.disabled = true
  byId('confirmation').textContent = 'Gerando pagamento Pix...'
  try {
    const request = {quantity, coupon: byId('coupon').value, customer: savedAddress, utm: window.getUtmTracking()}
    const requestBody = JSON.stringify(request)
    if (!pixAttempt || pixAttempt.body !== requestBody) pixAttempt = {body: requestBody, id: crypto.randomUUID()}
    const response = await fetch('/api/pix', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({...request, requestId: pixAttempt.id})
    })
    const result = await response.json()
    if (!response.ok) throw new Error(result.error || 'Não foi possível gerar o Pix.')
    if (result.amount !== expectedTotal) throw new Error('O valor recebido não corresponde ao total do pedido. Consulte o painel antes de tentar novamente.')
    result.createdAt = Date.now()
    sessionStorage.setItem('pixPayment', JSON.stringify(result))
    location.href = 'pix/index.html'
  } catch (error) {
    byId('confirmation').textContent = (error.message || 'Não foi possível gerar o Pix.') + ' Consulte o painel Horizon antes de tentar novamente.'
    submit.disabled = false
  }
})
'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ').forEach(uf => {
  addressForm.elements.uf.add(new Option(uf, uf))
})
updateAddressSummary()
document.querySelectorAll('[data-expand]').forEach(button => button.addEventListener('click', () => {
  const open = byId(button.dataset.expand).classList.toggle('open')
  button.setAttribute('aria-expanded', String(open))
  button.textContent = open ? 'Ver menos' : 'Ver mais'
}))
const opensBuySheet = location.hash === '#comprar'
if (opensBuySheet) history.replaceState(null, '', '#produto')
navigate(false)
if (opensBuySheet) document.querySelector('.sticky [data-buy]').click()


const mediaDialog = byId('mediaDialog')
const mediaPlayer = byId('mediaPlayer')
function openMedia({title, poster, src, previewOnly}) {
  byId('mediaTitle').textContent = title
  byId('mediaPoster').src = poster
  byId('mediaPoster').alt = title
  byId('mediaPoster').hidden = Boolean(src)
  mediaPlayer.hidden = !src
  if (src) mediaPlayer.src = src
  byId('mediaMessage').textContent = previewOnly ? 'Foto visível na gravação.' : src ? '' : 'Prévia da gravação. O vídeo original ainda não foi anexado.'
  mediaDialog.showModal()
}
document.querySelectorAll('[data-creator]').forEach(button => button.addEventListener('click', () => {
  const key = button.dataset.creator
  openMedia(key === 'produto' ? productVideo : creatorVideos[Number(key)])
}))
byId('closeMedia').addEventListener('click', () => mediaDialog.close())
mediaDialog.addEventListener('close', () => {
  if (mediaPlayer.hasAttribute('src')) {
    mediaPlayer.pause()
    mediaPlayer.removeAttribute('src')
    mediaPlayer.load()
  }
})
const tabs = Array.from(document.querySelectorAll('#produto > .tabs a'))
const tabSections = tabs.map(tab => ({tab, section: document.getElementById(tab.hash.slice(1))}))
let tabNavigationTimer = null
let navigatingTab = false
tabSections.forEach(({tab, section}) => {
  if (!section) {
    console.warn('Seção da aba não encontrada:', tab.hash)
    return
  }
  tab.addEventListener('click', event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    selectTab(tab)
    navigatingTab = true
    finishTabNavigationAfterScroll()
  })
})
function selectTab(selected) {
  tabs.forEach(tab => {
    if (tab === selected) tab.setAttribute('aria-current', 'location')
    else tab.removeAttribute('aria-current')
  })
}
function updateTabs() {
  const validTabs = tabSections.filter(({section}) => section)
  let current = validTabs[0]
  const threshold = document.querySelector('#produto > .tabs').getBoundingClientRect().bottom + 8
  validTabs.forEach(entry => {
    if (entry.section.getBoundingClientRect().top <= threshold) current = entry
  })
  const last = validTabs[validTabs.length - 1]
  if (last && window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1 &&
      last.section.getBoundingClientRect().top < window.innerHeight) current = last
  if (current) selectTab(current.tab)
}
function finishTabNavigationAfterScroll() {
  clearTimeout(tabNavigationTimer)
  tabNavigationTimer = setTimeout(() => {
    navigatingTab = false
    updateTabs()
  }, 200)
}
window.addEventListener('scroll', () => {
  if (navigatingTab) finishTabNavigationAfterScroll()
  else updateTabs()
}, {passive:true})
updateTabs()
const clocks = document.querySelectorAll('[data-clock]')
const demoEnd = Date.now() + (6 * 3600 + 36 * 60 + 19) * 1000
function renderCountdown() {
  const seconds = Math.max(0, Math.floor((demoEnd - Date.now()) / 1000))
  const time = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(part => String(part).padStart(2, '0')).join(':')
  clocks.forEach(clock => { clock.textContent = time })
  renderShippingTimer()
  renderShippingEstimate()
}
renderCountdown()
setInterval(renderCountdown, 1000)
const buyTimerEnd = Date.now() + 20 * 60 * 1000
function renderBuyTimer() {
  const seconds = Math.max(0, Math.ceil((buyTimerEnd - Date.now()) / 1000))
  byId('buyTimer').textContent = String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0')
}
renderBuyTimer()
setInterval(renderBuyTimer, 1000)

galleryFrame.addEventListener('dragstart', event => event.preventDefault())
galleryFrame.addEventListener('pointerdown', event => {
  if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0) || photos.length < 2) return
  if (pendingPhoto !== null) showPhoto(pendingPhoto)
  else resetGalleryMotion()
  galleryDrag = {id: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, direction: 0}
  galleryFrame.setPointerCapture(event.pointerId)
})
galleryFrame.addEventListener('pointermove', event => {
  if (!galleryDrag || event.pointerId !== galleryDrag.id) return
  const dx = event.clientX - galleryDrag.x
  const dy = event.clientY - galleryDrag.y
  if (!galleryDrag.direction && (Math.abs(dx) < 8 || Math.abs(dx) <= Math.abs(dy) * 1.4)) return
  const direction = dx < 0 ? 1 : -1
  if (direction !== galleryDrag.direction) {
    const photo = photos[(activePhoto + direction + photos.length) % photos.length]
    const previewImage = previewSlide.lastElementChild
    const previewPlaceholder = previewSlide.firstElementChild
    previewImage.hidden = !photo.src
    previewPlaceholder.hidden = Boolean(photo.src)
    if (photo.src) previewImage.src = photo.src
    previewSlide.hidden = false
    galleryDrag.direction = direction
  }
  const width = galleryFrame.clientWidth
  galleryDrag.dx = Math.max(-width, Math.min(width, dx))
  gallerySlide.style.transform = `translateX(${galleryDrag.dx}px)`
  previewSlide.style.transform = `translateX(${galleryDrag.dx + direction * width}px)`
})
function finishGalleryDrag(event, cancelled) {
  if (!galleryDrag || event.pointerId !== galleryDrag.id) return
  const {dx, direction} = galleryDrag
  galleryDrag = null
  if (!direction) return
  const changePhoto = !cancelled && Math.abs(dx) >= 45
  const width = galleryFrame.clientWidth
  if (changePhoto) pendingPhoto = activePhoto + direction
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    if (changePhoto) showPhoto(pendingPhoto)
    else resetGalleryMotion()
    return
  }
  gallerySlide.classList.add('is-settling')
  previewSlide.classList.add('is-settling')
  gallerySlide.style.transform = `translateX(${changePhoto ? -direction * width : 0}px)`
  previewSlide.style.transform = `translateX(${changePhoto ? 0 : direction * width}px)`
  galleryTimer = setTimeout(() => {
    if (changePhoto) showPhoto(pendingPhoto)
    else resetGalleryMotion()
  }, 220)
}
galleryFrame.addEventListener('pointerup', event => finishGalleryDrag(event, false))
galleryFrame.addEventListener('pointercancel', event => finishGalleryDrag(event, true))
galleryFrame.addEventListener('lostpointercapture', event => finishGalleryDrag(event, true))



const bookmark = byId('bookmarkProduct')
const bookmarkKey = 'produto-salvo:' + productConfig.id
function showBookmark(saved) {
  bookmark.setAttribute('aria-pressed', String(saved))
  bookmark.setAttribute('aria-label', saved ? 'Remover dos salvos' : 'Salvar produto')
}
try { showBookmark(localStorage.getItem(bookmarkKey) === 'true') } catch {}
bookmark.addEventListener('click', () => {
  const saved = bookmark.getAttribute('aria-pressed') !== 'true'
  showBookmark(saved)
  try { localStorage.setItem(bookmarkKey, String(saved)) } catch {}
})
const headerMenu = byId('headerMenu')
headerMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  if (headerMenu.matches(':popover-open')) headerMenu.hidePopover()
}))


