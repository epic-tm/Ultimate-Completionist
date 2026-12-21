const legacyNodes=[
['First page','Finish one study session on any topic.',null,10,50,'#ac443a', '2 3 12 11/3 2 11 2/2 4 2 9|4 4 9 7|4 12 9 1/5 5 6 1/5 7 4 1/10 9 2 5'],
['Flag finder','Identify 10 country flags from memory.',0,49,15,'#ae2537','3 2 1 12/4 3 6 6/10 4 4 6|4 3 6 4/10 4 4 4|3 2 1 2/5 4 4 1'],
['First tactic','Solve a chess puzzle without hints.',0,49,50,'#5478b7','5 2 1 3/9 2 2 2/4 4 8 2/3 6 10 2/2 8 4 2/8 8 5 4/6 10 5 2/4 12 10 2|5 4 5 1/4 5 7 2/3 7 5 1/9 7 2 3/7 10 4 2/5 12 8 1|5 5 1 1/3 7 1 1/6 12 4 1'],
['Pi starter','Recite the first 10 digits after the decimal point in pi.',0,49,85,'#9055d4','2 4 12 3/5 6 2 6/4 11 2 2/10 6 2 6/11 11 3 2|2 4 12 2/5 6 1 5/10 6 1 5|3 4 5 1/5 6 1 2'],
['World tour','Identify 50 country flags in one quiz without hints.',1,88,15,'#2278bc','5 2 6 12/3 4 10 8/2 5 12 6|5 2 5 1/3 4 6 3/4 7 3 2/6 8 3 3/6 11 2 2/11 5 2 2/10 7 4 3/11 10 2 2|4 4 2 1/3 5 1 2/6 2 2 1'],
['Tactics pro','Solve 25 chess puzzles without hints in total.',2,88,50,'#7f91ac','3 2 2 5/7 2 2 5/11 2 2 5/3 5 10 2/5 7 6 5/4 11 8 2/3 13 10 1|3 2 1 4/7 2 1 4/11 2 1 4/4 5 8 1/5 8 4 3/4 11 7 1/3 13 8 1|5 8 1 3/4 11 3 1'],
['Pi master','Recite the first 100 digits after the decimal point in pi.',3,88,85,'#6841ad','7 1 2 14/5 3 6 10/3 5 10 6/2 7 12 2|7 2 1 11/5 4 2 7/3 6 2 3/8 6 4 2/9 4 1 2|6 4 1 3/5 6 1 2/7 2 1 2']]
function legacyIcon(i){
 const d=legacyNodes[i],colors=[d[5],['#ec6754','#ff5262','#dbe9ff','#cd94ff','#54cc98','#cedcf3','#ae7aff'][i],i===2?'#233659':'#fff']
 let r=d[6].split('|').flatMap((layer,j)=>layer.split('/').map(s=>[...s.split(' ').map(Number),colors[j]]))
 return '<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">'+[1,0].map(k=>r.map(([x,y,w,h,f])=>'<rect x="'+(x-k)+'" y="'+(y-k)+'" width="'+(w+2*k)+'" height="'+(h+2*k)+'" fill="'+(k?'#0c0b14':f)+'"/>').join('')).join('')+'</svg>'
}

