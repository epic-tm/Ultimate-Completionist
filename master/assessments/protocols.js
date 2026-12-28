import {EXTENDED_PROTOCOLS,EXTENDED_PROTOCOL_VERSION,EXTENDED_GENERATOR_VERSION} from './extended-protocols.js';
export {EXTENDED_PROTOCOL_VERSION,EXTENDED_GENERATOR_VERSION};
/*
 * Public draft assessment protocols, not approval of any criterion or a secret
 * assessment bank. Separate from production catalogue, claims and saves.
 * Copyright: original instructions, factual standards references by link only.
 */
export const PROTOCOL_VERSION='2026-12-28.1';
export const GENERATOR_VERSION='uc-practice-v1';
export const SOURCES=Object.freeze({
 memory:'https://www.worldmemorychampionships.com/press/',
 calendar:'https://aa.usno.navy.mil/faq/leap_years',
 un:'https://www.un.org/en/about-us/member-states',
 observers:'https://www.un.org/en/about-us/non-member-states',
 nomenclature:'https://iupac.org/what-we-do/periodic-table-of-elements/',
 wca:'https://www.worldcubeassociation.org/regulations.html',
 timing:'https://developer.mozilla.org/en-US/docs/Web/API/Performance/now',
 probability:'https://openstax.org/books/contemporary-mathematics/pages/7-key-concepts',
 prFormula:'https://openstax.org/books/contemporary-mathematics/pages/7-formula-review',
 lens:'https://openstax.org/books/university-physics-volume-3/pages/2-4-thin-lenses',
 wave:'https://openstax.org/books/university-physics-volume-3/pages/3-introduction',
 chemistry:'https://openstax.org/books/chemistry-2e/pages/4-5-quantitative-chemical-analysis'
});
const base={
 version:PROTOCOL_VERSION,generatorVersion:GENERATOR_VERSION,stage:'Review draft only',
 assessment:'Public, transparent self-practice. Never issues verified evidence, ranks, XP, claims, unlocks or achievement completion.',
 retry:'Restart with a new seed after feedback and meaningful practice. A repeated public seed is a reproducibility check, not an unseen attempt.',
 evidence:'Independent assessor pre-registers exact allowed conditions, creates or selects unseen input outside learner control and observes the complete attempt. Retain the protocol/data version, item order, raw submitted answers, objective scoring and any permitted interruptions; redact unrelated personal information.',
 failure:'An incomplete, late, interrupted or aided supervised assessment cannot be passed. Public practice can still be useful, but a spoiled or pre-seen run is not proof of mastery.',
 safeguards:'Learner may stop at any time. Provide appropriate accessibility accommodations in advance; changed measured conditions must be reported rather than silently compared to the same standard.'
};
const define=(id,domain,title,options)=>Object.freeze({...base,id,domain,title,...options});
const related=(guide,articles=[],game='')=>({guide,articles,game});
const mentalConditions='Answers only. No calculator, scratch working, outside assistance or prompts. Independently draw each operand pair uniformly from the declared range; repeated pairs may occur by chance.';
const memoryConditions='No notes, photographs, copying, replay or aids. Source must be hidden during recall. Stopwatch, input source and exact recall limits fixed before test.';
const seq=(id,title,length,alphabet,studySeconds,recallSeconds,strictStudy=false,attempts=1)=>define(id,'mental',title,{
 category:'Memory',kind:'sequence',catalogue:'Published 263',playable:true,length,alphabet,studySeconds,recallSeconds,strictStudy,requiredAttempts:attempts,
 criterion:(alphabet==='cards'?'Perfect rank and suit order for a fresh 52-card deck.':`Exact ordered recall of ${length} ${alphabet==='binary'?'binary digits':'decimal digits'}.`)+` ${strictStudy?'Under':'Within'} ${studySeconds} seconds encoding, at most ${recallSeconds} seconds recall.`+(attempts>1?' Two independently supervised attempts with different decks.':''),
 conditions:memoryConditions,scoring:'All items must match their exact original position and count. Study and recall windows are checked separately; no partial mastery credit, though position accuracy is useful feedback.',
 limitations:(alphabet==='cards'?'Digital card-list display is practice, not a physical deck or official memory competition. ':'')+(attempts>1?'This page scores one attempt; it never certifies the required two attempts. ':'')+'A browser can expose its own source and answer key. A hidden tab, reload or timing interruption makes timed practice invalid for comparison.',
 references:[SOURCES.memory,SOURCES.timing],links:related('skill.memory',['knowledge.psychology.memory','knowledge.psychology.practice'],'memory')
});
const calendar=(id,title,count,seconds,range)=>define(id,'mental',title,{
 category:'Mental calculation',kind:'questions',catalogue:'Published 263',playable:true,count,seconds,range,
 criterion:range==='century'?'30/30 correct weekdays for distinct Gregorian dates from 1900–2099 in ten minutes; at least five dates fall in leap years.':'10/10 weekdays in three minutes within one declared Gregorian year; distinct dates spanning at least six different months.',
 conditions:'Mental calculation; no calendar, written working, calculator, hints or outside aid. Freeze one year before drawing for the single-year protocol. Use valid Gregorian dates and rejection sampling of whole distinct samples until spread rule is met.',
 scoring:'Match full English weekday or defined three-letter abbreviation; each date scores once. All correct and within total time.',
 limitations:'The public calendar generator uses UTC Gregorian date arithmetic, not locale-dependent parsing; dates are not deceptive historical local calendar conversions. The single-year browser exercise uses 1900–2099; a formal assessor must freeze the allowed year independently. For the century task, the existing leap-year rule is interpreted as dates in leap years, not only 29 February.',
 references:[SOURCES.calendar,SOURCES.timing],links:related('skill.calendar',[],'maths')
});
const multiply=(id,title,count,seconds,min,max)=>define(id,'mental',title,{
 category:'Mental calculation',kind:'questions',catalogue:'Published 263',playable:true,count,seconds,min,max,
 criterion:`${count}/${count} correct products of independent random pairs of integers ${min}–${max} in ${seconds/60} minutes.`,
 conditions:mentalConditions,scoring:'Exact integer products. Blank, skipped or late response scores zero. No credit for merely completing the number of questions. The browser uses one pass and no return to prior items; this is a practice interface choice, not a change to the published requirement.',
 limitations:'This transparent seeded generator is for practice; uploaded screenshots or local scores are not proof that the learner did the mental working independently.',
 references:[SOURCES.timing],links:related('skill.mental-maths',['knowledge.mathematics.linear-equations'],'maths')
});
const flags=(id,title,count,starter)=>define(id,'intellectual',title,{
 category:'Geography',kind:'questions',catalogue:'Published 263',playable:true,count,starter,
 criterion:starter?'50/50 free-recall names from a fixed proposed 75-entry country roster spanning six regions; independently sampled without replacement.':'All 195/195 names of the 193 UN member countries and two observer entries in one shuffled unaided pass.',
 conditions:'One pass, no options, hints, map labels, searching or feedback before final submission. Country names accepted only via an explicitly frozen alias policy. Proposed starter roster requires approval before verification.',
 scoring:'Normalize case, spacing, punctuation and diacritics; require exact accepted name, no fuzzy matching. A bare ambiguous name is not accepted. Paired near-identical flags are marked for reviewer attention rather than silently granting credit.',
 limitations:'Integrated game assets are standardized four-by-three identification illustrations, not official aspect-ratio/colour reproductions. Indonesia/Monaco and Chad/Romania can be ambiguous; verify exact flag key and visual conditions before formal assessment. No verified flag result is produced here even if all practice answers match.',
 references:[SOURCES.un,SOURCES.observers,'https://github.com/lipis/flag-icons/tree/800b69b1fdc022f14592d15ee4335d1db3b0f723'],links:related('skill.geography',['knowledge.geography.coordinates','knowledge.geography.projections'],'world')
});
const spoken=(id,title,count,attempts)=>define(id,'mental',title,{
 category:'Memory',kind:'protocol-only',catalogue:'Candidate',playable:false,length:count,alphabet:'digits',requiredAttempts:attempts,
 criterion:`${count} independently random decimal digits heard once at one per second; exact sequential recall ${count===30?'within three minutes':'strictly under five minutes on each of two new independently generated sequences'}.`,
 conditions:'Qualified independent proctor reads or plays a timing-validated one-digit-per-second recording once; no visual display, replay, notes or writing during presentation. Record source sequence, timing and submitted recall.',
 scoring:'Exact order and length; timing and no-aid requirements assessed independently.',
 limitations:'Browser speech synthesis voices, scheduling and audio latency vary. This review supplies testable sequence generation and protocol, not a calibrated auditory practice player.',
 references:[SOURCES.memory],links:related('skill.memory',['knowledge.psychology.memory'],'memory')
});
const cube=(id,title,threshold,onehanded=false)=>define(id,'physical',title,{
 category:'Dexterity',kind:'protocol-only',catalogue:'Published 263',playable:false,threshold,
 criterion:`Average of five ${onehanded?'one-handed ':''}3×3 solves strictly below ${threshold.toFixed(2)} seconds.`,
 conditions:'Official WCA result preferred. Otherwise independent observer, fresh WCA random-state scrambles from an accepted generator, WCA-compatible timer, inspection and recorded penalties. '+(onehanded?'Observe one-handed restrictions.':''),
 scoring:'Drop fastest and slowest of five; calculate mean of middle three. One DNF/DNS may be dropped as worst; two or more means DNF. Apply judge-confirmed penalties before calculation; report according to WCA rounding rules.',
 limitations:'This module does not generate scrambles, simulate authoritative judging or certify results. Local calculation tests only the average-from-confirmed-results rule.',
 references:[SOURCES.wca],links:related('skill.speedcubing',[],'')
});
export const PROTOCOLS=Object.freeze([
 multiply('m-arithmetic','Mental Maths',20,300,10,99),
 multiply('m-bigmath','The Human Calculator',10,600,100,999),
 calendar('m-calendar10','Daykeeper',10,180,'year'),
 calendar('m-calendar','Human Calendar',30,600,'century'),
 seq('m-digits','Number Vault',100,'digits',300,300),
 seq('m-digits60','Minute to Remember',60,'digits',60,180),
 seq('m-binary','Binary Brain',100,'binary',300,300),
 seq('m-deck','Mind Palace',52,'cards',600,300),
 seq('m-deck300','Five Minutes of Memory',52,'cards',300,300,true),
 seq('m-deck120','Full Deck',52,'cards',120,300,true),
 seq('m-deck60','Memory Master',52,'cards',60,300,true,2),
 seq('m-deck30','Blink and You Miss It',52,'cards',30,300,true,2),
 flags('i-flags50','Standard Bearer',50,true),
 flags('i-flags','Flying Colours',195,false),
 define('i-periodic','intellectual','Periodic',{
 category:'Science',kind:'questions',catalogue:'Published 263',playable:true,count:118,
 criterion:'118/118 shuffled atomic numbers; identify correct element name and case-sensitive chemical symbol, no aids.',
 conditions:'Use an explicitly dated IUPAC 118-element factual key; no periodic table, notes or hints. Accepted spelling variants are the already published aluminium/aluminum and caesium/cesium; retain current IUPAC sulfur. Symbols must have correct case.',
 scoring:'One point only when name AND symbol match. No prompt reused within one pass. No timer imposed by the published criterion.',
 limitations:'Public facts aid study. Official adjudication must freeze the language, naming variants and answer key; no certification produced.',
 references:[SOURCES.nomenclature],links:related('skill.chemistry',['knowledge.chemistry.atoms'],'knowledge')
 }),
 define('p-type','physical','Keyboard Wizard',{
 category:'Dexterity',kind:'typing',catalogue:'Published 263',playable:true,seconds:60,requiredAttempts:3,
 criterion:'At least 100 standard WPM and 98% character accuracy in EACH of three distinct one-minute tests.',
 conditions:'Fresh sufficiently long English passages; physical keyboard or explicitly predeclared input setup; no paste, autocorrect, macros or outside assistance. Start timer on the first accepted character; count continuous 60 seconds. Five-character word equivalent including spaces/punctuation.',
 scoring:'Gross attempts and corrected characters are not conflated: WPM = correct final positional characters ÷ 5 per 60 seconds. Practice reports final positional accuracy AND uncorrected per-insertion accuracy. Suggested supervised benchmark uses final positional accuracy with raw insertion accuracy as supplementary disclosure; freeze this scoring interpretation before approval.',
 limitations:'Browser input, IME, layout, hardware, autocorrection and latency vary. Block paste/drop/replacement in practice and flag hidden tabs; a determined browser user can still manipulate the client. A single practice pass never meets the three-test requirement; no scores sent or stored.',
 references:[SOURCES.timing],links:related('skill.hand-coordination',['knowledge.psychology.practice'],'typing')
 }),
 define('m-signedsum','mental','Running Total',{
 category:'Mental calculation',kind:'paced-sum',catalogue:'Candidate',playable:true,count:10,itemsPerRound:8,intervalSeconds:3,answerSeconds:15,
 criterion:'8/10 correct final sums of eight signed two-digit integers, each presented once every three seconds; at least two negatives in each sequence.',
 conditions:'No calculator, notes or written working during presentation. One new signed list per round, no replay. Review proposes a 15-second answer window for consistent practice; candidate did not specify an answer limit and this is not published.',
 scoring:'Compare exact integer final sum, one point per round. Practice diagnostic threshold 8/10; freeze answer timing before independent review.',
 limitations:'Browser timing may drift, and visually paced presentation measures the displayed task rather than independently administered working-memory ability.',
 references:[SOURCES.timing],links:related('skill.mental-maths',['knowledge.psychology.memory'],'maths')
 }),
 define('m-pattern','mental','Pattern Keeper',{
 category:'Memory',kind:'patterns',catalogue:'Candidate',playable:true,count:12,intervalSeconds:10,gridSize:5,
 criterion:'Reconstruct at least 11 of 12 originally presented 5×5 binary patterns exactly in order, total presentation two minutes.',
 conditions:'Independent novel patterns with roughly balanced marked cells; present sequentially for 10 seconds each. No screenshots, notes, replay or aids. Recall one grid at a time in original order.',
 scoring:'Complete exact 25-cell match per pattern; 11/12 diagnostic threshold. Candidate has no declared recall limit yet; self-paced practice, formal assessor must freeze recall limit before publication.',
 limitations:'Public pattern generator uses fixed 12 or 13 marked cells chosen without replacement; accessibility review must keep the actual visual-memory construct in mind.',
 references:[SOURCES.memory,SOURCES.timing],links:related('skill.spatial',['knowledge.psychology.memory'],'memory')
 }),
 define('i-probability','intellectual','Against the Odds',{
 category:'Mathematics',kind:'questions',catalogue:'Candidate',playable:true,count:10,
 criterion:'At least 8 of 10 fresh probability tasks across conditional probability, independence, combinations and expected values, including one misleading-intuition scenario.',
 conditions:'Public original problem structures; no timed limit in candidate criterion. State fraction or decimal to four places as appropriate, show working separately for supervised assessment; calculator policy frozen by assessor.',
 scoring:'Automatic numerical practice marks visible answers. Require reasoning, correct conditions and appropriate units through independent review for actual candidate; no automatic pass from numeric score. At least one task deliberately tests dependent/independent intuition.',
 limitations:'Public generated tasks are not official exams, secret items, or validated difficulty norms. Numerical answer practice cannot establish reasoning quality by itself.',
 references:[SOURCES.probability,SOURCES.prFormula],links:related('skill.mathematics',['knowledge.mathematics.probability','knowledge.mathematics.statistics'],'maths')
 }),
 define('i-optics','intellectual','Bending Light',{
 category:'Science',kind:'questions',catalogue:'Candidate',playable:true,count:10,
 criterion:'Correctly solve at least 8 of 10 unseen optics problems including ray diagrams, image formation and wave interference; explain two real applications.',
 conditions:'Original safe paper/theory problems only, no optical apparatus or lasers. Use stated sign convention and SI/unit instructions. Sketch ray diagrams on paper and explain applications in your own words.',
 scoring:'Eight automatically checked numerical/conceptual final answers and two explicitly manual-marked ray/application tasks. Practice reports diagnostic score and pending manual items; independent assessor checks reasoning, diagrams, applications and units against rubric.',
 limitations:'This is a practice blueprint, not an official question bank or a physics qualification. No dangerous apparatus, and no score automatically establishes full criterion.',
 references:[SOURCES.lens,SOURCES.wave],links:related('skill.science',['knowledge.physics.energy'],'knowledge')
 }),
 define('i-titration','intellectual','The Endpoint (paper practice)',{
 category:'Science',kind:'questions',catalogue:'Candidate',playable:true,count:5,
 criterion:'Candidate requires actual supervised low-risk quantitative acid-base analysis and concentration within agreed uncertainty. This paper practice is only the quantitative reasoning prerequisite.',
 conditions:'Use hypothetical instructor-supplied data for an abstract monoprotic analyte and standard solution; no reagents, setup, procedure or home experiment. Calculator allowed in this paper exercise.',
 scoring:'Select concordant readings (per explicitly supplied agreement rule), compute concentration, convert units, and express uncertainty. Five numerical practice checks; no automatic mastery threshold because practical lab work is absent.',
 limitations:'Paper-only calculation cannot verify safe laboratory technique, apparatus use, calibration, actual endpoint, or chemical handling. Actual practical task requires appropriate teacher-approved setup and qualified supervision.',
 references:[SOURCES.chemistry],links:related('skill.chemistry',['knowledge.chemistry.acids','knowledge.chemistry.moles','knowledge.mathematics.statistics'],'knowledge')
 }),
 spoken('m-spoken30','Listen Closely',30,1),
 spoken('m-spoken60','Echo Chamber',60,2),
 define('p-reflex','physical','Lightning Reflexes',{
 category:'Dexterity',kind:'protocol-only',catalogue:'Published 263',playable:false,
 criterion:'Two separately pre-registered sessions, each with at least 30 valid simple visual reaction trials and median strictly below 180 ms.',
 conditions:'Independent lab-appropriate observation and timing calibration, apparatus/display/input method, random foreperiods and anticipation rejection rules specified BEFORE collection. No post hoc trial exclusion or correction from guessed hardware latency.',
 scoring:'Report median and trial count for each session, IQR and full pre-registered exclusion reasons. Each session must meet threshold; equality at 180 ms does not pass. Review calculation helper accepts already classified records only.',
 limitations:'The existing Reflex Lab trains attention; browser latency cannot establish physiological reaction time without actual calibration. This protocol has no calibrated apparatus or browser result award.',
 references:[SOURCES.timing],links:related('skill.reflex',['knowledge.psychology.practice'],'reflex')
 }),
 cube('p-cube30','Speedcuber',30),
 cube('p-cube20','The Twenty-Second Barrier',20),
 cube('p-cube10','Beyond the Turn',10),
 cube('p-cube-oh','One Hand, One World',45,true),
 ...EXTENDED_PROTOCOLS.map(p=>define(p.id,p.domain,p.title,{...p,version:EXTENDED_PROTOCOL_VERSION,generatorVersion:EXTENDED_GENERATOR_VERSION}))
]);
const lookup=new Map(PROTOCOLS.map(p=>[p.id,p]));
export function getProtocol(id){const parts=String(id||'').split('/');if(parts.length>2)return null;const p=lookup.get(parts.at(-1));return p&&(parts.length!==2||parts[0]===p.domain)?p:null}
export const playableProtocols=()=>PROTOCOLS.filter(p=>p.playable);
