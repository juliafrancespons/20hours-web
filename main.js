// Scroll reveals
const obs = new IntersectionObserver(entries=>{
  entries.forEach(e=>{if(e.isIntersecting) e.target.classList.add('on')})
},{threshold:0.1,rootMargin:'0px 0px -40px 0px'})
document.querySelectorAll('.rv,.rv-l,.rv-r,.rv-sc').forEach(el=>obs.observe(el))

// Hero title: 3 líneas entran una a una
window.addEventListener('DOMContentLoaded',()=>{
  const spans = document.querySelectorAll('.hero-h .wt')
  setTimeout(()=>{
    spans.forEach(s=>s.classList.add('on'))
  }, 150)
  setTimeout(()=>{
    document.getElementById('hero-tag').classList.add('on')
  }, 60)
  document.querySelectorAll('.hero-bottom .rv,.hero-bottom .rv-l,.hero-bottom .rv-r').forEach(el=>{
    setTimeout(()=>el.classList.add('on'), 1000)
  })
})


// Hero: las palabras se encienden a la vez que los focos del vídeo
;(function(){
  const v=document.querySelector('.hero-video')
  const words=[...document.querySelectorAll('.hero-foot span')]
  if(!words.length) return
  const T=[0.62,1.33,2.1], LOOP=3.083
  const t0=(window.HT0=window.HT0||performance.now())
  function tick(){
    let t=(v&&!v.paused&&v.readyState>1)?v.currentTime:((performance.now()-t0)/1000)%LOOP
    words.forEach((w,i)=>w.classList.toggle('on',t>=T[i]))
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
})()

// Roles: destaca uno a uno
const roleLines = document.querySelectorAll('.role-line')
const rolesSection = document.querySelector('.roles-words')
let roleInterval = null
function startRoles(){
  if(roleInterval) return
  let idx = 0
  roleLines.forEach(r=>r.classList.remove('active'))
  roleLines[0].classList.add('active')
  roleInterval = setInterval(()=>{
    roleLines.forEach(r=>r.classList.remove('active'))
    idx = (idx+1)%roleLines.length
    roleLines[idx].classList.add('active')
  }, 950)
}
function stopRoles(){clearInterval(roleInterval);roleInterval=null}
const roleObs = new IntersectionObserver(entries=>{
  entries.forEach(e=>{ if(e.isIntersecting) startRoles(); else stopRoles() })
},{threshold:0.3})
if(rolesSection) roleObs.observe(rolesSection)

// Móvil: en vez del vídeo (iOS lo bloquea a menudo) se dibujan sus fotogramas en un canvas, sincronizados con las palabras de abajo.
;(function(){
  if(!window.matchMedia('(max-width:600px)').matches) return
  const v=document.querySelector('.hero-video'); if(!v) return
  const FR=Array.from({length:74},(_,i)=>'/assets/frames/f'+String(i+1).padStart(3,'0')+'.jpg')
  const FPS=24, LOOP=3.083
  const c=document.createElement('canvas'); c.className='hero-video hero-canvas'; c.width=440; c.height=900; c.setAttribute('aria-hidden','true')
  v.parentNode.replaceChild(c,v)
  const g=c.getContext('2d'); const imgs=FR.map(u=>{const i=new Image(); i.src=u; return i})
  // Cámara fija: encuadre centrado entre el primer y el segundo foco.
  const KEY=[[0,290],[3.083,290]]
  const ease=x=>x*x*(3-2*x)
  function cx(t){ for(let k=0;k<KEY.length-1;k++){ const a=KEY[k],b=KEY[k+1]; if(t>=a[0]&&t<=b[0]) return a[1]+(b[1]-a[1])*ease((t-a[0])/(b[0]-a[0]||1)) } return KEY[0][1] }
  const SW=220, SH=450
  let last=-1
  function draw(){
    const t=((performance.now()-window.HT0)/1000)%LOOP
    const k=Math.min(FR.length-1,Math.floor(t*FPS))
    const x=Math.max(0,Math.min(800-SW,cx(t)-SW/2))
    if(imgs[k].complete && imgs[k].naturalWidth){ g.drawImage(imgs[k],x,0,SW,SH,0,0,440,900) }
    requestAnimationFrame(draw)
  }
  requestAnimationFrame(draw)
})()

// Textos legales en ventana
;(function(){
  const modal=document.getElementById('legal-modal'); if(!modal) return
  const title=document.getElementById('legal-title'), body=document.getElementById('legal-body')
  let lastFocus=null
  function open(id,push){
    const t=document.getElementById('legal-'+id); if(!t) return
    lastFocus=document.activeElement
    title.textContent=t.getAttribute('data-title'); body.innerHTML=t.innerHTML
    modal.hidden=false; document.documentElement.style.overflow='hidden'; modal.scrollTop=0
    modal.querySelector('.legal-panel').scrollTop=0
    modal.querySelector('.legal-close').focus()
    if(push!==false) history.replaceState(null,'','#'+id)
  }
  function close(){
    modal.hidden=true; document.documentElement.style.overflow=''
    if(['aviso-legal','privacidad','cookies'].includes(location.hash.slice(1))) history.replaceState(null,'',location.pathname+location.search)
    if(lastFocus&&lastFocus.focus) lastFocus.focus()
  }
  document.querySelectorAll('[data-legal]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault(); open(a.getAttribute('data-legal'))}))
  modal.querySelector('.legal-close').addEventListener('click',close)
  modal.addEventListener('click',e=>{ if(e.target===modal) close() })
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!modal.hidden) close() })
  const h=location.hash.slice(1); if(['aviso-legal','privacidad','cookies'].includes(h)) open(h,false)
})()

// Calendario: se carga solo, al acercarse a la sección de reserva
;(function(){
  const card=document.getElementById('cal-card')
  if(!card) return
  let done=false
  function fallback(){
    const ph=document.getElementById('cal-ph')
    if(!ph||ph.querySelector('.cal-alt')) return
    const a=document.createElement('a')
    a.className='hero-btn cal-alt';a.href=card.dataset.calendly;a.target='_blank';a.rel='noopener'
    a.textContent='Reservar en Calendly'
    ph.insertBefore(a,ph.querySelector('.cal-ph-n'))
    card.classList.remove('loaded')
  }
  function load(){
    if(done) return; done=true
    if(!card.dataset.calendly) return
    const url=card.dataset.calendly+'?hide_gdpr_banner=1&background_color=ffffff&text_color=2b3557&primary_color=cc6119'
    const box=document.createElement('div')
    box.className='cal-frame'
    card.appendChild(box)
    const css=document.createElement('link')
    css.rel='stylesheet';css.href='https://assets.calendly.com/assets/external/widget.css'
    document.head.appendChild(css)
    const s=document.createElement('script')
    s.src='https://assets.calendly.com/assets/external/widget.js'
    s.async=true
    s.onload=()=>{
      window.Calendly.initInlineWidget({url:url,parentElement:box})
      card.classList.add('loaded')
      const ph=document.getElementById('cal-ph');if(ph)ph.remove()
    }
    s.onerror=()=>{box.remove();fallback()}
    // si en 10 s no hay calendario (bloqueador, red), enlace directo
    setTimeout(()=>{if(!box.querySelector('iframe')) fallback()},10000)
    document.body.appendChild(s)
  }
  // se carga nada más abrir la página, para que esté listo al llegar
  if(document.readyState==='complete') setTimeout(load,300); else window.addEventListener('load',()=>setTimeout(load,300))
})()
