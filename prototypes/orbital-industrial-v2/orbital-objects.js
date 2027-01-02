/* Ultimate Completionist — private six-object true 3D renderer.
 * Hand-built WebGL mesh geometry. No external runtime/network/assets.
 * Authentic advancement face is supplied by the existing authorized local UI assets.
 */
(function(root){'use strict';
const IDS=['achievements','library','dashboard','minigames','profile','settings'];
const PI=Math.PI,rad=x=>x*PI/180,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const V=(x,y,z)=>[x,y,z],sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,n)=>a.map(x=>x*n),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>mul(a,1/(Math.hypot(...a)||1));
const rgb=(r,g,b)=>[r/255,g/255,b/255],steel=rgb(157,162,165),light=rgb(201,205,207),edge=rgb(96,101,105),dark=rgb(45,49,53),black=rgb(21,24,27),mid=rgb(75,81,86),page=rgb(189,187,172),paper=rgb(223,219,198),silver=rgb(182,186,188),smoke=rgb(108,115,118),teal=rgb(111,157,166);
function rot(v,r){let [x,y,z]=v,[a,b,c]=r;let q=Math.cos(a),s=Math.sin(a);[y,z]=[y*q-z*s,y*s+z*q];q=Math.cos(b);s=Math.sin(b);[x,z]=[x*q+z*s,-x*s+z*q];q=Math.cos(c);s=Math.sin(c);[x,y]=[x*q-y*s,x*s+y*q];return [x,y,z]}
function tri(M,a,b,c,col,uv=null){const n=unit(cross(sub(b,a),sub(c,a)));[a,b,c].forEach((p,i)=>M.push(...p,...n,...col,...(uv?uv[i]:[0,0])))}
function quad(M,a,b,c,d,col,uv=null){tri(M,a,b,c,col,uv?[uv[0],uv[1],uv[2]]:null);tri(M,a,c,d,col,uv?[uv[0],uv[2],uv[3]]:null)}
function oriented(M,points,col,center=[0,0,0]){const n=cross(sub(points[1],points[0]),sub(points[2],points[0])),avg=mul(points.reduce((a,b)=>add(a,b),[0,0,0]),1/points.length);if(dot(n,sub(avg,center))<0)points=points.slice().reverse();if(points.length===3)tri(M,...points,col);else quad(M,...points,col)}
function box(M,c,d,col,b=.035,r=[0,0,0]){const h=d.map(x=>x/2),bevel=clamp(b,0,Math.min(...h)*.48),q=h.map(x=>x-bevel);const tx=p=>add(c,rot(p,r));
 for(let k=0;k<3;k++){const a=(k+1)%3,z=(k+2)%3;for(const sign of [-1,1]){const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([sa,sz])=>{let p=[0,0,0];p[k]=sign*h[k];p[a]=sa*q[a];p[z]=sz*q[z];return tx(p)});oriented(M,pts,col,c)}}
 for(let k=0;k<3;k++){const a=(k+1)%3,z=(k+2)%3;for(const sa of [-1,1])for(const sz of [-1,1]){const pts=[[-1,0],[1,0],[1,1],[-1,1]].map(([sk,t])=>{let p=[0,0,0];p[k]=sk*q[k];p[a]=sa*(t?q[a]:h[a]);p[z]=sz*(t?h[z]:q[z]);return tx(p)});oriented(M,pts,mul(col,.88),c)}}
 for(const sx of [-1,1])for(const sy of [-1,1])for(const sz of [-1,1]){const s=[sx,sy,sz];const pts=[0,1,2].map(k=>tx(s.map((v,i)=>v*(k===i?h[i]:q[i]))));oriented(M,pts,mul(col,.82),c)}
}
function tube(M,a,b,r1,r2,col,N=16,cap=true){const axis=unit(sub(b,a)),u=unit(cross(axis,Math.abs(axis[1])<.9?[0,1,0]:[1,0,0])),v=cross(axis,u);const ring=(p,r,i)=>add(p,add(mul(u,r*Math.cos(i*2*PI/N)),mul(v,r*Math.sin(i*2*PI/N))));const c=mul(add(a,b),.5);
 for(let i=0;i<N;i++){const j=(i+1)%N;const p=[ring(a,r1,i),ring(a,r1,j),ring(b,r2,j),ring(b,r2,i)];oriented(M,p,col,c);if(cap){oriented(M,[a,p[1],p[0]],col,c);oriented(M,[b,p[3],p[2]],col,c)}}
}
function ring(M,c,outer,inner,depth,col,N=24,phase=0){const ringP=(r,z,i)=>[c[0]+r*Math.cos(phase+i*PI*2/N),c[1]+r*Math.sin(phase+i*PI*2/N),c[2]+z];for(let i=0;i<N;i++){const j=(i+1)%N,a=ringP(outer,depth/2,i),b=ringP(outer,depth/2,j),d=ringP(inner,depth/2,i),e=ringP(inner,depth/2,j);quad(M,a,b,e,d,col);quad(M,ringP(outer,-depth/2,j),ringP(outer,-depth/2,i),a,b,mul(col,.80));quad(M,ringP(inner,-depth/2,i),ringP(inner,-depth/2,j),e,d,mul(col,.60));quad(M,ringP(outer,-depth/2,i),ringP(outer,-depth/2,j),ringP(inner,-depth/2,j),ringP(inner,-depth/2,i),col)}}
function sphere(M,c,r,col,N=16,S=10){let p=(i,j)=>{let a=j*PI/S,b=i*2*PI/N;return add(c,[r[0]*Math.sin(a)*Math.cos(b),r[1]*Math.cos(a),r[2]*Math.sin(a)*Math.sin(b)])};for(let j=0;j<S;j++)for(let i=0;i<N;i++){let a=p(i,j),b=p(i+1,j),d=p(i,j+1),e=p(i+1,j+1);if(j===0)oriented(M,[a,e,d],col,c);else if(j===S-1)oriented(M,[a,b,d],col,c);else oriented(M,[a,b,e,d],col,c)}}
const disc=(M,x,y,z,r,d,col,N=20)=>tube(M,[x,y,z-d/2],[x,y,z+d/2],r,r,col,N);
const screw=(M,x,y,z,r=.043)=>{disc(M,x,y,z,r,.026,edge,12);box(M,[x,y,z+.016],[r*1.35,.014,.009],black,.003,[0,0,rad(35)])};
const line=(M,a,b,r,col,N=6)=>tube(M,a,b,r,r,col,N);
function achievement(){const m=[],t=[];box(m,[0,0,-.025],[1.84,1.84,.52],black,.11);box(m,[0,0,.015],[1.71,1.71,.56],steel,.09);box(m,[0,0,.21],[1.62,1.62,.24],dark,.05);box(m,[0,0,.34],[1.55,1.55,.09],black,.025);
 // texture plane uses authored original pixel-face composition, not a generic icon
 const z=.395,l=.915;quad(t,[-l,-l,z],[l,-l,z],[l,l,z],[-l,l,z],[1,1,1],[[0,0],[1,0],[1,1],[0,1]]);for(const x of [-.79,.79])for(const y of [-.79,.79])box(m,[x,y,-.28],[.15,.15,.06],edge,.015);return {m,t}}
