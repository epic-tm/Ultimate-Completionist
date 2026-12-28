// Original instructional schematics; no product assets, photographs or copied diagrams.
// Text labels supplement colour and each figure has a complete accessible description.
const D=(body,caption,alt=caption)=>({markup:`<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${alt}" viewBox="0 0 400 180" fill="none"><style>text{font:15px system-ui,sans-serif;fill:#eee}.line{stroke:#bfbfbf;stroke-width:2}.accent{stroke:#e5ca73;stroke-width:2}.tile{fill:#494949;stroke:#bbb;stroke-width:2}.green{fill:#314f3d;stroke:#91cc81;stroke-width:2}.muted{fill:#bcbcbc}.small{font-size:13px}</style>${body}</svg>`,caption});
const arr=(x,y)=>`<path class="accent" d="M${x} ${y}h14m-5 -5l5 5 -5 5"/>`;
const tile=(x,y,w,h,t,cls='tile')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${cls}"/><text x="${x+w/2}" y="${y+h/2+5}" text-anchor="middle">${t}</text>`;
export const foundationDiagrams={
 'cube-stages':D(
  '<text x="12" y="18">Find matching pieces</text>'+
  tile(12,28,47,37,'A')+tile(59,28,47,37,'B','green')+tile(106,28,47,37,'C','green')+
  '<text x="12" y="83">Corner: A B C</text>'+
  tile(239,28,47,37,'B','green')+tile(286,28,47,37,'C','green')+
  '<text x="239" y="83">Edge: B C</text><path d="M82 94H310" class="accent" stroke-dasharray="4 4"/><text x="200" y="111" text-anchor="middle">Match B and C; A = first-face colour</text>'+
  tile(12,127,81,35,'Cross')+arr(98,145)+tile(117,127,71,35,'F2L','green')+arr(193,145)+tile(212,127,71,35,'OLL')+arr(288,145)+tile(307,127,81,35,'PLL'),
  'Symbolic colour groups (not a physical sticker layout): a corner with first-face colour A and other colours B/C pairs with the B/C edge. Cross first, then four F2L pairs, last-layer orientation, and permutation.'),
 'juggling-beats':D(
  '<text x="12" y="17">Alternating throws: siteswap 3</text>'+
  Array.from({length:6},(_,i)=>`<text x="${45+i*64}" y="42" text-anchor="middle">${i} ${i%2?'L':'R'}</text><path d="M${45+i*64} 49V158" stroke="#525252" stroke-dasharray="3 5"/>`).join('')+
  ['A','B','C'].map((ball,i)=>{const x=45+i*64,y=67+i*41,end=x+192;return `<text x="12" y="${y+5}">${ball}</text><circle cx="${x}" cy="${y}" r="5" class="tile"/><path class="accent" d="M${x+6} ${y}H${end-5}m-7 -5l7 5 -7 5"/><circle cx="${end}" cy="${y}" r="5" class="green"/><text x="${(x+end)/2}" y="${y-7}" text-anchor="middle" class="small">+3 beats</text>`;}).join('')+
  '<text x="12" y="173" class="small">Left to right = time; not flight height.</text>',
  'R throws at beats 0, 2 and 4; L at beats 1, 3 and 5. Ball A travels 0→3, B 1→4, C 2→5. This timing diagram maps the three-beat crossing throws, not the physical flight shape.'),
 'faro-weave':D(
  '<text x="12" y="18">A: top half</text><text x="217" y="18">B: bottom half</text>'+
  Array.from({length:4},(_,i)=>tile(12+i*45,28,41,34,'A'+(i+1),'green')).join('')+
  Array.from({length:4},(_,i)=>tile(217+i*45,28,41,34,'B'+(i+1))).join('')+
  '<path class="accent" d="M98 68V79H184M302 68V79H216M200 79V97m-5 -5l5 5 5 -5"/><text x="12" y="116">Out-weave: alternate, A first</text>'+
  Array.from({length:8},(_,i)=>tile(12+i*47,124,43,35,(i%2?'B':'A')+(Math.floor(i/2)+1),i%2?'tile':'green')).join(''),
  'Four-card packet model of a perfect out-faro: A1, B1, A2, B2, A3, B3, A4, B4. A full-deck faro uses two equal 26-card halves; an in-faro begins B1 instead. Check every position, not just outer cards.'),
 'pen-slots':D(
  '<text x="11" y="17">Finger slots</text>'+
  [0,1,2,3].map((i)=>`<rect x="${29+i*92}" y="38" width="56" height="43" class="tile"/><text x="${57+i*92}" y="64" text-anchor="middle">${i+1}</text><text x="${57+i*92}" y="98" text-anchor="middle" class="small">${['Index','Middle','Ring','Little'][i]}</text>`).join('')+
  '<path class="accent" d="M166 29H224" stroke-width="8"/><text x="195" y="20" text-anchor="middle" class="small">23 slot</text>'+
  '<path class="line" d="M155 108H247"/><text x="201" y="122" text-anchor="middle" class="small">T = thumb (not shown)</text>'+
  tile(12,137,112,32,'Entry: 23')+arr(131,153)+tile(150,137,99,32,'Move')+arr(257,153)+tile(276,137,112,32,'Finish: 12','green'),
  'Numbered finger positions: 1 index, 2 middle, 3 ring, 4 little finger; T thumb. The 23 slot is between middle and ring. Example transition record: start in 23, execute a learned move, finish in 12; this is a notation diagram, not a demonstration of the movement path.')
};
