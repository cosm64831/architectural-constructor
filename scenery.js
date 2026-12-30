// Use native CSS timelines, including for the editor's landscape pseudo-element.
;(() => {
  const root = document.documentElement
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const pref = 'architectural-designer.wallpaper'
  const frame = window.frameElement
  const drawer = document.getElementById('glassDrawer')
  const toggle = document.createElement('button')
  toggle.type = 'button'
  toggle.id = 'wallpaperSwitch'
  toggle.setAttribute('role','switch')
  drawer?.append(toggle)
  const style = document.createElement('style')
  style.textContent = `
    #glassDrawer #wallpaperSwitch{justify-content:space-between;gap:8px;font-size:15px}
    #wallpaperSwitch::after{content:"";flex:none;width:37px;height:22px;border-radius:22px;
      background:radial-gradient(circle at 11px 50%,white 8px,transparent 9px),#ffffff38}
    #wallpaperSwitch[aria-checked=true]::after{
      background:radial-gradient(circle at 26px 50%,white 8px,transparent 9px),#36865f}
    #theory{overflow:clip}
    html.wallpaper #pages #intro img{transform-origin:center;animation:facadePan 32s linear infinite}
    html.wallpaper #pages #garden.loaded,html.wallpaper #pages .foliage{animation:gardenPan 24s linear infinite;scale:1.05;transform-origin:center}
    html.wallpaper #pages .canopy{animation:gardenPan 24s linear infinite,canopy 7s linear infinite}
    html.wallpaper #pages .shrubs{animation:gardenPan 24s linear infinite,shrubs 5.8s linear infinite}
    html.wallpaper body.landscape::before{animation:ridgePan 38s linear infinite}
    .valley-mist{position:fixed;inset:0;z-index:-1;pointer-events:none;opacity:0}
    html.wallpaper .near-mist{animation:nearMist 27s linear infinite}
    html.wallpaper .far-mist{animation:farMist 34s linear infinite}
    html.wallpaper #pages .screen:not(.active) :is(img,.foliage),
    html.wallpaper.sleeping body::before,html.wallpaper.sleeping .valley-mist,
    html.wallpaper.sleeping #pages :is(img,.foliage){animation-play-state:paused!important}
  `
  // Sample periodic curves once. Copy the first pose exactly at the seam.
  const {sin,cos,PI} = Math
  function cycle(name, pose) {
    const keys = Array.from({length:81}, (_,i) =>
      i*1.25+'%{'+pose((i%80)*PI/40)+'}')
    style.textContent += '@keyframes '+name+'{'+keys.join('')+'}'
  }
  const pan = (x,y,z,r=0) =>
    `transform:translate3d(${x.toFixed(5)}%,${y.toFixed(5)}%,0) scale(${z.toFixed(5)}) rotate(${r.toFixed(5)}deg)`
  const garden = document.getElementById('garden')
  if (garden) {
    cycle('facadePan',t=>pan(4.25*sin(t),1.85*cos(t),1.112-.022*cos(t)))
    cycle('gardenPan',t=>'translate:'+(1.55*sin(t)).toFixed(5)+'% '+(.85*cos(t)).toFixed(5)+'%')
    // Use the same center and base path for every layer, with local movement
    // only on the soft masks covering the leaves.
    for (const [name,sign] of [['canopy',1],['shrubs',-1]]) {
      cycle(name,t=>pan(sign*.26*sin(t),.16*sin(2*t),1,sign*(.54*sin(t)+.13*sin(3*t))))
    }
  } else {
    document.body.classList.add('landscape')
    cycle('ridgePan',t=>pan(-3.4*sin(t),1.5*cos(t),1.095+.015*sin(t)))
    for (const [index,name] of ['near','far'].entries()) {
      const fog = document.createElement('div')
      fog.setAttribute('aria-hidden','true')
      fog.className = 'valley-mist '+name+'-mist'
      fog.style.background = index
        ? 'radial-gradient(ellipse 30% 6% at 58% 67%,#bcdeef66,transparent),radial-gradient(ellipse 37% 9% at 86% 52%,#a5cddc52,transparent)'
        : 'radial-gradient(ellipse 23% 5% at 32% 42%,#bddeeb70,transparent),radial-gradient(ellipse 30% 7% at 46% 49%,#a8cedd55,transparent)'
      document.body.prepend(fog)
      cycle(name+'Mist',t=>pan((index?-15:13)*sin(t),2*cos(t),1)+';opacity:'+(.59+.26*cos(t)).toFixed(4))
    }
  }
  document.head.append(style)
  function foliage() {
    if (!garden?.naturalWidth || document.querySelector('.foliage')) return
    const patches = [
      ['canopy', [[.74,.05,.32,.17],[.76,.33,.22,.075],[.89,.24,.15,.1]]],
      ['shrubs', [[.025,.77,.20,.20],[.22,.91,.19,.09],[.02,.44,.10,.11],[.45,.99,.14,.08]]]
    ]
    for (const [name, areas] of patches) {
      const leaf = document.createElement('canvas')
      leaf.setAttribute('aria-hidden','true')
      leaf.className = 'foliage '+name
      const w = leaf.width = garden.naturalWidth
      const h = leaf.height = garden.naturalHeight
      const ctx = leaf.getContext('2d')
      if (!ctx) return
      for (const [x,y,rx,ry] of areas) {
        ctx.save()
        ctx.translate(w*x,h*y)
        ctx.scale(w*rx,h*ry)
        const mask = ctx.createRadialGradient(0,0,0,0,0,1)
        mask.addColorStop(0.52,'black')
        mask.addColorStop(1,'transparent')
        ctx.fillStyle = mask
        ctx.fillRect(-1,-1,2,2)
        ctx.restore()
      }
      ctx.globalCompositeOperation = 'source-in'
      ctx.drawImage(garden,0,0)
      garden.after(leaf)
    }
  }
  let choice
  function readChoice(){
    try { choice = localStorage.getItem(pref) } catch {}
  }
  function label(){
    toggle.textContent = root.lang === 'en' ? 'Dynamic wallpaper' : 'Динамические обои'
  }
  function pause(){
    root.classList.toggle('sleeping',document.hidden ||
      (frame?.id === 'workspace' && !frame.classList.contains('active')))
  }
  function apply(){
    const enabled = choice == null ? !reduced.matches : choice === 'on'
    toggle.setAttribute('aria-checked', String(enabled))
    root.classList.toggle('wallpaper',enabled)
    pause()
    if (enabled) foliage()
  }
  toggle.onclick = () => {
    choice = root.classList.contains('wallpaper') ? 'off' : 'on'
    try { localStorage.setItem(pref,choice) } catch {}
    apply()
    const peer = frame?.id === 'workspace' ? parent : document.getElementById('workspace')?.contentWindow
    peer?.postMessage({wallpaper:choice},location.origin)
  }
  window.addEventListener('message',e=>{
    if (e.origin !== location.origin || !['on','off'].includes(e.data?.wallpaper)) return
    choice = e.data.wallpaper
    apply()
  })
  window.addEventListener('storage',e=>{if(e.key===pref){readChoice();apply()}})
  if(frame?.id === 'workspace') new MutationObserver(pause).observe(frame,{attributes:true,attributeFilter:['class']})
  new MutationObserver(label).observe(root,{attributes:true,attributeFilter:['lang']})
  window.addEventListener('pageshow',()=>{readChoice();apply()})
  document.addEventListener('visibilitychange',pause)
  reduced.addEventListener('change',apply)
  garden?.addEventListener('load',apply,{once:true})
  readChoice()
  label()
  apply()
})()
