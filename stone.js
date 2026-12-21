(()=>{
  // Procedural textured stone, locally generated; no external art dependency.
  let seed=9107;
  const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  const width=64,height=16;
  const broad=Array.from({length:12*3},()=>rand()*2-1);
  const mid=Array.from({length:32*8},()=>rand()*2-1);
  function sample(data,w,h,x,y,spacing){
    x=x/spacing;y=y/spacing;
    const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;
    const at=(a,b)=>data[(b%h)*w+(a%w)];
    return (at(ix,iy)*(1-fx)+at(ix+1,iy)*fx)*(1-fy)+(at(ix,iy+1)*(1-fx)+at(ix+1,iy+1)*fx)*fy
  }
  const noise=Array.from({length:width*height},(_,i)=>{
    const x=i%width,y=Math.floor(i/width);
    return Math.round((sample(broad,12,3,x,y,5.333333)*16+sample(mid,32,8,x,y,2)*19+rand()*12-6)/7)*7;
  });
  for(const [name,base,amplitude] of [['normal',115,1],['locked',66,.6]]){
    const c=document.createElement('canvas');c.width=width;c.height=height;
    const cx=c.getContext('2d'),im=cx.createImageData(width,height);
    for(let i=0;i<noise.length;i++){
      const v=Math.round(base+noise[i]*amplitude),j=i*4;
      im.data.set([v,v,v,255],j)
    }
    cx.putImageData(im,0,0);
    document.documentElement.style.setProperty('--stone-'+name,'url('+c.toDataURL()+')');
  }
})();