// Closed paths sampled once. The compositor handles playback without a frame loop.
;(() => {
  if (!Element.prototype.animate) return
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const tracks = []
  const {sin, cos, PI} = Math
  function loop(node, screen, seconds, pose) {
    const frames = Array.from({length: 96}, (_, i) => pose(i * PI / 48))
    frames.push(frames[0])
    const animation = node.animate(frames, {duration: seconds * 1000, iterations: Infinity})
    tracks.push({animation, screen})
    sync()
  }
  function sync() {
    for (const {animation, screen} of tracks) {
      const visible = !document.hidden && (!screen || screen.classList.contains('active'))
      if (reduced.matches) animation.cancel()
      else if (!visible) {
        if (animation.playState !== 'idle') animation.pause()
      } else if (animation.playState !== 'running') animation.play()
    }
  }
  function watch(screen) {
    if (screen) new MutationObserver(sync).observe(screen, {attributes:true, attributeFilter:['class']})
    return screen
  }
  document.addEventListener('visibilitychange', sync)
  reduced.addEventListener('change', sync)
  const facade = document.querySelector('#intro img')
  if (facade) {
    facade.style.transformOrigin = 'center'
    loop(facade, watch(facade.closest('.screen')), 56, t => ({
      transform: `translate3d(${1.65*sin(t)}%,${0.72*cos(t)}%,0) scale(${1.049 - .009*cos(t)})`
    }))

    const garden = document.querySelector('#garden')
    const screen = watch(garden.closest('.screen'))
    // Keep a soft border around each canopy so the moving edges replace the
    // original leaves. Coordinates are relative to the uncropped photograph.
    function foliage() {
      if (!garden.naturalWidth || reduced.matches || document.querySelector('.foliage')) return
      const patches = [
        [8.6, [[.74,.05,.32,.17],[.76,.33,.22,.075],[.89,.24,.15,.1]]],
        [6.8, [[.025,.77,.20,.20],[.22,.91,.19,.09],[.02,.44,.10,.11],[.45,.99,.14,.08]]]
      ]
      for (const [period, areas] of patches) {
        const leaf = document.createElement('canvas')
        leaf.setAttribute('aria-hidden','true')
        leaf.className = 'foliage'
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
        leaf.style.transformOrigin = period > 8 ? '95% 49%' : '12% 100%'
        loop(leaf, screen, period, t => ({
          transform: `rotate(${.13*sin(t)+.047*sin(2*t)+.022*sin(5*t)}deg) translate3d(${.045*sin(3*t)}%,${.046*sin(2*t)}%,0)`
        }))
      }
    }
    if (garden.complete) foliage()
    else garden.addEventListener('load', foliage, {once:true})
    reduced.addEventListener('change', foliage)
  } else {
    const screen = watch(window.frameElement)
    // Keep the ridge still. Two banks of mist drift independently in the valley.
    for (const [index,period] of [41,59].entries()) {
      const fog = document.createElement('div')
      fog.setAttribute('aria-hidden','true')
      fog.className = 'valley-mist'
      fog.style.cssText = 'position:fixed;inset:0;z-index:-1;pointer-events:none;opacity:0'
      fog.style.background = index
        ? 'radial-gradient(ellipse 30% 6% at 58% 67%,#bcdeef50,transparent),radial-gradient(ellipse 37% 9% at 86% 52%,#a5cddc42,transparent)'
        : 'radial-gradient(ellipse 23% 5% at 32% 42%,#bddeeb58,transparent),radial-gradient(ellipse 30% 7% at 46% 49%,#a8cedd45,transparent)'
      document.body.prepend(fog)
      loop(fog,screen,period,t => ({
        transform: `translate3d(${(index ? -12 : 9)*sin(t)}%,${1.5*cos(t)}%,0)`,
        opacity: .47 + .25*cos(t)
      }))
    }
  }
})()
