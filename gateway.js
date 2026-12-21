/* The existing layered gateway, drawn as sparse square sprites.
   Keep the same depth, drift and luminance without hashing every screen pixel. */
(() => {
  const canvas = document.getElementById('portal');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let gl, program, locations, count=0, frameId=0, active=true, last=0, elapsed=0, surge=0, target=0;
  let budget=900000, frameMean=16, lastResize=0;
  const period=160;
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
      attribute vec4 star; attribute vec2 detail;
      uniform vec2 res; uniform float time; uniform float surge;
      varying vec2 rotation; varying float intensity; varying float edge;
      void main(){
        float k=star.z;
        float density=(43.+k*8.)/(1.+k*.22);
        float angle=k*.71+time*.012*(mod(k,2.)*2.-1.);
        float c=cos(angle),s=sin(angle);
        vec2 drift=vec2(time*(.13+k*.026),-time*(.09+k*.018));
        vec2 cell=mod(star.xy-drift+80.,160.)-80.;
        float zoom=1.;
        vec2 p=mat2(c,s,-s,c)*cell/density*zoom;
        if(k>12.){
          float phase=fract(detail.y+time*1.65);
          float a=star.x;
          p=vec2(cos(a),sin(a))*(.04+phase*.94);
        }
        vec2 uv=p*res.y/res;
        gl_Position=vec4(uv*2.,0.,1.);
        if(abs(uv.x)>.53||abs(uv.y)>.53)gl_Position=vec4(2.,2.,0.,1.);
        float side=k>12.?max(1.,res.y*.0035):star.w*res.y/density;
        gl_PointSize=max(1.,side*1.52);
        rotation=vec2(c,s);
        edge=side/gl_PointSize*.5;
        float tw=.76+.24*sin(time*.7+detail.y*31.);
        intensity=detail.x*tw/(1.+k*.14)*(1.-.24*smoothstep(.15,.95,length(p)));
        if(k>12.) intensity=detail.x*surge*.65*sin(fract(detail.y+time*1.65)*3.14159);
      }`));
    gl.attachShader(program,compile(gl.FRAGMENT_SHADER,`
      precision mediump float;
      varying vec2 rotation;varying float intensity;varying float edge;
      void main(){
        vec2 p=gl_PointCoord-.5;
        vec2 q=mat2(rotation.x,-rotation.y,rotation.y,rotation.x)*p;
        if(max(abs(q.x),abs(q.y))>edge)discard;
        gl_FragColor=vec4(vec3(intensity),1.);
      }`));
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    let state=45713;
    const random=()=>{state=(state*16807)%2147483647;return state/2147483647};
    const data=[];
    for(let k=0;k<12;k++)for(let y=0;y<period;y++)for(let x=0;x<period;x++){
      const h=random();if(h<.973-k*.001)continue;
      data.push(x-80+.25+.5*random(),y-80+.25+.5*random(),k,.13+.24*random(),.12+.58*random(),h);
    }
    count=data.length/6;
    for(let i=0;i<180;i++)data.push(random()*6.283185,0,13,.2,.3+random()*.5,random());
    const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
    for(const [name,size,offset] of [['star',4,0],['detail',2,16]]){
      const attr=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,size,gl.FLOAT,false,24,offset);
    }
    locations=['res','time','surge'].map(name=>gl.getUniformLocation(program,name));
    gl.clearColor(.008,.008,.008,1);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  }
  function resize(){
    if(!gl||!locations)return;
    const dpr=Math.min(devicePixelRatio||1,1.35,Math.sqrt(budget/(innerWidth*innerHeight)));
    canvas.width=Math.max(1,Math.round(innerWidth*dpr));canvas.height=Math.max(1,Math.round(innerHeight*dpr));
    gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(locations[0],canvas.width,canvas.height);
  }
  function draw(now){
    frameId=0;if(!active||document.hidden||!gl||!locations)return;
    const raw=last?now-last:16;last=now;
    const dt=Math.min(.05,raw/1000);
    if(!reduced.matches){
      surge+=(target-surge)*(1-Math.exp(-dt*12));
      elapsed+=dt;
      if(!target&&raw<200){
        frameMean=frameMean*.97+raw*.03;
        if(frameMean>24&&now-lastResize>2500&&budget>320000){
          budget=Math.max(320000,budget*.8);lastResize=now;resize();
        }
      }
    }
    gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(locations[1],elapsed);gl.uniform1f(locations[2],surge);
    gl.drawArrays(gl.POINTS,0,count);
    if(surge>.01&&!reduced.matches)gl.drawArrays(gl.POINTS,count,180);
    if(!reduced.matches)frameId=requestAnimationFrame(draw);
  }
  function start(){
    if(frameId||!active||document.hidden||!locations)return;
    last=0;frameId=requestAnimationFrame(draw);
  }
  // The static fallback retains a legible menu and the same navigation.
  function unavailable(){
    cancelAnimationFrame(frameId);frameId=0;locations=null;canvas.hidden=true;
    document.body.classList.add('gateway-fallback');
  }
  try{setup();resize();start()}catch{unavailable()}
  addEventListener('resize',()=>{resize();start()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frameId);frameId=0;last=0}else start()});
  reduced.addEventListener?.('change',()=>{target=surge=0;start()});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();unavailable()});
  canvas.addEventListener('webglcontextrestored',()=>{try{canvas.hidden=false;document.body.classList.remove('gateway-fallback');setup();resize();start()}catch{unavailable()}});
  window.gateway={
    active(value){active=value;if(value)start();else{cancelAnimationFrame(frameId);frameId=0;last=0;target=surge=0}},
    travel(value){target=value?1:0;start()}
  };
})();
