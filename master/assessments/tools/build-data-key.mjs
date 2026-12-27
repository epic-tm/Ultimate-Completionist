/* Generate a public review snapshot of factual keys; does not modify production.
 * Usage: node master/assessments/tools/build-data-key.mjs > docs/master/ASSESSMENT-DATA-KEYS.json
 * Requires the integrated final game roster, all SVG flag files and element key.
 */
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {WORLD} from '../../games/world-data.js';
import {ELEMENTS} from '../../games/extra-data.js';
import {buildFlagKey,elementKeyVersion} from '../engine.js';
import {PROTOCOL_VERSION,GENERATOR_VERSION,SOURCES} from '../protocols.js';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const flagKey=buildFlagKey(WORLD),elementVersion=elementKeyVersion(ELEMENTS);
const rows=await Promise.all(flagKey.rows.map(async row=>{
 const path='master/games/assets/flags/'+row.code.toLowerCase()+'.svg';
 const file=new URL('../../games/assets/flags/'+row.code.toLowerCase()+'.svg',import.meta.url);
 const svg=await readFile(file);
 if(!svg.toString().startsWith('<svg'))throw new Error('Invalid local flag artwork: '+row.code);
 return {...row,assetPath:path,sha256:sha(svg)}
}));
const manifest={
 protocolVersion:PROTOCOL_VERSION,generatorVersion:GENERATOR_VERSION,
 status:'Public review key snapshot; not yet approved as the official UC verification key. No learner answers or account data.',
 flagKey:{
  version:flagKey.version,rosterCount:rows.length,scope:'193 UN members + two observer entries; integrated reviewed game roster snapshot',
  rosterSource:[SOURCES.un,SOURCES.observers,'master/games/country-roster.tsv','master/games/WORLD-EXPLORER-DATA.md'],
  artworkSource:'flag-icons commit 800b69b1fdc022f14592d15ee4335d1db3b0f723; MIT license retained in master/games/assets/flags/LICENSE.txt',
  artworkLimitation:'Standardized four-by-three identification illustrations, not official aspect-ratio/colour reproductions. Formal assessment must specify a reviewed exact flag key and ambiguity conditions; near-identical flags explicitly require review.',
  aliasPolicy:'v1: case/spacing/diacritic/punctuation normalization; explicit common and official names; no fuzzy matching or bare Congo/Korea; colliding aliases removed.',
  rosterAndAliasSha256:sha(JSON.stringify(flagKey.rows)),starter75:flagKey.starter,
  starterStatus:'Author-proposed, six-region fixed 75 list; freeze after owner review, not final approved scope.',
  rows
 },
 elementKey:{version:elementVersion,source:SOURCES.nomenclature,scope:'118 atomic numbers, element names and case-sensitive symbols',sha256:sha(JSON.stringify(ELEMENTS)),rows:ELEMENTS},
 note:'The browser displays a lightweight public data fingerprint for reproducing practice. SHA256 manifests record review snapshot bytes but are not authentic signatures or proof of independent administration.'
};
process.stdout.write(JSON.stringify(manifest,null,2)+'\n');
