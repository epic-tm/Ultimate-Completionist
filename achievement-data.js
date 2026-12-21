const shapes={
 clock:['00111100','01011010','10010001','10011001','10000101','10000001','01000010','00111100'],
 cube:['00111100','01111110','11011011','11111111','00000000','11011011','11011011','01111110'],
 rook:['11011011','11111111','01111110','00111100','00111100','00111100','01111110','11111111'],
 star:['00011000','00011000','11111111','01111110','00111100','01111110','01100110','11000011'],
 code:['00000000','00100100','01000010','10000001','10000001','01000010','00100100','00000000'],
 globe:['00111100','01011010','10100101','11111111','10100101','10100101','01011010','00111100'],
 crown:['00000000','10011001','11011011','11111111','01111110','00000000','01111110','00000000'],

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

const categories=[
 {
  "id": "physical",
  "name": "Physical",
  "color": "#eee",
  "symbol": "heart"
 },
 {
  "id": "mental",
  "name": "Mental",
  "color": "#eee",
  "symbol": "spark"
 },
 {
  "id": "intellectual",
  "name": "Intellectual",
  "color": "#eee",
  "symbol": "book"
 },
 {
  "id": "dexterity",
  "name": "Dexterity",
  "color": "#eee",
  "symbol": "cube"
 },
 {
  "id": "creative",
  "name": "Creative",
  "color": "#eee",
  "symbol": "brush"
 },
 {
  "id": "strategic",
  "name": "Strategic",
  "color": "#eee",
  "symbol": "rook"
 },
 {
  "id": "practical",
  "name": "Practical",
  "color": "#eee",
  "symbol": "code"
 }
];
const trees={
 "physical": [
  {
   "id": "against-the-clock",
   "name": "Against the Clock",
   "desc": "5 km time in seconds",
   "parent": null,
   "symbol": "clock",
   "color": "#ef8582",
   "tracking": {
    "kind": "record",
    "goal": 1050,
    "levels": [
     2100,
     1950,
     1800,
     1650,
     1500,
     1350,
     1050
    ],
    "lower": true,
    "metric": 2
   },
   "guide": [
    "Use a measured course and log elapsed seconds in Records."
   ]
  },
  {
   "id": "finish-line",
   "name": "Finish Line",
   "desc": "Finish an organised 5 km event and save your result.",
   "parent": null,
   "symbol": "star",
   "color": "#ef8582",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Choose an event with an official results page. Keep your finish time and date."
   ]
  },
  {
   "id": "going-the-distance",
   "name": "Going the Distance",
   "desc": "Continuous run in km",
   "parent": null,
   "symbol": "walk",
   "color": "#a3ccff",
   "tracking": {
    "kind": "counter",
    "goal": 15,
    "levels": [
     1,
     2,
     3,
     5,
     7,
     10,
     15
    ],
    "lower": false
   },
   "guide": [
    "Measure a continuous run at your own pace. Record distance without rounding up."
   ]
  },
  {
   "id": "new-ground",
   "name": "New Ground",
   "desc": "Complete a marked trail route you have never tried before.",
   "parent": null,
   "symbol": "flag",
   "color": "#a3ccff",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Choose a clearly marked route, review the trail map and keep a copy of the completed route."
   ]
  },
  {
   "id": "pulling-power",
   "name": "Pulling Power",
   "desc": "Strict pull-ups in one set",
   "parent": null,
   "symbol": "heart",
   "color": "#83d5ac",
   "tracking": {
    "kind": "counter",
    "goal": 15,
    "levels": [
     1,
     2,
     3,
     5,
     8,
     12,
     15
    ],
    "lower": false
   },
   "guide": [
    "Count controlled repetitions without swinging."
   ]
  },
  {
   "id": "full-circuit",
   "name": "Full Circuit",
   "desc": "Complete a supervised introductory climbing session.",
   "parent": null,
   "symbol": "spark",
   "color": "#83d5ac",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Book a beginner session with an instructor and ask them to confirm completion."
   ]
  },
  {
   "id": "push-forward",
   "name": "Push Forward",
   "desc": "Strict push-ups in one set",
   "parent": null,
   "symbol": "spark",
   "color": "#f9be70",
   "tracking": {
    "kind": "counter",
    "goal": 50,
    "levels": [
     5,
     10,
     15,
     20,
     25,
     35,
     50
    ],
    "lower": false
   },
   "guide": [
    "Use the same range of motion and stop counting when form changes."
   ]
  },
  {
   "id": "form-check",
   "name": "Form Check",
   "desc": "Have a coach assess your push-up and demonstrate the correction.",
   "parent": null,
   "symbol": "check",
   "color": "#f9be70",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Ask the coach for one specific adjustment and demonstrate it again before leaving."
   ]
  },
  {
   "id": "hang-time",
   "name": "Hang Time",
   "desc": "Two-hand dead hang in seconds",
   "parent": null,
   "symbol": "focus",
   "color": "#cd9aff",
   "tracking": {
    "kind": "counter",
    "goal": 60,
    "levels": [
     5,
     10,
     15,
     20,
     30,
     45,
     60
    ],
    "lower": false
   },
   "guide": [
    "Use a stable bar and time one comfortable attempt."
   ]
  },
  {
   "id": "grip-shift",
   "name": "Grip Shift",
   "desc": "Complete a supervised climbing traverse without stepping down.",
   "parent": null,
   "symbol": "crown",
   "color": "#cd9aff",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Ask a climbing instructor to choose a suitable traverse and check the finish."
   ]
  },
  {
   "id": "steady-ground",
   "name": "Steady Ground",
   "desc": "Single-leg balance in seconds on each side",
   "parent": null,
   "symbol": "leaf",
   "color": "#76d2de",
   "tracking": {
    "kind": "counter",
    "goal": 90,
    "levels": [
     10,
     15,
     20,
     30,
     45,
     60,
     90
    ],
    "lower": false
   },
   "guide": [
    "Time each side on a flat surface near support and use the shorter result."
   ]
  },
  {
   "id": "mirror-match",
   "name": "Mirror Match",
   "desc": "Learn and perform a 30-second footwork sequence on both sides.",
   "parent": null,
   "symbol": "focus",
   "color": "#76d2de",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Break the sequence into four counts, then mirror each count before joining it together."
   ]
  },
  {
   "id": "on-the-move",
   "name": "On the Move",
   "desc": "Distinct local walking routes completed",
   "parent": null,
   "symbol": "flag",
   "color": "#ffd574",
   "tracking": {
    "kind": "counter",
    "goal": 30,
    "levels": [
     2,
     4,
     6,
     10,
     15,
     20,
     30
    ],
    "lower": false
   },
   "guide": [
    "Keep a route list and count each route once."
   ]
  },
  {
   "id": "trail-guide",
   "name": "Trail Guide",
   "desc": "Plan a walking route and lead a friend through it.",
   "parent": null,
   "symbol": "leaf",
   "color": "#ffd574",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Draw the route in advance and mark a meeting point and two landmarks."
   ]
  }
 ],
 "mental": [
  {
   "id": "irrational",
   "name": "Irrational",
   "desc": "Decimal digits of pi recalled",
   "parent": null,
   "symbol": "spark",
   "color": "#ef8582",
   "tracking": {
    "kind": "record",
    "goal": 1000,
    "levels": [
     50,
     100,
     200,
     300,
     500,
     750,
     1000
    ],
    "lower": false,
    "metric": 3
   },
   "guide": [
    "Recite from the first decimal digit and check every digit. Log the correct prefix in Records."
   ]
  },
  {
   "id": "pi-in-reverse",
   "name": "Pi in Reverse",
   "desc": "Recite the first 30 decimal digits of pi backwards without notes.",
   "parent": null,
   "symbol": "star",
   "color": "#ef8582",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Write the digits in blocks of five. Reverse both the blocks and the order inside each block, then test without the sheet."
   ]
  },
  {
   "id": "mind-palace",
   "name": "Mind Palace",
   "desc": "Shuffled cards recalled in order",
   "parent": null,
   "symbol": "cube",
   "color": "#a3ccff",
   "tracking": {
    "kind": "counter",
    "goal": 52,
    "levels": [
     5,
     10,
     15,
     20,
     30,
     40,
     52
    ],
    "lower": false
   },
   "guide": [
    "Assign images to cards, place them along a familiar route and check the exact order."
   ]
  },
  {
   "id": "full-deck",
   "name": "Full Deck",
   "desc": "Memorise a freshly shuffled deck in under two minutes and recall it perfectly.",
   "parent": null,
   "symbol": "flag",
   "color": "#a3ccff",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Assign each card an image in a familiar room. Stop the timer before recalling, then compare every position."
   ]
  },
  {
   "id": "human-calendar",
   "name": "Human Calendar",
   "desc": "Correct weekdays in a row",
   "parent": null,
   "symbol": "clock",
   "color": "#83d5ac",
   "tracking": {
    "kind": "counter",
    "goal": 50,
    "levels": [
     3,
     5,
     10,
     15,
     20,
     30,
     50
    ],
    "lower": false
   },
   "guide": [
    "Use random dates from 1900 to 2099. Calculate mentally and verify after answering."
   ]
  },
  {
   "id": "leap-of-faith",
   "name": "Leap of Faith",
   "desc": "Correctly name the weekday for ten randomly chosen leap days.",
   "parent": null,
   "symbol": "spark",
   "color": "#83d5ac",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Have someone select ten different leap years and keep the calendar hidden until you finish."
   ]
  },
  {
   "id": "mental-maths",
   "name": "Mental Maths",
   "desc": "Two-digit products correct in five minutes",
   "parent": null,
   "symbol": "code",
   "color": "#f9be70",
   "tracking": {
    "kind": "counter",
    "goal": 20,
    "levels": [
     2,
     4,
     6,
     8,
     10,
     15,
     20
    ],
    "lower": false
   },
   "guide": [
    "Use fresh random pairs from 10 to 99. Write answers only and verify afterwards."
   ]
  },
  {
   "id": "square-one",
   "name": "Square One",
   "desc": "Recall every square from 1 to 30 in shuffled order.",
   "parent": null,
   "symbol": "check",
   "color": "#f9be70",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Shuffle cards numbered 1 to 30. Say each square and turn the card over to check."
   ]
  },
  {
   "id": "total-recall",
   "name": "Total Recall",
   "desc": "Random words recalled in order",
   "parent": null,
   "symbol": "book",
   "color": "#cd9aff",
   "tracking": {
    "kind": "counter",
    "goal": 50,
    "levels": [
     5,
     10,
     15,
     20,
     30,
     40,
     50
    ],
    "lower": false
   },
   "guide": [
    "Read a fresh list once, hide it and compare your written sequence."
   ]
  },
  {
   "id": "long-memory",
   "name": "Long Memory",
   "desc": "Recall a new list of 20 words in order after 24 hours.",
   "parent": null,
   "symbol": "crown",
   "color": "#cd9aff",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Have someone keep the list overnight. Write your answer before opening the original."
   ]
  },
  {
   "id": "binary-brain",
   "name": "Binary Brain",
   "desc": "Random binary digits recalled in order",
   "parent": null,
   "symbol": "focus",
   "color": "#76d2de",
   "tracking": {
    "kind": "counter",
    "goal": 100,
    "levels": [
     8,
     16,
     24,
     32,
     48,
     64,
     100
    ],
    "lower": false
   },
   "guide": [
    "Chunk a new binary string into patterns, hide it and reproduce it exactly."
   ]
  },
  {
   "id": "byte-sized",
   "name": "Byte Sized",
   "desc": "Convert ten random eight-bit binary numbers to decimal mentally with no errors.",
   "parent": null,
   "symbol": "focus",
   "color": "#76d2de",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Work from left to right, doubling the running total and adding each bit. Verify after all ten."
   ]
  },
  {
   "id": "locked-in",
   "name": "Locked In",
   "desc": "Distraction-free study sessions completed",
   "parent": null,
   "symbol": "star",
   "color": "#ffd574",
   "tracking": {
    "kind": "counter",
    "goal": 250,
    "levels": [
     5,
     10,
     25,
     50,
     100,
     150,
     250
    ],
    "lower": false
   },
   "guide": [
    "Count a session after 25 focused minutes and a written summary. Breaks are fine."
   ]
  },
  {
   "id": "deep-dive",
   "name": "Deep Dive",
   "desc": "Explain a difficult topic from memory and correct the explanation against your notes.",
   "parent": null,
   "symbol": "leaf",
   "color": "#ffd574",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Record a short explanation, then compare it with your source and rewrite any inaccurate parts."
   ]
  }
 ],
 "intellectual": [
  {
   "id": "flying-colours",
   "name": "Flying Colours",
   "desc": "Country flags identified from memory",
   "parent": null,
   "symbol": "flag",
   "color": "#ef8582",
   "tracking": {
    "kind": "counter",
    "goal": 195,
    "levels": [
     10,
     25,
     50,
     75,
     100,
     150,
     195
    ],
    "lower": false
   },
   "guide": [
    "Use a shuffled 195-country set. Count correct written names in one pass without hints."
   ]
  },
  {
   "id": "flag-maker",
   "name": "Flag Maker",
   "desc": "Draw ten randomly chosen national flags from memory with correct colours and layouts.",
   "parent": null,
   "symbol": "star",
   "color": "#ef8582",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Draw from country names alone. Compare each drawing with a reference after the final flag."
   ]
  },
  {
   "id": "capital-knowledge",
   "name": "Capital Knowledge",
   "desc": "Countries matched to their capitals",
   "parent": null,
   "symbol": "globe",
   "color": "#a3ccff",
   "tracking": {
    "kind": "counter",
    "goal": 195,
    "levels": [
     10,
     25,
     50,
     75,
     100,
     150,
     195
    ],
    "lower": false
   },
   "guide": [
    "Use a consistent country list and accept valid alternative capitals. Count one unaided pass."
   ]
  },
  {
   "id": "reverse-atlas",
   "name": "Reverse Atlas",
   "desc": "Name 50 countries from a shuffled list of their capitals without a mistake.",
   "parent": null,
   "symbol": "flag",
   "color": "#a3ccff",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Build a reverse quiz from your capital deck. Accept all valid matches for shared names."
   ]
  },
  {
   "id": "cartographer",
   "name": "Cartographer",
   "desc": "Countries located on a blank map",
   "parent": null,
   "symbol": "focus",
   "color": "#83d5ac",
   "tracking": {
    "kind": "counter",
    "goal": 195,
    "levels": [
     10,
     25,
     50,
     75,
     100,
     150,
     195
    ],
    "lower": false
   },
   "guide": [
    "Use a map with insets for small states. Count correct placements in one pass."
   ]
  },
  {
   "id": "home-turf",
   "name": "Home Turf",
   "desc": "Label all 32 counties of Ireland on an outline map from memory.",
   "parent": null,
   "symbol": "spark",
   "color": "#83d5ac",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Start with a blank county map. Fill it from memory and check against a labelled map."
   ]
  },
  {
   "id": "world-atlas",
   "name": "World Atlas",
   "desc": "First-level subdivisions located",
   "parent": null,
   "symbol": "leaf",
   "color": "#f9be70",
   "tracking": {
    "kind": "counter",
    "goal": 500,
    "levels": [
     10,
     25,
     50,
     100,
     200,
     350,
     500
    ],
    "lower": false
   },
   "guide": [
    "Build a fixed list by country and count distinct regions you can locate on a blank map."
   ]
  },
  {
   "id": "across-the-states",
   "name": "Across the States",
   "desc": "Locate all 50 US states without hints in one session.",
   "parent": null,
   "symbol": "check",
   "color": "#f9be70",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Use a shuffled state list and disable visual hints. Restart on a fresh map after a mistake."
   ]
  },
  {
   "id": "encyclopedia",
   "name": "Encyclopedia",
   "desc": "General knowledge facts retained",
   "parent": null,
   "symbol": "book",
   "color": "#cd9aff",
   "tracking": {
    "kind": "counter",
    "goal": 5000,
    "levels": [
     50,
     100,
     250,
     500,
     1000,
     2500,
     5000
    ],
    "lower": false
   },
   "guide": [
    "Keep sourced written-answer cards. Count facts answered correctly twice at least a week apart."
   ]
  },
  {
   "id": "quiz-night",
   "name": "Quiz Night",
   "desc": "Write and host a 30-question quiz across six subjects with a checked answer key.",
   "parent": null,
   "symbol": "crown",
   "color": "#cd9aff",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Prepare five questions for each subject. Check each answer with a source and keep the scoring sheet."
   ]
  },
  {
   "id": "periodic",
   "name": "Periodic",
   "desc": "Elements recalled by atomic number",
   "parent": null,
   "symbol": "spark",
   "color": "#76d2de",
   "tracking": {
    "kind": "counter",
    "goal": 118,
    "levels": [
     10,
     20,
     36,
     50,
     70,
     90,
     118
    ],
    "lower": false
   },
   "guide": [
    "Use shuffled atomic numbers and write the element name and symbol without prompts."
   ]
  },
  {
   "id": "table-builder",
   "name": "Table Builder",
   "desc": "Reconstruct the first four periods of the periodic table from memory.",
   "parent": null,
   "symbol": "focus",
   "color": "#76d2de",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Draw a blank grid first. Add the symbols by position and check all 36 against a reference table."
   ]
  },
  {
   "id": "polyglot",
   "name": "Polyglot",
   "desc": "Language milestones reached",
   "parent": null,
   "symbol": "chat",
   "color": "#ffd574",
   "tracking": {
    "kind": "counter",
    "goal": 7,
    "levels": [
     1,
     2,
     3,
     4,
     5,
     6,
     7
    ],
    "lower": false,
    "labels": [
     "A1",
     "A2",
     "B1",
     "B2",
     "2 at B2",
     "3 at B2",
     "5 at B2"
    ]
   },
   "guide": [
    "Start with A1, A2, B1 and B2 in one additional language. Then reach B2 in two, three and five additional languages. Count the highest tier met."
   ]
  },
  {
   "id": "lost-in-translation",
   "name": "Lost in Translation",
   "desc": "Hold a 20-minute unscripted conversation in an additional language.",
   "parent": null,
   "symbol": "leaf",
   "color": "#ffd574",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Agree on two topics with a speaker beforehand. Keep a timer running and leave translation tools aside."
   ]
  }
 ],
 "dexterity": [
  {
   "id": "speedcuber",
   "name": "Speedcuber",
   "desc": "3x3 single solve in seconds",
   "parent": null,
   "symbol": "cube",
   "color": "#ef8582",
   "tracking": {
    "kind": "record",
    "goal": 10,
    "levels": [
     600,
     180,
     90,
     60,
     30,
     20,
     10
    ],
    "lower": true,
    "metric": 4
   },
   "guide": [
    "Use a random scramble and a timer. Save the single solve in Records."
   ]
  },
  {
   "id": "blindfolded",
   "name": "Blindfolded",
   "desc": "Solve a scrambled 3x3 from memory with the cube covered after inspection.",
   "parent": null,
   "symbol": "star",
   "color": "#ef8582",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Learn a blindfold method in stages. Have a partner scramble the cube and check the final state."
   ]
  },
  {
   "id": "keyboard-wizard",
   "name": "Keyboard Wizard",
   "desc": "Typing speed in WPM",
   "parent": null,
   "symbol": "code",
   "color": "#a3ccff",
   "tracking": {
    "kind": "record",
    "goal": 150,
    "levels": [
     30,
     45,
     60,
     75,
     90,
     110,
     150
    ],
    "lower": false,
    "metric": 5
   },
   "guide": [
    "Use a one-minute test at 98% accuracy or better. Log qualifying scores in Records."
   ]
  },
  {
   "id": "touch-type",
   "name": "Touch Type",
   "desc": "Type a fresh 250-word passage at 98% accuracy without looking at the keyboard.",
   "parent": null,
   "symbol": "flag",
   "color": "#a3ccff",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Use a new text with the keyboard covered. Compare the typed result to the original before correcting errors."
   ]
  },
  {
   "id": "sleight-of-hand",
   "name": "Sleight of Hand",
   "desc": "Distinct card flourishes mastered",
   "parent": null,
   "symbol": "star",
   "color": "#83d5ac",
   "tracking": {
    "kind": "counter",
    "goal": 15,
    "levels": [
     1,
     2,
     3,
     5,
     8,
     12,
     15
    ],
    "lower": false
   },
   "guide": [
    "Count a flourish after three clean performances in a row."
   ]
  },
  {
   "id": "perfect-shuffle",
   "name": "Perfect Shuffle",
   "desc": "Perform a perfect faro shuffle three consecutive times.",
   "parent": null,
   "symbol": "spark",
   "color": "#83d5ac",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Start with an ordered deck. After each shuffle, check for exact alternation without disturbing the order."
   ]
  },
  {
   "id": "pen-spinner",
   "name": "Pen Spinner",
   "desc": "Distinct pen tricks mastered",
   "parent": null,
   "symbol": "pencil",
   "color": "#f9be70",
   "tracking": {
    "kind": "counter",
    "goal": 15,
    "levels": [
     1,
     2,
     3,
     5,
     8,
     10,
     15
    ],
    "lower": false
   },
   "guide": [
    "Count a trick after five consecutive clean attempts."
   ]
  },
  {
   "id": "chain-reaction",
   "name": "Chain Reaction",
   "desc": "Link five different pen tricks without dropping the pen.",
   "parent": null,
   "symbol": "check",
   "color": "#f9be70",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Practise just the four transitions, then run all five tricks continuously."
   ]
  },
  {
   "id": "keep-it-up",
   "name": "Keep It Up",
   "desc": "Consecutive three-ball juggling catches",
   "parent": null,
   "symbol": "spark",
   "color": "#cd9aff",
   "tracking": {
    "kind": "counter",
    "goal": 500,
    "levels": [
     3,
     10,
     25,
     50,
     100,
     250,
     500
    ],
    "lower": false
   },
   "guide": [
    "Use soft balls and count catches from the first throw until a drop."
   ]
  },
  {
   "id": "switch-it-up",
   "name": "Switch It Up",
   "desc": "Move from a cascade into a reverse cascade and back without a drop.",
   "parent": null,
   "symbol": "crown",
   "color": "#cd9aff",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Practise the reverse pattern separately. Aim for three full cycles of each pattern before switching."
   ]
  },
  {
   "id": "other-hand",
   "name": "Other Hand",
   "desc": "Legible words copied with your other hand",
   "parent": null,
   "symbol": "brush",
   "color": "#76d2de",
   "tracking": {
    "kind": "counter",
    "goal": 250,
    "levels": [
     5,
     10,
     25,
     50,
     100,
     150,
     250
    ],
    "lower": false
   },
   "guide": [
    "Copy a fresh passage in one sitting and have another reader check legibility."
   ]
  },
  {
   "id": "double-take",
   "name": "Double Take",
   "desc": "Write the same paragraph legibly with both hands within 20% of each other’s time.",
   "parent": null,
   "symbol": "focus",
   "color": "#76d2de",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Use one paragraph and separate timers. Divide the longer time by the shorter one and check it is at most 1.2."
   ]
  },
  {
   "id": "dot-dash",
   "name": "Dot Dash",
   "desc": "Morse reception speed in WPM",
   "parent": null,
   "symbol": "music",
   "color": "#ffd574",
   "tracking": {
    "kind": "counter",
    "goal": 20,
    "levels": [
     3,
     5,
     8,
     10,
     12,
     15,
     20
    ],
    "lower": false
   },
   "guide": [
    "Decode two minutes of unfamiliar audio at 90% character accuracy or higher."
   ]
  },
  {
   "id": "signal-sent",
   "name": "Signal Sent",
   "desc": "Send a 50-character Morse message that another person correctly decodes.",
   "parent": null,
   "symbol": "leaf",
   "color": "#ffd574",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Give a partner a blank answer sheet. Compare their transcript with your original character by character."
   ]
  }
 ],
 "creative": [
  {
   "id": "sketchbook",
   "name": "Sketchbook",
   "desc": "Original finished drawings",
   "parent": null,
   "symbol": "pencil",
   "color": "#ef8582",
   "tracking": {
    "kind": "counter",
    "goal": 50,
    "levels": [
     1,
     3,
     5,
     10,
     20,
     35,
     50
    ],
    "lower": false
   },
   "guide": [
    "Keep dated work and count finished pieces with different subjects."
   ]
  },
  {
   "id": "meet-ephy",
   "name": "Meet Ephy",
   "desc": "Finish an original Ephy reference sheet with front, side and back views.",
   "parent": null,
   "symbol": "star",
   "color": "#ef8582",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Keep the character proportions aligned across all three views. Add swatches for the monochrome palette and sunglasses."
   ]
  },
  {
   "id": "voice-vault",
   "name": "Voice Vault",
   "desc": "Recognisable voice impressions",
   "parent": null,
   "symbol": "chat",
   "color": "#a3ccff",
   "tracking": {
    "kind": "counter",
    "goal": 20,
    "levels": [
     1,
     2,
     3,
     5,
     8,
     12,
     20
    ],
    "lower": false
   },
   "guide": [
    "Count an impression when two listeners recognise it without being told the character. Use a comfortable voice."
   ]
  },
  {
   "id": "one-cast",
   "name": "One Cast",
   "desc": "Perform a one-minute original dialogue with three distinguishable voices.",
   "parent": null,
   "symbol": "flag",
   "color": "#a3ccff",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Write a scene with three speakers. Ask a listener to distinguish the parts without seeing the script."
   ]
  },
  {
   "id": "centre-stage",
   "name": "Centre Stage",
   "desc": "Songs performed from memory",
   "parent": null,
   "symbol": "music",
   "color": "#83d5ac",
   "tracking": {
    "kind": "counter",
    "goal": 20,
    "levels": [
     1,
     2,
     3,
     5,
     8,
     12,
     20
    ],
    "lower": false
   },
   "guide": [
    "Count full songs performed in a comfortable key without lyric prompts."
   ]
  },
  {
   "id": "live-take",
   "name": "Live Take",
   "desc": "Perform a complete song for a live audience.",
   "parent": null,
   "symbol": "spark",
   "color": "#83d5ac",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Pick a comfortable key and rehearse the opening and ending. A small audience of friends counts."
   ]
  },
  {
   "id": "repertoire",
   "name": "Repertoire",
   "desc": "Complete instrumental pieces learned",
   "parent": null,
   "symbol": "star",
   "color": "#f9be70",
   "tracking": {
    "kind": "counter",
    "goal": 20,
    "levels": [
     1,
     2,
     3,
     5,
     8,
     12,
     20
    ],
    "lower": false
   },
   "guide": [
    "Count a piece after playing it through twice without restarting."
   ]
  },
  {
   "id": "composer",
   "name": "Composer",
   "desc": "Write and perform an original piece with a beginning, middle and ending.",
   "parent": null,
   "symbol": "check",
   "color": "#f9be70",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Build a short motif, vary it and write a closing phrase. Perform the finished piece all the way through."
   ]
  },
  {
   "id": "frame-by-frame",
   "name": "Frame by Frame",
   "desc": "Seconds of finished original animation",
   "parent": null,
   "symbol": "clock",
   "color": "#cd9aff",
   "tracking": {
    "kind": "counter",
    "goal": 120,
    "levels": [
     3,
     5,
     10,
     20,
     30,
     60,
     120
    ],
    "lower": false
   },
   "guide": [
    "Count unique animated footage across finished pieces, excluding repeated loops."
   ]
  },
  {
   "id": "silent-story",
   "name": "Silent Story",
   "desc": "Animate a complete short story without dialogue.",
   "parent": null,
   "symbol": "crown",
   "color": "#cd9aff",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Storyboard a goal, an obstacle and a resolution. Ask a viewer to explain the plot without any clues."
   ]
  },
  {
   "id": "behind-the-lens",
   "name": "Behind the Lens",
   "desc": "Edited videos completed",
   "parent": null,
   "symbol": "focus",
   "color": "#76d2de",
   "tracking": {
    "kind": "counter",
    "goal": 25,
    "levels": [
     1,
     2,
     3,
     5,
     10,
     15,
     25
    ],
    "lower": false
   },
   "guide": [
    "Count exported original edits with a clear beginning and ending. Private projects count."
   ]
  },
  {
   "id": "director-s-cut",
   "name": "Director’s Cut",
   "desc": "Finish a five-minute original short film with credits.",
   "parent": null,
   "symbol": "focus",
   "color": "#76d2de",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Write a shot list, assemble a rough cut and watch the full export before counting it."
   ]
  },
  {
   "id": "world-builder",
   "name": "World Builder",
   "desc": "Original illustrated character designs",
   "parent": null,
   "symbol": "brush",
   "color": "#ffd574",
   "tracking": {
    "kind": "counter",
    "goal": 20,
    "levels": [
     1,
     2,
     3,
     5,
     8,
     12,
     20
    ],
    "lower": false
   },
   "guide": [
    "Give each character a distinct silhouette, palette and short biography."
   ]
  },
  {
   "id": "beyond-infinity",
   "name": "Beyond Infinity",
   "desc": "Finish an original scene combining illustration, music and voice work.",
   "parent": null,
   "symbol": "leaf",
   "color": "#ffd574",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Sketch the setting, compose a short theme and perform a voice part. Combine all three in one finished scene."
   ]
  }
 ],
 "strategic": [
  {
   "id": "the-strategist",
   "name": "The Strategist",
   "desc": "Chess.com rapid rating",
   "parent": null,
   "symbol": "rook",
   "color": "#ef8582",
   "tracking": {
    "kind": "record",
    "goal": 2200,
    "levels": [
     1000,
     1200,
     1400,
     1600,
     1800,
     2000,
     2200
    ],
    "lower": false,
    "metric": 0
   },
   "guide": [
    "Record your verified peak rapid rating in Profile records."
   ]
  },
  {
   "id": "over-the-board",
   "name": "Over the Board",
   "desc": "Complete a rated over-the-board chess tournament.",
   "parent": null,
   "symbol": "star",
   "color": "#ef8582",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Find a rated event you are eligible for and keep the official result after the final round."
   ]
  },
  {
   "id": "tactician",
   "name": "Tactician",
   "desc": "Chess puzzles solved without hints",
   "parent": null,
   "symbol": "spark",
   "color": "#a3ccff",
   "tracking": {
    "kind": "counter",
    "goal": 2000,
    "levels": [
     25,
     50,
     100,
     250,
     500,
     1000,
     2000
    ],
    "lower": false
   },
   "guide": [
    "Count unique puzzles solved correctly on the first attempt."
   ]
  },
  {
   "id": "pattern-hunter",
   "name": "Pattern Hunter",
   "desc": "Identify and solve one fresh example of ten different tactical motifs in one sitting.",
   "parent": null,
   "symbol": "flag",
   "color": "#a3ccff",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Pick ten motifs before generating puzzles. Hide motif names until you have recorded each solution."
   ]
  },
  {
   "id": "endgame-craft",
   "name": "Endgame Craft",
   "desc": "Distinct endgame positions mastered",
   "parent": null,
   "symbol": "crown",
   "color": "#83d5ac",
   "tracking": {
    "kind": "counter",
    "goal": 60,
    "levels": [
     3,
     5,
     10,
     15,
     25,
     40,
     60
    ],
    "lower": false
   },
   "guide": [
    "Save each starting position and reproduce the correct result twice against resistance."
   ]
  },
  {
   "id": "the-last-piece",
   "name": "The Last Piece",
   "desc": "Demonstrate the bishop and knight checkmate from a winning position against resistance.",
   "parent": null,
   "symbol": "spark",
   "color": "#83d5ac",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Practise the correct corner technique from both square colours. Verify the starting position is winning."
   ]
  },
  {
   "id": "opening-book",
   "name": "Opening Book",
   "desc": "Opening structures understood",
   "parent": null,
   "symbol": "book",
   "color": "#f9be70",
   "tracking": {
    "kind": "counter",
    "goal": 10,
    "levels": [
     1,
     2,
     3,
     4,
     6,
     8,
     10
    ],
    "lower": false
   },
   "guide": [
    "Explain the pawn breaks, piece placement and plans for both sides from memory."
   ]
  },
  {
   "id": "both-sides",
   "name": "Both Sides",
   "desc": "Play both colours from the same opening position and annotate the differences.",
   "parent": null,
   "symbol": "check",
   "color": "#f9be70",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Save a starting position and play one game on each side. Compare the pawn breaks and plans afterwards."
   ]
  },
  {
   "id": "post-mortem",
   "name": "Post Mortem",
   "desc": "Games analysed independently",
   "parent": null,
   "symbol": "pencil",
   "color": "#cd9aff",
   "tracking": {
    "kind": "counter",
    "goal": 250,
    "levels": [
     5,
     10,
     25,
     50,
     100,
     150,
     250
    ],
    "lower": false
   },
   "guide": [
    "Write your own analysis before checking with an engine and save the corrections."
   ]
  },
  {
   "id": "turning-point",
   "name": "Turning Point",
   "desc": "Find a missed winning continuation in one of your games and explain every reply.",
   "parent": null,
   "symbol": "crown",
   "color": "#cd9aff",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Analyse without an engine first. Verify the critical variations afterwards and write down why they work."
   ]
  },
  {
   "id": "board-vision",
   "name": "Board Vision",
   "desc": "Legal half-moves visualised correctly",
   "parent": null,
   "symbol": "focus",
   "color": "#76d2de",
   "tracking": {
    "kind": "counter",
    "goal": 20,
    "levels": [
     2,
     4,
     6,
     8,
     12,
     16,
     20
    ],
    "lower": false
   },
   "guide": [
    "Listen to a fresh legal move sequence and reconstruct the exact final board without moving pieces."
   ]
  },
  {
   "id": "in-the-dark",
   "name": "In the Dark",
   "desc": "Finish a legal blindfold chess game with a partner checking the moves.",
   "parent": null,
   "symbol": "focus",
   "color": "#76d2de",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Have a partner record both sides and call out moves. Replay the score afterwards to check legality."
   ]
  },
  {
   "id": "problem-solver",
   "name": "Problem Solver",
   "desc": "Logic puzzles solved independently",
   "parent": null,
   "symbol": "cube",
   "color": "#ffd574",
   "tracking": {
    "kind": "counter",
    "goal": 100,
    "levels": [
     5,
     10,
     20,
     35,
     50,
     75,
     100
    ],
    "lower": false
   },
   "guide": [
    "Save the reasoning for each distinct deduction puzzle solved without hints."
   ]
  },
  {
   "id": "puzzle-maker",
   "name": "Puzzle Maker",
   "desc": "Create an original logic puzzle with a unique solution and have someone solve it.",
   "parent": null,
   "symbol": "leaf",
   "color": "#ffd574",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Write the solution first and test for alternative answers. Give a clean copy to a solver without hints."
   ]
  }
 ],
 "practical": [
  {
   "id": "knot-theory",
   "name": "Knot Theory",
   "desc": "Useful knots tied from memory",
   "parent": null,
   "symbol": "leaf",
   "color": "#ef8582",
   "tracking": {
    "kind": "counter",
    "goal": 15,
    "levels": [
     2,
     3,
     5,
     7,
     10,
     12,
     15
    ],
    "lower": false
   },
   "guide": [
    "Practise with spare cord and explain a non-safety-critical use for each knot."
   ]
  },
  {
   "id": "all-tied-up",
   "name": "All Tied Up",
   "desc": "Tie five different knots from memory and identify them by touch.",
   "parent": null,
   "symbol": "star",
   "color": "#ef8582",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Choose five familiar knots and tie them with spare cord. Ask someone to shuffle them for the identification test."
   ]
  },
  {
   "id": "home-kitchen",
   "name": "Home Kitchen",
   "desc": "Meals cooked independently",
   "parent": null,
   "symbol": "heart",
   "color": "#a3ccff",
   "tracking": {
    "kind": "counter",
    "goal": 30,
    "levels": [
     1,
     3,
     5,
     8,
     12,
     20,
     30
    ],
    "lower": false
   },
   "guide": [
    "Count distinct recipes you can prepare again without step-by-step help."
   ]
  },
  {
   "id": "dinner-service",
   "name": "Dinner Service",
   "desc": "Plan, cook and serve a complete meal for someone else.",
   "parent": null,
   "symbol": "flag",
   "color": "#a3ccff",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Ask about preferences and allergies, write a shopping list and time the dishes to finish together."
   ]
  },
  {
   "id": "wayfinder",
   "name": "Wayfinder",
   "desc": "Routes navigated with a paper map",
   "parent": null,
   "symbol": "globe",
   "color": "#83d5ac",
   "tracking": {
    "kind": "counter",
    "goal": 15,
    "levels": [
     1,
     2,
     3,
     5,
     8,
     12,
     15
    ],
    "lower": false
   },
   "guide": [
    "Choose familiar public areas and count distinct routes completed using map landmarks."
   ]
  },
  {
   "id": "map-maker",
   "name": "Map Maker",
   "desc": "Draw a local route from memory that a friend can follow.",
   "parent": null,
   "symbol": "spark",
   "color": "#83d5ac",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Give the sketch to a friend without extra verbal directions. Ask where the route became unclear."
   ]
  },
  {
   "id": "hello-world",
   "name": "Hello World",
   "desc": "Working software projects built",
   "parent": null,
   "symbol": "code",
   "color": "#f9be70",
   "tracking": {
    "kind": "counter",
    "goal": 15,
    "levels": [
     1,
     2,
     3,
     5,
     8,
     12,
     15
    ],
    "lower": false
   },
   "guide": [
    "Count distinct projects you can explain, modify and run independently."
   ]
  },
  {
   "id": "game-developer",
   "name": "Game Developer",
   "desc": "Release an original playable game with a complete start-to-finish loop.",
   "parent": null,
   "symbol": "check",
   "color": "#f9be70",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Build one playable mechanic, a win condition and a restart button. Share a release and test it on a second device."
   ]
  },
  {
   "id": "fix-it",
   "name": "Fix It",
   "desc": "Everyday items repaired",
   "parent": null,
   "symbol": "check",
   "color": "#cd9aff",
   "tracking": {
    "kind": "counter",
    "goal": 20,
    "levels": [
     1,
     2,
     3,
     5,
     8,
     12,
     20
    ],
    "lower": false
   },
   "guide": [
    "Count safe everyday repairs such as replacing buttons or mending seams. Check the item works afterwards."
   ]
  },
  {
   "id": "second-life",
   "name": "Second Life",
   "desc": "Restore a worn item to regular use for at least a month.",
   "parent": null,
   "symbol": "crown",
   "color": "#cd9aff",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Photograph the repair and add a reminder to check the item after a month of ordinary use."
   ]
  },
  {
   "id": "first-principles",
   "name": "First Principles",
   "desc": "Independent science investigations",
   "parent": null,
   "symbol": "spark",
   "color": "#76d2de",
   "tracking": {
    "kind": "counter",
    "goal": 12,
    "levels": [
     1,
     2,
     3,
     5,
     8,
     10,
     12
    ],
    "lower": false
   },
   "guide": [
    "Use safe school-approved methods and keep a hypothesis, data table and conclusion for each."
   ]
  },
  {
   "id": "peer-review",
   "name": "Peer Review",
   "desc": "Have someone reproduce one investigation from your written method and compare results.",
   "parent": null,
   "symbol": "focus",
   "color": "#76d2de",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Give a classmate the method without the conclusion. Compare the results and record sources of variation."
   ]
  },
  {
   "id": "study-architect",
   "name": "Study Architect",
   "desc": "Complete revision packs built",
   "parent": null,
   "symbol": "book",
   "color": "#ffd574",
   "tracking": {
    "kind": "counter",
    "goal": 7,
    "levels": [
     1,
     2,
     3,
     4,
     5,
     6,
     7
    ],
    "lower": false
   },
   "guide": [
    "Create one pack per Leaving Cert subject with notes, recall questions and corrected exam practice."
   ]
  },
  {
   "id": "mock-day",
   "name": "Mock Day",
   "desc": "Complete a timed past paper and mark it against the official scheme.",
   "parent": null,
   "symbol": "leaf",
   "color": "#ffd574",
   "tracking": {
    "kind": "manual"
   },
   "guide": [
    "Choose an unseen paper, use the official time allowance and mark it in a different colour. Keep a correction list."
   ]
  }
 ]
};
shapes.pi=['00000000','11111111','00100100','00100100','00100100','00100100','01000110','00000000'];
shapes.keys=['00000000','11111111','10101011','11111111','11010101','11111111','10000001','11111111'];
shapes.die=['11111111','10000001','10100101','10000001','10000001','10100101','10000001','11111111'];
shapes.note=['11111111','10000001','10111101','10000001','10111001','10000001','10111101','11111111'];
const artwork={'irrational':'pi','pi-in-reverse':'pi','keyboard-wizard':'keys','touch-type':'keys','the-strategist':'rook','over-the-board':'rook','home-turf':'flag','across-the-states':'globe','meet-ephy':'brush','composer':'music','game-developer':'code','mock-day':'note','blindfolded':'cube','perfect-shuffle':'die','full-deck':'die','quiz-night':'note','peer-review':'note','live-take':'music','finish-line':'flag'};