// These are deliberately small sample trees for the interface release.
// The original seven intellectual tests retain their existing numeric storage IDs.
const categories=[
 {id:'physical',name:'Physical',color:'#b8b8b8',symbol:'heart'},
 {id:'mental',name:'Mental',color:'#c2c2c2',symbol:'spark'},
 {id:'intellectual',name:'Intellectual',color:'#cecece',symbol:'book'},
 {id:'social',name:'Social',color:'#b8b8b8',symbol:'chat'},
 {id:'creative',name:'Creative',color:'#c6c6c6',symbol:'brush'}
];
const shapes={
 heart:['01100110','11111111','11111111','11111111','01111110','00111100','00011000','00000000'],
 spark:['00010000','00111000','00111000','11111110','00111000','00111000','00010000','00000000'],
 book:['11101110','10101010','10101010','10101010','10101010','10101010','11111110','00010000'],
 chat:['01111110','11111111','10000001','10111001','10000001','11111111','00110000','00100000'],
 brush:['00000011','00000111','00001110','00011100','00111000','01110000','11100000','11000000'],
 walk:['00011000','00011000','00111000','01111100','01011010','00110000','00101000','01000100'],
 flag:['01111110','01101110','01111110','01000000','01000000','01000000','01110000','00000000'],
 check:['00000000','00000001','00000011','00000110','11001100','01111000','00110000','00000000'],
 focus:['11100111','10000001','10011001','00011000','00011000','10000001','10000001','11100111'],
 pencil:['00000011','00000111','00001110','00011100','00111000','01110000','11100000','10000000'],
 music:['00001110','00001010','00001010','00001010','00001010','01111010','01110000','00000000'],
 leaf:['00001111','00011111','00111110','01111100','01111000','01100000','11000000','10000000']
};
function pixelIcon(symbol,color){
 const rows=shapes[symbol]||shapes.spark;
 return '<svg viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true">'+rows.map((row,y)=>[...row].map((cell,x)=>cell==='1'?'<rect x="'+(x+1)+'" y="'+(y+.7)+'" width="1" height="1" fill="'+color+'"/>':'').join('')).join('')+'</svg>';
}
function sample(id,parent,name,desc,symbol,color){return {id,parent,name,desc,symbol,color,guideId:null}}
const trees={
 intellectual:legacyNodes.map(([name,desc,parent],id)=>({id,parent,name,desc,guideId:null,legacy:true})),
 physical:[
  sample('first-step',null,'First step','Take a short walk.','walk','#999cb0'),
  sample('movement','first-step','Keep moving','Complete a planned movement session.','heart','#be6a69'),
  sample('mobility','first-step','Stay mobile','Complete a stretching session.','leaf','#8caa93'),
  sample('consistent','movement','Show up','Complete three planned movement sessions.','check','#d0b886')],
 mental:[
  sample('pause',null,'Take a breath','Take a quiet moment to settle your attention.','spark','#c3bd91'),
  sample('focus','pause','Find focus','Complete one distraction-free task.','focus','#91aabe'),
  sample('reflect','pause','Reflect','Write a short reflection.','book','#b58eac'),
  sample('return','focus','Return to focus','Repeat a focused session on another day.','check','#a1b99d')],
 social:[
  sample('hello',null,'Say hello','Start a friendly conversation.','chat','#9fb7cf'),
  sample('listen','hello','Listen closely','Practice active listening in a conversation.','focus','#b0d1bf'),
  sample('connect','hello','Stay connected','Check in with a friend.','heart','#ca9892'),
  sample('follow-up','listen','Follow up','Ask a thoughtful follow-up question.','chat','#d0bc93')],
 creative:[
  sample('create',null,'First creation','Make a small original piece.','brush','#d0b886'),
  sample('sketch','create','First sketch','Draw a simple subject.','pencil','#b4a1c9'),
  sample('sound','create','Sound practice','Practice a short musical or voice exercise.','music','#9db5d2'),
  sample('revise','sketch','Refine it','Improve an earlier drawing.','check','#a3ba98')]
};

// Sample metadata. These IDs remain stable when titles and guides change.
const details={
 intellectual:[
 ['C',['Choose a topic and a specific learning goal.','Finish a focused study session and recall what you learned.']],
 ['C',['Practise flag recognition without looking at names.','Take a written or spoken quiz of 10 flags and check your answers.'],{kind:'counter',goal:10,unit:'flags'}],
 ['C',['Solve a puzzle without a hint.','Check the full continuation before recording success.']],
 ['C',['Learn the decimal digits in small chunks.','Recite 10 digits from memory and check them.','Save the result in Profile → Records → Pi recall.'],{kind:'record',metric:3,goal:10,unit:'digits'}],
 ['B',['Practise mixed flag sets.','Identify 50 flags in one quiz without hints.'],{kind:'counter',goal:50,unit:'flags'}],
 ['B',['Solve puzzles without hints.','Review each mistake and log the number solved.'],{kind:'counter',goal:25,unit:'puzzles'}],
 ['B',['Build up your recall in manageable chunks.','Recite 100 decimal digits and compare against a reliable reference.','Save the result in Profile → Records → Pi recall.'],{kind:'record',metric:3,goal:100,unit:'digits'}]
 ],
 physical:[['C',['Choose a comfortable route.','Complete your walk.']],['C',['Choose a movement session appropriate for your current level.','Finish the session and record it.']],['C',['Choose a comfortable mobility routine.','Finish the routine without forcing painful positions.']],['C',['Plan three manageable sessions.','Record each completed session.'],{kind:'counter',goal:3,unit:'sessions'}]],
 mental:[['C',['Find a quiet moment.','Pause and return your attention to the present.']],['C',['Choose one task.','Silence distractions and finish that task.']],['C',['Write down what went well and what you learned.']],['C',['Repeat a focused session on another day.','Reflect on what helped you focus.']]],
 social:[['C',['Start a friendly conversation when appropriate.']],['C',['Listen carefully and let the other person finish.']],['C',['Check in with a friend and listen to their response.']],['C',['Ask a relevant follow-up question in a conversation.']]],
 creative:[['C',['Choose an idea and make a small original piece.']],['C',['Pick a simple subject and sketch its main shapes.']],['C',['Choose a short musical or voice exercise and practise comfortably.']],['C',['Revisit an earlier drawing and improve one detail.']]]
};
for(const [domain,items] of Object.entries(trees))items.forEach((node,i)=>{
 const [difficulty,guide,tracking]=details[domain][i];
 Object.assign(node,{difficulty,guide,tracking:tracking||{kind:'manual'},sample:true});
});
trees.creative[3].hidden=true;
