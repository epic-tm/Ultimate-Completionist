/* Profile visual integration was explicitly requested in this review. Pin the
   reviewed profile files directly; all unrelated catalogue/data/route checks remain. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.join(__dirname,'..');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const original={
 'catalogue-v2.json':'13cb7a890cefbf4e70e6734d77130a4bd6d893e84340871c5da0892bb7220766',
 'achievement-data-v2.js':'087d1bcd803c7424e57d231984d9b5310a64482ee9210d526dd38f07424c086e',
 'achievement-catalog-v2.js':'838caabbd510d8f0beca19501d58006844099fc72dfc1193ec1411e65488a854',
 'achievement-progress.js':'2c1d73159679f51454a8a235fabf4039f8b4bf68a85e93538ef1641051475bd4',
 'achievement-release-policy.js':'6a3c4dec6f2d1e6c5173ba3e9631ff3aa972df51ba9a020ebd9e4516b29bd5a9',
 'achievement-tree-v2.js':'9cbc3ef3232ae5a71290baad0c8863eee89d62018e562d60deccd5b346070e9d',

 'achievements-v2.html':'bf0535a7eceea8ef460389cb58240517b8d21355cee82cdce2dcd2daabd3aee3',
 'uc-completion-overview.js':'7cf240826c1e498bffa39fe91745d1a1cce90b5425028d451f141e40c6b3af95',
 'uc-completion-overview.css':'0775cabe9a702554a813df291a1366b1c1df09dda4b316cacbd4306180680b2e',
 'uc-completion-collection.js':'c9fc236c6ad60ba4d72a7e11bf4a8b6c917571df4bda62bfafce5dd16db9666f',
 'uc-completion-collection.css':'2beb9f6b4c45bacffd7b6b272140a5bf0ac8f8937b2b9d08455889044352ac96',
 'assets/profile-identity/verified.png':'e278bb9b619a852f9f5873e946d4281a4810ff5e66b06beec627a4819482dd6f',
 'profile-activity.css':'610083c804776782518022f6fbd311cc3e8f7ff47dc8d9875aca57054c5976b0',
 'profile-activity.js':'341bbab5b1d389e56d27e77e0e31703eb20c3f901483acc1615d243ff09dca76',
 'profile-heatmap.css':'2281d81d59d4af5f585676889c8af1f6c111ec90ccd024febe900c8cb4167da9',
 'profile-heatmap.js':'9f3dc3ea8fa80df1bd7ffa8caf52af06bcc5531f1500ec6a4664e91aa2210e54',
 'profile-spotlight.css':'cc0050e491ef22b7f4ce57a061f6423f47353faa9a37a29b2ebfaee7e9a29f2c',
 'profile-spotlight.js':'b3fbf0702b269150b110dc0e60df66c97cb76dbf3c0ef131f988c5acba867cfd',
 'uc-recorded-display.js':'dabe9d37305ed20b995bcec4d0d42dcb75fcefe9e9c4c20c5189a436cbdb7003',
 'profile.js':'6d8371166756abba0c338d5985aa05cd93b88de40a84446c9144261905bec478',
 'profile.css':'57bbf695734d8a357e0e0d53343edaffaff7d8fa6d087bdefcb9bdaf1c9dc1e7',
 'assets/profile-social-icons/SIMPLE-ICONS-LICENSE.md':'9046848b63a5c92bff14e4accca80bd987e0623b74adf9226ce5198d312b79d5',
 'assets/profile-social-icons/SOURCES.json':'c1e6b51c0c4826feb9262ae09e1f70be98f3659c0834bb80a6f2036b6fd9e23d',
 'assets/profile-social-icons/discord.svg':'1d364b72c9eaf1fe37d17ca88cd8fb541308dc0f3b09e2ab3b824f380b3493d5',
 'assets/profile-social-icons/github.svg':'3bf8cceead820aec50d4ee825a3fd02c5a1cd6665cc9cf4cbf3d9c8861a204bb',
 'assets/profile-social-icons/spotify.svg':'b9ec9bec7769c35643981586d6ea0d675aaf3871b32f8a291bcac7a87fff0bc1',
 'social.js':'29e005523ada0e0d05cfb662262eaf14d9b8b0392327c5e3741831a899af457a',
 'uc-afm.js':'b83f51f68d04c405cce9786f8b0e83a69014acfe92687ce172432d53fa859aae',
 'social.css':'d43749021503d3b9d9f7f1125aa267f6419f6d9a16064314245d7ba0b344415d',
 'sync.js':'de4c4fca2e0fbb8f325af1fd0fc6d6e1e12679cb3c925356e220d514274779a9',
 'ui-frames/challenge-earned.png':'fd1d7c1e4b3ffac3b1a5f1f6c76a2b512194cf2eb7137fb10a9a9a2ce496b233',
 'ui-frames/challenge.png':'6c1c9fe6ce9d72030508528640aa794496dd23777338cc80b37b08995295527d',
 'ui-frames/standard-earned.png':'22572187b370226ff2ab8ece26d024d88046f226721ca08794b25095c69c5e70',
 'ui-frames/standard.png':'457ff80d6131aeb2d70b6f0652cb2cfe560f57e28040a20597f63903f98d5dec',
 'profile-chassis.css':'9e5031ce3ded552bbf7e2d77672469e23c0bff46bbd48587df4a36602c4ab145',
 'profile-chassis.js':'912022fe71326bb4fe2cfade87466cad44a9748f7a915bc52b7c8bc10a922577',
 'profile-completion.css':'d036e6dae9de99b5097ef7040f7e799f20ce84d938d547328b7546c8b9a84995',
 'profile-completion.js':'17c415c5585960487ac23cb996565574fda34140be11e52e4de99c7d9094e091',
 'profile-correction.css':'a4fa20b4a9cee349c3403da6f04f2500978b9fbc0c7acdbd0ed6209b8f19a1fe',
 'profile-header-refinement.css':'9e2377e620136e8858beff50cb0521bff41af6cb2c6b847cf34b783be434dacd',
 'profile-nav-density.css':'442217e4197b5c61a329bb1c0d7a7e1833023a126d3707c37922e009feef1580',
 'profile-navigation.css':'9428526d1eb85e2d0945dd5f7de6f3b296b625fc487bd061b33426ada3199f63',
 'profile-navigation.js':'dcf9e11ab9b6e34c229f2404e3b75affba465e7693a4dfe02e4c83b53bfe153c',
 'profile-region.js':'e5df46227c54200d1b95387ebdff1c43b7c911c27a0c81e90423e49d79f601a1',
 'uc-biography.css':'1125abfea809a05dc5b3c18e7c34064c590c69a6c7af1a29178e0102fbea8d25',
 'uc-biography.js':'27910fcca9fa2f56c9e6c0859bc9bb302625fc690d86af4773b6acde8c794366',
 'uc-body-typography.css':'6318918c568af9f37600ea6015333efacca4baeed86f81e66f015cd824065594',
 'assets/profile-v12/IBM-Plex-Sans-OFL.txt':'7e6b2818edbd8f6a01ae80641cc8f16a51080d08fb4e532be3a0b6f74adb07da',
 'assets/profile-v12/plex-regular.woff':'d79ba3f015c49c455c5ae6eef0f694834e9a9847a7a457d11187fd93dd2e9e11',
 'assets/profile-v12/BarlowCondensed-ExtraBoldItalic.ttf':'331783dae9ec0c398f4d32c9fd5a56d4c602caa0c1628c2b9cbfe93f48eb68c9',
 'assets/profile-v12/plex-bold.woff':'cff4cddef5b6a9d3052593673589afd5de0a797fe509afe1e1b312e989d369e4',
 'assets/profile-v12/Barlow-OFL.txt':'186d750eb496a4c17a76385f82be6aea2ac1cf2de074a811d63786cf374ea73f',
 'assets/profile-typography/NotoSans-METADATA.pb':'9fd9566184e9833ae3a33b8950e2782a8abb1f0a9d6fb2c51b3fb615f2d78cfe',
 'assets/profile-typography/NotoSans-OFL.txt':'cee9892f9f0cc8fe882c9e9537ee6a89621d86ee7ceaf70b02e2b2b1c25c061a',
 'assets/profile-typography/SOURCE.json':'5def48762c2a9494c15e01c26c81b1cf0c63316644bc44145b31c17a0d544afc',
 'assets/profile-typography/body.woff':'3b7436cb228d5ca6cde407b3d1dede7b5dc7c415a32680493c60017e515eb08c',
 'assets/profile-typography/flags/tw.svg':'931757f06b9ee751fd1a0cc8dd7cf862e21fdcaf894d10ed7bcc68dabcca59ad',
 'assets/profile-typography/flags/um.svg':'60a633301685f6e5218db358980dadd36a6994034ab5edfbebf24422ee7ce27b',
 'assets/profile-typography/flags/pm.svg':'c4a84de552820195463eefb5fcdec74f25d3cb820de62f80ceefb28b77470a30',
 'assets/profile-typography/flags/as.svg':'5a5a19009e6eb5cb640f8943b3f2fa8dd8f1e1e2e8cad81317e54ec54ec0ca07',
 'assets/profile-typography/flags/pr.svg':'10dc732f95a479dae094082da23034dfc37092e3f4f815ec5021498927b5f4c3',
 'assets/profile-typography/flags/wf.svg':'4c41b909137c2ca551b261cae8c64412e83009d1b30ecf861902a624199c0bc7',
 'assets/profile-typography/flags/re.svg':'4532b076f6daa65489732eafbee810885426ffa19ced146dd1001b0017d3e97f',
 'assets/profile-typography/flags/ai.svg':'8dd99b922431018b23c142aac20498743f9def4444dcdeb92fe136a378174c5b',
 'assets/profile-typography/flags/ax.svg':'4666dc439d2bc8fed6baa94d56b39889369eacc9be31875cfc780bdc3bd88ffd',
 'assets/profile-typography/flags/io.svg':'413bf57bb49d98926e563900689e408c79c9553db9b657c10363d9b8756c117b',
 'assets/profile-typography/flags/bl.svg':'f88c0bab6bd17b83ebd817eed65851be48094f762acfe145ad93ca17757b6ea6',
 'assets/profile-typography/flags/ky.svg':'de5f5d6e1bad63004f1fd3e3c246892efb9a547607a724778ccc287ddcbbc9e8',
 'assets/profile-typography/flags/LICENSE.txt':'8f1195d55a2fd315a07d812328470ca9ba2abb78c8d317ff19619d5125e00cea',
 'assets/profile-typography/flags/je.svg':'d66105fb6e56e9c9c696d27d74659be96fbe8ca1b93ffff3db156f0da4a15466',
 'assets/profile-typography/flags/tf.svg':'fcebf60355d7fcb8a927a51bed48bc80ea91ea2b43243c8f260653d0ab4cc3b1',
 'assets/profile-typography/flags/vi.svg':'9ebb74f0f22fbe6c9710d44da65916db6e7a89028eeb305c1a62270749393d64',
 'assets/profile-typography/flags/gu.svg':'a0af3fa75d47225be18167e062c91d71dd3afa62f87a2a754ab85b138bac8649',
 'assets/profile-typography/flags/sx.svg':'089c0b3d1e06bf336ebd63c3bbd93754297ba00e02f2fe6a1346ae5113e5bf64',
 'assets/profile-typography/flags/hk.svg':'1d395203edf1912f0c786e4cb690c986a0403fc0b371ec3cced34e0730f1717b',
 'assets/profile-typography/flags/gi.svg':'483f5768d4c360c28a751dd121872ed9a2f6568fc358816a95378284526e1d0b',
 'assets/profile-typography/flags/fk.svg':'6545f7e1acaec3675b1c9c91e3e252408b96140d9d8b16f43d76e32704c2d1b9',
 'assets/profile-typography/flags/nu.svg':'4e6ce6ebf1ca015db14c9589e204ab04f65278a28469ed8e271b34a82064fe07',
 'assets/profile-typography/flags/im.svg':'8e1feee6a5143f346e052e1bcdae60ff75fbd3363095fafc5b0e1c9cef6d3f45',
 'assets/profile-typography/flags/bq.svg':'23881e6caad00e2f7f8ce50448bf419e1e1c44029db022a4a12d49416469c4d3',
 'assets/profile-typography/flags/sj.svg':'a5aee8b4d29135d9c367f36963e4767966620794bfb5171cdd7c6b60b8425004',
 'assets/profile-typography/flags/pf.svg':'67391766bf25f74433f1de41d7c2370215b23a375064b1345b12f9d0e0b6d35c',
 'assets/profile-typography/flags/ms.svg':'cb3f989be66d449e628b7cb26a2dd4f998a3e5988dd5f99fdd42e1a7ad7169aa',
 'assets/profile-typography/flags/mq.svg':'94315e14207c968bbaae8673d446075bd406263756986a86dd19852aff91a20e',
 'assets/profile-typography/flags/fo.svg':'2960c535cfc7182bd24e13c7e5d11fa06b26b166a280bc6bc71c8e102d2fe62e',
 'assets/profile-typography/flags/nc.svg':'028b876dfce193217d3147b032f016bdcf8d65d7b5ce71a00c5595657a285dba',
 'assets/profile-typography/flags/aq.svg':'c28b7ea80155b2c9b38cc62c6af02222d54e157d4013333d5544c99e31075357',
 'assets/profile-typography/flags/yt.svg':'3298aa16856f2e16f48dc5e43a3e74d2fc9541d33113d4c973330bc7398ea369',
 'assets/profile-typography/flags/tc.svg':'d7a6f40a7bc87a3fff6a1ec4eef8e6e33f09cdeb57816c862dcfa8235c9cd66b',
 'assets/profile-typography/flags/ck.svg':'d36a6dc58014785cd66c95a92da31612638f1819fd027f790b335c2a6323d0eb',
 'assets/profile-typography/flags/pn.svg':'65bf8258d53f1e341147758c1dbe0b2e875d15d32d1343ce54395f46c0269805',
 'assets/profile-typography/flags/cw.svg':'c845d0cad7f00344a2729257315afbf81c70c08bf0772211eb913a716b9aae7c',
 'assets/profile-typography/flags/mo.svg':'e1f783f6a43285a4338ee45cfe6f76db67801174968935b9f985d44d17914c83',
 'assets/profile-typography/flags/SOURCE.json':'6036b50e29b257e5a11c9816336a43fd0608e9ee54f0aa6c1be925146fe394aa',
 'assets/profile-typography/flags/hm.svg':'942a71f0a646294ce05a74e857961a3bdb3b2d433afbbfa3bf339204cfe37cdc',
 'assets/profile-typography/flags/gs.svg':'95a54f825e28ba3f7ffe8eb471d3a02af00abffc8d65b073aa01d153dfd7ed17',
 'assets/profile-typography/flags/eh.svg':'b97a6e39784760d27187183e3d40e8cbd78fcc16f65ea393fba4e5d89670f8ff',
 'assets/profile-typography/flags/cc.svg':'57265e7cd109321f517c6e8d6e82318f1a82814cd00b9fd405943feb09911bc9',
 'assets/profile-typography/flags/gl.svg':'15a60b078ed13383947233241fd26f2a3a6e7e88658ef3b90f2bd6c4e658411e',
 'assets/profile-typography/flags/cx.svg':'88816c5c93e17bd86483deda602f3319626be42764b96acb07789b6223940632',
 'assets/profile-typography/flags/mf.svg':'3615ce390ee53b1c98d8e8b5a4a6d73a4cbcb526f3dfc5df4506839f831adc91',
 'assets/profile-typography/flags/gf.svg':'670575805f7dd9b696fc2cf29c4204d739d2bce914a0dea7462c0971b3d79a3a',
 'assets/profile-typography/flags/aw.svg':'e2a4291b348617716471d9dd62ace551b80b9ea056ffd0c67cd87a6b90e9c910',
 'assets/profile-typography/flags/bm.svg':'0d8707bc111236a1f7fc559624aed45c0742bbf48537fe8c974af96570c24a54',
 'assets/profile-typography/flags/gp.svg':'27f9584de8a54184f91d8e21b1476a8da467c2e46f70e614c683ca31445a7bec',
 'assets/profile-typography/flags/tk.svg':'ed9829db77b31e075c3e93107d1de71c21cb8f0556ab9eea6f7c8ea13e43c0e4',
 'assets/profile-typography/flags/mp.svg':'28bbe75fd848e1fbf5382e1681d0513cdc800ea44e863b1b8acab67ee828123f',
 'assets/profile-typography/flags/vg.svg':'5be48faab7403c2651c567151d1466b7c71cd0840d1d1a30cab74b86bdd4e4ac',
 'assets/profile-typography/flags/bv.svg':'db71a3819ba0c346844fd6385904d0b2be6f09306f29e0355306fdcf998503fb',
 'assets/profile-typography/flags/sh.svg':'7baa3db753a356b72b4f0dda78fc45c6370f3f3aad231032cd87fcc4447b8f2d',
 'assets/profile-typography/flags/gg.svg':'bf5b44c4f98ea29787fdd378e7bb16da8d1abe3f3a982ebfcb0eb53f2fc27cfd',
 'assets/profile-typography/flags/nf.svg':'9933d7b2c4fcd9ccadfaddb44e8b62506ad4502c792f2023fdc5df38393fb1b3',
 'assets/profile-name-style/classic-400-italic.ttf':'be627e595184e8afe521f08da0607eee613f1997d423bc8dadc5798995581377',
 'assets/profile-name-style/classic-400-normal.ttf':'7ed00e7c9cdf16ab7e2fd2361fe45d4f0b61263cd60aae398b27b7ee08108827',
 'assets/profile-name-style/classic-700-italic.ttf':'152f87e71f5ddb60d5c57ecd9132807c947e65c42977193c9164e7c5a6690081',
 'assets/profile-name-style/classic-700-normal.ttf':'7d74015e950c2fb66519c7295b8155621d22200ae2ca2a4c6b43ce3c490cac87',
 'assets/profile-name-style/classic-OFL.txt':'1d9a970809ac804b582a6ce7f0ebc4e7fefcbfd7ff6299cad35ee656a21be716',
 'assets/profile-name-style/elegant-400-italic.ttf':'40a6afa92220254c2c426ccef129d3615dd19e4c591fbfa997e5f28ebba8302c',
 'assets/profile-name-style/elegant-400-normal.ttf':'861f838d481d28cbbd4793e45dc02f01d04c81e06ed98ab2779ca152ace9f27b',
 'assets/profile-name-style/elegant-700-italic.ttf':'db5737059ff617317aca97e9e35730f8933a2e187c75bbe2deaf45c4d72f5b1d',
 'assets/profile-name-style/elegant-700-normal.ttf':'4f3b87b5aa297eed5e5a48dbd9941356ca0313d4725b02c29a298cb042b7b31b',
 'assets/profile-name-style/elegant-OFL.txt':'566be814f8e96e93dfa16101331557eb6b5467e9e03f627c0910fe93ca12300e',
 'assets/profile-name-style/font-manifest.json':'7d20738eed2a6ead45acaf153f29080f4b6b8666b7c558bd872ad3f63349b690',
 'assets/profile-name-style/industrial-400-italic.ttf':'bfc0121f9e960bc378c703bd551f31ace062f08608035776533fdb9892af0d41',
 'assets/profile-name-style/industrial-400-normal.ttf':'dd8271eb0ced7add028539113155a99000c1e62dee2dc48a1b2765c00f4862ab',
 'assets/profile-name-style/industrial-700-italic.ttf':'3219b6922fc6d3ff63f553450b8c06902afbffe50174b51cbda8cd9790ab94a2',
 'assets/profile-name-style/industrial-700-normal.ttf':'53550669f93c07de6221e051905462f862066459eb50148268b5628104a58a30',
 'assets/profile-name-style/industrial-OFL.txt':'186d750eb496a4c17a76385f82be6aea2ac1cf2de074a811d63786cf374ea73f',
 'assets/profile-name-style/modern-400-italic.ttf':'e19b5bbc2e981e56a8ddee321146b0a207c3c60a2cb940b4ff7c42c5e6c0718e',
 'assets/profile-name-style/modern-400-normal.ttf':'8685116dfbcfa639621631c4af0ad62e52ddeb9979acbec0007ccef2e4801a27',
 'assets/profile-name-style/modern-700-italic.ttf':'e30e413f41fe37e548f52c320f27c96ec47332da61e6175d59f3b5b2eba1ad6b',
 'assets/profile-name-style/modern-700-normal.ttf':'cf74841e461235ac7205369329b14fd13a126af4c93927f8b287cad9aa6ffaab',
 'assets/profile-name-style/modern-OFL.txt':'7e6b2818edbd8f6a01ae80641cc8f16a51080d08fb4e532be3a0b6f74adb07da',
 'assets/profile-name-style/rounded-400-italic.ttf':'8df076e52665fc1b0c603bb50ef33308357b0d79e076aea17af85c4a6b80d8d9',
 'assets/profile-name-style/rounded-400-normal.ttf':'b0885056b60511b29aa9f69198055fe3bad13e76ec8a9b9e37cd61da7b4ee1e5',
 'assets/profile-name-style/rounded-700-italic.ttf':'d11741a144b015d237aacbf3079b459b768c70f9c241c5825255b30c1ff8a31e',
 'assets/profile-name-style/rounded-700-normal.ttf':'ad443e47990c5fc4b263693b3018b7807868263b8c42ccb1115e030158931960',
 'assets/profile-name-style/rounded-OFL.txt':'580df76c95a1ec5ab878ceb25bb3d85c6a076804e9c970c8c6972aea775fdf65',
 'assets/profile-name-style/terminal-400-italic.ttf':'016743fc425a1b61eb349c72c02f3da6a1349d1da7a5d9aded27321397eed955',
 'assets/profile-name-style/terminal-400-normal.ttf':'5883330d94debd992952cd8f0571b225f478c2d797d3f36c7521b0a5c9bde0f2',
 'assets/profile-name-style/terminal-700-italic.ttf':'2ec6f3e5bd9b24c7fb04c229a1ee64f600e4072c03a041c96c2d62974c2ede2c',
 'assets/profile-name-style/terminal-700-normal.ttf':'ddce09ee3483b2d5faf61f0baba8592e76e0ac6dd4ab36683e5334c288bf5eef',
 'assets/profile-name-style/terminal-LICENSE.txt':'f32df582a2aab128c07b2f7e36e7b928dc5f6bd82657b905c04f91459f9e5cf9',
 'uc-definitive-decoration.css':'5650c61564aa57d78168df17cf0a052fdacd79a7c4d96a8f69c4ef6078207312',
 'uc-verified-decorations.js':'3d49653392542b907d604d87a109c2bf4fb608a9481f3c5c0d8990a5f7a47ce1',
 'uc-definitive-decoration.js':'a9b30a4bbaabf91e180facb5d5c0ffc58406ba43ca952f6c7e4563819ca2fc49',
 'uc-definitive-editor.css':'f6051eb8c33578807bbed97dd2a9fa928e7c2aca2a21b3dec71e98f31a41ec12',
 'uc-definitive-editor.js':'1a669c356a6b57cac45746d04a419dd5cebc606685967086e36b30cb803b2544',
 'uc-favourites.css':'42306db6196fa6b9a97b664b0c83c413c1673bf5bfc65b6c1635ffbc5c15fb05',
 'uc-favourites.js':'e94117db7692f3d72a983013fa21966d14d2e406f52df741d3841d301f380af8',
 'uc-image-editor.css':'6cd829b4c1a8b423fb6b89197cacbc1fa8084fd1e1dfc01abc8c2b5b8d226a5c',
 'uc-image-editor.js':'e59dd02575000b1da856b9057bbde0b268b67673421b17496c99b18968961c06',
 'uc-profile-name-style.css':'886a6a2b29ad7434eeb263fadf2fdb24cf67098649ca001fe1d53860b5219caf',
 'uc-profile-name-style.js':'e46a18ac20abea1101d2dc7b5db7498fff73af66f6971045ba92e00a5579f102',
 'uc-profile-persistence.js':'6aa3245dffb96f27c1fb2a3537fc24deb6db93d89407bd5ec7c78c318058d668',
 'uc-profile-media-client.js':'06a001460ed5575a120d3e080f88aba9efaac93c19dd6db80f08a63ee7d222b6',
 // Menu proposal: exact reviewed original 17-layer grayscale gateway code.
 'gateway.js':'92f1779242ecc2385f5460b73ea53414fa1e13fe11f2c518ff1e017a21b1e6a3'
};
// The user-authorized profile candidate is pinned by exact digests above.
const treeArtOnly=[
 ["const iconFor=n=>ucAchievementSprites.achievement(n,()=>pixelIcon(n.symbol,n.color));","const iconFor=n=>pixelIcon(n.symbol,n.color);"],
 ["ucAchievementSprites.navigation(n.domain,n.kind==='skill'?n.skill:null,()=>pixelIcon(n.icon,'#ddd'))","pixelIcon(n.icon,'#ddd')"],
 ["ucAchievementSprites.navigation(cat.id,null,()=>pixelIcon(cat.id==='convergence'?'cube':cat.symbol,'#ddd'))","pixelIcon(cat.id==='convergence'?'cube':cat.symbol,'#ddd')"]
];
const packVersion=sha(fs.readFileSync(path.join(root,'assets/achievement-icons/manifest.json'))).slice(0,16);
const scriptPair='<script src="achievement-sprite-pack.js?v='+packVersion+'"></script><script src="achievement-sprites.js?v=1"></script>';
const dashboardTypographyCacheOnly=['dashboard.css','dashboard.js','quests.js'].map(file=>[file+'?v=typography-20261229',file+'?v=main-refinement1']);
// Reviewed Settings icon is preserved through the existing dynamic status label.
const settingsLabelOnly=[["($('qSyncLabel')||status).textContent=label.includes('Retry')?'Settings - Retry':'Settings';","status.textContent=label.includes('Retry')?'Settings - Retry':'Settings';"]];
const profileReviewCache=[['social.css?v=completion-release-verified-20261231','social.css?v=guest-access1'],['profile.css?v=profile-bugfix-20270101','profile.css?v=116'],['profile.js?v=named-decorations-35-20270101','profile.js?v=release263'],['social.js?v=account-review-20270101','social.js?v=release263']];
const profileSizes='#profile .event .ucAchievementSprite{width:32px;height:32px;flex:none}#profile .domainList .ucAchievementRootSprite{width:16px;height:16px;flex:none}';
function preservedBytes(file){
 const bytes=fs.readFileSync(path.join(root,file));
 const edits=file==='achievement-tree-v2.js'?treeArtOnly:file==='sync.js'?settingsLabelOnly:file==='index.html'?[[scriptPair,''],[profileSizes,''],...dashboardTypographyCacheOnly]:file==='achievements-v2.html'?[[scriptPair,''],['<link rel="stylesheet" href="uc-body-typography.css?v=body-noto-v2">','']]:[];
 if(!edits.length)return bytes;
 let source=bytes.toString('utf8');
 for(const [next,old] of edits){assert.equal(source.split(next).length,2,'Exact reviewed art substitution only: '+file);source=source.replace(next,old)}
 return Buffer.from(source,'utf8');
}
// Dashboard markup may change; verify the rest of the approved typography
// entrypoint byte-for-byte, including sign-in, profile, routes and asset bindings.
const idx=fs.readFileSync(path.join(root,'index.html'),'utf8');
const start=idx.indexOf('<main id="quests"'),end=idx.indexOf('</main>',start)+'</main>'.length;
assert.ok(start>=0&&end>start,'Dashboard entrypoint exists');
let outside=idx.slice(0,start)+'<!-- reviewed Dashboard markup -->'+idx.slice(end);
// Reviewed Training-only release: reverse precisely the single hub change.
const reviewedTrainingHub=["<main id=\"minigames\" class=\"ucHub\" inert aria-hidden=\"true\"><section><h1>Minigames</h1><button id=\"trainingReleaseOpen\" type=\"button\" onclick=\"location.assign(document.baseURI+'training/index.html')\">Training</button><p>Practice and personal records on this device.</p><button id=\"gamesBack\" onclick=\"returnToMenu()\">Back</button></section></main>", "<main id=\"minigames\" class=\"ucHub\" inert aria-hidden=\"true\"><section><h1>Minigames</h1><p>Coming soon</p><button id=\"gamesBack\" onclick=\"returnToMenu()\">Back</button></section></main>"];
assert.equal(outside.split(reviewedTrainingHub[0]).length,2,'Exact reviewed Training hub substitution');outside=outside.replace(...reviewedTrainingHub);
const reviewedWipCTA="<button id=\"wipOpen\" type=\"button\" onclick=\"location.assign(document.baseURI+'wip/index.html')\">Work in Progress</button>";
assert.equal(outside.split(reviewedWipCTA).length,2,'Exact WIP button substitution');outside=outside.replace(reviewedWipCTA,'');
const reviewedAcademicsLabel=['<button id="libraryAcademics" onclick="openStudy()">Academics</button>','<button onclick="openStudy()">Learning Hall</button>'];
assert.equal(outside.split(reviewedAcademicsLabel[0]).length,2,'Exact reviewed Academics hub label');outside=outside.replace(...reviewedAcademicsLabel);
assert.equal(idx.split('<span class="d-icon" data-icon="gear"></span><span id="qSyncLabel">Settings</span>').length,2,'Settings visible icon and independent label');
const reviewedLibraryHub=["<section><h1>Library</h1><button id=\"learningReleaseOpen\" type=\"button\" onclick=\"location.assign(document.baseURI+'learning/index.html')\">Explore books</button><button data-founder-lock", "<section><h1>Library</h1><button data-founder-lock"];
assert.equal(outside.split(reviewedLibraryHub[0]).length,2,"Exact reviewed Library hub substitution");outside=outside.replace(...reviewedLibraryHub);
const reviewedMenuMobileCSS='<style id="menu-mobile-refinement">\n#menuScene nav>:is(a,button):not(:disabled):active{filter:brightness(.91)!important;box-shadow:inset 2px 3px #0007,inset -2px -2px #ffffff42}\n@media (max-width:540px), (max-height:540px) and (orientation:landscape){\n #menuScene nav{grid-auto-rows:44px;gap:8px}\n #menuScene nav>a,#menuScene nav>button{aspect-ratio:auto;min-height:44px;height:44px;align-self:stretch;text-align:center;padding-block:0;white-space:nowrap}\n #menuScene nav>a::after{inset:0}\n}\n@media (max-width:540px) and (orientation:portrait){\n #menuScene nav{width:min(86vw,440px)}\n}\n@media (max-height:540px) and (orientation:landscape){\n #menuScene nav{gap:6px}\n}\n</style>';
assert.equal(outside.split(reviewedMenuMobileCSS).length,2,"Exact reviewed menu mobile CSS only");outside=outside.replace(reviewedMenuMobileCSS,'');
const reviewedProfileLabel='>Profile</a></nav>';
assert.equal(outside.split(reviewedProfileLabel).length,2,"Exact reviewed Profile label");outside=outside.replace(reviewedProfileLabel,'>Player Profile</a></nav>');
const reviewedDashboardFocusCache=[["dashboard.css?v=dashboard-focus-v3", "dashboard.css?v=dashboard-touch1"], ["dashboard.js?v=dashboard-focus-v3", "dashboard.js?v=dashboard-touch1"], ["quests.js?v=dashboard-focus-v3", "quests.js?v=layout-20261229"], ["portal.js?v=dashboard-focus-v3", "portal.js?v=dashboard-layout1"], ["sync.js?v=dashboard-focus-v3", "sync.js?v=release263"]];
for(const [next,old] of reviewedDashboardFocusCache){assert.equal(outside.split(next).length,2,'Exact reviewed Dashboard release cache tag: '+next);outside=outside.replace(next,old)}
const reviewedAFMScript='<script src="uc-afm.js?v=account-review-20270101"></script>';assert.equal(outside.split(reviewedAFMScript).length,2,'Exact reviewed AFM script binding');outside=outside.replace(reviewedAFMScript,'');
for(const binding of ['<link rel="stylesheet" href="profile-spotlight.css?v=profile-progression-release-20261231">','<link rel="stylesheet" href="profile-heatmap.css?v=profile-progression-release-20261231">','<link rel="stylesheet" href="profile-activity.css?v=profile-activity-release-20261231">','<script src="uc-recorded-display.js?v=profile-progression-release-20261231"></script>','<script src="profile-spotlight.js?v=profile-progression-release-20261231"></script>','<script src="profile-heatmap.js?v=profile-progression-release-20261231"></script>','<script src="profile-activity.js?v=profile-activity-release-20261231"></script>','<link rel="stylesheet" href="uc-completion-overview.css?v=completion-release-20261231">','<link rel="stylesheet" href="uc-completion-collection.css?v=completion-release-white-20261231">','<script src="uc-completion-overview.js?v=completion-release-20261231"></script>','<script src="uc-completion-collection.js?v=completion-release-20261231"></script>','<link rel="stylesheet" href="profile-chassis.css?v=account-review-20270101">', '<link rel="stylesheet" href="profile-navigation.css?v=account-review-20270101">', '<link rel="stylesheet" href="profile-correction.css?v=account-review-20270101">', '<link rel="stylesheet" href="profile-completion.css?v=profile-progression-release-20261231">', '<link rel="stylesheet" href="uc-body-typography.css?v=body-noto-v2">', '<link rel="stylesheet" href="profile-nav-density.css?v=account-review-20270101">', '<link rel="stylesheet" href="profile-header-refinement.css?v=account-review-20270101">', '<link rel="stylesheet" href="uc-biography.css?v=profile-release-20261231">', '<script src="uc-biography.js?v=account-review-20270101"></script>', '<script src="profile-completion.js?v=profile-release-20261231"></script>', '<script src="profile-region.js?v=profile-release-20261231"></script>', '<script src="profile-chassis.js?v=profile-release-20261231"></script>', '<script src="profile-navigation.js?v=account-review-20270101"></script>']){assert.equal(outside.split(binding).length,2,'Exact released profile binding');outside=outside.replace(binding,'')}
for(const binding of ["<link rel=\"stylesheet\" href=\"uc-favourites.css?v=account-review-20270101\">", "<link rel=\"stylesheet\" href=\"uc-definitive-editor.css?v=decoration-source-credit-20270101\">", "<link rel=\"stylesheet\" href=\"uc-profile-name-style.css?v=name-gradient-paint-20270101\">", "<link rel=\"stylesheet\" href=\"uc-image-editor.css?v=account-review-20270101\">", "<link rel=\"stylesheet\" href=\"uc-definitive-decoration.css?v=decoration-picker-contrast-20270102\">", "<script src=\"uc-profile-persistence.js?v=account-review-20270101\"></script>", "<script src=\"uc-definitive-editor.js?v=decoration-source-credit-20270101\"></script>", "<script src=\"uc-profile-name-style.js?v=account-review-20270101\"></script>", "<script src=\"uc-image-editor.js?v=account-review-20270101\"></script>", "<script src=\"uc-definitive-decoration.js?v=decoration-shortlist-cap-20270101\"></script>", "<script src=\"uc-favourites.js?v=account-review-20270101\"></script>"]){assert.equal(outside.split(binding).length,2,'Exact definitive editor binding');outside=outside.replace(binding,'')}
for(const binding of ['<script src="uc-verified-decorations.js?v=named-decorations-477-20270102"></script>','<script src="uc-profile-media-client.js?v=account-review-20270101"></script>']){assert.equal(outside.split(binding).length,2,'Exact trusted media client binding');outside=outside.replace(binding,'')}
for(const [next,old] of profileReviewCache){assert.equal(outside.split(next).length,2,'Exact reviewed profile cache tag');outside=outside.replace(next,old)}
assert.equal(sha(outside.replaceAll('dashboard-touch1','typography-20261229').replaceAll('layout-20261229','typography-20261229').replace('portal.js?v=dashboard-layout1','portal.js?v=guest-access1')),'4d5b3c1cf045fcfb687c8b1dc7865f3745a483dc6748194ad3bb72557927ab2a','Non-Dashboard entrypoint preserved');
const setTestStatus=new Function('$','status','label',settingsLabelOnly[0][0]);
const iconAndLabel={textContent:'unchanged icon wrapper'},labelSpan={textContent:''};
setTestStatus(()=>labelSpan,iconAndLabel,'Retry');assert.equal(labelSpan.textContent,'Settings - Retry');assert.equal(iconAndLabel.textContent,'unchanged icon wrapper');
setTestStatus(()=>labelSpan,iconAndLabel,'Offline');assert.equal(labelSpan.textContent,'Settings');assert.equal(iconAndLabel.textContent,'unchanged icon wrapper');
setTestStatus(()=>null,iconAndLabel,'Retry');assert.equal(iconAndLabel.textContent,'Settings - Retry','Cached old markup still supported');
for(const [file,expected] of Object.entries(original))assert.equal(sha(preservedBytes(file)),expected,file+' changed beyond art-binding allowance');
for(const [file,expected] of Object.entries({'index.html':'46373d7b14e81104944743198f612eeddf50059c81e06a1807012c5d298aaa1b','achievements-v2.html':'d1741e6a4d7d7236e74a65433f872b1fe4113bc06f71617304be617b2fe78bea'})){
 const font=fs.readFileSync(path.join(root,file),'utf8').match(/@font-face\s*\{[^}]+\}/g);
 assert.equal(font.length,1,file+' has extra font definitions');assert.equal(sha(font[0]),expected,file+' original font changed');
}
assert.equal(sha(fs.readFileSync(path.join(root,'assets/epic-stone.jpg'))),'66ba9284384aaa0a88b761443d01fcc40a2c72374ca47d4cce20b6d4888251d9','Exact owner stone texture');
console.log('PASS: original embedded font definitions, four frames, catalogue, progress, entrypoints, renderer and reviewed profile, sync, gateway and exact user stone verified byte-for-byte.');
