/* Original assessment rubrics for expanded coverage; exact catalogue criteria copied for review. */
export const EXTENDED_PROTOCOL_VERSION="2026-12-28.2";
export const EXTENDED_GENERATOR_VERSION="uc-practice-v2";
export const EXTENDED_PROTOCOLS=Object.freeze([
  {
    "id": "t-program",
    "domain": "technical",
    "title": "Hello World",
    "category": "Software & data",
    "kind": "questions",
    "catalogue": "Published 263",
    "playable": true,
    "criterion": "Independently write a useful program that accepts input, transforms it and produces correct output; handle invalid input without crashing.",
    "conditions": "Disposable source folder, local runtime, chosen language and input/output contract. Assessor selects five fresh cases covering ordinary, boundary, invalid input. No outside coding assistance during assessed demonstration.",
    "scoring": "All five independently selected outputs must meet the predeclared contract without a crash on invalid input; learner explains code and limitations. Diagnostic questions check sample outputs only; code design and execution must be observed.",
    "evidence": "Record contract, source digest, runtime/version, five inputs, outputs and examiner explanation notes in private evidence.",
    "limitations": "Browser uses original pseudocode questions; it does not execute learner code or judge originality.",
    "references": [
      "https://docs.python.org/3/library/unittest.html"
    ],
    "links": {
      "guide": "skill.programming",
      "articles": [
        "knowledge.computing.programming"
      ],
      "game": "knowledge"
    },
    "practiceScope": "Paper diagnostic: trace five input cases and propose code/error handling. A real program is still required.",
    "count": 6,
    "numericOnly": false,
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "t-data",
    "domain": "technical",
    "title": "Find the Signal",
    "category": "Software & data",
    "kind": "questions",
    "catalogue": "Published 263",
    "playable": true,
    "criterion": "Clean and analyse a real accessible dataset, create accurate visualisations and substantiate a meaningful conclusion with reproducible code.",
    "conditions": "Lawfully usable real dataset, fixed question and metric, local notebook/tool version. Record cleaning rules before reviewing held-out result. Use synthetic data for public questions.",
    "scoring": "Reviewer reruns original pipeline and verifies missing/duplicate handling, correct units, readable visualizations and a conclusion supported by evidence and limitations. All mandatory components required.",
    "evidence": "Retain input provenance/license, cleaning log, code digest, output charts, metric calculation and reproducibility observation without personal records.",
    "limitations": "The synthetic practice calculates a small sample; no real-data pipeline or chart quality is automatically judged.",
    "references": [
      "https://www.itl.nist.gov/div898/handbook/"
    ],
    "links": {
      "guide": "skill.data",
      "articles": [
        "knowledge.mathematics.statistics",
        "knowledge.computing.programming"
      ],
      "game": "knowledge"
    },
    "practiceScope": "Paper diagnostic: clean a synthetic dataset, calculate summaries and explain one limitation.",
    "count": 6,
    "numericOnly": false,
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "t-database",
    "domain": "technical",
    "title": "Relational Thinking",
    "category": "Software & data",
    "kind": "questions",
    "catalogue": "Published 263",
    "playable": true,
    "criterion": "Design and populate a relational database for a real or realistic workflow with at least three related tables, integrity constraints and useful queries.",
    "conditions": "Disposable relational database, three related tables minimum, fixed test fixture; no production grants or credentials. Allow official database docs. Reviewer chooses unseen query and invalid relationship.",
    "scoring": "All required constraints, expected joins, invalid relationship rejection and rollback must be demonstrated in actual database. Practice checks the model and expected outputs, not SQL execution.",
    "evidence": "Keep schema/migration and fixture digests, clean setup steps, query outputs, rejected invalid relation and rolled-back transaction log.",
    "limitations": "No learner SQL is run in browser. Diagnostic model is deliberately small.",
    "references": [
      "https://www.postgresql.org/docs/18/tutorial.html"
    ],
    "links": {
      "guide": "skill.system-administration",
      "articles": [
        "knowledge.computing.programming",
        "knowledge.computing.web"
      ],
      "game": "knowledge"
    },
    "practiceScope": "Paper diagnostic: predict query results and reason about integrity/rollback for an original three-table workflow.",
    "count": 6,
    "numericOnly": false,
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "t-test",
    "domain": "technical",
    "title": "Trust but Verify",
    "category": "Software & data",
    "kind": "questions",
    "catalogue": "Candidate",
    "playable": true,
    "criterion": "Create a reproducible automated regression suite for an original nontrivial program covering normal, boundary, invalid-input and failure cases; demonstrate that at least three deliberately introduced faults are caught.",
    "conditions": "Original disposable nontrivial project, predeclared contract and clean test command. Independent reviewer creates three genuinely distinct safe fault fixtures; no production fault injection.",
    "scoring": "All four normal/boundary/invalid/failure categories needed; each distinct deliberately introduced fault must trigger a failing test and untouched source must pass. Browser diagnostic checks expected outputs and fault reasoning only.",
    "evidence": "Keep test suite/contract/source digests, three fault diffs, failing and restored passing run logs; assessor checks meaningful behavioral assertions.",
    "limitations": "No code is executed here; passing the diagnostic is not evidence that a regression suite catches faults.",
    "references": [
      "https://docs.python.org/3/library/unittest.html",
      "https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging"
    ],
    "links": {
      "guide": "skill.regression-testing",
      "articles": [
        "knowledge.computing.programming",
        "knowledge.computing.version-control"
      ],
      "game": "knowledge"
    },
    "practiceScope": "Paper diagnostic: identify expected behavior and tests that distinguish three independent faults.",
    "count": 6,
    "numericOnly": false,
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "t-spreadsheet",
    "domain": "technical",
    "title": "Cells at Work",
    "category": "Software & data",
    "kind": "questions",
    "catalogue": "Candidate",
    "playable": true,
    "criterion": "Build a working spreadsheet model for a realistic budget or inventory scenario with formulas, data validation, reconciliation checks, a summary and documented input assumptions.",
    "conditions": "Synthetic realistic budget/inventory scenario, actual spreadsheet application, formulas, validation, reconciliation and documented assumptions. Test direct invalid and pasted/imported invalid values where supported.",
    "scoring": "Reviewer verifies clean model, recalculate changed valid input and two distinct invalid/error scenarios; changes reconcile, errors visibly warn, summary correct. Practice calculates expected model outputs only.",
    "evidence": "Save original sheet plus formula view, independent calculation and screenshots/logs of valid and erroneous inputs; no personal financial data.",
    "limitations": "Browser never opens spreadsheet files or evaluates learner formulas; paper exercise cannot attest model function.",
    "references": [
      "https://help.libreoffice.org/latest/en-GB/text/scalc/guide/validity.html?DbPAR=MATH&System=WIN"
    ],
    "links": {
      "guide": "skill.spreadsheet-models",
      "articles": [
        "knowledge.computing.spreadsheet-models",
        "knowledge.mathematics.statistics"
      ],
      "game": "knowledge"
    },
    "practiceScope": "Paper diagnostic: reconcile synthetic inventory, account for changed inputs and plan validation checks.",
    "count": 6,
    "numericOnly": false,
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "t-version",
    "domain": "technical",
    "title": "Parallel Paths",
    "category": "Software & data",
    "kind": "protocol-only",
    "catalogue": "Candidate",
    "playable": false,
    "criterion": "Use version control to create two independent changes to a realistic disposable project, resolve a deliberately created merge conflict, preserve both intended behaviours, and recover a prior working revision.",
    "conditions": "Disposable repository, recorded start revision, two independent changes with separately tested behavior A and B; deliberately overlapping edit to produce real conflict. Recover earlier revision in separate branch/worktree.",
    "scoring": "Show both behavior tests pass on merged revision, conflict resolved with retained intent, earlier revision demonstrates prior behavior and both histories remain. All are mandatory.",
    "evidence": "Capture commit IDs and relevant diff, before/after checks and reproducible recovery instructions; no secrets or real shared repository.",
    "limitations": "No remote access, automated repository execution, or destructive reset on real work.",
    "references": [
      "https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging"
    ],
    "links": {
      "guide": "skill.version-control",
      "articles": [
        "knowledge.computing.version-control"
      ],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "t-recovery",
    "domain": "technical",
    "title": "Second Life",
    "category": "Software & data",
    "kind": "protocol-only",
    "catalogue": "Published 263",
    "playable": false,
    "criterion": "Create a backup of a disposable but realistic multi-file project and successfully restore it in a clean location, demonstrating file integrity and understandable recovery instructions.",
    "conditions": "Disposable multi-file directory containing text, binary and nested files; predeclare expected manifest and backup mode. Independent reviewer restores in clean unrelated location.",
    "scoring": "All required files match before/after bytes or cryptographic hashes, readable documented restore procedure, independent restoration completed without author rescue.",
    "evidence": "Preserve file manifest and digest algorithm, backup date, clean restore log and independently reproduced checks; opaque storage refs only.",
    "limitations": "No real file deletion, privileged credentials, cloud synchronisation or loss simulation on originals.",
    "references": [
      "https://www.nist.gov/blogs/manufacturing-innovation-blog/how-recover-cyber-attack",
      "https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.1339.pdf"
    ],
    "links": {
      "guide": "skill.system-administration",
      "articles": [
        "knowledge.computing.binary"
      ],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "t-accessible",
    "domain": "technical",
    "title": "No Closed Doors",
    "category": "Software & data",
    "kind": "protocol-only",
    "catalogue": "Published 263",
    "playable": false,
    "criterion": "Produce or comprehensively retrofit an interactive site so its full core workflow meets a fixed WCAG 2.2 AA accessibility checklist including keyboard operation, focus, contrast, labels, alternatives and responsive reflow.",
    "conditions": "Freeze site core workflow and relevant WCAG 2.2 AA criteria; keyboard, visible focus, contrast, labels, alternatives, reflow, representative screen-reader/manual tasks. Use dummy data; independent reviewer including assistive tech experience where available.",
    "scoring": "All in-scope findings corrected and rerun successfully across declared workflows. Record criterion-level pass/fail/not applicable and justify N/A. Automated checks supplement rather than replace manual assessment.",
    "evidence": "Versioned build, viewport/device/AT versions, test matrix, defects and re-test evidence in private review.",
    "limitations": "Not whole-site certification unless whole site independently audited; no disability simulation as substitute for people.",
    "references": [
      "https://www.w3.org/TR/WCAG22/",
      "https://www.w3.org/WAI/test-evaluate/preliminary/"
    ],
    "links": {
      "guide": "skill.web-development",
      "articles": [
        "knowledge.computing.web"
      ],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "t-gis",
    "domain": "technical",
    "title": "Layers of the Land",
    "category": "Software & data",
    "kind": "protocol-only",
    "catalogue": "Candidate",
    "playable": false,
    "criterion": "Create a reproducible geospatial analysis using at least two lawful non-sensitive geographic data layers, an appropriate coordinate reference system, a real spatial question, at least one justified spatial operation, documented methods and a readable map.",
    "conditions": "Disposable geospatial project, two lawful nonsensitive layers, reproducible spatial question, CRS suited to measurement, independently checkable spatial operation; no private location data.",
    "scoring": "Verify input provenance and CRS reasoning, spatial operation and parameters, measurable answer, correct legend/scale and independently reproduced result. Report uncertainty/limits.",
    "evidence": "Source versions/license, processing log or code, output map, CRS justification and reproduction record.",
    "limitations": "Static review only; no GIS execution or claim of professional surveying.",
    "references": [
      "https://docs.qgis.org/3.44/en/docs/gentle_gis_introduction/map_production.html"
    ],
    "links": {
      "guide": "skill.gis",
      "articles": [
        "knowledge.computing.spatial-data",
        "knowledge.geography.projections"
      ],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "r-budget",
    "domain": "practical",
    "title": "Make It Balance",
    "category": "Everyday administration",
    "kind": "questions",
    "catalogue": "Published 263",
    "playable": true,
    "criterion": "Create a balanced monthly budget from a realistic anonymous case study, reconcile a sample statement, and correctly compare total fees and interest for two simulated borrowing or savings products.",
    "conditions": "Anonymous fictional monthly income, essential, discretionary and contingency costs; given statement and two fictional equal-principal loan offers with explicit total scheduled payments and separately charged fees. Calculator permitted.",
    "scoring": "Reviewer verifies balanced budget and reconciled balance, essential/discretionary and contingency allocation, computes both products’ total fees and interest, and checks justified trade-off. Browser arithmetic marked; explanation pending review.",
    "evidence": "Keep fictional case version, arithmetic/complete budget and independent explanation; no real borrowing, purchase, identity or account data.",
    "limitations": "This is education with invented offers, not personal financial advice or current rates.",
    "references": [
      "https://www.ccpc.ie/manage-your-money/day-to-day-finances/budgeting-resources/building-your-personal-budget-plan",
      "https://www.ccpc.ie/manage-your-money/borrowing-money/applying-for-a-loan/"
    ],
    "links": {
      "guide": "skill.life-administration",
      "articles": [
        "knowledge.practical.budget",
        "knowledge.economics.scarcity"
      ],
      "game": "maths"
    },
    "practiceScope": "Paper diagnostic: build a budget, reconcile a statement, compare explicit fictional loan costs and explain trade-offs.",
    "count": 7,
    "numericOnly": false,
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "r-admin",
    "domain": "practical",
    "title": "Life in Order",
    "category": "Everyday administration",
    "kind": "questions",
    "catalogue": "Published 263",
    "playable": true,
    "criterion": "Correctly complete a realistic simulated independent-living administration pack: tenancy comparison, service bill check, appointment plan and essential-document checklist.",
    "conditions": "Synthetic tenancy offers, utility bill arithmetic, appointment travel and document checklist. All amounts and dates given; no legal or real contracts. Calculator permitted.",
    "scoring": "Reviewer checks all four components: correct costs and stated assumptions, bill balance, feasible appointment travel and essential privacy/document checklist. Browser marks arithmetic/time checks only.",
    "evidence": "Save fictional case ID and anonymized proposed checklist/appointment plan, explain comparison; no real signatures, forms or identity numbers.",
    "limitations": "Synthetic case is not legal tenancy advice or genuine contract application.",
    "references": [
      "https://www.ccpc.ie/manage-your-money/day-to-day-finances/budgeting-resources/building-your-personal-budget-plan"
    ],
    "links": {
      "guide": "skill.life-administration",
      "articles": [
        "knowledge.practical.budget"
      ],
      "game": "knowledge"
    },
    "practiceScope": "Paper diagnostic: compare fictional accommodation costs, reconcile a bill, plan an appointment and explain document handling.",
    "count": 6,
    "numericOnly": false,
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "r-knots",
    "domain": "practical",
    "title": "All Tied Up",
    "category": "Real-world practical",
    "kind": "protocol-only",
    "catalogue": "Published 263",
    "playable": false,
    "criterion": "Correctly tie five essential knots from memory: bowline, figure-eight, clove hitch, sheet bend and taut-line hitch, and explain one appropriate general use for each.",
    "conditions": "Five familiar low-risk practice knots with unloaded short rope and safe work surface. Independent observer presents names in fresh random order; no diagrams or guides.",
    "scoring": "Each bowline, figure-eight, clove hitch, sheet bend and taut-line hitch must be correctly structured and identified plus one ordinary use. Observer compares structure against qualified instruction, not load testing.",
    "evidence": "Record ordered five prompts, assessor structure verdict and appropriate-use explanation; no public recordings required.",
    "limitations": "No climbing, suspended loads, rescue, restraints, or life-safety rigging. This is not a formal rope qualification.",
    "references": ["https://prod-cms.scouts.org.uk/media/3559/make-do-share-knots.pdf","https://troopleader.scouting.org/rank-advancement-skills/campcraft/basic-knots/"],
    "links": {
      "guide": "skill.navigation",
      "articles": [
        "knowledge.practical.navigation"
      ],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "r-firstaid",
    "domain": "practical",
    "title": "First Responder",
    "category": "Recognised qualifications",
    "kind": "protocol-only",
    "catalogue": "Published 263",
    "playable": false,
    "criterion": "Earn a recognised first-aid qualification through theoretical and practical assessment (e.g. Irish PHECC First Aid Response or jurisdictional equivalent).",
    "conditions": "Provider must be recognised at time of training and award; assessed theory and practical skills. In Ireland check PHECC FAR or equivalent jurisdictional evidence.",
    "scoring": "Confirm named qualification, award date, recognised provider and successful theory/practical assessment; historical award expiry tracked separately. No self-assessed substitutes.",
    "evidence": "Private redacted issuer record and independent confirmation of course/award; opaque evidence ref, no personal certificate numbers in public view.",
    "limitations": "No medical instruction, live emergency simulation, qualification grant or implication of ongoing medical authority.",
    "references": [
      "https://www.phecit.ie/PHECC/Education_and_careers/Recognised_Institution_Approved_Training_Institution_and_Courses/First_Aid_Responder/PHECC/Education_and_careers/Recognised_institutions_and_courses/FAR.aspx?hkey=eb613acd-c3ba-4b27-9349-4036b46fb645",
      "https://www.phecit.ie/PHECC/Education_and_careers/RI_and_courses/CFR_Community.aspx"
    ],
    "links": {
      "guide": "skill.first-aid",
      "articles": [],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "r-cpr",
    "domain": "practical",
    "title": "Keep the Beat",
    "category": "Recognised qualifications",
    "kind": "protocol-only",
    "catalogue": "Published 263",
    "playable": false,
    "criterion": "Earn an assessed basic cardiac first response or CPR/AED qualification from a recognised training provider, including practical manikin assessment.",
    "conditions": "Recognised assessed CPR/AED or CFR Community course in Ireland or equivalent; qualified instructor and appropriate training manikin/AED simulator.",
    "scoring": "Verify assessed practical award and named provider. Never treat attendance or browser score as a qualification; expiry separately documented.",
    "evidence": "Private redacted course award, assessment type and award/expiry dates checked by independent assessor.",
    "limitations": "Training qualification only; no medical advice, live victim testing or current authorization claimed.",
    "references": [
      "https://www.phecit.ie/PHECC/Education_and_careers/RI_and_courses/CFR_Community.aspx"
    ],
    "links": {
      "guide": "skill.first-aid",
      "articles": [],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "r-prepared",
    "domain": "practical",
    "title": "Ready, Not Rattled",
    "category": "Real-world practical",
    "kind": "protocol-only",
    "catalogue": "Published 263",
    "playable": false,
    "criterion": "Create and independently demonstrate a realistic household emergency plan covering safe escape, communication, severe-weather readiness and essential supplies; run a tabletop scenario for each.",
    "conditions": "Fictional household plan; independent reviewer chooses safe tabletop escape/communication, severe-weather readiness and essential-supplies scenarios; no real hazards or addresses.",
    "scoring": "Check safe escape plan, communication alternatives, appropriate emergency escalation and essential supplies; at least three scenarios with each required aspect demonstrated. Critical unsafe action fails.",
    "evidence": "Private scenario prompts, checklist, plan revision and reviewer decisions; redact real household addresses and vulnerable people.",
    "limitations": "No unsafe simulation, emergency service contacts, or medical advice.",
    "references": [
      "https://assets.gov.ie/static/documents/bec7e0b9/JAV16262_OEP_Preparedness_Campaign_Accessible_EN_V3.pdf"
    ],
    "links": {
      "guide": "skill.first-aid",
      "articles": [
        "knowledge.practical.navigation"
      ],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "r-waterstop",
    "domain": "practical",
    "title": "Stop the Leak",
    "category": "Real-world practical",
    "kind": "protocol-only",
    "catalogue": "Candidate",
    "playable": false,
    "criterion": "On a supervised safe training fixture or disconnected mock-up, identify a simulated leak, locate and operate the correct isolation control, contain escaped water and explain when to call a plumber.",
    "conditions": "Disconnected, nonpressurised mock fixture, assessor chooses simulated leak location and correct isolation control; safe absorbent materials only.",
    "scoring": "All four actions assessed: identify leak and correct control, isolate mock fixture, contain simulated water, explain when to call plumber. Wrong control or unsafe action fails.",
    "evidence": "Record fixture layout without household details, observation checklist and escalation explanation. No real utility manipulation or footage needed.",
    "limitations": "No real mains, gas, electrical or pressure systems, no licensed plumbing claim.",
    "references": [
      "https://www.water.ie/help/supply/turn-off-water-supply"
    ],
    "links": {
      "guide": "skill.water-isolation",
      "articles": [],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "r-carcare",
    "domain": "practical",
    "title": "Road Ready",
    "category": "Real-world practical",
    "kind": "protocol-only",
    "catalogue": "Candidate",
    "playable": false,
    "criterion": "Perform a manufacturer-guided basic vehicle safety inspection under suitable adult or qualified supervision: tyre condition, lights, visibility, warning indicators and accessible fluid checks; explain when to stop driving and seek professional help.",
    "conditions": "Competent owner/instructor, manufacturer manual, stationary vehicle off, safe parked area; only accessible low-risk checks or simulation. No driving without authorization.",
    "scoring": "Observer checks tyres, lights, visibility, warning indicators and safe applicable accessible checks; identify a simulated stop-driving defect and escalation. Any dangerous action fails.",
    "evidence": "Document vehicle type generically, manual/checklist version and assessor outcome; omit registration and identifiable owner data.",
    "limitations": "No hot/pressurised systems, traction batteries, lifting, repair, driving test or roadworthiness certification.",
    "references": [
      "https://www.rsa.ie/docs/default-source/services/s1.9-learner-driver-faqs/ldt_syllabus.pdf"
    ],
    "links": {
      "guide": "skill.vehicle-check",
      "articles": [
        "knowledge.engineering.design"
      ],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "r-accountcare",
    "domain": "practical",
    "title": "Keys to the Kingdom",
    "category": "Everyday administration",
    "kind": "protocol-only",
    "catalogue": "Candidate",
    "playable": false,
    "criterion": "Configure a disposable demonstration account set with unique credentials managed safely, multifactor authentication or passkeys where supported, an independent recovery route and a simulated lockout recovery.",
    "conditions": "Two disposable demo accounts, strong unique credential management, strong supported authentication and independently accessible recovery; observe safe simulated unavailable authenticator recovery.",
    "scoring": "Both demo configurations plus successful simulated recovery without revealing credentials; assessor confirms no real accounts affected and recovery remains feasible.",
    "evidence": "Record only feature types and redacted steps/outcome; never passwords, passkeys, codes, backup keys or actual account identifiers.",
    "limitations": "No credential harvesting, real lockout, recovery on another person’s account or account access guarantee.",
    "references": [
      "https://pages.nist.gov/800-63-4-Implementation-Resources/account-recovery/index.html"
    ],
    "links": {
      "guide": "skill.account-care",
      "articles": [
        "knowledge.computing.web"
      ],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "r-foodcontrol",
    "domain": "practical",
    "title": "Cold Chain",
    "category": "Recognised qualifications",
    "kind": "protocol-only",
    "catalogue": "Candidate",
    "playable": false,
    "criterion": "Complete a recognised assessed food safety course covering personal hygiene, allergens, contamination prevention and safe time/temperature control, or an instructor-assessed equivalent practical simulation.",
    "conditions": "Named assessed course or instructor-equivalent practical simulation; locally appropriate rubric and qualified instructor. Topics hygiene, allergens, contamination, time/temperature control.",
    "scoring": "Verify passed assessment plus all competencies and supervised simulated logging; critical safety failure fails. Attendance alone insufficient.",
    "evidence": "Record syllabus, assessment type/date, provider or competent instructor, redacted result and rubric outcome.",
    "limitations": "Not regulatory certification unless independently established; no unqualified advice about handling hazardous food.",
    "references": [
      "https://www.fsai.ie/business-advice/starting-a-food-business/training-and-online-learning"
    ],
    "links": {
      "guide": "skill.food-controls",
      "articles": [
        "knowledge.practical.cold-chain",
        "knowledge.practical.food-safety"
      ],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "k-morse",
    "domain": "communication",
    "title": "Dot Dash",
    "category": "Morse & communication",
    "kind": "questions",
    "catalogue": "Published 263",
    "playable": true,
    "criterion": "Correctly encode and decode all 26 Latin letters and ten digits in International Morse code from memory.",
    "conditions": "ITU-R M.1677-1 letters A–Z and digits 0–9; randomized distinct prompt order each direction; no maps or lookup. One public pass = 36 encodes and 36 decodes.",
    "scoring": "Exact dot/dash sequence for every encode and exact letter/digit for every decode. Public 72/72 diagnostic is one pass, while formal criterion requires two independent randomized passes in each direction.",
    "evidence": "Record frozen ITU key/version, prompt orders, both independently administered passes and complete raw answers; do not use public seed as unseen evidence.",
    "limitations": "Written symbols are not auditory reception or telegraph operating speed; no radio transmission.",
    "references": [
      "https://www.itu.int/rec/R-REC-M.1677-1-200910-I/"
    ],
    "links": {
      "guide": "skill.morse",
      "articles": [
        "knowledge.music.rhythm",
        "knowledge.psychology.memory"
      ],
      "game": "knowledge"
    },
    "practiceScope": "Full symbolic free-recall practice: one randomized pass in both directions. The second independent pass remains required for formal assessment.",
    "count": 72,
    "numericOnly": true,
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "k-morsespeed",
    "domain": "communication",
    "title": "Signal Sent",
    "category": "Morse & communication",
    "kind": "protocol-only",
    "catalogue": "Published 263",
    "playable": false,
    "criterion": "Accurately receive an unseen 100-character plain text Morse message at 15 words per minute, with at least 98% character accuracy.",
    "conditions": "Fresh 100-character plain text supplied by proctor, local receive-only training audio calibrated to 15 effective PARIS WPM, ITU timing/word spacing. Define treatment of spaces/punctuation before attempt; no decoder, hints or replay.",
    "scoring": "Compare transcript to 100-character source with insertion/deletion/substitution edit distance, at most two errors. Confirm timing and independence.",
    "evidence": "Retain source, transcript, waveform/timing report, edit operations and examiner verdict privately.",
    "limitations": "No browser audio-speed claim, radio transmission or licensing award.",
    "references": [
      "https://www.itu.int/rec/R-REC-M.1677-1-200910-I/"
    ],
    "links": {
      "guide": "skill.morse",
      "articles": [
        "knowledge.music.rhythm"
      ],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "k-morse20",
    "domain": "communication",
    "title": "On the Air",
    "category": "Morse & communication",
    "kind": "protocol-only",
    "catalogue": "Published 263",
    "playable": false,
    "criterion": "Send and receive separate unfamiliar 100-character plain text International Morse messages at 20 effective WPM with at least 98% character accuracy in both directions. Use a practice key or simulator only; no radio transmission licence implied.",
    "conditions": "Two separate unfamiliar 100-character plaintext prompts: one send with practice key or offline simulator, one receive. Both 20 effective PARIS WPM and ITU spacing; no encoder/decoder; independent timing.",
    "scoring": "At most two edit operations per direction, with both timing conditions independently met. Measure accuracy and timing separately; no averaging away failed direction.",
    "evidence": "Keep two distinct sources, keyed timing/audio and receive transcript, edit-distance report, actual calibrated timing and reviewer decision.",
    "limitations": "No live radio transmission, license, calibrated browser sender/receiver or certification.",
    "references": [
      "https://www.itu.int/rec/R-REC-M.1677-1-200910-I/"
    ],
    "links": {
      "guide": "skill.morse",
      "articles": [
        "knowledge.music.rhythm"
      ],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "k-write",
    "domain": "communication",
    "title": "Make Your Case",
    "category": "Morse & communication",
    "kind": "protocol-only",
    "catalogue": "Published 263",
    "playable": false,
    "criterion": "Create a short original professional proposal for a real or simulated initiative, including audience, problem, evidence, feasible requested action and realistic next steps.",
    "conditions": "Original short proposal for real or fictional initiative; predeclare audience, briefing facts and rubric; use no private stakeholder details.",
    "scoring": "Five criteria 0=absent, 1=adequate, 2=strong: clear ask, audience fit, reliable facts, feasibility, organization. At least 6/10 and no zero. Independent competent reviewer or two independent readers; disagreement documented.",
    "evidence": "Preserve proposal, fact/source checklist, declared rubric and reviewer scores plus specific justification.",
    "limitations": "No automatic language-model judgment, popularity score or actual external submission.",
    "references": [
      "https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors-search"
    ],
    "links": {
      "guide": "skill.communication",
      "articles": [
        "knowledge.languages.grammar",
        "knowledge.history.evidence"
      ],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "k-explain",
    "domain": "communication",
    "title": "Clear Instructions",
    "category": "Morse & communication",
    "kind": "protocol-only",
    "catalogue": "Published 263",
    "playable": false,
    "criterion": "Write an illustrated or text instruction guide for a genuine multistep nonhazardous task; a learner unfamiliar with the task must complete it independently using only the guide.",
    "conditions": "Choose genuine low-risk multi-step task with essential outcomes predeclared. One unfamiliar consenting learner uses only original guide; supplies and safe setting ready. No live coaching.",
    "scoring": "Every essential step independently completed, with objective outputs matching frozen task checklist. If guide is unclear, revise and use fresh unfamiliar learner for re-test.",
    "evidence": "Private guide/version, checklist, anonymized learner outcome and independent observation; do not record identifiable participant without consent.",
    "limitations": "No dangerous tasks, automated judgment or group performance claims.",
    "references": [
      "https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/Feedback"
    ],
    "links": {
      "guide": "skill.teaching",
      "articles": [
        "knowledge.psychology.practice",
        "knowledge.languages.grammar"
      ],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "k-briefing",
    "domain": "communication",
    "title": "Cut to the Point",
    "category": "Morse & communication",
    "kind": "protocol-only",
    "catalogue": "Candidate",
    "playable": false,
    "criterion": "Read an unfamiliar factual source of 700–1,200 words with ten minutes preparation, give a three-minute accurate briefing including the key caveat, then answer three questions without introducing unsupported claims.",
    "conditions": "Independent assessor selects unfamiliar lawful factual source of 700–1,200 words with significant caveat, freezes essential points and three source-based questions. Ten minutes preparation, three-minute briefing; no introduced claims.",
    "scoring": "All critical points and key caveat accurate; all three supported responses; preparation/briefing timing and independence checked. Unsupported claim or missed caveat fails.",
    "evidence": "Private source reference or permitted text, predeclared prompts/rubric, timing record and anonymized assessor notes.",
    "limitations": "Text composition practice cannot establish oral delivery, timing or unscripted interaction; no copyrighted passage provided.",
    "references": [
      "https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors-search"
    ],
    "links": {
      "guide": "skill.briefing",
      "articles": [
        "knowledge.history.evidence",
        "knowledge.languages.proficiency"
      ],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "k-mediation",
    "domain": "communication",
    "title": "Mend the Bridge",
    "category": "Morse & communication",
    "kind": "protocol-only",
    "catalogue": "Candidate",
    "playable": false,
    "criterion": "In a supervised non-sensitive role-play, act as a neutral mediator between two parties, identify interests, facilitate a voluntary resolution attempt and preserve each participant’s right to decline.",
    "conditions": "Fictional non-sensitive role-play with two consenting parties and independent assessor. Agree role, confidentiality boundaries and right to end interaction.",
    "scoring": "All of impartiality, active listening, accurate reframing, fair participation, boundary respect and voluntary choice demonstrated. Coercion/misrepresentation fails. Agreement not required.",
    "evidence": "Retain fictional scenario, anonymous checklist outcomes, evidence of role-play consent and independent assessor decision.",
    "limitations": "No actual high-risk dispute or legal/professional mediation credential.",
    "references": [
      "https://www.americanbar.org/content/dam/aba/administrative/dispute_resolution/dispute_resolution/model_standards_conduct_april2007.pdf"
    ],
    "links": {
      "guide": "skill.mediation",
      "articles": [
        "knowledge.languages.neutral-mediation",
        "knowledge.philosophy.ethics"
      ],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "k-feedback",
    "domain": "communication",
    "title": "Better Together",
    "category": "Morse & communication",
    "kind": "protocol-only",
    "catalogue": "Candidate",
    "playable": false,
    "criterion": "Provide specific, actionable feedback on two different consenting learners’ original low-stakes work, check their understanding, and help each produce a meaningful independently reviewed revision.",
    "conditions": "Two consenting learners with different original low-stakes work, declared objective and private review. Candidate offers specific feedback; learner independently revises.",
    "scoring": "For each learner: task-specific actionable feedback, learner explains independent next step, independently produces meaningful improvement confirmed against objective. Candidate-written revision fails.",
    "evidence": "Anonymised original/revised comparison, objective, feedback and learner understanding, reviewer judgment.",
    "limitations": "No public critiques, grades or diagnosis; no automated scoring of person.",
    "references": [
      "https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/Feedback"
    ],
    "links": {
      "guide": "skill.peer-feedback",
      "articles": [
        "knowledge.psychology.constructive-feedback"
      ],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "c-art",
    "domain": "creative",
    "title": "First Impression",
    "category": "Original creative work",
    "kind": "protocol-only",
    "catalogue": "Published 263",
    "playable": false,
    "criterion": "Complete an original observational drawing of a physical still life using proportion, perspective and shading.",
    "conditions": "Real still life, original observational drawing and sketches. Any accessible safe material; independent competent assessor or two independent readers. Freeze rubric before attempt.",
    "scoring": "Four criteria 0 absent, 1 adequate, 2 strong: technical control, intentional composition, coherent form, clear artistic intent. At least 5/8 and no zero. Reviewer records reasons.",
    "evidence": "Dated process evidence, permissioned reference/real arrangement, finished original and rubric scores; private review acceptable.",
    "limitations": "No automatic art grading or generated substitute, no judging expense or public popularity.",
    "references": [
      "https://www.nationalartsstandards.org/content/reflect-refine-continue"
    ],
    "links": {
      "guide": "skill.visual-art",
      "articles": [
        "knowledge.arts.form",
        "knowledge.arts.composition"
      ],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "c-photo",
    "domain": "creative",
    "title": "Through the Lens",
    "category": "Original creative work",
    "kind": "protocol-only",
    "catalogue": "Published 263",
    "playable": false,
    "criterion": "Create an original curated photo essay of eight or more distinct photographs documenting one theme, with intentional framing and lighting.",
    "conditions": "Theme declared; eight or more distinct original photos and annotated contact sheet, lawful locations/consent. Camera type not graded.",
    "scoring": "Four criteria 0 absent, 1 adequate, 2 strong: composition, exposure/lighting control, thematic sequence, editing/selection. At least 5/8 and no zero.",
    "evidence": "Original files or private opaque refs, annotated contact sheet, consent/permission where needed, two readers or competent reviewer scores.",
    "limitations": "No face recognition, public upload, generated substitutes or subjective automatic judgment.",
    "references": [
      "https://www.nationalartsstandards.org/content/reflect-refine-continue"
    ],
    "links": {
      "guide": "skill.film",
      "articles": [
        "knowledge.arts.composition"
      ],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "c-design",
    "domain": "creative",
    "title": "Visual Language",
    "category": "Original creative work",
    "kind": "protocol-only",
    "catalogue": "Published 263",
    "playable": false,
    "criterion": "Design a coherent original visual identity for a fictional or real project: mark, typography, palette, and three practical applications.",
    "conditions": "Original project identity mark, typography, palette, three applications at intended sizes, process alternatives and rationale; only lawful assets.",
    "scoring": "Four criteria 0 absent, 1 adequate, 2 strong: readability, hierarchy, fit to audience, repeatable identity. At least 5/8 and no zero. Reviewer explains each criterion.",
    "evidence": "Drafts, rationale, master assets, three size-appropriate mockups, license record and independent rubric.",
    "limitations": "No popularity, AI image judging, trademark clearance or copying protected logos.",
    "references": [
      "https://www.nationalartsstandards.org/content/reflect-refine-continue"
    ],
    "links": {
      "guide": "skill.design",
      "articles": [
        "knowledge.arts.composition",
        "knowledge.engineering.design"
      ],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "c-print",
    "domain": "creative",
    "title": "Imprint",
    "category": "Original creative work",
    "kind": "protocol-only",
    "catalogue": "Candidate",
    "playable": false,
    "criterion": "Design and produce a small edition of at least five consistent original relief prints from one hand-made matrix, with intentional use of positive and negative space.",
    "conditions": "Approved safe printmaking material/tool supervision, one original handmade matrix, sketches/proofs and five complete impressions; independent reviewer, no hazardous process required.",
    "scoring": "Verify intentional positive/negative space, legible repeatability, controlled inking and revision or justified process change; five acceptable impressions. Minor deliberate variation allowed.",
    "evidence": "Original process sketch, matrix and five outputs; independent rubric and safe tool setting recorded.",
    "limitations": "No grading by browser image, no hazardous tool use or professional credential claim.",
    "references": [
      "https://www.nationalartsstandards.org/content/reflect-refine-continue"
    ],
    "links": {
      "guide": "skill.printmaking",
      "articles": [
        "knowledge.arts.form",
        "knowledge.arts.composition"
      ],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "c-comic",
    "domain": "creative",
    "title": "Panel by Panel",
    "category": "Original creative work",
    "kind": "protocol-only",
    "catalogue": "Candidate",
    "playable": false,
    "criterion": "Create an original completed comic of at least eight panels that conveys a clear original narrative without relying on an explanatory caption outside the comic.",
    "conditions": "Eight or more completed original panels, thumbnails/revisions, two independent readers without extra oral/caption explanation outside comic.",
    "scoring": "Both readers identify main events and central narrative outcome using prewritten prompts. Reviewer checks coherent staging, readable panels and original visual contribution.",
    "evidence": "Original process artifacts and private anonymized reader responses; reviewer rationale.",
    "limitations": "No automated aesthetic rating, copyrighted character copying or audience-size threshold.",
    "references": [
      "https://www.nationalartsstandards.org/content/reflect-refine-continue"
    ],
    "links": {
      "guide": "skill.comics",
      "articles": [
        "knowledge.arts.composition"
      ],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "c-arrange",
    "domain": "creative",
    "title": "New Voice",
    "category": "Original creative work",
    "kind": "protocol-only",
    "catalogue": "Candidate",
    "playable": false,
    "criterion": "Create and perform or render an original arrangement of a complete original melody for a different instrumentation, retaining its intended musical identity while transforming texture, harmony or rhythm.",
    "conditions": "Learner’s own original melody with dated draft; different instrumentation, newly editable score/project and complete performance/render. Independent music reviewer.",
    "scoring": "Confirm retention of intended melodic identity plus substantive intentional transformation of texture, harmony or rhythm beyond transposition. Musical contribution and completeness reviewed independently.",
    "evidence": "Private original melody/draft and new editable project/render plus reviewer rubric. No protected melodies or borrowed recordings.",
    "limitations": "No music is generated, fetched or reconstructed here. Not an automated composition judge.",
    "references": [
      "https://www.nationalartsstandards.org/content/national-core-arts-standards-anchor-standards"
    ],
    "links": {
      "guide": "skill.arrangement",
      "articles": [
        "knowledge.music.rhythm",
        "knowledge.music.intervals"
      ],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "x-educator",
    "domain": "convergence",
    "title": "The Great Explainer",
    "category": "Convergence project",
    "kind": "protocol-only",
    "catalogue": "Published 263",
    "playable": false,
    "criterion": "Create and release an original substantial educational resource teaching a coherent subject, then demonstrate that independent learners can use it successfully.",
    "conditions": "Original coherent substantial educational resource, sources, exercises and answer rubric. Three consenting learners or equivalent supervised pilot independently do fresh transfer tasks and author iterates from observations.",
    "scoring": "Reviewer verifies coherent accurate scope, independent learner use and agreed transfer outcomes; revision explicitly addresses pilot evidence. Do not equate time spent or praise with learning.",
    "evidence": "Resource version/digest, source list, preregistered transfer tasks, anonymized aggregated pilot outcomes and revision comparison.",
    "limitations": "No fabricated learners, external publication pressure or automatic achievement award.",
    "references": [
      "https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/Feedback"
    ],
    "links": {
      "guide": "skill.convergence",
      "articles": [
        "knowledge.psychology.practice",
        "knowledge.history.evidence"
      ],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "x-invention",
    "domain": "convergence",
    "title": "From First Principles",
    "category": "Convergence project",
    "kind": "protocol-only",
    "catalogue": "Published 263",
    "playable": false,
    "criterion": "Design, test and document an original safe working invention that solves a real practical problem, comparing its performance to a defined baseline.",
    "conditions": "Original safe nonhazardous useful prototype, independently predeclared real need, baseline metric, test conditions and repeatability; document iterations. No weapons, unsafe chemistry, high voltage, dangerous devices or regulated claims.",
    "scoring": "Reviewer verifies functionality, meaningful improvement over frozen baseline with repeatable comparison, documentation and known constraints. Failed or unsafe prototype does not qualify.",
    "evidence": "Need description, safe test plan, prototype source/drawing, baseline/result data, repeated test records and independent review.",
    "limitations": "No patent, market success or safety certification; no technical guidance on dangerous inventions.",
    "references": [
      "https://www.itl.nist.gov/div898/handbook/"
    ],
    "links": {
      "guide": "skill.convergence",
      "articles": [
        "knowledge.engineering.design",
        "knowledge.mathematics.statistics"
      ],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "x-citizenscience",
    "domain": "convergence",
    "title": "Open Discovery",
    "category": "Convergence project",
    "kind": "protocol-only",
    "catalogue": "Published 263",
    "playable": false,
    "criterion": "Conduct a safe repeatable field or laboratory investigation of a non-sensitive question, produce a well-documented lawful dataset and reproducible analysis, and share the results with an appropriate independent reviewer or project.",
    "conditions": "Safe non-sensitive question and qualified oversight where applicable; fix method, data schema, lawful collection and permission before data collection. Independent reviewer reruns key result.",
    "scoring": "Verify repeatable method, data provenance, error/uncertainty, reproducible key result, report and appropriate reviewer/project review. Avoid selective reporting.",
    "evidence": "Method, anonymised dataset provenance/digest, code/result, uncertainty and reviewer record; no private or sensitive wildlife locations.",
    "limitations": "No hazardous field/lab activity, medical studies, external submissions or invented reviewer.",
    "references": [
      "https://www.itl.nist.gov/div898/handbook/",
      "https://biodiversityireland.ie/faq/need-help-with-identification/"
    ],
    "links": {
      "guide": "skill.convergence",
      "articles": [
        "knowledge.psychology.experiment-design",
        "knowledge.mathematics.statistics"
      ],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "x-fieldguide",
    "domain": "convergence",
    "title": "Field Guide",
    "category": "Convergence project",
    "kind": "protocol-only",
    "catalogue": "Candidate",
    "playable": false,
    "criterion": "Create an original locally applicable field guide to at least twenty common plant or animal species, with accurate diagnostic features, habitat notes, original diagrams or lawfully sourced images, and a safe practical identification workflow.",
    "conditions": "20 locally common safe species, lawful images or own diagrams, trustworthy identification references; competent reviewer chooses 10 safe unambiguous examples, two unfamiliar consenting users.",
    "scoring": "Expert checks identity, diagnostic features, habitat notes, source credit and warnings for every entry; each of two new users independently identifies all 10 examples using guide.",
    "evidence": "Guide version, source/permission roster, reviewer check and anonymous independent user outcomes. No sensitive location data.",
    "limitations": "No tasting plants, handling wild animals, dangerous identification decisions or automatically assigned names.",
    "references": [
      "https://biodiversityireland.ie/faq/need-help-with-identification/"
    ],
    "links": {
      "guide": "skill.field-guide",
      "articles": [
        "knowledge.biology.species-identification",
        "knowledge.history.evidence"
      ],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "x-oralarchive",
    "domain": "convergence",
    "title": "The Archivist",
    "category": "Convergence project",
    "kind": "protocol-only",
    "catalogue": "Candidate",
    "playable": false,
    "criterion": "Create a small lawful oral-history archive of three substantive consenting interviews on a shared topic, with accurate summaries or transcripts, documented interview/preservation/access permissions, descriptive metadata, preservation copies and searchable finding aid.",
    "conditions": "Three substantive consenting interviews on one topic; explain interview and intended preservation/access separately, allow narrator review/approval. Use rights-limited private capture/storage.",
    "scoring": "Verify coherent source summaries/transcripts against approved originals, consent scope, descriptive metadata, finding aid, preservation copies and clean recovery of integrity manifest. All required.",
    "evidence": "Only opaque private rights/consent record references, verified transcript/metadata, manifest/recovery and reviewer outcome; document withdrawal/access requests.",
    "limitations": "No public release absent separate permission; no recording or external contact in this workbench.",
    "references": [
      "https://oralhistory.org/best-practices/"
    ],
    "links": {
      "guide": "skill.oral-history",
      "articles": [
        "knowledge.history.oral-history",
        "knowledge.history.evidence"
      ],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  },
  {
    "id": "x-accessibility",
    "domain": "convergence",
    "title": "Access for All",
    "category": "Convergence project",
    "kind": "protocol-only",
    "catalogue": "Published 263",
    "playable": false,
    "criterion": "Co-design and deliver an original useful digital information service for an accessibility need with consenting representative users or a formal accessibility panel, combining interaction design, implementation and user communication.",
    "conditions": "Consenting representative users or a formal accessibility panel, defined real access need and lawful original information service, documented co-design and test scope; use dummy data.",
    "scoring": "Reviewer confirms evidence of meaningful user involvement, functional service, interaction design, communication and success against predeclared representative tasks. Record in-scope unresolved failures.",
    "evidence": "Versioned service, anonymised co-design notes, criteria/task results, accessibility defect/retest matrix, independent review.",
    "limitations": "No blanket WCAG certification, invented disability participants or exposure of private information.",
    "references": [
      "https://www.w3.org/TR/WCAG22/",
      "https://www.w3.org/WAI/test-evaluate/preliminary/"
    ],
    "links": {
      "guide": "skill.convergence",
      "articles": [
        "knowledge.computing.web",
        "knowledge.engineering.design"
      ],
      "game": ""
    },
    "practiceScope": "Observer only: review the stated requirements and use the independent process; this browser cannot assess the physical/artifact performance.",
    "failure": "Reject incomplete evidence, post-hoc criteria, undisclosed assistance, fabricated or unauthorized artifacts, or failure of any stated mandatory condition. Public practice cannot pass the independent criterion.",
    "retry": "After specific feedback, repeat on a new independently chosen example or submit a revised original artifact as allowed by the catalogue; preserve the distinction between practice and assessed evidence.",
    "safeguards": "Agree lawful access, privacy boundaries, suitable supervision and accessibility accommodations before attempting. No private records, credential material or sensitive identities in this workbench."
  }
]);
