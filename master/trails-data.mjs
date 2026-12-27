const link=(module,params={})=>module+'?'+new URLSearchParams(params);
const article=id=>link('knowledge/index.html',{mode:'encyclopedia',entry:id});
const guide=id=>link('knowledge/index.html',{mode:'handbook',entry:id});
const recall=id=>link('recall/index.html',{guide:id});
const game=(id,variant)=>link('games/index.html',{game:id,...(variant?{variant}:{})});
const atlas=id=>link('atlas.html',{achievement:id});
export const paths=[
 {id:'geography',name:'World geography',tag:'Flags & maps',icon:'encyclopedia',summary:'Build geographic understanding and move towards recognising national flags without relying on multiple-choice guesses.',steps:[
 ['Diagnose','Try a World Explorer session. Record which countries or regions you confuse.',game('world','flags'),'Try game'],
 ['Learn','Study how coordinates describe locations, then use the geography guide for flags and capitals.',article('knowledge.geography.coordinates'),'Read article'],
 ['Practise','Train small groups of flags, then mix regions and identify unfamiliar order.',guide('skill.geography'),'Open guide'],
 ['Correct','Return to World Explorer. Repeat missed items without using answer choices as clues.',game('world','flags'),'Practise'],
 ['Verify','Standard Bearer: read the actual 50-flag requirement and evidence criteria.',atlas('intellectual/i-flags50'),'View standard'],
 ['Retain','Recall geographical concepts later and test new samples rather than memorising one fixed order.',recall('skill.geography'),'Review cards']
 ]},
 {id:'mental-maths',name:'Mental maths',tag:'Calculation',icon:'academics',summary:'Use structured practice, error correction and mental calculation rather than racing through repeated familiar problems.',steps:[
 ['Diagnose','Try a Maths Rush session without written aids. Identify slow operations and recurring mistakes.',game('maths','arithmetic'),'Try game'],
 ['Learn','Study the mental maths guide and understand decomposing and recombining numbers.',guide('skill.mental-maths'),'Open guide'],
 ['Practise','Play arithmetic challenges; try a different number range after achieving accuracy.',game('maths','arithmetic'),'Practise'],
 ['Correct','Use the guide to diagnose calculation errors and retry with new examples.',guide('skill.mental-maths'),'Fix mistakes'],
 ['Verify','Mental Maths: 20 independently generated two-digit multiplication pairs in five minutes, mentally.',atlas('mental/m-arithmetic'),'View standard'],
 ['Retain','Review the guide’s linked prompts and practise again with unseen pairs after a delay.',recall('skill.mental-maths'),'Review cards']
 ]},
 {id:'running',name:'First run',tag:'Endurance',icon:'atlas',summary:'Build an uninterrupted 1 km run safely. Physical performance requires real-world practice; no minigame score substitutes.',steps:[
 ['Diagnose','Read the running entry point. Choose an appropriate effort and measure your starting ability safely.',guide('skill.running'),'Open guide'],
 ['Learn','Understand motion, speed and distance before using a measured route.',article('knowledge.physics.motion'),'Read article'],
 ['Practise','Follow the guide’s progressive sessions, adjusting for discomfort and recovery.',guide('skill.running'),'Train safely'],
 ['Correct','Review common technique and pacing mistakes; plan the next practice target in Dailies.','../index.html#dashboard','Open Dailies'],
 ['Verify','First Steps: run 1 km continuously without a walking break. Check the evidence requirement.',atlas('physical/p-run1'),'View standard'],
 ['Retain','Use the guide-linked recall prompts, and reassess the skill with safe repeated practice over time.',recall('skill.running'),'Review cards']
 ]}
,
 {id:'memory',name:'Memory training',tag:'Mental',icon:'recall',summary:'Train ordered recall by encoding, chunking and retrieving a new sequence, not memorising one repeated test.',steps:[
 ['Diagnose','Try a fresh short digit sequence. Record exactly how many positions you recall correctly.',game('memory','digits'),'Try memory'],
 ['Learn','Understand encoding, retrieval and why repeated reading is not the same as recall.',article('knowledge.psychology.memory'),'Read article'],
 ['Practise','Use a technique from the memory guide, then recall new sequences without notes.',guide('skill.memory'),'Open guide'],
 ['Correct','Review missed positions, compare encoding strategies and test a different random sequence.',game('memory','digits'),'Replay'],
 ['Verify','Number Vault: read the actual 100-random-digit, five-minute exact-recall standard.',atlas('mental/m-digits'),'View standard'],
 ['Retain','Review the linked memory prompts and test new sequences after a delay.',recall('skill.memory'),'Review cards']
 ]},
 {id:'chess',name:'Strategic chess',tag:'Intellectual',icon:'atlas',summary:'Practise tactical recognition and independent game analysis. The platform does not simulate a chess game or award online Elo.',steps:[
 ['Diagnose','Play a normal rapid chess game on your own board or account. Note recurring tactical errors; begin with the guide.',guide('skill.chess'),'Open guide'],
 ['Learn','Understand valid reasoning and the role of deliberate practice; connect this to candidate moves.',article('knowledge.philosophy.logic'),'Read article'],
 ['Practise','Solve original legal tactical positions in Strategy Arena, then apply the same ideas in a real chess game outside this platform.',game('strategy','mate-in-one'),'Open chess practice'],
 ['Correct','Analyse the game without an engine first, then compare errors and improve your next decision.',article('knowledge.psychology.practice'),'Review method'],
 ['Verify','The Strategist: reach 1,000 online rapid rating on an approved platform scale; a local checklist does not count.',atlas('intellectual/i-chess1000'),'View standard'],
 ['Retain','Use the linked guide prompts and revisit unfamiliar positions without seeing solutions.',recall('skill.chess'),'Review cards']
 ]},
 {id:'visual-art',name:'Observational art',tag:'Creative',icon:'handbook',summary:'Develop independent visual observation, proportion and shading through original drawing; avoid tracing and generated substitutes.',steps:[
 ['Diagnose','Draw a simple household object from observation. Keep the first attempt for comparison.',guide('skill.visual-art'),'Open guide'],
 ['Learn','Explore visual elements, composition, form, light and space.',article('knowledge.arts.composition'),'Read article'],
 ['Practise','Use the guide’s progressive exercises: proportion first, perspective next, then shading.',guide('skill.visual-art'),'Practice plan'],
 ['Correct','Compare the drawing against the physical subject. Identify one proportion or value error and redraw.',article('knowledge.arts.form'),'Study form'],
 ['Verify','First Impression: complete an original observational still-life drawing using proportion, perspective and shading.',atlas('creative/c-art'),'View standard'],
 ['Retain','Recall concepts and draw a different object without copying the previous solution.',recall('skill.visual-art'),'Review cards']
 ]},
 {id:'programming',name:'Programming',tag:'Technical',icon:'academics',summary:'Learn to reason about input, output and failure cases, then demonstrate a useful functioning program that you wrote independently.',steps:[
 ['Diagnose','Explain what an input, function and output are. Identify which part of a small program you cannot yet write.',guide('skill.programming'),'Open guide'],
 ['Learn','Read the explanation of algorithms, functions and tests with a worked example.',article('knowledge.computing.programming'),'Read article'],
 ['Practise','Write a small useful program in your chosen editor, using the guide as a practice plan.',guide('skill.programming'),'Practice plan'],
 ['Correct','Test ordinary, boundary and invalid inputs. Fix the bug rather than memorising one answer.',article('knowledge.engineering.design'),'Review iteration'],
 ['Verify','Hello World: independently produce a useful input/output program that handles invalid input without crashing.',atlas('technical/t-program'),'View standard'],
 ['Retain','Review the guide prompts, then build a different small program without copying the original.',recall('skill.programming'),'Review cards']
 ]},
 {id:'morse',name:'Morse code',tag:'Communication',icon:'games',summary:'Learn to receive and produce Morse patterns, then independently encode and decode all letters and digits. Practise on a simulator, not public radio.',steps:[
 ['Diagnose','Try the Morse code challenge in Knowledge Arena. Note characters you confuse.',game('knowledge','morse-code'),'Try challenge'],
 ['Learn','Learn the core timing and recognition method in the Morse guide.',guide('skill.morse'),'Open guide'],
 ['Practise','Practise short groups and mix known characters with new ones; use character recognition and production.',game('knowledge','morse-code'),'Practise'],
 ['Correct','Compare mismatches and return to the guide to correct rhythm and character confusions.',guide('skill.morse'),'Fix mistakes'],
 ['Verify','Dot Dash: encode and decode all 26 letters and 10 digits from memory, not multiple-choice recognition alone.',atlas('communication/k-morse'),'View standard'],
 ['Retain','Review linked prompts, then translate unfamiliar strings with no reference.',recall('skill.morse'),'Review cards']
 ]},
 {id:'voice',name:'Character voice',tag:'Creative',icon:'handbook',summary:'Develop a distinct, sustained original character voice through comfortable technique, listening and feedback. Never force pitch, volume or throat tension.',steps:[
 ['Diagnose','Record a short original spoken line at a comfortable volume. Listen for changes you can control without strain.',guide('skill.voice'),'Open guide'],
 ['Learn','Understand pitch and intervals; use the practical guide for gentle voice technique.',article('knowledge.music.intervals'),'Read article'],
 ['Practise','Try short original lines in different emotional contexts with a distinct but comfortable sound.',guide('skill.voice'),'Practice plan'],
 ['Correct','Listen back to the recording, choose one change, then retry. Stop if anything hurts or causes persistent hoarseness.',article('knowledge.psychology.practice'),'Review method'],
 ['Verify','Second Voice: sustain one distinct original character voice across three original lines in different contexts, without voice conversion or strain.',atlas('creative/c-voice1'),'View standard'],
 ['Retain','Use guide prompts, then repeat with new original lines after a break.',recall('skill.voice'),'Review cards']
 ]},
 {id:'typing',name:'Touch typing',tag:'Physical',icon:'games',summary:'Improve accuracy, independence and speed with unfamiliar text, comfortably and without excessive tension.',steps:[
 ['Diagnose','Complete a Type Battle speed test with unfamiliar text. Record accuracy as well as words per minute.',game('typing','speed'),'Try typing'],
 ['Learn','Study the hand-coordination guide for efficient and accurate practice.',guide('skill.hand-coordination'),'Open guide'],
 ['Practise','Practise accuracy mode before speed; correct errors and gradually vary the text.',game('typing','accuracy'),'Practise'],
 ['Correct','Use feedback to identify weak keys, compare new trials and prioritise accuracy rather than rushing.',article('knowledge.psychology.practice'),'Review method'],
 ['Verify','Keyboard Wizard: at least 100 WPM and 98% accuracy in three separate one-minute tests; verify independently.',atlas('physical/p-type'),'View standard'],
 ['Retain','Review linked concepts and repeat speed/accuracy practice with new text after a delay.',recall('skill.hand-coordination'),'Review cards']
 ]}
,
 {id:'cooking',name:'Home kitchen',tag:'Practical',icon:'dailies',summary:'Plan and prepare a balanced meal from basic ingredients while practising safe preparation, cooking and cleanup.',steps:[
 ['Diagnose','Choose a simple meal you have not prepared independently. Identify ingredients, utensils and any skills you need.',guide('skill.cooking'),'Open guide'],
 ['Learn','Study food safety, including avoiding cross-contamination and following appropriate storage guidance.',article('knowledge.practical.food-safety'),'Read article'],
 ['Practise','Use the guide to plan, shop and prepare a meal in a safe kitchen with suitable supervision if needed.',guide('skill.cooking'),'Practice plan'],
 ['Correct','Review preparation steps and cleanup; note one timing, technique or food-safety correction for the next meal.',article('knowledge.practical.food-safety'),'Review safety'],
 ['Verify','Home Kitchen: independently prepare one complete balanced meal from basic ingredients, demonstrating safe preparation and cleanup.',atlas('practical/r-meal'),'View standard'],
 ['Retain','Review the linked safety and cooking prompts, then prepare a different balanced meal later.',recall('skill.cooking'),'Review cards']
 ]},
 {id:'language',name:'New language',tag:'Communication',icon:'encyclopedia',summary:'Develop independent reception, production and interaction in an additional language rather than relying solely on app streaks.',steps:[
 ['Diagnose','Try a short everyday listening, reading, speaking and writing task in your target language.',guide('skill.language-learning'),'Open guide'],
 ['Learn','Understand what CEFR proficiency describes and how to select suitable learning material.',article('knowledge.languages.proficiency'),'Read article'],
 ['Practise','Use the guide to combine retrieval, listening, reading and simple real interaction.',guide('skill.language-learning'),'Practice plan'],
 ['Correct','Get feedback on intelligibility, meaning and grammar; repeat the task with a new topic.',article('knowledge.languages.grammar'),'Review grammar'],
 ['Verify','Open a Door: demonstrate A2 proficiency across reception, production and interaction, not merely a streak or vocabulary count.',atlas('communication/k-a2'),'View standard'],
 ['Retain','Review linked prompts, then use the language independently in unfamiliar everyday contexts.',recall('skill.language-learning'),'Review cards']
 ]}
,
 {id:'aural',name:'Aural skills',tag:'Creative',icon:'games',summary:'Build relative pitch, intervals, chord quality and rhythm recognition, then practise independent reproduction of unfamiliar original educational melodies.',steps:[
 ['Diagnose','Take an Ear Lab interval-identification session. Notice which distances you confuse.',game('ear','intervals'),'Try Ear Lab'],
 ['Learn','Understand pitch intervals and basic triad qualities from the music article.',article('knowledge.music.intervals'),'Read article'],
 ['Practise','Train isolated intervals and triads first, then use an authorized unfamiliar original or public-domain educational melody for transcription practice.',game('ear','triad-quality'),'Practise'],
 ['Correct','Review your mistakes in pulse and pitch. Use the composition/listening guide and repeat with a fresh example.',guide('skill.composition'),'Open guide'],
 ['Verify','By Ear: independently reproduce three unheard 4–8 bar monophonic melodies at a comfortable tempo, at least 90% pitch and rhythmic-event accuracy across all three. Ear Lab recognition scores do not prove this.',atlas('creative/c-listen'),'View standard'],
 ['Retain','Review the music theory prompts and repeat aural practice with unfamiliar examples after a delay.',recall('skill.composition'),'Review cards']
 ]}
];