function library(){const m=[];box(m,[0,-.91,0],[2.12,.16,1.02],black,.06);box(m,[0,-.81,0],[2.02,.08,.91],steel,.02);const books=[[-.68,1.53,.39,.69,rgb(84,105,117),-9],[-.12,1.79,.49,.79,rgb(98,97,103),2],[.53,1.37,.46,.74,rgb(107,95,78),12]];
 for(const [x,h,w,d,color,angle] of books){const R=[0,rad(-6),rad(angle)],C=[x,-.78+h/2,0],p=v=>add(C,rot(v,R)),B=(v,dim,col,b=.025)=>box(m,p(v),dim,col,b,R);
 B([0,0,0],[w-.07,h-.12,d-.05],page,.025);B([-w/2+.025,0,0],[.055,h,d],color,.014);B([w/2-.025,0,0],[.055,h,d],color,.014);B([0,0,d/2-.035],[w,h,.09],color,.028);
 for(const y of [-h*.33,h*.31])B([0,y,d/2+.017],[w-.055,.085,.025],light,.008);B([0,h*.09,d/2+.021],[w*.66,h*.19,.027],dark,.009);B([0,h*.09,d/2+.038],[w*.44,.027,.014],silver,.006);
 for(let i=0;i<5;i++)B([0,h/2-.07,-d*.34+i*d*.16],[w-.11,.012,.014],rgb(126,127,116),.003);}
 box(m,[-1.02,-.58,-.06],[.12,.48,.73],edge,.025);box(m,[1.02,-.62,-.06],[.12,.40,.73],edge,.025);return {m,t:[]}}
