// Reviewed, case-insensitive capital-name retrieval. Capital roles and canonical
// answers always come from WORLD. Alternative names are intentionally explicit:
// a different city, partial name, historical seat or guessed spelling is not an alias.
const WUP='https://population.un.org/wup/downloads/?tab=Cities';
const wup=(...names)=>names.map(name=>({name,source:WUP}));
const aliases=(source,...names)=>names.map(name=>({name,source}));

// Parenthesised same-city spellings in capital-source.tsv (UN WUP 2025,
// File 20; CC BY 3.0 IGO). Other role rows are NOT aliases. In particular,
// Al-Quds alone is ambiguous between the qualified Jerusalem claims.
export const CAPITAL_ALIASES=Object.freeze({
 AE:wup('Abū Ẓabī'),AT:wup('Wien'),AZ:wup('Bakı'),BE:wup('Bruxelles'),
 BH:wup('Al-Manāmah'),CH:wup('Berne'),CU:wup('La Habana'),CY:wup('Lefkosia'),
 CZ:wup('Praha'),DK:wup('København'),DZ:wup('El Djazaïr'),EG:wup('Al-Qahirah'),
 FI:wup('Helsingfors'),GR:wup('Athína'),GT:wup('Ciudad de Guatemala'),
 IT:wup('Roma'),KH:wup('Phnum Pénh'),KW:wup('Al Kuwayt'),LA:wup('Viangchan'),
 LB:wup('Bayrūt'),LY:wup('Ţarābulus'),MH:wup('Mājro'),MX:wup('Ciudad de México'),
 OM:wup('Masqąt'),PA:wup('Ciudad de Panamá'),PL:wup('Warszawa'),PT:wup('Lisboa'),
 QA:wup('Ad-Dawhah'),RO:wup('București'),RS:wup('Beograd'),RU:wup('Moskva'),
 SA:wup('Ar-Riyāḑ'),SD:wup('Al-Kharṭūm'),SO:wup('Muqdisho'),SY:wup('Dimashq'),
 TH:wup('Krung Thep Maha Nakhon'),TM:wup('Aşgabat'),UA:wup('Kiev'),
 UZ:wup('Toshkent'),VN:wup('Hà Nội'),YE:wup("Şan'ā'"),
 // Explicit short/alternate names independently sourced for this same place.
 AG:aliases('https://ungegn.un.org/dashboard/cities/details?id=221',"St John's"),
 GD:aliases('https://ungegn.un.org/dashboard/cities/details?id=193',"St George's"),
 LK:[
  ...aliases('https://www.emb-seoul.gov.lk/en/srilanka-at-glance','Sri Jayewardenepura Kotte'),
  ...aliases('https://kotte.mc.gov.lk/index.php?Itemid=175&id=25&lang=en&option=com_content&view=article','Sri Jayawardanapura Kotte'),
  ...aliases('https://www.uda.gov.lk/attachments/dev-plans-2021-2030/kotte_development_plan_Eng.pdf.pdf','Sri Jayawardhanepura Kotte')
 ],
 LU:[...wup('Luxembourg-Ville'),...aliases('https://ungegn.un.org/dashboard/cities/details?id=146','Luxembourg')],
 MM:aliases('https://geonames.nga.mil/geonames/GNSSearch/GNSDocs/pdfdocs/fnc/Burma_Statement_Latest.pdf','Naypyidaw','Naypyitaw'),
 NR:wup('Yaren')
});

// No approximate spelling / edit-distance checks, token reordering or generic city
// suffix stripping. Typography alone is normalised. The two special Latin letters
// below cover the explicitly sourced København and Bakı forms on English keyboards.
export function normalizeCapitalAnswer(value){
 if(typeof value!=='string'||value.length>120)return '';
 return value.normalize('NFD').toLowerCase().replace(/\p{M}/gu,'')
  .replace(/ø/g,'o').replace(/ı/g,'i')
  .replace(/['’‘ʻʼ]/gu,'').replace(/\./g,'')
  .replace(/[,‐‑‒–—-]/gu,' ').trim().replace(/\s+/gu,' ');
}

export function capitalAlternatives(row){
 const canonical=normalizeCapitalAnswer(row.capital),seen=new Set([canonical]);
 return (Object.hasOwn(CAPITAL_ALIASES,row.code)?CAPITAL_ALIASES[row.code]:[]).filter(({name})=>{
  const normalized=normalizeCapitalAnswer(name);
  if(!normalized||seen.has(normalized))return false;
  seen.add(normalized);return true;
 });
}
export function capitalAnswer(value,expected,alternatives=[]){
 const normalized=normalizeCapitalAnswer(value);
 return !!normalized&&[expected,...alternatives.map(a=>a.name)].some(name=>normalizeCapitalAnswer(name)===normalized);
}
