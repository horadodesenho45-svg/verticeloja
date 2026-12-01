const byId = id => document.getElementById(id)
const icon = (name, cls = '') => '<svg class="'+cls+'" aria-hidden="true"><use href="#shop-icon-'+name+'"/></svg>'
const liked = new Set()
let rating = null
let withMedia = false
let followup = false
let order = 'reference'
let expanded = true
let gallery = null

byId('shopIcons').querySelector('defs').insertAdjacentHTML('beforeend',
  '<symbol id="shop-icon-like" viewBox="0 0 24 24"><path d="M7.5 21H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1h3.5zm0-9.7L12 4c.45-.8 1.1-1 1.7-.7 1.3.6 1.5 2.45 1.15 3.65l-.8 3.05h4.85c1.45 0 2.3 1.15 2 2.6l-1.45 6.3a2.7 2.7 0 0 1-2.6 2.1H7.5z"/></symbol>')

function renderReview(review) {
  const stars = icon('star','star').repeat(review.stars)
  const photos = Array.from({length:review.photos},(_,i) => {
    const video = i===0 && review.firstVideo
    return '<button type="button" class="photo" data-photo="'+i+'" data-review="'+review.id+'" aria-label="'+(video?'Abrir prévia do vídeo':'Ampliar foto '+(i+1))+' da avaliação '+review.id+'"><img src="images/'+review.id+'-'+(i+1)+'.jpg" alt="">'+(video?'<span class="media-badge" aria-hidden="true">▶</span>':'')+'</button>'
  }).join('')
  return '<article class="review"><div class="author">'+icon('avatar','avatar')+'<div><p>'+review.author+'</p><div class="review-rating"><span role="img" aria-label="'+review.stars+' estrelas">'+stars+'</span><span class="review-variant">· '+review.variant+'</span></div></div></div>'+
    '<p class="review-text">'+review.text+'</p>'+
    (review.details ? '<p class="review-details">'+review.details.join('<br>')+'</p>' : '')+
    '<div class="photos">'+photos+'</div><div class="review-foot"><time>'+review.date+'</time>'+
    '<button type="button" aria-label="Marcar avaliação '+review.id+' como útil" aria-pressed="'+liked.has(review.id)+'" data-like="'+review.id+'">'+icon('like')+' <span>'+(review.likes+(liked.has(review.id)?1:0))+'</span></button></div></article>'
}

function render() {
  const filtered = reviews.filter(review => (!rating || review.stars===rating) && (!withMedia || review.photos) && (!followup || review.followup))
  if(order==='helpful') filtered.sort((a,b)=>b.likes-a.likes)
  if(order==='recent') {
    const key = value => {const [day,month]=value.split('/').map(Number);return month*32+day}
    filtered.sort((a,b)=>key(b.date)-key(a.date))
  }
  byId('reviews').innerHTML = filtered.length ? filtered.map(renderReview).join('') : '<p class="empty">Nenhuma avaliação desta amostra corresponde ao filtro.</p>'
}

function setExpanded(next) {
  expanded = next
  document.querySelector('.filters').classList.toggle('collapsed',!expanded)
  byId('expand').setAttribute('aria-expanded',String(expanded))
}

function showDialog(title,markup) {
  byId('dialogTitle').textContent=title
  byId('dialogBody').innerHTML=markup
  if(!byId('dialog').open) byId('dialog').showModal()
}

function showGallery(review,index) {
  gallery={review,index}
  const video=index===0&&review.firstVideo
  const image='<img src="images/'+review.id+'-'+(index+1)+'.jpg" alt="Foto '+(index+1)+' da avaliação de '+review.author+'">'
  const media=video&&review.videoSrc?'<video controls playsinline style="width:100%" src="'+review.videoSrc+'"></video>':image
  showDialog('Fotos e vídeos da avaliação',media+
    (video&&!review.videoSrc?'<p class="source-note">Prévia visível na gravação. O vídeo original pode ser incluído em js/dados.js.</p>':'')+
    '<div class="gallery-controls"><button type="button" data-gallery="-1" aria-label="Imagem anterior">‹</button><span>'+(index+1)+' / '+review.photos+'</span><button type="button" data-gallery="1" aria-label="Próxima imagem">›</button></div>')
}

function moveGallery(delta) {
  if(!gallery) return
  const {review,index}=gallery
  showGallery(review,(index+delta+review.photos)%review.photos)
}

byId('expand').addEventListener('click',()=>setExpanded(!expanded))
let wasScrolled=false
window.addEventListener('scroll',()=>{
  const scrolled=window.scrollY>100
  if(scrolled!==wasScrolled) { wasScrolled=scrolled;setExpanded(!scrolled) }
  byId('scrollTop').hidden=window.scrollY<420
},{passive:true})
function toTop() { window.scrollTo({top:0,behavior:'smooth'}) }
byId('back').addEventListener('click',()=>{location.href='../index.html#avaliacoes'})
const offerEnd=Date.now()+15*60*1000
function tickOffer(){
  const left=Math.max(0,Math.ceil((offerEnd-Date.now())/1000))
  byId('offerTimer').textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0')
}
tickOffer()
setInterval(tickOffer,1000)
byId('buy').addEventListener('click',()=>{location.href='../index.html#comprar'})
byId('scrollTop').addEventListener('click',toTop)
byId('close').addEventListener('click',()=>byId('dialog').close())
byId('dialog').addEventListener('close',()=>{gallery=null;byId('dialogBody').replaceChildren()})
byId('dialog').addEventListener('keydown',event=>{
  if(!gallery || !['ArrowLeft','ArrowRight'].includes(event.key)) return
  event.preventDefault()
  moveGallery(event.key==='ArrowLeft'?-1:1)
})
document.addEventListener('click',event=>{
  const button=event.target.closest('button')
  if(!button) return
  const {filter,photo,review,like,menu,more,order:sort,gallery:delta,action}=button.dataset
  if(filter) {
    if(filter==='media') withMedia=!withMedia
    else if(filter==='followup') followup=!followup
    else rating=rating===Number(filter)?null:Number(filter)
    document.querySelectorAll('[data-filter]').forEach(chip=>{
      const value=chip.dataset.filter
      chip.setAttribute('aria-pressed',String(value==='media'?withMedia:value==='followup'?followup:Number(value)===rating))
    })
    render()
  }
  if(photo!==undefined) showGallery(reviews.find(item=>item.id===Number(review)),Number(photo))
  if(delta) moveGallery(Number(delta))
  if(like) {
    const id=Number(like)
    if(liked.has(id)) liked.delete(id)
    else liked.add(id)
    button.setAttribute('aria-pressed',String(liked.has(id)))
    button.querySelector('span').textContent=reviews.find(item=>item.id===id).likes+(liked.has(id)?1:0)
  }
  if(menu) showDialog('Opções da avaliação','<p>Avaliação '+menu+' da amostra reproduzida.</p>')
  if(more) showDialog('Avaliação','<p>'+reviews.find(item=>item.id===Number(more)).text+'</p><p class="source-note">Esse é o trecho que ficou visível no vídeo.</p>')
  if(sort) {
    order=sort
    byId('sort').textContent=sort==='helpful'?'Mais úteis':sort==='reference'?'Ordem da gravação':'Mais recentes'
    byId('dialog').close()
    render()
  }
  if(action) showDialog(action,'<p>Atalho demonstrativo da tela de avaliações.</p>')
})
render()