function dashboard(){const m=[],N=7,ph=PI/2;disc(m,0,0,0,1.0,.38,dark,N);ring(m,[0,0,.15],1.06,.87,.19,steel,N,ph);ring(m,[0,0,.259],.91,.855,.045,light,N,ph);disc(m,0,0,.245,.853,.065,black,N);for(let n=1;n<=3;n++){const q=.23*n;for(let i=0;i<N;i++){const a=ph+i*2*PI/N,b=ph+(i+1)*2*PI/N;line(m,[q*Math.cos(a),q*Math.sin(a),.292],[q*Math.cos(b),q*Math.sin(b),.292],.009,edge)}}for(let i=0;i<N;i++){const a=ph+i*2*PI/N,ux=Math.cos(a),uy=Math.sin(a);line(m,[0,0,.295],[.80*ux,.80*uy,.295],.012,smoke);disc(m,.84*ux,.84*uy,.31,.043,.045,light,12);box(m,[1.02*ux,1.02*uy,.04],[.18,.065,.30],dark,.015,[0,0,a])}disc(m,0,0,.32,.11,.08,steel,16);disc(m,0,0,.376,.052,.025,light,16);box(m,[0,-.99,-.01],[.67,.20,.53],dark,.04);return {m,t:[]}}
function arcade(){const m=[];const yz=[[-1.03,-.39],[-1.03,.47],[-.36,.47],[-.18,.73],[.04,.55],[.75,.28],[1.03,.27],[1.03,-.35],[-.36,-.45]];
 const w=1.30,c=[0,0,0],P=(i,x)=>[x,...yz[i]];for(let i=1;i<yz.length-1;i++){oriented(m,[P(0,-w/2),P(i,-w/2),P(i+1,-w/2)],dark,c);oriented(m,[P(0,w/2),P(i,w/2),P(i+1,w/2)],dark,c)}for(let i=0;i<yz.length;i++){let j=(i+1)%yz.length;oriented(m,[P(i,-w/2),P(j,-w/2),P(j,w/2),P(i,w/2)],mid,c)}
 for(const x of [-.67,.67]){box(m,[x,-.45,.49],[.085,.94,.06],steel,.02);box(m,[x,.42,.415],[.085,.88,.065],steel,.02,[rad(-21),0,0]);}
 box(m,[0,.82,.29],[1.33,.27,.15],edge,.04);box(m,[0,.82,.38],[1.12,.14,.035],light,.012);box(m,[0,.40,.435],[1.16,.71,.13],black,.07,[rad(-21),0,0]);box(m,[0,.40,.51],[.94,.52,.06],rgb(32,54,57),.04,[rad(-21),0,0]);box(m,[0,.39,.551],[.76,.36,.011],rgb(46,70,72),.015,[rad(-21),0,0]);
 box(m,[0,-.15,.60],[1.40,.17,.50],steel,.04,[rad(-12),0,0]);box(m,[0,-.19,.66],[1.23,.10,.41],dark,.02,[rad(-12),0,0]);tube(m,[-.37,-.13,.69],[-.37,.12,.69],.033,.033,light,12);sphere(m,[-.37,.14,.69],[.09,.09,.09],rgb(138,54,55));for(const [x,y,z,col] of [[.17,-.085,.69,light],[.41,-.09,.69,rgb(105,138,143)],[.29,-.06,.83,rgb(168,167,151)]])tube(m,[x,y-.025,z],[x,y+.025,z],.081,.081,col,16);
 box(m,[0,-.73,.51],[.85,.30,.055],black,.025);box(m,[0,-.68,.548],[.34,.075,.016],edge,.014);box(m,[0,-.98,0],[1.41,.13,.95],black,.04);return {m,t:[]}}
