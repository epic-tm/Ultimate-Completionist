// Original study planning; source links only. Review snapshot 2026-12-29.
const r=(title,url)=>({title,url});
const map=(scope,stages,assessment,references)=>({scope,stages,assessment,references});
export const languageRoadmaps={
irish:map('Conversational Irish, with regional varieties and standard written Irish treated separately from Leaving Cert exam preparation.',[
'Foundation: sounds and spelling, meeting people, names, basic questions and short messages.',
'Everyday: family, school, plans and directions; listen to unfamiliar speakers and narrate simple past events.',
'Independent: discuss interests, read short news stories, sustain spontaneous conversation and write connected paragraphs.',
'Upper-intermediate: compare viewpoints on public issues, understand longer natural speech, write supported arguments and interact flexibly.'
],'Maynooth TEG full B2 assessment includes speaking, listening, reading and writing. An oral-only certificate is partial, and a Leaving Cert grade is not automatically B2.',[
r('Maynooth University · TEG proficiency and examinations','https://www.maynoothuniversity.ie/larionad-gaeilge-centre-irish-language/teastas-eorpach-na-gaeilge-teg'),
r('Teanglann · native-speaker pronunciation in three dialects','https://www.teanglann.ie/en/fuaim/'),
r('TEG · A1 syllabus (meeting people, page 12)','https://www.teg.ie/_fileupload/syllabi/A1_syll_en.pdf#page=12')]),
filipino:map('Standard spoken and written Filipino (Tagalog-based); regional Philippine languages are distinct, not interchangeable with Filipino.',[
'Foundation: Filipino sound system and alphabet, greetings, politeness, names, personal pronouns and simple identification.',
'Everyday: requests, directions, time, household activities and straightforward conversations; tackle aspect and focus in context.',
'Independent: narrate experiences, explain routines and respond to authentic interviews; read and produce connected texts.',
'Upper-intermediate target: understand unfamiliar Filipino speakers, explain and defend opinions in formal and informal settings, write structured texts.'
],'UH Mānoa’s Filipino course progression is a curriculum anchor; no verified universal B2-equivalent Filipino certificate was established. Use a trained teacher and four-skill CEFR-referenced assessment; report evidence rather than claiming certificate equivalence.',[
r('University of Hawaiʻi at Mānoa · Filipino programme course sequence','https://hawaii.edu/filipino/Courses.html'),
r('University of Victoria · introductory Tagalog/Filipino course outcomes','https://continuingstudies.uvic.ca/languages/courses/tagalog-level-1'),
r('UH Community Colleges · Introduction to Filipino I outcomes','https://ce.uhcc.hawaii.edu/search/publicCourseSearchDetails.do?courseId=18777391&courseTitle=introduction-to-filipino-language-i-beginner&method=load&selectedProgramAreaId=12260&selectedProgramStreamId='),
r('Philippine Official Gazette · national language, Constitution Article XIV','https://officialgazette.gov.ph/constitutions/1987-constitution/'),
r('Tuttle Publishing · Elementary Tagalog direct publisher audio page','https://www.tuttlepublishing.com/elementary-tagalog-audio')]),
japanese:map('Everyday Japanese interaction, kana, kanji and increasingly natural register.',[
'Foundation: Irodori Starter, basic kana and familiar situations.',
'Everyday: Irodori Elementary 1/2, practical listening and short messages.',
'Independent: Irodori Pre-Intermediate, bridge to connected narration and interaction; extend kanji and reading.',
'Upper-intermediate: native materials, extended argument and interaction with a qualified teacher; original B2-labelled UC syllabus still pending.'
],'Irodori reaches A2/B1 in its Pre-Intermediate volume, not B2. Use JF/CEFR communicative descriptors and independent productive/receptive assessment; a vocabulary list or JLPT score alone does not establish four-skill B2.',[
r('Japan Foundation · Irodori level scope and resources','https://www.irodori.jpf.go.jp/en/about.html'),
r('Irodori Starter · lessons and audio','https://www.irodori.jpf.go.jp/en/starter/pdf.html')]),
korean:map('Standard Korean; Hangul, sound contrasts, speech levels and honorifics in actual situations.',[
'Foundation: Hangul, polite introductions, comprehension of short utterances.',
'Everyday: beginner 1/2 resources, routine conversations and basic particles.',
'Independent: intermediate material, longer narration, register and real listening.',
'Upper-intermediate: argue a position, negotiate and interpret unfamiliar spoken/written material.'
],'King Sejong levels are useful curricular stages, not automatically identical to CEFR. Independent four-skill judgement is required; state the original provider level separately.',[
r('Online King Sejong Institute · introductory to advanced curriculum','https://www.iksi.or.kr/lms/main/curriculum.do'),
r('Online King Sejong Institute · delivery and access','https://www.iksi.or.kr/lms/main/about.do')]),
spanish:map('General Spanish with exposure to multiple regional pronunciations and usage.',[
'Foundation: pronunciation, first-person information, questions and short messages.',
'Everyday: transactions, past experiences and plans; listen to everyday dialogues.',
'Independent: narratives, opinions and explanation across a range of familiar topics.',
'Upper-intermediate: extended discourse, argument, register, reading and structured written production.'
],'Instituto Cervantes AVE covers A1–C1; activity-completion notification is not independently assessed proficiency. DELE B2 is a possible separate certificate goal.',[
r('Instituto Cervantes · AVE Global CEFR-based Spanish courses','https://ave.cervantes.es/en/content/what-ave-global')]),
french:map('General French with sound-spelling work, spoken interaction and meaningful writing.',[
'Foundation: first conversations, pronunciation, common messages and descriptions.',
'Everyday: routine requests, experiences and short narrative; differentiate tenses.',
'Independent: discussion and connected reading/writing; broaden exposure to video and current affairs.',
'Upper-intermediate: interpret interviews, justify opinions in discussion, organise argumentative writing.'
],'Use TV5MONDE listening material by A1–B2 difficulty, plus speaking and writing practice. DELF B2 independently tests four skills.',[
r('TV5MONDE · collections A1–B2, video-based comprehension','https://apprendre.tv5monde.com/fr/collection-all'),
r('France Éducation international · DELF B2 assessment','https://www.france-education-international.fr/en/diplome/delf-tout-public/niveau-b2')]),
german:map('Standard German with attention to pronunciation, case, word order and conversation.',[
'Foundation: introductions, short descriptions and core case patterns.',
'Everyday: transport, shopping and plans; narrative and routine letters.',
'Independent: varied topics and spontaneous conversation; DW Nicos Weg to B1.',
'Upper-intermediate: sustained argument, formal correspondence, complex language and authentic content.'
],'DW Nicos Weg spans A1–B1, not B2. Goethe B2 model tasks support all four skills; certification requires the actual exam.',[
r('Deutsche Welle · German learning resource brochure, Nicos Weg scope','https://static.dw.com/downloads/73107068/250630%2520DK_Broschuere_DINA5_de-digital.pdf#page=3'),
r('Goethe-Institut · B2 model exams and practice','https://www.goethe.de/en/spr/prf/ueb/pb2.html')]),
mandarin:map('Standard Mandarin with pinyin, tone discrimination and character literacy; simplified characters are the initial written convention, with later traditional exposure.',[
'Foundation: tones, pinyin, high-frequency characters, basic questions and introductions.',
'Everyday: common errands and transactions; listen without pinyin and write short messages.',
'Independent: connected narration, unfamiliar speakers and increasing reading fluency.',
'Upper-intermediate target: discuss substantive topics, interpret longer authentic material and write arguments.'
],'ChineseTest publishes HSK levels and changing syllabi; verify the specific version before any exam comparison. HSK numbers are not automatically B2. Use independently assessed communication and literacy.',[
r('ChinesePlus · beginner HSK Standard Course learning example','https://mooc.chineseplus.net/dist/courseDetail?course_id=178&lang=en'),
r('Chinese Tests Service · HSK framework and test information','https://www.chinesetest.cn/HSK?lang=en')]),
russian:map('Standard Russian with Cyrillic, stress, aspect and case endings learned through communication.',[
'Foundation: Cyrillic, sounds, introducing people and common verbs.',
'Everyday: transactions and directions; inflection and aspect in short messages.',
'Independent: narrative, discussion and reading diverse accessible texts.',
'Upper-intermediate: understand complex language, express argument and write coherent texts in appropriate registers.'
],'Pushkin Institute identifies a Russian testing framework mapped to A1–C2; use the relevant level’s independent assessment, not an online course completion badge.',[
r('Pushkin Institute · CEFR-labelled learning and certification information','https://pushkininstitute.ru/learn'),
r('Pushkin Institute · study portal','https://lms.pushkin.institute/?lang=en')]),
arabic:map('Modern Standard Arabic for literacy and broad formal communication; one named spoken dialect for everyday interaction (choose separately; no dialect equivalence claimed).',[
'Foundation: letter forms, sounds, basic MSA phrases and a dialect listening track.',
'Everyday: short articles, routine communication and basic morphology; increase dialect interaction.',
'Independent: connected narratives and news comprehension; differentiate written and spoken registers.',
'Upper-intermediate: argue and discuss complex topics in MSA with an authentic dialect conversation component.'
],'Al Jazeera labels its learning resources A1–C2. Topic completion does not certify MSA or dialect B2; use teacher-led receptive and productive assessment with scope named.',[
r('Al Jazeera Learning Arabic · CEFR-labelled courses','https://learning.aljazeera.net/en/courses'),
r('Al Jazeera · learning and media tools','https://learning.aljazeera.net/en/pages/about-us')]),
italian:map('Standard Italian with pronunciation, morphology and everyday communication, then regional listening exposure.',[
'Foundation: introductions, numbers and short personal communication.',
'Everyday: errands, travel, past events and short reading/writing.',
'Independent: sustain narrative and explain preferences; increasingly authentic Italian.',
'Upper-intermediate: extended conversation, complex texts, supported opinions and structured writing.'
],'Rai Scuola covers A1/A2 resources; further guided study and authentic practice are needed. CILS DUE-B2 is a separate proficiency assessment.',[
r('Rai Scuola · Italian A1/A2 educational resources','https://www.raiscuola.rai.it/percorsi/corsoditalianoperstranieri'),
r('Università per Stranieri di Siena · CILS DUE-B2 scope','https://cils.unistrasi.it/1/79/74/Livello__CILS_DUE-B2.htm')]),
asl:map('Deaf-led ASL, not signed English. Targets are visual-receptive, expressive and interactive; fingerspelling is one small component.',[
'Foundation: fingerspelling, comfortable signing space, visual attention, introductory interactions.',
'Everyday: receptive and expressive everyday exchanges; spatial reference, nonmanual signals, Deaf culture.',
'Independent: sustain in-person/video conversations and narration, understand unfamiliar fluent signers.',
'Upper-intermediate practical target: explain and defend ideas, interpret extended visual discourse and repair misunderstandings naturally.'
],'Use Deaf-led authentic video and evaluator feedback. Gallaudet ASLPI has its own proficiency levels; no automatic equivalence between a number and CEFR B2. No text-only qualification.',[
r('Gallaudet University · ASL Connect','https://gallaudet.edu/asl-connect/'),
r('Gallaudet · free vocabulary videos by topic','https://gallaudet.edu/asl-connect/topics/'),
r('Gallaudet · ASLPI proficiency levels','https://gallaudet.edu/american-sign-language-proficiency-interview-aslpi/aslpi-preparation/aslpi-proficiency-levels/')])
};
export const roadmapFramework=r('Council of Europe · CEFR Companion Volume (including sign-language descriptors)','https://rm.coe.int/common-european-frameworkof-reference-for-languages-learning-teaching/16809ea0d4');
export function roadmapPanel(slug){
 const d=languageRoadmaps[slug]; if(!d)return null;
 const n=(tag,text)=>{const a=document.createElement(tag);a.textContent=text;return a;};
 const anchor=ref=>{const a=n('a',ref.title);a.href=ref.url;a.target='_blank';a.rel='noopener noreferrer';return a;};
 const panel=n('section','');panel.className='pathway-panel';
 panel.append(n('h3','Long-term pathway · proposed, not authored'),n('p',d.scope));
 const ol=n('ol','');for(const t of d.stages)ol.append(n('li',t));panel.append(ol,n('h4','Independent evidence, not completion credit'),n('p',d.assessment),n('p','Practice cycle: model → guided production → closed recall → unfamiliar listening or visual comprehension → independent speaking/signing/writing → delayed re-test and real feedback. No calendar or flashcard streak certifies proficiency.'),n('h4','Verified publisher / institution starting resources'),...d.references.map(anchor),anchor(roadmapFramework),n('p','Sources were checked for stated scope on 29 December 2026. Some courses or examinations may be paid, require registration, or not be available in Ireland. External media is linked only, not copied. Course and actual media playback are not verified inside UC.'));
 return panel;
}
