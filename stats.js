function questStats(data,name,date){
  const key=name.toLowerCase(), seed=data.imports?.['q:'+key];
  const anchor=seed?.date<=date?seed.date:'';
  const hits=Object.keys(data.history).filter(d=>d<=date&&data.history[d].includes(key)).sort();
  let streak=anchor?seed.days:0,best=streak,last=Date.parse(anchor);
  for(const d of hits){
    if(d<=anchor)continue;
    const time=Date.parse(d);
    streak=time-last===86400000?streak+1:1;
    best=Math.max(best,streak);last=time;
  }
  if(Date.parse(date)-last>86400000)streak=0;
  return {streak,best,count:hits.length};
}