function profile(){const m=[];box(m,[0,0,0],[2.03,1.52,.40],black,.13);box(m,[0,0,.075],[1.92,1.42,.37],steel,.095);box(m,[0,0,.285],[1.75,1.24,.095],dark,.06);box(m,[0,.46,.35],[1.66,.17,.035],mid,.022);box(m,[-.64,.46,.375],[.30,.045,.02],light,.004);for(const x of [-.87,.87])for(const y of [-.57,.57])screw(m,x,y,.245,.036);
 disc(m,-.42,-.07,.38,.43,.09,black,32);ring(m,[-.42,-.07,.426],.415,.365,.035,steel,32);disc(m,-.42,-.07,.43,.355,.043,rgb(68,76,80),32);
 sphere(m,[-.42,.035,.480],[.117,.128,.050],silver,20,10);sphere(m,[-.42,-.22,.487],[.222,.123,.048],silver,20,10);
 for(let i=0;i<3;i++){box(m,[.40,.20-i*.21,.385],[.63,.085,.05],black,.015);box(m,[.40,.20-i*.21,.414],[.54,.022,.015],edge,.003)}
 box(m,[.38,-.47,.36],[.66,.06,.044],mid,.008);box(m,[0,-.72,0],[.60,.14,.44],dark,.02);return {m,t:[]}}
function settings(){const m=[];box(m,[0,0,-.04],[1.94,1.64,.46],black,.11);box(m,[0,0,.04],[1.82,1.52,.43],edge,.08);box(m,[0,0,.284],[1.66,1.36,.07],dark,.05);for(const x of [-.69,.69])for(const y of [-.54,.54])screw(m,x,y,.345,.043);
 disc(m,-.29,0,.34,.51,.08,black,28);ring(m,[-.29,0,.44],.44,.27,.13,steel,24);for(let i=0;i<12;i++){const a=i*PI/6;box(m,[-.29+.48*Math.cos(a),.48*Math.sin(a),.44],[.17,.145,.12],light,.023,[0,0,a])}
 disc(m,-.29,0,.43,.22,.07,edge,24);disc(m,-.29,0,.49,.13,.05,black,24);for(let i=0;i<2;i++){const x=.39+i*.24;box(m,[x,0,.344],[.095,.91,.032],black,.012);line(m,[x,-.38,.372],[x,.38,.372],.017,edge);box(m,[x,i===0?.19:-.20,.42],[.19,.16,.13],silver,.02)}
 box(m,[0,-.81,-.02],[.68,.12,.46],dark,.03);return {m,t:[]}}
