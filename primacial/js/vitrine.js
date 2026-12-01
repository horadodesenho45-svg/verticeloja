const byId = id => document.getElementById(id)
const money = cents => new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(cents/100)
const tabs = [...document.querySelectorAll('[data-tab]')]
const flashProducts = catalog.filter(item => item.progress)
const cart = new Map()
let selectedTab = 'produtos'
let sort = 'featured'
let category = ''
let grid = false
let toastTimer

function icon(name) {
  return '<svg aria-hidden="true"><use href="#shop-icon-' + name + '"/></svg>'
}

function tagsFor(item) {
  return item.tags.filter(tag => tag !== 'Black Friday').map(tag => {
    const type = tag === 'Frete grátis' ? 'shipping-tag' : tag === 'Oferta Relâmpago' ? 'flash-tag' : ''
    return '<span class="tag '+type+'">'+tag+'</span>'
  }).join('')
}

function card(item, flash = false) {
  const friday = item.tags.includes('Black Friday') ? '<span class="tag black">Black Friday</span> ' : ''
  const sales = item.sales ? (item.sales / 1000).toLocaleString('pt-BR', {maximumFractionDigits:1}) + ' mil vendidos online' : ''
  const rating = item.score ? '<span class="star">★</span> '+item.score+' · ' : ''
  const progress = flash && item.progress ? '<div class="progress"><span style="width:'+item.progress+'%">'+item.progress+'% vendido(s)</span></div>' : ''
  return '<article class="product-card"><button type="button" class="product-media" data-detail="'+item.id+'" aria-label="Detalhes de '+item.name+'"><img src="images/'+item.id+'.jpg" alt=""></button>'+
    '<div class="product-info"><button type="button" class="product-title" data-detail="'+item.id+'">'+friday+item.name+'</button><div class="tags">'+tagsFor(item)+'</div>'+
    (progress || '<div class="rating">'+rating+sales+'</div>')+
    '<div class="buy-row"><div class="price">'+money(item.price)+'<s class="reference-price">'+money(item.old)+'</s></div>'+
    '<div class="buy-group"><button type="button" class="put-cart" data-add="'+item.id+'" aria-label="Adicionar '+item.name+' ao carrinho">'+icon('cart-add')+'</button>'+
    '<button type="button" class="buy" data-buy="'+item.id+'">Comprar</button></div></div></div></article>'
}

function loadCatalog() {
  const term = byId('searchInput').value.trim().toLocaleLowerCase('pt-BR')
  const items = catalog.filter(item => (!category || category === item.category) && item.name.toLocaleLowerCase('pt-BR').includes(term))
  if (sort === 'sales') items.sort((a,b) => (b.sales || 0) - (a.sales || 0))
  if (sort === 'latest') items.reverse()
  byId('catalog').innerHTML = items.map(item => card(item)).join('')
  byId('catalog').classList.toggle('grid',grid)
  byId('noResults').hidden = Boolean(items.length)
  byId('categoryFilter').hidden = !category
  byId('categoryFilter').textContent = category
}

function showTab(tab, goTop = true) {
  selectedTab = tab
  for (const button of tabs) {
    const active = button.dataset.tab === tab
    button.setAttribute('aria-current',String(active))
    byId(button.dataset.tab).hidden = !active
  }
  if (goTop) window.scrollTo(0,0)
}

function flashToast(message) {
  clearTimeout(toastTimer)
  byId('toast').textContent = message
  byId('toast').hidden = false
  toastTimer = setTimeout(() => { byId('toast').hidden = true },2200)
}

function openDialog(title, contents) {
  byId('dialogTitle').textContent = title
  byId('dialogBody').innerHTML = contents
  if (!byId('dialog').open) byId('dialog').showModal()
}

function renderCartCount() {
  const count = [...cart.values()].reduce((total,value) => total+value,0)
  byId('cartCount').textContent = count
  byId('cartCount').hidden = !count
}

function addProduct(id) {
  cart.set(id,(cart.get(id) || 0)+1)
  renderCartCount()
}

