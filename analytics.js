// The parent counts the editor only when it becomes visible.
;(() => {
  if (window !== window.top || navigator.globalPrivacyControl === true || navigator.doNotTrack === '1') return
  window.addEventListener('load', () => {
    const id = 116413587
    const ym = window.ym = window.ym || function () {
      (ym.a = ym.a || []).push(arguments)
    }
    ym.l = Date.now()
    ym(id, 'init', {defer:true, webvisor:false, clickmap:false, trackLinks:false, trackHash:false, accurateTrackBounce:true})
    const intro = document.getElementById('intro')
    const theory = document.getElementById('theory')
    const editor = document.getElementById('workspace')
    const base = document.querySelector('link[rel=canonical]').href
    let previous
    function record() {
      const section = !intro || editor?.classList.contains('active') ? 'editor'
        : theory?.parentElement.classList.contains('active') ? 'theory' : 'intro'
      const url = !intro ? base : base + ({editor:'lab/', theory:'#theory', intro:''})[section]
      if (previous === url) return
      ym(id, 'hit', url, {title: section === 'editor' ? '3D-конструктор башен' :
        section === 'theory' ? 'Устойчивость башни' : document.title, referer:previous || document.referrer})
      previous = url
    }
    record()
    const observer = new MutationObserver(record)
    for (const el of [intro?.parentElement, theory?.parentElement, editor]) {
      if (el) observer.observe(el, {attributes:true, attributeFilter:['class']})
    }
    const tag = document.createElement('script')
    tag.async = true
    tag.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + id
    document.head.append(tag)
  }, {once:true})
})()