const BUILD={achievements:achievement,library,dashboard,minigames:arcade,profile,settings};
// Column-major matrices. World camera remains a genuine perspective frustum.
const I=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
function MM(a,b){const o=Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o}
const T=v=>[1,0,0,0,0,1,0,0,0,0,1,0,...v,1];
function M(r,s,p){const a=rot([s,0,0],r),b=rot([0,s,0],r),c=rot([0,0,s],r);return [a[0],a[1],a[2],0,b[0],b[1],b[2],0,c[0],c[1],c[2],0,p[0],p[1],p[2],1]}
function persp(fov,aspect,n=.1,f=30){const t=1/Math.tan(fov/2);return [t/aspect,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]}
const mv=(m,v)=>[0,1,2,3].map(r=>m[r]*v[0]+m[4+r]*v[1]+m[8+r]*v[2]+m[12+r]*v[3]);
const VS=`attribute vec3 aPos,aNormal,aColor;attribute vec2 aUV;uniform mat4 uModel,uProjection;varying vec3 vNormal,vWorld,vColor;varying vec2 vUV;void main(){vec4 wp=uModel*vec4(aPos,1.);vWorld=wp.xyz;vNormal=normalize(mat3(uModel)*aNormal);vColor=aColor;vUV=aUV;gl_Position=uProjection*wp;}`;
const FS=`precision mediump float;varying vec3 vNormal,vWorld,vColor;varying vec2 vUV;uniform sampler2D uTexture;uniform float uTextured,uSelected;void main(){if(uTextured>.5){vec4 px=texture2D(uTexture,vUV);if(px.a<.05)discard;gl_FragColor=vec4(px.rgb,px.a);return;}vec3 n=normalize(vNormal),l=normalize(vec3(-.5,.9,.9)),l2=normalize(vec3(.8,-.25,.25)),view=normalize(-vWorld);float diff=max(dot(n,l),0.),rim=max(dot(n,l2),0.),spec=pow(max(dot(n,normalize(l+view)),0.),23.);float brightness=.38+.66*diff+.14*rim;vec3 col=vColor*brightness+vec3(.11)*spec+vec3(.04)*uSelected*diff;gl_FragColor=vec4(clamp(col,0.,1.),1.);}`;
function mount({canvas,onLayout=()=>{},reducedMotion=false,selected=IDS[0],frameUrl='art/standard-frame.png',iconUrl='art/physical-root.png'}={}){
 if(!canvas)throw Error('Canvas required');const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:true,powerPreference:'low-power'});let disposed=false,visible=true,reduced=!!reducedMotion,active=IDS.includes(selected)?selected:IDS[0],focused=null,currentFocus=null,lastLayout=null,lastNotified=null,frameId=0,t0=performance.now(),last=0,pickPulse=0,w=0,h=0,renderCount=0,textureReady=false,readyResolve;const ready=new Promise(r=>readyResolve=r);
 const empty=()=>({width:canvas.clientWidth,height:canvas.clientHeight,items:{},focused,available:false});
 if(!gl){lastLayout=empty();onLayout(lastLayout);readyResolve(false);return {ready,select:id=>{active=id},focus:()=>{},resetFocus:()=>{},resize:()=>{},getLayout:()=>lastLayout,getState:()=>({available:false}),setReducedMotion:()=>{},setVisible:()=>{},dispose:()=>{}}}
 function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
 const pr=gl.createProgram(),vs=shader(gl.VERTEX_SHADER,VS),fs=shader(gl.FRAGMENT_SHADER,FS);gl.attachShader(pr,vs);gl.attachShader(pr,fs);gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);const attrs=['aPos','aNormal','aColor','aUV'].map(n=>gl.getAttribLocation(pr,n)),uni={};for(const k of ['uModel','uProjection','uTexture','uTextured','uSelected'])uni[k]=gl.getUniformLocation(pr,k);gl.uniform1i(uni.uTexture,0);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.clearColor(0,0,0,0);gl.clearDepth(1);
 const models={};function buffer(arr){if(!arr.length)return null;const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);return {b,count:arr.length/11}}
 for(const id of IDS){const {m,t}=BUILD[id]();let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(const arr of [m,t])for(let i=0;i<arr.length;i+=11)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],arr[i+k]);hi[k]=Math.max(hi[k],arr[i+k])}models[id]={mesh:buffer(m),tex:buffer(t),lo,hi}}
 const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,0]));
 const img=url=>new Promise((res,rej)=>{const a=new Image();a.onload=()=>res(a);a.onerror=rej;a.src=url});Promise.all([img(frameUrl),img(iconUrl)]).then(([f,i])=>{if(disposed)return;const q=document.createElement('canvas');q.width=f.naturalWidth;q.height=f.naturalHeight;const c=q.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(f,0,0);const s=Math.floor(Math.min(q.width,q.height)*.62/Math.max(i.naturalWidth,i.naturalHeight))*Math.max(i.naturalWidth,i.naturalHeight);c.drawImage(i,Math.floor((q.width-s)/2),Math.floor((q.height-s)/2),s,s);gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,q);textureReady=true;draw(performance.now(),true);readyResolve(true)}).catch(()=>{readyResolve(false);draw(performance.now(),true)});
 const fov=rad(39),f=1/Math.tan(fov/2);let projection=I(),aspect=1;
 const desktop=[[.36,.68,7.8,1.03],[.65,.71,8.5,1.0],[.22,.43,10.0,.99],[.80,.47,10.5,.99],[.40,.27,12.0,.96],[.61,.30,12.6,.96]];
 const mobile=[[.30,.24,8.1,1.0],[.72,.20,10.2,.95],[.21,.47,9.6,.99],[.77,.51,8.2,1.0],[.29,.72,10.4,1.0],[.71,.76,8.6,.92]];
 const landscape=[[.18,.30,8.0,1.0],[.50,.24,10.1,.94],[.80,.30,8.6,1.04],[.23,.70,9.3,.99],[.54,.65,10.8,.99],[.83,.71,8.3,.92]];
 const yaw=[-21,24,-16,24,-19,20],pitch=[11,11,15,7,10,14],roll=[-7,5,-4,4,-6,5];let positions=desktop,cam=[0,0,0];
 function resize(){w=Math.max(1,canvas.clientWidth||canvas.getBoundingClientRect().width);h=Math.max(1,canvas.clientHeight||canvas.getBoundingClientRect().height);aspect=w/h;const dpr=Math.min(root.devicePixelRatio||1,1.5,Math.sqrt(1000000/(w*h)));canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));gl.viewport(0,0,canvas.width,canvas.height);projection=persp(fov,aspect);positions=aspect<.85?mobile:(aspect>1.8&&h<560?landscape:desktop);draw(performance.now(),true)}
 function bind(b,textured){if(!b)return;gl.bindBuffer(gl.ARRAY_BUFFER,b.b);const sizes=[3,3,3,2],ofs=[0,12,24,36];for(let j=0;j<4;j++)if(attrs[j]>=0){gl.enableVertexAttribArray(attrs[j]);gl.vertexAttribPointer(attrs[j],sizes[j],gl.FLOAT,false,44,ofs[j])}gl.uniform1f(uni.uTextured,textured?1:0);gl.drawArrays(gl.TRIANGLES,0,b.count)}
 function project(m,p){const v=mv(MM(projection,m),[...p,1]);return [(v[0]/v[3]*.5+.5)*w,(.5-v[1]/v[3]*.5)*h]}
 function bounds(m,b){const pts=[];for(const x of [b.lo[0],b.hi[0]])for(const y of [b.lo[1],b.hi[1]])for(const z of [b.lo[2],b.hi[2]])pts.push(project(m,[x,y,z]));return {left:Math.min(...pts.map(p=>p[0])),right:Math.max(...pts.map(p=>p[0])),top:Math.min(...pts.map(p=>p[1])),bottom:Math.max(...pts.map(p=>p[1]))}}
 function draw(now,force=false){if(disposed||!visible||w<2||h<2)return;if(!force&&now-last<32)return;const dt=last?Math.max(.001,Math.min(.7,(now-last)/1000)):.033;last=now;const t=reduced?0:(now-t0)/1000;let target=[0,0,0];if(focused){const [nx,ny,d]=positions[IDS.indexOf(focused)];target=[(nx*2-1)*d*aspect/f,(1-ny*2)*d/f,-(d-3.85)]}cam=reduced?target:cam.map((v,i)=>v+(target[i]-v)*(1-Math.exp(-dt*8.6)));if(!focused&&Math.hypot(...cam)<.005)cam=[0,0,0];
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(pr);gl.uniformMatrix4fv(uni.uProjection,false,new Float32Array(projection));const items={};const portrait=positions===mobile,smallLandscape=positions===landscape;
 for(let i=0;i<IDS.length;i++){const id=IDS[i],b=models[id],[nx,ny,depth,base]=positions[i];const tilt=reduced?0:Math.sin(t*.62+i*1.4);const float=reduced?0:Math.sin(t*.54+i*.88)*.035;
 const pulse=id===active&&!reduced?Math.max(0,1-(now-pickPulse)/450):0;const rr=[rad(pitch[i])+rad(tilt*3.8),rad(yaw[i])+rad(tilt*4.5),rad(roll[i])+rad(tilt*1.8)];
 // One common camera-space translation/dolly, applied to all real meshes.
 // Scale is fixed with respect to depth: far objects naturally project smaller.
 const z=-depth-cam[2],x=(nx*2-1)*depth*aspect/f-cam[0],y=(1-ny*2)*depth/f+float-cam[1];
 const px=Math.min(w*(portrait?.285:smallLandscape?.14:.155),h*(portrait?.145:smallLandscape?.25:.213));
 const modelSize=Math.max(b.hi[0]-b.lo[0],b.hi[1]-b.lo[1]);const scale=(px*2*8.5/f/h)/modelSize*base*(1+pulse*.038);
 if(z>-.18){items[id]={id,x:0,y:0,left:0,top:0,right:0,bottom:0,width:0,height:0,labelX:0,labelY:0,depth:-z,selected:id===active,visible:false};continue}
 const mat=M(rr,scale,[x,y,z]);gl.uniformMatrix4fv(uni.uModel,false,new Float32Array(mat));gl.uniform1f(uni.uSelected,id===active?1:0);bind(b.mesh,false);if(textureReady)bind(b.tex,true);
 const box=bounds(mat,b),p=project(mat,[0,0,0]);items[id]={id,x:p[0],y:p[1],left:box.left,top:box.top,right:box.right,bottom:box.bottom,width:box.right-box.left,height:box.bottom-box.top,labelX:p[0],labelY:box.top-7,depth:-z,selected:id===active,visible:box.right>0&&box.left<w&&box.bottom>0&&box.top<h}
 }
 renderCount++;const layout={width:w,height:h,items,focused,available:true};const prev=lastNotified;lastLayout=layout;if(force||!prev||prev.focused!==focused||!prev.available||IDS.some(id=>!prev.items[id]||Math.max(Math.abs(prev.items[id].x-items[id].x),Math.abs(prev.items[id].y-items[id].y),Math.abs(prev.items[id].top-items[id].top),Math.abs(prev.items[id].width-items[id].width))>.35||prev.items[id].selected!==items[id].selected||prev.items[id].visible!==items[id].visible)){lastNotified=layout;onLayout(layout)}
 }
 function loop(now){if(disposed||!visible||reduced){frameId=0;return}draw(now);frameId=requestAnimationFrame(loop)}
 function ensure(){if(!disposed&&visible&&!reduced&&!frameId)frameId=requestAnimationFrame(loop)}
 function select(id){if(!IDS.includes(id))return;active=id;pickPulse=performance.now();draw(pickPulse,true);ensure()}
 function focus(id){if(!IDS.includes(id))return;focused=id;select(id);draw(performance.now(),true);ensure()}
 function resetFocus(){focused=null;draw(performance.now(),true);ensure()}
 function setReducedMotion(v){reduced=!!v;if(reduced&&frameId){cancelAnimationFrame(frameId);frameId=0}draw(performance.now(),true);ensure()}
 function setVisible(v){visible=!!v;if(!visible&&frameId){cancelAnimationFrame(frameId);frameId=0}if(visible){resize();ensure()}}
 const resizeObs=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;if(resizeObs)resizeObs.observe(canvas);else root.addEventListener('resize',resize);
 const visibility=()=>{if(document.hidden){if(frameId)cancelAnimationFrame(frameId);frameId=0}else ensure()};document.addEventListener('visibilitychange',visibility);
 function dispose(){disposed=true;if(frameId)cancelAnimationFrame(frameId);resizeObs?.disconnect();root.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',visibility);for(const b of Object.values(models))for(const m of [b.mesh,b.tex])if(m)gl.deleteBuffer(m.b);gl.deleteTexture(tex);gl.deleteProgram(pr);gl.deleteShader(vs);gl.deleteShader(fs)}
 resize();ensure();return {ready,select,focus,resetFocus,resize,getLayout:()=>lastLayout,setReducedMotion,setVisible,dispose,getState:()=>({available:true,textureReady,selected:active,focused,reducedMotion:reduced,visible,renderCount,canvasWidth:canvas.width,canvasHeight:canvas.height,camera:cam.slice(),triangles:Object.fromEntries(IDS.map(id=>[id,((models[id].mesh?.count||0)+(models[id].tex?.count||0))/3]))})}
 }
 root.UCOrbitalObjects=Object.freeze({mount,ids:IDS});
})(window);
