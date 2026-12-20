// Shared by the menu and the chart. The midpoint hides the page change.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const key = 'uc-portal-arrival'
  const duration = 300
  let busy = false
  let layer, ctx, scale, filter, frame
  function reset() {
    cancelAnimationFrame(frame)
    document.body.style.filter = ''
    document.body.style.pointerEvents = ''
    layer?.remove()
    filter?.remove()
    busy = false
  }
  function prepare() {
    layer = document.createElement('canvas')
    layer.setAttribute('aria-hidden','true')
    layer.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:9999;image-rendering:pixelated;pointer-events:none'
    layer.width = Math.ceil(innerWidth / 6)
    layer.height = Math.ceil(innerHeight / 6)
    ctx = layer.getContext('2d',{alpha:false})
    filter = document.createElement('div')
    filter.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'
    filter.innerHTML = `<svg width="0" height="0"><defs>
      <filter id="waves" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency=".006 .012" numOctaves="1" seed="12" result="wave"/>
        <feDisplacementMap in="SourceGraphic" in2="wave" scale="0" xChannelSelector="R" yChannelSelector="G"/>
      </filter></defs></svg>`
    document.body.append(filter,layer)
    scale = filter.querySelector('feDisplacementMap')
    document.body.style.filter='url(#waves)'
    document.body.style.pointerEvents='none'
  }
  // Quantised, interleaved waves drift across the screen in opposite directions.
  function paint(t, strength) {
    const {width:w,height:h}=layer
    const pixels=ctx.createImageData(w,h)
    let i=0
    for(let y=0;y<h;y++){
      const v=y*.15, bend=Math.sin(v+t)*1.6
      for(let x=0;x<w;x++){
        const u=x*.15
        const a=u+bend+Math.sin(v*.53-u*.64+t)
        const b=v+Math.cos(u+t*.8)*1.7
        const z=Math.sin(a*1.6+t)+Math.cos(b*1.35-t)+.55*Math.cos((a+b)*2+t)
        const gray=20+Math.floor((z+2.6)*1.8)*13
        pixels.data[i++]=gray
        pixels.data[i++]=gray
        pixels.data[i++]=gray
        pixels.data[i++]=255
      }
    }
    ctx.putImageData(pixels,0,0)
    layer.style.opacity=strength
    scale.setAttribute('scale', Math.min(115,innerWidth*.17)*strength)
  }
  function animate(entering, finish) {
    busy=true
    const start=performance.now()
    const step=now=>{
      try {
        const f=Math.min(1,(now-start)/duration)
        const phase=entering?1+f:f
        paint(phase*1.45,(1-Math.cos(phase*Math.PI))/2)
        if(f<1){frame=requestAnimationFrame(step);return}
      } catch { reset() }
      finish()
    }
    try { prepare(); step(start) } catch { reset(); finish() }
  }
  window.travelTo=(url)=>{
    if(busy)return
    if(reduced.matches){setTimeout(()=>location.assign(url),180);busy=true;return}
    const target=new URL(url,location.href)
    animate(false,()=>{
      try { sessionStorage.setItem(key,JSON.stringify([target.pathname,Date.now()])) } catch {}
      location.assign(target.href)
      setTimeout(reset,2500)
    })
  }
  addEventListener('pageshow',e=>{if(e.persisted)reset()})
  try {
    const [path,stamp]=JSON.parse(sessionStorage.getItem(key)||'[]')
    sessionStorage.removeItem(key)
    if(path===location.pathname && Date.now()-stamp<8000 && !reduced.matches)animate(true,reset)
  } catch {}
})()
