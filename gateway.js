/* Original monochrome starfield proposal: seventeen differently scaled,
   independently drifting dot layers, inspired by the documented Java gateway
   depth effect. No external textures, shader source or assets. */
(() => {
  const canvas = document.getElementById('portal');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let gl, program, locations, buffer, vertexAspect=0, layers=[], frameId=0, active=true, last=0, elapsed=0, surge=0, target=0;
  let budget=650000, frameMean=33, lastResize=0;
  // Snapshot only in reduced-motion mode; live animation uses the cheaper
  // non-persistent WebGL buffer. The accessible portal remains the original.
  const still=document.createElement('canvas');
  still.setAttribute('aria-hidden','true');
  Object.assign(still.style,{position:'fixed',inset:'0',width:'100%',height:'100%',pointerEvents:'none',display:'none'});
  canvas.after(still);
  function showLive(){if(still.style.display!=='none'||canvas.style.visibility==='hidden'){still.style.display='none';canvas.style.visibility='visible'}}
  function showStill(){
    still.width=canvas.width;still.height=canvas.height;
    const ctx=still.getContext('2d',{alpha:false});
    if(!ctx)return;
    ctx.drawImage(canvas,0,0);
    still.style.display='block';canvas.style.visibility='hidden';
  }
  function compile(kind,source){
    const sh=gl.createShader(kind);gl.shaderSource(sh,source);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
    return sh;
  }
  function setup(){
    gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:false,powerPreference:'low-power'});
    if(!gl)throw Error('WebGL unavailable');
    program=gl.createProgram();
    gl.attachShader(program,compile(gl.VERTEX_SHADER,`
      precision highp float;
      attribute vec4 star;
      uniform vec2 res; uniform mediump vec2 rotation; uniform vec2 drift;
      uniform float tile; uniform float invDensity;
      varying mediump float intensity; varying mediump float edge;
      void main(){
        vec2 cell=mod(star.xy-drift+tile*.5,tile)-tile*.5;
        vec2 p=mat2(rotation.x,rotation.y,-rotation.y,rotation.x)*cell*invDensity;
        vec2 uv=p*res.y/res;
        gl_Position=vec4(uv*2.,0.,1.);
        float side=star.z*res.y;
        gl_PointSize=max(1.,side*1.52);
        edge=side/gl_PointSize*.5;
        intensity=star.w;
      }`));
    gl.attachShader(program,compile(gl.FRAGMENT_SHADER,`
      precision mediump float;
      uniform mediump vec2 rotation; varying mediump float intensity; varying mediump float edge;
      void main(){
        vec2 p=gl_PointCoord-.5;
        vec2 q=mat2(rotation.x,-rotation.y,rotation.y,rotation.x)*p;
        if(max(abs(q.x),abs(q.y))>edge)discard;
        gl_FragColor=vec4(vec3(intensity),1.);
      }`));
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    const attr=gl.getAttribLocation(program,'star');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,4,gl.FLOAT,false,16,0);
    vertexAspect=0;
    locations=['res','rotation','drift','tile','invDensity'].map(name=>gl.getUniformLocation(program,name));
    gl.clearColor(.008,.008,.008,1);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  }
  function fillStars(){
    const aspect=innerWidth/Math.max(1,innerHeight);
    if(Math.abs(vertexAspect-aspect)<.01)return;
    vertexAspect=aspect;
    let state=45713;
    const random=()=>{state=(state*16807)%2147483647;return state/2147483647};
    const data=[];layers=[];
    // Each wrap tile only needs the rotated viewport's diagonal plus margin.
    // Rebuild on actual aspect changes, not adaptive resolution changes.
    for(let k=0;k<17;k++){
      const density=34+k*2.35;
      const tile=Math.ceil(density*Math.hypot(aspect,1)*1.1+8);
      const offset=data.length/4;
      for(let y=0;y<tile;y++)for(let x=0;x<tile;x++){
        const h=random();if(h<.936-k*.0016)continue;
        data.push(x-tile*.5+.25+.5*random(),y-tile*.5+.25+.5*random(),(.075+.17*random())/density,(.11+.37*random())*.93/(1+k*.14));
      }
      layers.push({offset,count:data.length/4-offset,tile,invDensity:1/density,k});
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
  }
  function resize(){
    if(!gl||!locations)return;
    const dpr=Math.min(devicePixelRatio||1,1.35,Math.sqrt(Math.min(budget,innerWidth>=1000?500000:650000)/(innerWidth*innerHeight)));
    canvas.width=Math.max(1,Math.round(innerWidth*dpr));canvas.height=Math.max(1,Math.round(innerHeight*dpr));
    fillStars();
    gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(locations[0],canvas.width,canvas.height);
  }
  function draw(now){
    frameId=0;if(!active||document.hidden||!gl||!locations)return;
    // Slow ambient motion does not require more than 30 rendered frames/s.
    // Keep UI animation/input on the browser's own refresh cadence.
    if(!reduced.matches&&last&&now-last<31){frameId=requestAnimationFrame(draw);return}
    const raw=last?now-last:33;last=now;
    const dt=Math.min(.05,raw/1000);
    if(!reduced.matches){
      surge+=(target-surge)*(1-Math.exp(-dt*12));
      elapsed+=dt;
      if(!target&&raw<200){
        frameMean=frameMean*.97+raw*.03;
        if(frameMean>45&&now-lastResize>2500&&budget>320000){
          budget=Math.max(320000,budget*.8);lastResize=now;resize();
        }
      }
    }
    gl.clear(gl.COLOR_BUFFER_BIT);
    // Layer-invariant trigonometry and scale are evaluated once per draw,
    // rather than redundantly for each star on lower-powered devices.
    for(const {k,tile,invDensity,offset,count} of layers){
      const angle=k*.61+elapsed*.006*(k%2?1:-1);
      gl.uniform2f(locations[1],Math.cos(angle),Math.sin(angle));
      gl.uniform2f(locations[2],elapsed*(.18+k*.009),-elapsed*(.12+k*.006));
      gl.uniform1f(locations[3],tile);gl.uniform1f(locations[4],invDensity);
      gl.drawArrays(gl.POINTS,offset,count);
    }

    if(reduced.matches)showStill();
    else{showLive();frameId=requestAnimationFrame(draw)}
  }
  function start(){
    if(frameId||!active||document.hidden||!locations)return;
    last=0;frameId=requestAnimationFrame(draw);
  }
  // The static fallback retains a legible menu and the same navigation.
  function unavailable(){
    cancelAnimationFrame(frameId);frameId=0;locations=null;showLive();canvas.hidden=true;
    document.body.classList.add('gateway-fallback');
  }
  try{setup();resize();start()}catch{unavailable()}
  addEventListener('resize',()=>{resize();start()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frameId);frameId=0;last=0}else start()});
  reduced.addEventListener?.('change',()=>{target=surge=0;if(!reduced.matches)showLive();start()});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();unavailable()});
  canvas.addEventListener('webglcontextrestored',()=>{try{canvas.hidden=false;document.body.classList.remove('gateway-fallback');setup();resize();start()}catch{unavailable()}});
  window.gateway={
    active(value){active=value;if(value)start();else{cancelAnimationFrame(frameId);frameId=0;last=0;target=surge=0}},
    travel(value){target=value?1:0;start()}
  };
})();