function showCart() {
  let total = 0
  const rows = [...cart].map(([id,count]) => {
    const item = catalog.find(entry => entry.id === id)
    total += item.price * count
    return '<div class="cart-line"><span>'+item.name+'</span><strong>× '+count+'</strong><button type="button" data-remove="'+id+'">Remover</button></div>'
  }).join('')
  openDialog('Carrinho demonstrativo',rows ? rows+'<p class="cart-total">Total '+money(total)+'</p>' : '<p>Seu carrinho está vazio.</p>')
}

function showProduct(item) {
  openDialog('Detalhes do produto','<div class="dialog-product"><img src="images/'+item.id+'.jpg" alt=""><div><strong>'+item.name+
    '</strong><p class="price">'+money(item.price)+'</p></div></div><button type="button" class="pink dialog-action" data-add="'+item.id+'">Adicionar ao carrinho</button>')
}

function toggleButton(button, activeLabel, inactiveLabel) {
  const next = button.getAttribute('aria-pressed') !== 'true'
  button.setAttribute('aria-pressed',String(next))
  button.textContent = next ? activeLabel : inactiveLabel
}

tabs.forEach(button => button.addEventListener('click',() => {
  if (button.dataset.tab === 'produtos') {
    category = ''
    loadCatalog()
  }
  showTab(button.dataset.tab)
}))
document.querySelectorAll('[data-sort]').forEach(button => button.addEventListener('click',() => {
  sort = button.dataset.sort
  document.querySelectorAll('[data-sort]').forEach(option => option.setAttribute('aria-pressed',String(option === button)))
  loadCatalog()
}))
byId('layout').addEventListener('click',() => {
  grid = !grid
  byId('layout').setAttribute('aria-pressed',String(grid))
  loadCatalog()
})
byId('back').addEventListener('click',() => { location.href = '../index.html' })
byId('search').addEventListener('click',() => {
  category = ''
  showTab('produtos')
  loadCatalog()
  byId('searchRow').hidden = false
  byId('searchInput').focus()
})
byId('searchInput').addEventListener('input',loadCatalog)
byId('clearSearch').addEventListener('click',() => { byId('searchInput').value = '';loadCatalog();byId('searchRow').hidden = true })
byId('follow').addEventListener('click',event => toggleButton(event.currentTarget,'Seguindo','Seguir'))
byId('reminder').addEventListener('click',event => toggleButton(event.currentTarget,'Lembrete ativado','Lembrar-me'))
byId('eventLink').addEventListener('click',() => { showTab('inicio');byId('reminder').focus() })
byId('official').addEventListener('click',() => openDialog('Sobre a loja','<p>Primacial. Vitrine demonstrativa montada a partir da gravação enviada.</p>'))
byId('closeDialog').addEventListener('click',() => byId('dialog').close())
byId('moreProducts').addEventListener('click',() => showTab('produtos'))

document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-buy],[data-detail],[data-remove],[data-category],[data-coupon]')
  if (!trigger) return
  const {buy,detail,remove,category:group,coupon} = trigger.dataset
  if (buy || detail) showProduct(catalog.find(item => item.id === (buy || detail)))
  if (remove) {
    const count = cart.get(remove)
    if (count === 1) cart.delete(remove)
    else cart.set(remove,count-1)
    renderCartCount()
    showCart()
  }
  if (group) { category = group;byId('searchInput').value = '';showTab('produtos');loadCatalog() }
  if (coupon && trigger.getAttribute('aria-pressed') !== 'true') {
    trigger.setAttribute('aria-pressed','true')
    trigger.querySelector('.coupon-state').textContent = 'Resgatado'
    flashToast('Cupom selecionado na demonstração')
  }
})

const categories = [...new Set(catalog.map(item => item.category))]
const categoryButtons = categories.map(group => '<button type="button" data-category="'+group+'">'+group+'</button>').join('')
byId('categoryList').innerHTML = categoryButtons
byId('homeCategories').innerHTML = categoryButtons
byId('flashList').innerHTML = flashProducts.map(item => card(item,true)).join('')
showTab('produtos',false)
loadCatalog()
window.addEventListener('scroll',() => {
  byId('masthead').classList.toggle('is-scrolled',window.scrollY > byId('hero').offsetHeight-20)
},{passive:true})
