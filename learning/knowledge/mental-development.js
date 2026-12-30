/* Original Stage 4 behaviour pathway. No diagnosis, external media, tracked streaks or auto-achievements. Stable data-only contract. */
export const mentalDevelopmentReferences=Object.freeze({
 notification:{title:'Stothart, Mitchum & Yehnert (2015) — notification experiment',url:'https://pubmed.ncbi.nlm.nih.gov/26121498/'},
 ifThen:{title:'Gollwitzer & Sheeran (2006) — implementation intentions meta-analysis',url:'https://doi.org/10.1016/S0065-2601(06)38002-1'},
 ifThenNci:{title:'U.S. National Cancer Institute — implementation intentions (archived author reference)',url:'https://cancercontrol.cancer.gov/brp/research/constructs/implementation-intentions'},
 internet:{title:'Castelo et al. (2025) — randomized smartphone internet-blocking trial',url:'https://doi.org/10.1093/pnasnexus/pgaf017'},
 procrastination:{title:'Rozental et al. (2018) — systematic review of psychological treatments for procrastination',url:'https://doi.org/10.3389/fpsyg.2018.01588'},
 retrieval:{title:'IES What Works Clearinghouse — Organizing Instruction and Study to Improve Student Learning',url:'https://ies.ed.gov/ncee/wwc/PracticeGuide/1'}
});
export const attentionPathway=Object.freeze({
 id:'knowledge.psychology.next-ten',version:'2026-12-29.1',duration:'Read and plan in about 5 minutes; try one optional 5–10-minute real-world action, then review whenever useful.',
 objective:'Make one intended action easier to start, protect it from one avoidable interruption, and check what you can actually do. Adapt the plan when life changes.',
 choiceIntro:'Pick the thing that is getting in your way right now, not a label for yourself. This is a practical choice, not a diagnostic quiz.',
 barriers:[
  {id:'unclear',name:'I do not know where to start',advice:'Shrink the goal to a visible first move. For a chapter, mark one example or write one question you cannot answer yet. If you genuinely lack knowledge, look at a worked example or ask for help instead of forcing an unsupported test.'},
  {id:'interruptions',name:'I keep checking something else',advice:'Make one unwanted cue less available for this short block: close the feed, silence non-essential alerts or set the phone out of reach if you do not need it. Keep emergency contacts, accessibility tools and necessary communication available.'},
  {id:'overwhelmed',name:'I want to avoid a difficult task',advice:'Make the attempt small and permission-based: one problem, one paragraph outline or one drill; mistakes are expected. If a method is unfamiliar, use one example and then a fresh attempt. Plan what to do when stuck.'},
  {id:'tired',name:'I am tired or something else matters more',advice:'Rest, eat, deal with a responsibility or ask for support if that is what you need. Deliberately postponing a task to protect sleep, safety or an important obligation is not a failure. Choose a realistic next opportunity, not a punishment.'}
 ],
 actions:[
  {id:'school',name:'School / study',cue:'After I sit down with my school materials',first:'Open one worked example and write the formula or key idea',proof:'Explain it without looking, or solve one fresh question and compare the reasoning'},
  {id:'skill',name:'Physical skill / hobby',cue:'When I reach my safe practice space',first:'Take out the equipment and try the first small drill',proof:'Do one controlled attempt and note the single correction I need'},
  {id:'creative',name:'Creative project',cue:'When I open the project or notebook',first:'Make one rough draft of a small part',proof:'Save or sketch one concrete revision, rather than only planning'},
  {id:'rest',name:'Rest / another priority',cue:'When I notice I need a genuine break or another task comes first',first:'Stop intentionally, meet that need, then choose a realistic next opportunity',proof:'I made the choice deliberately; no productivity proof is required for rest'}
 ],
 boundaries:[
  {id:'alerts',name:'Silence non-essential alerts for this block',text:'Turn off non-essential interruptions, keep important calls/messages and accessibility functions available.'},
  {id:'phone-away',name:'Put phone/extra tabs away when appropriate',text:'Put away the unnecessary device or close extra tabs; open required material first. Keep access for safety and responsibilities.'},
  {id:'needed-device',name:'Keep the device but open only what I need',text:'Keep the required tutorial, school resource or communication channel available; close unrelated feeds and tabs.'},
  {id:'none',name:'No device change needed',text:'Work in the environment available to me; no device change needed.'}
 ],
 returnCue:'If I notice I drifted, then I will stop scrolling when I can, look at the next visible move, and either return or deliberately end the block. I do not have to restart the day.',
 transfer:[
  {id:'needed-phone',prompt:'An Irish vocabulary exercise uses your phone, but a feed keeps pulling you away. Put your plan into a specific if–then sentence; make a safe device boundary and name evidence of learning.',answer:'Example: After I open the exercise, I will close the unrelated feed and keep the vocabulary tool open and essential messages available. I will retrieve three meanings without looking, then check the key. If I drift, I will return to the next word. A tool needed for learning need not be blocked.',criteria:['Observable cue and first action','Boundary leaves the needed resource and essential contact available','Unaided learning check, not minutes or app usage alone','Calm return plan or deliberate stop']},
  {id:'late-night',prompt:'It is late, you are exhausted, and you promised yourself a two-hour study session. Decide whether to start, shrink or defer. Explain a realistic next action and how you will avoid treating a missed session as failure.',answer:'Example: I choose sleep tonight. When I sit down after school tomorrow, I will open one chemistry worked example and attempt a fresh question. I may silence unnecessary alerts while practising. If a responsibility changes that cue, I will choose the next feasible opportunity. Rest and necessary responsibilities are valid choices; no streak is owed.',criteria:['Protects sleep, safety or necessary obligations','Specific future cue and achievable action','No rigid punishment or lost-streak logic','If studying later, checks understanding rather than time']}
 ],
 reflection:{tomorrow:'Before opening this chapter again, recall the method in your own words. Try it on a different small action. What got in the way? What helped? Change just one thing, or choose rest if that is sensible.',week:'Look back without chasing a streak: was the first action easier? Did the work produce something you could retrieve, solve or perform? Which interruption mattered? Which boundary was unnecessary? Keep, adjust or drop the plan. There is no required log and no ranking benefit.'},
 limits:[
  {title:'Attention experiment',text:'Stothart et al. found that receiving notifications disrupted a laboratory attention task even without using the phone. This supports reducing avoidable notifications for a chosen task; it is not proof every phone nearby ruins learning or that silence cures concentration problems.'},
  {title:'If–then plans',text:'A meta-analysis of 94 tests across goals found planning a situation and response helped goal attainment on average. Tasks and effects differ; a plan cannot make an impossible action possible. The 5–10-minute block here is a practical starting suggestion, not a scientific optimum.'},
  {title:'Reducing constant connection',text:'A 2025 randomized trial restricted phone internet for two weeks while allowing calls, texts and other devices. Sustained attention improved on average, but only 119 of 467 committed participants met its compliance criterion and some participants dropped out. Our short optional intervention is not the tested two-week program; no percentage improvements, treatment claims or dopamine-reset claims follow.'},
  {title:'Procrastination and learning',text:'A 2018 review of psychological interventions found modest average effects, varied results and substantial study limitations. This book is general study support, not treatment. The IES guide supports attempting retrieval and spaced review with feedback; one session cannot establish durable learning.'}
 ]
});
export const mentalDevelopmentArticle=Object.freeze({
 id:attentionPathway.id,kind:'article',subject:'psychology',title:'Take Back the Next 10 Minutes',level:'Foundation',
 intro:'You do not need to fix your whole day to do one meaningful thing. Make the next action clear, protect it from one avoidable interruption, and check what actually changed. Keep your phone for what you need; rest, friends, hobbies and sleep are not failures.',
 concepts:[
  'Choose a visible first move, not a huge outcome: open one example, write one question or try one controlled drill.',
  'Link an ordinary situation to that move. A specific cue and response can help bridge wanting and starting.',
  'Reduce just one avoidable interruption; keep safety, access and essential communication available.',
  'A lapse is information: return to the next small move or deliberately stop. A learning check measures what you can do, not how long you stayed online.'
 ],
 deeper:'A delay can come from an unclear instruction, missing knowledge, ordinary distraction, fatigue or a competing obligation. The appropriate response differs. Start with one feasible adjustment and check its result. A short attempt may be enough to begin; it is not a test of character. A necessary break or a decision to defer is legitimate.',
 example:'A physics student intends to revise circular motion but keeps opening a feed. They decide: after sitting down, open one worked problem, then use a clean page to try a fresh question. Keep the calculator and course material; silence only non-essential alerts. In the example m = 2 kg, v = 4 m/s, r = 2 m, so F = mv²/r = 16 N toward the centre. After understanding the example, try a new problem in the practice section. Getting something wrong identifies the next topic; it is not wasted time.',
 extraExamples:[['When practice needs the device','A cardistry learner keeps a useful tutorial open, closes unrelated feeds, repeats one safe handling movement, then checks one unaided attempt. No need to ban a tool that helps the real task.']],
 application:'Choose a single real-life action; write a short if–then plan if helpful or say it to yourself. Put one manageable barrier between you and the unrelated feed; keep needed functions. Try one optional block. When you notice drift, gently return or deliberately stop. Check one useful product: an unaided answer, corrected problem, safe controlled drill or rough draft. Reflect tomorrow or when convenient.',
 misconception:'There is no established universal dopamine detox, fixed time needed to reset attention, or moral rule that all screen use is harmful. This is an experiment with one situation, not treatment. If persistent difficulty or distress is disrupting everyday life, speak with a trusted adult, teacher, school support person or qualified health professional; do not treat a short exercise as a substitute for support.',
 recall:[
  {question:'What is the difference between a goal and an observable first move? Give an example.',answer:'A goal describes an outcome; a first move is a specific action you can begin now, such as opening one worked example and writing its formula. Choose a feasible cue for it.'},
  {question:'How can you make a useful if–then plan when notifications are distracting?',answer:'Name an actual situation and action: after I sit down, I open the first exercise and silence non-essential alerts for the block. Keep necessary contacts/resources available; this is optional and adjustable.'},
  {question:'What should you do when you notice you drifted or a genuine need interrupts you?',answer:'Return to the next visible first move when that is feasible, or deliberately stop to address rest, urgency or another important responsibility. A lapse is not a reason to punish yourself or restart a streak.'},
  {question:'What is better evidence of learning than screen time or reading completion?',answer:'Try retrieval or a fresh application without looking, check the reasoning against feedback, and revisit later. One correct answer or self-mark does not prove broad or lasting mastery.'}
 ],
 prerequisites:[],related:['knowledge.psychology.practice'],references:Object.values(mentalDevelopmentReferences),achievementIds:[],gameIds:[],diagram:null,pathwayId:attentionPathway.id
});
