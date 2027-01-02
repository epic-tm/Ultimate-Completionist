"""Real main entry point; synthetic public and authenticated fixtures only.
No production traffic or real profile data. Legacy art is fixture-only; reviewed local thumbnails may load."""
import argparse,hashlib,json,os,re
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
args=argparse.ArgumentParser();args.add_argument('--screenshots',default='/tmp/uc-profile-main');args.add_argument('--engine',default='chromium');a=args.parse_args();OUT=Path(a.screenshots);OUT.mkdir(parents=True,exist_ok=True)
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  if self.path.startswith('/Ultimate-Completionist/'):self.path=self.path[len('/Ultimate-Completionist'):]
  return super().do_GET()
s=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=str(ROOT)));Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}/Ultimate-Completionist/'
# Synthetic SVGs only; remote image fixture never contacts a third party.
face='<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"><rect width="128" height="128" fill="#232323"/><circle cx="64" cy="48" r="25" fill="#bcbcbc"/><path d="M22 124q0-46 42-46t42 46" fill="#bcbcbc"/></svg>'
deco='<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"><circle cx="64" cy="64" r="59" stroke="#fff" stroke-width="4" fill="none"/></svg>'

# Exact 82 pre-update legacy records and all 382 reviewed stable content IDs.
EXPECTED_LEGACY_SHA256='5d13b55e5ea9efa1e3e92afe6f4388c4881b6923cbcab55df3dbd6aa11ed8e3a'
EXPECTED_VERIFIED_KEYS=[
 'uc-deco:005c7bf8ee6e45c6d6eeb50a47a4dcb681888b8d492fc04e0909629a5e9cc556',
 'uc-deco:01269d4ec536ec9f6e78a49066a67960531221a0f53be6953540923f608cf2e6',
 'uc-deco:016d90f946a3e92f869675f133fc44ee16c8c4df7c3c6f565ad6aed3896fb33a',
 'uc-deco:01cc08a0e284eed449cc1518c6c993e08b31653808fad9979a6fd444a298f3c4',
 'uc-deco:02561da5c9d039ba188b4792a02c55c654f78fa856f2f4c315a1a8be653fe910',
 'uc-deco:027e0d37b97321bf99b3747e59ed476d0c913527790f70996a0d30b272158817',
 'uc-deco:03beebcd64df169e204072d73978d37f2ca6ffa1a0ef8e78006a172c1a2804fc',
 'uc-deco:03dd6cb4ebee8ec6f7f97303a78529edef39b6f2ecf9f279ee68511734235967',
 'uc-deco:05714339f87a10917e81268f24718dbfcff045789e134946a3d6220a73389f73',
 'uc-deco:05ade3726744c16f3b8585b6b624fe71e9cfa26dcb8b822f404d6fde8d1a839a',
 'uc-deco:05fb3565522c74236a7e9948bfd55a1b53b8ef48076d5d92013dafc8a01f4385',
 'uc-deco:064b7adc4c10c9cb52d6201a1b732c171f395548eed8330aa6b5f574ff0e3723',
 'uc-deco:06837d9e63e80aa6f302cd096d6e65312c96f038d8b15125198b10f2f2b50020',
 'uc-deco:06ffc3b29b8fd42adbfd4c200d52d2488b645925f9cd1752f8ad24dc7f3c17e1',
 'uc-deco:08de44f1632fc19eae893fc2d75ac988ff9211ae84f14793af31b460743689ad',
 'uc-deco:08e4d18604ea7a691d89d0a9146b9d674d8fde05dfe0986fb4cabbf80244fcc4',
 'uc-deco:094ae648b9a5ed7bb9e67b887828785fe43044dc5858a513d5d387b264f10876',
 'uc-deco:096cf7e82497efee9262b6af48ee64b313c17b09735cae3bf4fead7b8f6a191a',
 'uc-deco:09a5848c860700a6dc846ad2ea39f1031e1bcc0eec65a46ff9f1be08087ba91f',
 'uc-deco:09bb05fd928567583fb97b494a9f7c55be8531e2e28170d733ec9fc54e03edb1',
 'uc-deco:09cf2e08e73c0d692d73d7a538abc64bdab306c598d750ad19ab68e9079474ac',
 'uc-deco:0a34c85e5b15d77de9ad490e63865aa25ba9ec37d65b5dc47c2bca9ea588c251',
 'uc-deco:0a9e647aa89b2924788ca3da05d46c14611d9722e1f13d47a876952863e20b69',
 'uc-deco:0afcd9a58a70d27dea9a485be2b2f6724cb287aa428c0f472229b94f47b7f89d',
 'uc-deco:0c17bfb16601a3d97affa95834100dfba100882b921c6bb68a45c0a13bf84060',
 'uc-deco:0c3e9d1052013df115e33b6445f821ff00aa89009078cfb53101159976332b3f',
 'uc-deco:0cb1368d30d0ad1c4592d2f7530f4ae799a56f8c571df588d7c8a5072fad0b72',
 'uc-deco:0cc48ddcab0e5981f7885be923be8793b0e24d72ae43bfe27db959498096a04d',
 'uc-deco:0efd99049ba4422c014dcab8794c21131b10266c2a6b0a779e6c24f8f67849c7',
 'uc-deco:0f076e2598a8e362b2ac31475ab2dd1181ce2f12f4a96e0950e7a1a7fc283a52',
 'uc-deco:0fe9f273e451f5c8926e098f8cf07708dc73ac8fb1828d9d7a7496c5812b891d',
 'uc-deco:0ff1a7b5eced7609e756a253a7d2390c7fe5fd52e53aa12375ad50255957fdcb',
 'uc-deco:101f3e079d840807d25933eaac1b789ac7f1517d56eadb513f3b0df81fd0315b',
 'uc-deco:102a7a41453f3568d5b1f21faed15fbf604885b7651876f30c3decb28be4fca6',
 'uc-deco:110cccfe25db03187ff0d9c0d29a505d420312764bc0783abcf04f097b557478',
 'uc-deco:11267829da87dfed68e1b770b95b75379e720edd84eecf417c2290653fdf6a65',
 'uc-deco:12a1f41b585994939b2f1b79b168ad0bac615d46d405b4e3a228aa9dbc72d33b',
 'uc-deco:12c8c0f0c7ff9274b4a587e499209b6556bec7b7204ff8ef557d70d36ba99946',
 'uc-deco:13cb8dff540c22148d956250b7817f3859014c77066f48af3e8886152027d132',
 'uc-deco:1487424079aa7a2ed4e891979f81fa24407012f9c821a267fa5525fcb7939631',
 'uc-deco:16644769441087db84ff8358b1b4b54426752efa14902ec5f558c5a806d63d2e',
 'uc-deco:17ba7f90f963524aeb282cf5f10220dcff17c4f457b8046874d3b2afed5d6c03',
 'uc-deco:194ea6ebae5478f11ed49f770e53338709d3e50c8b82ed6bcbabcb3840b97ba3',
 'uc-deco:1a6b403ef0e528afea6b04a611966f8fc7c04355b20c7fd188b908c12c9109da',
 'uc-deco:1a6f8a4edb36e5ebb624bb2bd3af666834fce6d9f9afd2fbb7000c41679fb6ee',
 'uc-deco:1b2e6a4d830f86fb84f84b99325d7ea6f9f49cbe98f913d393048c639e4cf264',
 'uc-deco:1b92eae6993ca765a10fa5d14201da3a69e3b5eca394a82aeeda5d0d23153854',
 'uc-deco:1c1162607469330b8f58e8f8b8166aca9e6e4a2de4696bac49cff4fb06cdeba3',
 'uc-deco:1c897bbffd43986357de30fb8861af8ba369ac5bb7ff70e056e3b3bcb81c5241',
 'uc-deco:1c9b739c0d45355016841d42a8dc5a073cd4abf451a195736a8fd15561b421f6',
 'uc-deco:1cd5f4f813d979afec3c573c627f758182ff2eea695afee56eaee16d66e95e50',
 'uc-deco:1d2abcca82c0d0f15a316448a643c0493f39f78f47789d123dfb0a47c9e5dbcc',
 'uc-deco:1d3cba4c622a74e4b58bccd2815be767eb3e312c023e7404dcc784b19a1942f9',
 'uc-deco:1e403e8ebf2e49dc2dceb6fce4d9d0a0daf30b1c87c5a5b771ef0037ae0e2126',
 'uc-deco:1ff68fdf5331d1e718df69cfbdbabdd716ac105e78efc8f7302828f3f9dc19ee',
 'uc-deco:203114e093987dba6c8e5a6b87bf4d21f747ce5d48a27e4757adc9e53241e69b',
 'uc-deco:224a14c75242750064b261737c5b4846f4a025d91f113f374e43d1db1ab6ccea',
 'uc-deco:22a17a1378cee2ea4b34978f0197c0c41f13adf8df069760355cb4135bf5f45a',
 'uc-deco:2301cd52afb25f1ca626fb63407856e374935399ddc0fd945ae9462c25ddad70',
 'uc-deco:24bf2e405a84088e46e7edf5e3cb0566b3fa81a3ba8a8a0fd93e1c1660e70b27',
 'uc-deco:24fe7f08d19eee59020f2d9a842442c756bb1ca9140cb95218e6f5154e37d42e',
 'uc-deco:26104ba3ddb56458c30f7eaa67661cbb0a2d581791df175f6510b24efbd547e1',
 'uc-deco:295b359ef6b8791fe07896371bf2b98d8cb2738c8c9d7ec480ccc6eb7c36103d',
 'uc-deco:2961230c89f23b83614d13f31877aa3cf5a9df17ab0d7e273969e2e125835cfe',
 'uc-deco:2ad361b1fd7767670a39e4e310717daea755afa8a20f90ded4f6d9596996196f',
 'uc-deco:2b30b2cd70e0dd1544a2c72c0127daef12f61466dd189fd79714fab2eab2d4bb',
 'uc-deco:2c0ba02ff014ce460281b143edb613ed01ddf799591ecf8905b16ada929573a9',
 'uc-deco:2c3047b0dbeb331ce57fa6763b52b495111f74b229c19af822641b62de358c14',
 'uc-deco:2c4d26824782d10f763cc948eaee557cd1eceba68444545b114de2f6ecb26f9e',
 'uc-deco:2c8a55d72cd7df888e8fae12c1ef64c0acd2c9c15f7a5c098cc9da9877bdeba0',
 'uc-deco:2d3198b0460d32e5638fc616d7c1222ccaca52f6f15d1cd9e912fdc36eebc479',
 'uc-deco:2d5c5c408036d5063c0ef6b62686bd7c027a14cf5c7075c80fb04770ee022524',
 'uc-deco:2e6dd8ea3e0a14cff363c4a99bcc2deaaa13777b6b7f5a92ea8d7aeefc006366',
 'uc-deco:2f14d4e1f8bec38bde304fa4032c84d681f9dc90f3404b095b2cecbe7982e3d5',
 'uc-deco:2f46c3cd2af59429fa829a7e2a02a3e695a1daeb17891d8e5e25f151fc9e9832',
 'uc-deco:2f7af7251b96374479b579f635e128d11bba2b942000aafc8c347d6d3d4685a7',
 'uc-deco:2fd9ee544592db55fd186da3e2d2b30ce8163213df40b143dcc30177b229c5f9',
 'uc-deco:33418982fad005186b114a8b074c540c44d8beafde4803e96441943e73f3d677',
 'uc-deco:336b1faf42aa947c51bbcc151293d027c43e4432ff4e2aa49a0308e7d190b14d',
 'uc-deco:33bc0c4d581a0c3645ce2f7d926ffb576ec8f300da21b1657a09b08a27c1f4fe',
 'uc-deco:34438191a8918dd3a511aaf9f4d6fe36801d451838a69528a924a346d93e70a8',
 'uc-deco:34c3bfde4d4c20515796f89670e4ef7fa27fb445e636f5279967459cab95cbb0',
 'uc-deco:351e6962d4bab2551df13209d7fe58c52e58c7adf960463588bd3a954f5d5a05',
 'uc-deco:36ffe6baa44968ff28b9e56118e1705bacb6605152e815d40fcfaf520df0561f',
 'uc-deco:37503d7fe11ec1f1ad2dea8b26b6bfcead38d0ab9dbf5d2b3e3ceefb454b948e',
 'uc-deco:375a9e45456821e011da234fe6c8909f92e4fe3a0c2ed02303445e754dd10000',
 'uc-deco:38b35346107afa4f1fe90f5dbe3b62370cd539be364c51412d21b9734ef96c43',
 'uc-deco:39bcb5053b8a4ba9f93844692d8d227ee69d80bbb198f55c75f3db10d8592cee',
 'uc-deco:39e396cfbbb67f68899b3d68b1edd0f60a5078f0bcbde185320b29b57bb67279',
 'uc-deco:39ecbc92a61dc61f07aa848d3282cc9d1ac5466f6b41224afcd115fe996e7d7f',
 'uc-deco:3a3372a62b98b2ed450e83207de82be57b94f3656cb974f129dbaeb94b2d4dbd',
 'uc-deco:3a777985953bcceea1343750873b7222d4af4aff2d8a72cf131caa66a4fb7da3',
 'uc-deco:3ad86cf12135718d47ccd20e0b2af488fe6838233abab36e69e2180c127e2b9c',
 'uc-deco:3cbd9ae1c56ee55c20c6fdff9630f04525b3c81224d3f69ccba904871371816a',
 'uc-deco:3d04ca150c57234d7299c194d1d7cf5ad8a0e21417bffd6985f36ca8512d7dcb',
 'uc-deco:3e0072c59286634c628adc5de98c01dbe24c41def06056ea8af3b6e35447f985',
 'uc-deco:3e9eb0ccc49e925d85170cea2af3ac4fdd87fcf2de7c98b2111ff0e897bda084',
 'uc-deco:3fa84347da1238321aff71059f45edb0c53e0a53f9c94c890ccc36b267077a32',
 'uc-deco:40015c891ad50ddeff9d63326955b6275280d5eda484f58f549973f5c79672fe',
 'uc-deco:404c8a7d9401d73d49c210187d11a32cee3fa3af2f583e88a60b29eb97b0c83f',
 'uc-deco:41971fdb34e8bb598b0c96e88a5b62a15312f8342b7fad161f4e896084286ec6',
 'uc-deco:42449e11662b0e37784ce57e079b08318a6f8c4d0325d59069fea7ba81bbda07',
 'uc-deco:42be6e24cf84b163e15ca0092796e69e2d1e7cb62d1e2ed98a6442d491d2577d',
 'uc-deco:441fe2d80513f73c1300c930aeacb81024a7dea67d315407f629ad3d4e36bf08',
 'uc-deco:443ebb563bdf24ebe99abf28ef51697db1ce47c698ae0ad9fa55da245c88e8e7',
 'uc-deco:44c4a36e9c57ff461a0261e481f3cdb1235130288838b8774f2657c6f33beb00',
 'uc-deco:45fa42644446f27ad8f06c34da44bcaa34188169dac468c45c943fc40241607f',
 'uc-deco:467c9ea55b167905c016eb7eafc4247da1129c13398015582cac9b060b95941c',
 'uc-deco:46dcb1cf9b0388c00d89cfd064c31e3a99bba20ccca089d529de5235e3bc29a9',
 'uc-deco:476d52eede85d53976db96e9d074c6ec1dec57d3effa55da7a90389525f81c9b',
 'uc-deco:49c048f3ddde7c2926ee26643b14984807ec071881858973e8f027e16f91ee6a',
 'uc-deco:4a4e786b6d411f328ad11d69fd1519d5d2f95ee93cbed2160a6ce6cc1b7544c7',
 'uc-deco:4bfba86a33f949d05a281979dd7250a0536b2e09913487361cca5dfec16c7612',
 'uc-deco:4c3d33200f2ee3e1d60bdb23b340bcb2b41a90ab1a7642ec6afec9ce1ddd96e2',
 'uc-deco:4d1075f7abf20f215354c33cc42d12c95eeab66b4620d988f461c7dcf92a89dc',
 'uc-deco:4e4deef25dd2f61527ab87c87415b1fc0ef12d3024a2e29e30e65c4095a222ac',
 'uc-deco:5025d415457035dd566918a66f2b012a6e6676d3650de1a71ed29806484ee693',
 'uc-deco:504366d6b772c12701bd2aaac16cbcb5ed02d1d27f28bdeb943d9a1b47c78530',
 'uc-deco:51aeae6ba181675c433672160e503af6592708e2531071016bc376ce2fc38837',
 'uc-deco:530350b2f6faaa16455cd07f172b0f3c5a5c97fe038e5890110dccc4cbca2867',
 'uc-deco:53123a5bc0ef64508a6850608e7d37d74fc54181e0a951cd291371e9c69a7949',
 'uc-deco:55d6b2b5fa91693c8a5153870c0e91faa1d00179bf2f14e6252b5010d733a68c',
 'uc-deco:5603b6c927bc94713eee2de76f8f46005134784c800a1839a473d3706e80258c',
 'uc-deco:56f64a2e154b18720c713053eb95eb5b8b0a16e0b35339b48ae69cd0d7543ad5',
 'uc-deco:577478e3d5ae6f37de626d634cae3845cd5d4b70ef9216faaaf81916b9d2e2b7',
 'uc-deco:5a42f499422a58de982afe61b9ecac5275c4cb9ed98848b96dcdfbde865e8860',
 'uc-deco:5a8488c1b2ad71c48cbfb5e2495e88b1ddaabc9a5410e82706c13d9785bdefae',
 'uc-deco:5c674372e273125b980592fbc1d7474e91b236ff12d725d140678d9dcb2dba07',
 'uc-deco:5d2cf56dad5ad027e7becf0ab439e2b15a45b54821c4065c1cbd073aab2b77c0',
 'uc-deco:5d75e471a87bca100200a139daa8694a830a586a2e4db2d56673a962e9d6ed8e',
 'uc-deco:5dab2defc00118af613a889deda94958372116dac972f491f1d0df90b8a00858',
 'uc-deco:5dc1b31629b768e1cd7e6cb3f487a31552b3562536033b82804368c7c58151a2',
 'uc-deco:5e0e4d82dc6cf7a7f6b0e38eeb7981b4584d4ed0fa408227c8b837c730634bec',
 'uc-deco:5fc7f00c9b3d8b73c8f313b8d279a3d5eee9e707b8d8b898cc29a3d3534d33fe',
 'uc-deco:61763a65de9f0d52efe6cfe1024f9e8afdce853eff2a0f22b8a8682799152f98',
 'uc-deco:6285dfe966e79dc4889c546303f73b3f5f062b2b5ecb9e8c461a07210aceb27d',
 'uc-deco:628f96cdd29c930542a47d11e0f203fe1ebc39971f3b101dd0676ce9c71df96b',
 'uc-deco:633d4d22d097c2c90d215bb386b5b3f7b1af9a3b0b1e4d0407dd207b5ba91ac5',
 'uc-deco:63875fc90d456c19e59a3a07368cb2c740bf3f2fc09c9c09ff25973c9f1f47b9',
 'uc-deco:652e568caf458250eaf9963e907fb1783df832cc0146ff7853c679fd435e9354',
 'uc-deco:65e307b4914333582db87e6def0ded2baa76dc589aa82c9d59c4e19b15846760',
 'uc-deco:65f6ea298a46f700d998d2b6247bbf8156387c3e104b3b2d930d3dd891955d58',
 'uc-deco:6693b529a48d76cb54c0e7bb26802531fe1282580ab6e3e4d285573fff8a9eb1',
 'uc-deco:6735f8fcea9661583673415e19e2eb6111a4c52c76867b1441aab427d5367e74',
 'uc-deco:693eba174046fdcf7bd8e461e1bca49710f1413d200b0d396401c2aff6329f44',
 'uc-deco:69f63c1214770811dfca2a9dbed9b769f49c0562e0d0a344c78e5567ebd8b137',
 'uc-deco:6a53885f24ea1f0b737c75b40c6874136360eb97f6819e470e8e6b336b73d815',
 'uc-deco:6aa0ea6b4f12345002ad9a4580bc8016ffd5daf3cf615d1a6c96ec47a5190019',
 'uc-deco:6b46f9a147f9b5dea88e9f0123b88e538c1fda74abb4423786ef51871aff46a5',
 'uc-deco:6bdfc609518fbb3f2aa4d067df17ff10e7fab46eb893856741872e2a18be2be5',
 'uc-deco:6c38520d835ad01e512de2681c93614da3283d03742dec4bfba3e1d3bc77ffe0',
 'uc-deco:6ccc6aca394c5fe7500ba2720c619f68d39c6ac9e1049460debccfacc8e9fb0b',
 'uc-deco:6cdb199ab4d070ac30b7c9bebf82597adf9175436cbcf3bd53e8a09502bdbdb2',
 'uc-deco:6d7e0863c3ad873c0c70106fb162da855028069a9e15e63bba55bde30d771f0c',
 'uc-deco:6ddbb203fcd8fff32873df3de186d609d91d5ea6aca6fc6208fa58a96be0d5bd',
 'uc-deco:6f28723816ae9f88bdde4b78ee804375519157b667be0178f03e229c6849faf6',
 'uc-deco:709831f4191c3f22dd4729e1351a1add32c757fe5ad51262d892e72e04f67d63',
 'uc-deco:71d7d2c6f0f751e6dbe0ea5be06116be2fd15f59e8847f96a94d93dea5ce95e3',
 'uc-deco:7246bf13e271d02bf24d330263f299fe20e6732be9f31f5b973dd17cab53afc9',
 'uc-deco:7303f1687d47cb664c8decb28a2f9f5d630bfc9969fbb1801c8976f3dde08015',
 'uc-deco:754e0246502c4ddd1dc4a6897232834e761025156e849b8edf38a6fb1f49b1fb',
 'uc-deco:757699bfdda4d60595aace44dd5a865a84e41f204759ae255949fca20692c2bb',
 'uc-deco:764e1c4126ad002a47d531753b8d55509bbd9bb7445c39bd42b144346276d566',
 'uc-deco:76ec6cf5cb0b827c53c3c284b97f7ee0a46c91eecdf37a27118c44d5a4390bef',
 'uc-deco:77566f13fd32d08616a584bade35dbdabbe621d35fd646b454a2c614bca10a9e',
 'uc-deco:7781ecb95114f165040bf7ca5ec8f8115569d35486a224c197b1215b9f5a3562',
 'uc-deco:77e1e8bb3d255f9fc84c0bab87f31f41ad599c23709a7dc64b3a03c2978f3578',
 'uc-deco:78a30bff9e29cdb1edb7e7cf81d397379e3092e3bcf99f0b9b7ab35177f6b54e',
 'uc-deco:7908eb47838a70579683f50e60a22e956a8e20117306b412cc8a25f33d998ae5',
 'uc-deco:791766b3ef1c888f8e4e474a7a7f0e24fb30fa355c76d8cc1b86521d6261be3f',
 'uc-deco:7921f66648461e434fbfa77824401a1e06a0590a5f0e0631bec36e538fb8ab80',
 'uc-deco:797c29b66a1ff53b76d0a8ba1a76a1187f9751db58005674136911ff9f5253d2',
 'uc-deco:7a018ad0253eecd5b7524f2c67d053b9c516229276792cd241948226aa167025',
 'uc-deco:7a491e150548328f1fa86dc113f0141786648debaa9e12573f24d826b2ab2214',
 'uc-deco:7b9143090de24418087b10c12cddc6c845acdfc834bd66b342eda2403ebab294',
 'uc-deco:7bd24a2e581ce3145877b485c712765ea88918f61c5477acbba14897bcc4b0c9',
 'uc-deco:7c80efc57ac6874b461912eb8c7796d0accf5077da025d9e7403f90ea95437c0',
 'uc-deco:7c9bb58f27e274be2a5bc85a0f66026322e1d69a7f9bc7041e5ea50e464ece97',
 'uc-deco:7d4ae28bfbf6110b9c4378b92309cb50e412c70f051207752147d30051ac15af',
 'uc-deco:7daf920b70f8b9e5f9773131ed348a9fa7b2b79ff73da1fddc95b799103cca99',
 'uc-deco:7fd653c3453c503a1c8b4463945bf8fd3c8315cb882d6bc01e166c9906f07610',
 'uc-deco:8005d7f7cce386a8a76bca1e303e707f624a787f6c78138f0fac5dc1d1e6f8cc',
 'uc-deco:8057f2105572d227695047eff2dba2f3f983294eb1788a41ac3d80db6854c29f',
 'uc-deco:806fbe0de324d32e0403c2e3c339d46daacb8c07adf14a5178d668337f2a3120',
 'uc-deco:807c5fc6c0a90faa8fcaa97e27f2e88352b7dac0141569ba6c0a414215482bb1',
 'uc-deco:80b58039d5b5e0733fb37e9b96588aeeec0b81cbebfb6f18b6cedeefe2c614fe',
 'uc-deco:80c9e92061465e90246ff0a1047eee4c00d10998ee3ec82b5ccd95c231ff824e',
 'uc-deco:80eea2b12665653f2e9c71e44ed5f6a9434a10f408e036dc1725243d3a2d8a32',
 'uc-deco:813cdb24ed19e923af7b78edc6b6ee562381ceb05fd2a4e39176711eeaca77d3',
 'uc-deco:8170f83960ecfa89a7be1cdca9b098c4485e79141763f7905c6dfc139d9677f9',
 'uc-deco:81f735e84155f8da9a13ba669db6a79004ba666a91c04384eb05cb7082c65852',
 'uc-deco:82dc140c34f30feac9b5bd23ac2895b4d416b509548730204e38dc90b1463f31',
 'uc-deco:843251f97ab7d4c1d9dfe640c45a99d920561a907bf0a58f67874fd66f3d69e7',
 'uc-deco:844edf9fa5c4a37823d3ccad35ceb9cce3b977bfbc289273278dcc6f1f8fca4d',
 'uc-deco:84c2972571e99aa985d271e9584de6490a96e0953035e5d82fac4cbc112ef17d',
 'uc-deco:8680ed65596d1173e490d3b033bdfc55199c397d420006e369cfa95f2c5b3da9',
 'uc-deco:86ff232cf131ad672b1baae6433bb9fbc39ea37f13305057c8f1c8f655c10da7',
 'uc-deco:87d4f69725cf045700fe9db1dfa225a0a492f70a4b60f27a57c3abfad45fb345',
 'uc-deco:88133513b7ad9b29f1c5434de1972af30465b68f50b24b7417287f8ebe192bab',
 'uc-deco:887f5df972a3c5611caedefaac40b10594c663d27776f8e764d23286ba33290a',
 'uc-deco:88fc6a75cbf589bb652baa9ae39d50655ca09f63acf6d2c662497ce80b593247',
 'uc-deco:890572ee9ad00e61488e0eb93ce4cc34baa4885e5ff0c04518fcf75d2eaf5773',
 'uc-deco:894a10e34bef7b3e7d53faed2d6807128ef96ea92c94e25b2a8537f702fe7a36',
 'uc-deco:896ad29082aec785a08511eb61001757fdfafeadd6e7fc2b6fa78fda77c64d6b',
 'uc-deco:89988704a2a95326ebed03524b983ad97206f3bb457e75cf08bf9495380a05b0',
 'uc-deco:8a02590cb45498fbff697119580fbf1b0442f0bba17506ffde39d07021abc6bf',
 'uc-deco:8aa317fba65c6e754ae372375daa87bd62d30e11f4b2dd834a9e094704f61cb9',
 'uc-deco:8b3d4d63ee1f79ec8cadfbc13dce669208fa7ac85897b199455b0df924863647',
 'uc-deco:8b758619cc4b27c607439cd800b226ebc8f30aba7c145b5b754d8deea3f9e2d3',
 'uc-deco:8cb3a03de3da8780dd68b05504e0f57609c9c47595293cd7d47e135ee5423eef',
 'uc-deco:8e813cbf3c9afd81c9cbafc0331e1ba3497007a1034f3c707af99f6b3ec9f2d5',
 'uc-deco:8e996be4c6a7df1368f10a6d5b4504d39c03d2aecbbefcefd8858e9128cfbfed',
 'uc-deco:90adaaf1ce99b12ab8846b7ba795c75446be1eafce9b9cf55fc4b4e89838b7d8',
 'uc-deco:90e7a59123ca585f5679920615ba35b0f26c44997c6cb68929ab5b51390de645',
 'uc-deco:921790c83cee6241402c64bdfe9fff91f1b7b68640f60d0dc8eb2859dc5d5767',
 'uc-deco:9220fbe8a484cfabef08979ca44ffb4c77dee648b1f47ddf04b2f3dc1f39456e',
 'uc-deco:923740c6239cb36b6d342d262ebc1e7d2696a564a73962b4f441dc67c196e5c9',
 'uc-deco:9277b9ad9ff85af6b2afd1fccd618b9919a09fe5f3ea2ea31d7e72e690b8bee1',
 'uc-deco:930208af39315a28be115f949d7ab7bb54aa54302eae3118f5baa681313d6a71',
 'uc-deco:93ad12c657d78eb2e48916e57a6e85ea261c9d58bf6ace5324e450bb45acdbb3',
 'uc-deco:95faa77ca7dfe07850916d1de03bf9968fb19abce055d554916b4b0f527e9327',
 'uc-deco:97bbdc7c4d48e6de3d02549135a995fd34cd1f8a30e8a956fc269e5c034c994d',
 'uc-deco:97ee81fcf5301dde44b1606c4e97f961f30888566b8ee3dd8487e84027f4d6e7',
 'uc-deco:99a41ec28918a71f8ebc6e963e2c110c1a5528dc11e88ace4142dc86bcf8babb',
 'uc-deco:99bddd9f786b6606c302b40adac0e8983f4646e0113279d01312f576cac65a7c',
 'uc-deco:9a18ceeacfa55abd339fc259eacb194e208ac80b2b62bb6d61dbf606261ec725',
 'uc-deco:9aaed3ffed3e5d8a78e6529b5bd847abdf15412c5346f89371ecc91bc7cbcc89',
 'uc-deco:9af9efc418ea36f11cc7e2225d0912af7b620ccae709213e455e9007d1323861',
 'uc-deco:9b613118437b6ae5ca45120751ce04de12c329a6ca32a1e674eb1797a821d082',
 'uc-deco:9c65125bdbed6062204d32dfc5229d1f41960fe818bc5d036268358186e5fc29',
 'uc-deco:9cb949caa8c950d141578f553977b1e5c244b9ad1691ed4e52589a0c28f7f0f4',
 'uc-deco:9ce8bca0e584f557cf69d6f61deb1a6580eb01eba84c68052de97f773f0ff668',
 'uc-deco:9d774794d15d856311436df127ba4ecb538d0a83a8f2464a8699d9d4efe15a10',
 'uc-deco:9e013d6940952f758a96bc1f787db2e070a4e2aea068ee0d890632a2af63f3cc',
 'uc-deco:9e1665d22b43bbdee0b50555782c6ec4012cd3eadcd61924689b79d0a728fd9b',
 'uc-deco:9f396bc849b955cc2badf03bf78fb0671b0570817f02eaebec6702d40e4acd70',
 'uc-deco:9fd78c215e58636fb64f1737a8da0f895e055185d792b7ecc05654d756df50a3',
 'uc-deco:a0947f18e72e4cd263be5b2414171213c5c04c2c6ad63b74d2137200e5082c6a',
 'uc-deco:a12a97530aef1c4b78a898f227fa46777a2d5953a922ab0ccb8179cbb55246d5',
 'uc-deco:a2ab1a26d367267cba0969f437130e3373a264d50231373fff69e5d783163eb5',
 'uc-deco:a391332fd2664ad94427e1cfb4ecc6134935e64a842767f428d97899ef1c8f1e',
 'uc-deco:a4bec3c3b65c2afd3f65a43521d26aaea3bb3c430f224463d7f577ea9330501c',
 'uc-deco:a4e97527c5ba63057d6411e5df01f82d2942fb72f50fa4a4e191643380f68637',
 'uc-deco:a5f8f0882d239289b5335183e011d8f99a67c96e83fe01c0444a07e908847e09',
 'uc-deco:a667d2dd789978dc81b078527cca9536df94f5d5a3acd4cd56e43d4b37371720',
 'uc-deco:a73bc4394fbf463b5e26608af74e4b913b9bc68dff2503c908e669853a7384e8',
 'uc-deco:a7d7e25655d9a01c730d046cfe6f0063e8ce8eb759e3de18e7ccfa6edb6ef856',
 'uc-deco:aa3cceec2c6462e49735ab967e58c44d59c153adc6bf14b3c06001be6fcc3527',
 'uc-deco:aa87b12a8bac65f0e3007ab47236231fcf812d7c1f757cdca77c2a89fba24cad',
 'uc-deco:abe0012e32aba41e84d05a50f42c5ce97144db46a6b0613a46ad1a361a25a668',
 'uc-deco:acd5a0a7da8ddb3953f8d670c822369c0803a2141976fc546341a177018ce513',
 'uc-deco:ad43b004cd5605c57b38149fbb3ab10953679c507a85592435788e3de20cfd21',
 'uc-deco:ae04ef65ecb6c62305b97d24117e1172fdffc9becad84d9fe1845c5700ea33f0',
 'uc-deco:aed994283ad18cf0454def60b19e55bc2975bfba9688baff99e3064deef4c86c',
 'uc-deco:afa5f968704a14eb4193a7da8ec5e12b031eb40f4abdc2498236bfcd32ff26e5',
 'uc-deco:b0278f675e3efdec8f2d34ee6b54982fe18b587ad40ca9e8ffd45e71bbef107f',
 'uc-deco:b05ab1a991fb157cfbea9733c58e76299e3b46d4186dc484297f5d7d48a5619f',
 'uc-deco:b07f8a8a031bacea4e320efc8262c81be8d79e489a90226370cefe9ea394d3f1',
 'uc-deco:b09a5a6db6594f4689b0306f91fe35951f0d9c66f777d990cc3b4879fc55a3f4',
 'uc-deco:b0da22f0030f16f0021441b204285bd9d5519401e595cef0212806d1b174bf69',
 'uc-deco:b23d210aa1e7e6d4d4e60bd2a828623a718710aebb0bc5398ca0b9fa3b11819e',
 'uc-deco:b2d56c4fd8be525557a545b07fbb3b788bb328d25bac738a7b5c4d09e24dec43',
 'uc-deco:b36f70aff1d37df142acbeee542cd7ea75a63635facd5404f6b71a75aad559c3',
 'uc-deco:b44bcdcfad89ca5df925eb4bfe0be1a53e6ccc3e0a0b14ebb6f5efb3293b0bd7',
 'uc-deco:b5d5a7deb9ecbbffac838cdfebcdbb9dda82ee43ab558c63ee77522790cb01bb',
 'uc-deco:b63006bd89afeadb8a7676d89cb9d76f76b4460e9fb7cbe081d98f1bf3012cc2',
 'uc-deco:b77431eca594b93e6fa6989cd472517aaab37adae312a32961e9e93066fb9d2b',
 'uc-deco:b7ef31c3eeae35592d1d8633dbf72a31243ac211fb89c6b299de1cff73ed03e0',
 'uc-deco:b8de206779a5c5bb24faa7d55ce5e93bb65c60053f9d228fd5334ead60547c9e',
 'uc-deco:ba2f12d7f775447e8453b2faadaf7c41492e1d2955968ab88728483645ab8b77',
 'uc-deco:baa22a9bebe3b745d2235348699a954692efd690f765210860a7b265fe20b4c1',
 'uc-deco:bd6f1ccf33cb9a04ee800978be70d53e23edf71ed42b02a1100a3ac13c978b81',
 'uc-deco:bdab9fc341903a85ac4f4a9a3892508127d01b559733e01b703ab2ac059674fa',
 'uc-deco:bf383945c4383cfa89befa94e952a598dad6b87cf23dda26aae87d2c29d4fe9d',
 'uc-deco:bf434170f5f0013725879584a9323a8f4a9831648bc7ccb27b1ff5401bb5fc6d',
 'uc-deco:bfc026e4e174b1f4048e8e48238bb80e0339ff2f8c112d75d963c6319805b1e3',
 'uc-deco:bfe455e3ff06739d2c25c89ad2df72555476cf9c5d47cbb1c57e242732ff046d',
 'uc-deco:c087257cae777a1b1d1236951afd695d0cbddb729a8f74b99772ca1d7400b560',
 'uc-deco:c19224517de2b00d416da48963c2fe9f7e7829d650d15bd412c5425897e0475b',
 'uc-deco:c1a961503f798d13afbbfac294a5d5505dc8e03a02cf7885d92dbf07a0b8132a',
 'uc-deco:c1f7a5a6ffd4eab305aae0785d84988ebb1da052d7d2ca9d2732016d5ba2fd12',
 'uc-deco:c24c8ba4deb8b305d36269bdf15418650b2a79713ea51235b75f62c380895087',
 'uc-deco:c2e5c071703536cbbde692ce23bc06653f630107676f4046125740a2a0fff91d',
 'uc-deco:c31745524a666339aef0fda396d61be9977590c1e2bc05bbfa38db991458b590',
 'uc-deco:c3a1a008b7985700b858eb7f00aee47cb7554548e25fc8fedab9e30120271028',
 'uc-deco:c3dcfce95be9bf08c86ddb7360b3a6eab0d349a1891948c602da5afa6b376a1d',
 'uc-deco:c3f8e1ef4a75af38038fe0f142f6fa4d43212d59908dd2ed3ceedbd8a8f9faaf',
 'uc-deco:c56aaefaeac238d23537f87e428cc0968a7d0b422b7c4da387db2593117d0835',
 'uc-deco:c58b240b47d58cd06a614b19790e6bb05d20a53dd59b8ad36bcf12ec33974c6f',
 'uc-deco:c646dfef051ee0ffa572a6658b6e1105f0748ddd963b396e5c449802483915a8',
 'uc-deco:c8d32b322ef599a7f8f3918feff6bd187b0599c937c5838dace69cbcd3242437',
 'uc-deco:c9e13eb1bb7601212da7e0549d2f75d2dad63ece8f2656c89b2c526f3d74673b',
 'uc-deco:cc623187055c7c35541c42411ac5156fe07e849d333b17d1c9e3c50d9d144488',
 'uc-deco:cd42c73f3ead8c44ed9776a02d787ce915e443902ec87c61eb49211907574853',
 'uc-deco:cd4ae5c2a014fbac887e0fb86270eea560806adf3e262f29ca41ce25ce4e12ce',
 'uc-deco:ce3963e9ad5b1d3bf431a4ec86b28ee756d426ffd1e6661707f90440772792fb',
 'uc-deco:cedb14f3cae7027d1678830dfe4fc51f3daaf94c41ecd5270d07ca330a5ebb4d',
 'uc-deco:cf2899ebc15feedc13630f7b69743c704d3ebebdaa4cbc765cf9a2c452fae5a0',
 'uc-deco:cf439e64071e7c7055ec1b7fff0d5e2ba3ad7a4a84a443d29afc9a46d1107733',
 'uc-deco:cf88e7831abf8ca5467387965c28b846cb34dc1ccb4a15d1f3176e30b8bfe711',
 'uc-deco:d02e82acae15086d318a93e89412d6dd5f930811259fcf2e126b468f257e55ed',
 'uc-deco:d031da877551573b7b1c0791cf3b712e40484d998774a71d7b8a913be9620ffd',
 'uc-deco:d05aa65bded58d215d2f5df955b0e69add2b013b4699cc0fc53f5034e2223d9e',
 'uc-deco:d0ce7c1a2209fb4a573177413bcac4c450ba66d4e3b81424fb82728cc557675f',
 'uc-deco:d0dc54f5a45204963a13e7847bd2cab13b9d2451affe15315da4c68bff55f5de',
 'uc-deco:d2ae0a4fc5aa426b9f1a1bf2d699a54397b61be33d52753c07cce3894f4348b8',
 'uc-deco:d2d884ba235965eb92cc61f4bda5ba1891bd269ef75e60e5aa97bef65cde30ef',
 'uc-deco:d3405eab3348904f1937825b12a9e651b4badfde146ca42c9f96cf7e19a82e53',
 'uc-deco:d45611e8286d25d119c02f224735c464441904a59b4fe6b8504519ecb91178f6',
 'uc-deco:d4a966234903204d257cfbdc27e5197d7a49e56ae1b266512b81a1c3cb2c8380',
 'uc-deco:d4f7773190dbbd844cadc48a1c306a534d7f6dbafb67eb6bf73f27aa87a3fcb2',
 'uc-deco:d51bd39fb5f2fb675748540c52fc95f8506df6ccf5237d2574d6ecaffbed6499',
 'uc-deco:d537802812c0cdc7a314f9f464ca357360afc322328bb5034e0a037044de1f1f',
 'uc-deco:d53ed7c7f30478a92dbd2254d953c27bff0c496a8a300a56d0cf348cb9f802b0',
 'uc-deco:d63f803c20a31e703cdaf08ed8b354367bb19daa46776ef461ff2cf2db794562',
 'uc-deco:d6a68a9d07e97e7d97d0027d305cdf050892f751e289582949e8c4cc7c5f21fe',
 'uc-deco:d72bbe72598b1ff2b03771eaebecacf3b9eb035739791d8c80f705456a0d0a3a',
 'uc-deco:d758de6948ce1477b9107bdc72767b73f92955f2331ea8f4ce31459225b0eafd',
 'uc-deco:d759cdc55bb31215de26b610e54e5d7cfd5d4856730c8f2d8e5ba9f39f000b0c',
 'uc-deco:d7b763442b5217dc0e4ea2534005e263498a4faf67b9ab9083ad720ed581f17b',
 'uc-deco:db847b805daec6f8ad3bb333c9e8d4e242310aabf0c5630d39613adf5a9d2e06',
 'uc-deco:dbe09ccbad41dd5c2f7b897750b452f91c45681053cee4e273d9b3cb809a2f43',
 'uc-deco:dd836a8f2cad61a2562b983ea669c32a6c9ab449be6c3e79a138e70182911386',
 'uc-deco:de6038ddb4144791f8d2b3013fa5a00b07b808837c0ee921359e150a6f9dd5fb',
 'uc-deco:ded88ef25dbe61865d9f812ee2c1a48dbc542be61627f68513ad37132f4b5a4b',
 'uc-deco:df39705f5c915289682c199244260d50697273cdee057fe12828c30c194e921e',
 'uc-deco:e078cf0dc77cfeec0f8142c3ae5272315b3ec39b44e9b62be2fbfde59a92858e',
 'uc-deco:e09ec7983a411e80ddaf0f3678bcd54c053dd67015857b2cc645c498016386a0',
 'uc-deco:e09f56cd6f7e248ab82034e42ca7d42f763fa922f98eac0f2bf157dd4dcf887a',
 'uc-deco:e10a4004ea95fc6c04cebd5881f3a960d04083433eca2984c11a05c630519bd6',
 'uc-deco:e12bfb1417685b5dcd9d8c311644dc873619bc4f4881bbb0197c92871cee2d8f',
 'uc-deco:e1df56fa8a66842e1808f1deb94a912554973becfb05988e2cc3acbdfcc20304',
 'uc-deco:e1e2516a8f13f6b8f75c80b1eff42ad2d44c6b56b86a3f00c126fad98113752e',
 'uc-deco:e278161ba48ca159d98d00f9e9a47853f7c34a1fe241248476474c194eb8b983',
 'uc-deco:e2d88b232f8c0017aae1b3880854713b71a8489d5faf97b7c977136e0678060c',
 'uc-deco:e2f172a67ee00c17382836101d0a4ad1202ad5fc5fb7fdecc497fcb6e3ccc9a7',
 'uc-deco:e3781437033834fc6b95b6fb46812fd9d980c7e5e7a20810b8f421f2246ca525',
 'uc-deco:e37847155268b72b2afac895324a3871160dfaf1b511e43c297f16a2c24d9d56',
 'uc-deco:e41cb542c737b0b8f5554cb01b792c470de9c990e72ae11debb3c8e9f3b65556',
 'uc-deco:e4b20fda37e31cde542b339f012358ee39bb46441c0aeb8080a1c879e2fab5c8',
 'uc-deco:e4bd59e746c450ca1ebe8e9cdd5b3d35c6ea42e4f5410e6a5095dc1d528f62cf',
 'uc-deco:e58c5eae8a54a86e51c3bb3282c694af8bda893c42efe510012c216d246492b9',
 'uc-deco:e614baaf73e52932f7d4379460de16303675844fbc7ae3d8b5a542094933cd01',
 'uc-deco:e66f500cd39f1d76eb530f2b687050b3c3ef3eb1ebe102b2deaf601219d3d89a',
 'uc-deco:e6e2981075c9b351e5d9f6bd1893cae86f2189830809e0e77b72b083b4928523',
 'uc-deco:e704c3753edf14e0bddbf30cec2ef6667ef4f54a881c9f55fd28b0507e5c7676',
 'uc-deco:e721946cad6f58b52cd5fafd7ada9072f8e3022c07006b48786c7c74667d8a2f',
 'uc-deco:e76a614fe1c2495225a723037c3f88c1ec5b996e9b2e7df86662b4af18fcdbd1',
 'uc-deco:e788acf1cf0acc6aadaf2c01442e96d4356eed0df097be9a1ff2ce61c8987b7f',
 'uc-deco:e90455abebcb2e7af48ffdd245b80b16a3d839c08dbeaff76a61c8065ae31748',
 'uc-deco:eb8c658c4f3b96790d540355991309c38bb9a0f2f82898524cbc042cc0a3f0db',
 'uc-deco:ec08acbb14932034183e56e8c01031fbebe7d895dee5eb788cf149ee602608d6',
 'uc-deco:ec27e67af73360d61d15e48bc04aa69c4a0ee3b70e11478a2074fddb1682cf4e',
 'uc-deco:ec6d1879f58512332aaa145efafb2f87d04258c40ee261478bf3f7f370a80a8c',
 'uc-deco:ecf9d733ea9b67d74c6e15ccbdd3a97ca935afd22de23980409460f067a98b31',
 'uc-deco:ed4baecb0dffd0d1c7eb0199797c45fd3b4a71d8a4a19cf1fa1711dd3ad38182',
 'uc-deco:ee0ea37a995c8fd711dbe3a8db0aacfa226fbdabc590b193322a02ea129a00cc',
 'uc-deco:ee292304a8ff61f593928c7949d0bce3475d01dd761d9a68e03c22cc65402232',
 'uc-deco:ee479efa5d667844ae61b9c86fb8350569d56a1ffe08c134e8ebc55a8bb8dc5a',
 'uc-deco:eef000027a7394998ee31c549b3f90ac58dca0009e1eb1f54990edf945be45c7',
 'uc-deco:eef898eb9ed133621f63c5159b987215b1005caf45db81153e5f7dd8d68c6b97',
 'uc-deco:ef93899dddad349fd64e72f754dfaab5f1bea242b8a3fdd5e144e8ade9676247',
 'uc-deco:f0fa9cf23174f21e79311d70c3494b01fe9aa27d61b6c2c0d80567f587daf74b',
 'uc-deco:f15e34c8cab1621dd2d89c2813d449da4e34a714b752a2ed36c0eb81ecc0c00d',
 'uc-deco:f1bceb534416dcbe86deac074a8791781399042301f506b37a8dd6ea8fa19b49',
 'uc-deco:f494a41cfaf721f2c67a6b4df4e1fa241a330413a0184eacb63ac34721988aa8',
 'uc-deco:f56a3d0ebeb15e7e2bad1a214bd4b3123301dc67ec82daaaf8e57c1e3387cf67',
 'uc-deco:f58ca5b6d1d8893f493f2c75d4578e2a98abbdf132252aafef86331125183188',
 'uc-deco:f65169da26614252a84f883b2ad627969d63964c580322b02e940d86a92c6ea4',
 'uc-deco:f6d575c89463fe69c35e16ecd04ba1ac837f5ae593e0388412f8b15340e7fecb',
 'uc-deco:f77e51567170b10a10d621c3e319904164ad14ddd51b15043808e8e45ace0d98',
 'uc-deco:f7f8284297d48867b055d8355bcdac21554a9236a87e2c50375ff71b941bfab3',
 'uc-deco:f81b50915c49222e2015a2f0ba65b29ab266b1b1ad27576063a218d902ed2490',
 'uc-deco:f8e4239a7f533848b7bba846148bd6447cc70bb98542eda1dfd91161da03c9b0',
 'uc-deco:fb5aef812527f99978496823e0a1be92a423393ae38ee5692035b08e9595d4ca',
 'uc-deco:fb61c80d2c84df4f9c63f80f77d608b32351b7623730f92c905ca536033dd034',
 'uc-deco:fb64a27c9714b3134f603cf8e93948e2ceb83c3af421ed79e0cd7e39d9dffa3e',
 'uc-deco:fc4c4f4ed5ebb451946cf0ff51513157c951ea1dc548417036112f8fd2b78ec9',
 'uc-deco:fd1cf3b22108ea95b2fb2e4743a04db4291ceb6e5db2d96191842541e46759d8',
 'uc-deco:fd268c07ea736653635824b88a62db692939811e29278de73906664764bb8617',
 'uc-deco:feb9377e2cc0ed79bd2f985b200d0c74513a4751592625064a6bd1417d3298b9',
 'uc-deco:ff5cfefc1ca6bb23c84617dfe40bfea2b4ea963f4d3a4c0385a8517e44120088',
]
results=[]
with sync_playwright() as pw:
 kw={}
 if a.engine=='chromium':
  if os.environ.get('CHROMIUM_PATH'):kw['executable_path']=os.environ['CHROMIUM_PATH']
  kw['args']=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--mute-audio']
 b=getattr(pw,a.engine).launch(**kw)
 for device,w,h in [('mobile',390,844),('desktop',1440,900),('narrow',320,640),('landscape',844,390)]:
  c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=w<500,is_mobile=w<500,reduced_motion='reduce');p=c.new_page();err=[];external=[];p.on('pageerror',lambda e:err.append(str(e)))
  def route(r):
   u=r.request.url
   if u.startswith(base) and r.request.method=='GET' and not re.search(r'\.(mp3|ogg|wav)(?:\?|$)',u):r.continue_()
   elif u.startswith('https://fixture.invalid/banner.svg'):r.fulfill(path=str(ROOT/'profile-night.svg'),content_type='image/svg+xml')
   elif u.startswith('https://fixture.invalid/avatar.svg'):r.fulfill(body=face,content_type='image/svg+xml')
   elif u.startswith(('https://discord-decoration.art/decorations/','https://cdn.discordapp.com/avatar-decoration-presets/')):
    if 'victory_crown.png' in u:r.fulfill(body=deco,content_type='image/svg+xml')
    else:r.abort()
   elif not u.startswith(('data:','blob:')):external.append(u);r.abort()
   else:r.continue_()
  c.route('**/*',route);p.add_init_script("localStorage.setItem('uc-audio','off')");p.goto(base,wait_until='domcontentloaded');p.wait_for_timeout(500);print("INIT",device,p.url,p.evaluate("({UC:!!window.UC,questStore:!!window.questStore,openProfile:!!window.openProfile,ready:document.readyState})"),err,flush=True);p.wait_for_function("!!(window.UC&&window.questStore&&window.openProfile)",timeout=10000)
  p.locator('#menuScene nav a[href="#profile"]').click();p.locator('#profile[aria-hidden="false"]').wait_for()
  def shot(label):
   if device in ['desktop','mobile']:
    p.evaluate('document.fonts.ready');p.mouse.move(1,1);p.screenshot(path=str(OUT/f'{device}-{label}.png'))
  assert p.locator('#pTabs button .v5Label').all_text_contents()==['Main','Completionist','Activity'];assert p.locator('#identity .v12Stats').is_visible();stats=p.locator('#identity .v12Stats').inner_text();assert all(x in stats.lower() for x in ('tier','momentum','global rank'));widths=p.locator('#pTabs button').evaluate_all('(xs)=>xs.map(x=>x.getBoundingClientRect().width)');assert widths[1]>widths[2]>widths[0] and abs(sum(widths)-p.locator('#pTabs').bounding_box()['width'])<=40,widths;shot('guest-main')
  p.get_by_role('tab',name='Completionist',exact=True).click();assert p.locator('#identity .v12Stats').is_visible();assert p.locator('#identity .v12Stats').inner_text()==stats;assert not p.locator('.v5CompletionProgress').is_visible();assert p.locator('.ucOverviewRow').count()==7;assert p.locator('.ucOverviewRadar').count()==1;assert p.locator('.ucCompletionLegacy').count()==1;p.locator('.ucCompletionLegacy summary').click();p.get_by_role('button',name='Dailies calendar',exact=True).click();assert p.locator('#pHeat .heatCell').count()==371;p.get_by_role('button',name='Hall of Fame',exact=True).click();assert p.locator('.shelf').count()>=1;p.locator('#pBack').click()
  # Public viewing, with real legacy text, actual server-provided reason shape and fixture posts.
  member={'id':'fixture-member','player_id':42,'name':'Fixture player','reason':'Verified fixture','founder':False,'bio':':: __Original underline__\n  preserved  ','status':'Synthetic status','appearance':{'region':'IE','avatar':'https://fixture.invalid/avatar.svg','banner':'https://fixture.invalid/banner.svg','frame':'Fortnite Victory Crown'},'title':{'id':'award-a','name':'Fixture title','detail':'Example earned title','color':'#f29ba2'},'posts':[{'id':'p-a','author':'fixture-member','body':'A pinned post **bold**','pinned':True,'created':'2026-12-26T12:00:00Z'},{'id':'p-b','author':'fixture-member','body':'Another post','pinned':False,'created':'2026-12-25T12:00:00Z'}],'progress':{'entries':{},'daily':{},'records':{}},'verified':[]}
  p.evaluate('m=>showMemberProfile(m)',member);p.locator('#profile[aria-hidden="false"]').wait_for();assert p.locator('.profileBio u').inner_text()=='Original underline';assert p.locator('.profileMainPin').count()==0;assert p.locator('.profileMainPosts').count()==0;assert p.locator('#identity .ucCheck .ucVerifiedAsset').count()==1
  assert p.locator('#identity .ucCheck').evaluate('(e)=>getComputedStyle(e).backgroundColor') in ['rgba(0, 0, 0, 0)','transparent'];assert p.locator('#identity .ucCheck .ucVerifiedAsset').evaluate('(e)=>e.getBoundingClientRect().width')==22;assert p.locator('#identity .ucCheck .ucVerifiedAsset').evaluate('(e)=>e.complete&&e.naturalWidth>0&&e.getAttribute("src").includes("verified.png")');assert p.locator('#identity .v12NameEnd .ucCheck').evaluate('(e)=>getComputedStyle(e).marginLeft')=='6px'
  assert p.locator('#profilePlayerId').is_visible();assert p.locator('#profilePlayerId').inner_text()=='ID 000042';p.locator('#pScroll').evaluate('(e)=>e.scrollTop=0');shot('verified-public')
  public_stats=p.locator('#identity .v12Stats').inner_text();p.get_by_role('tab',name='Activity',exact=True).click();assert p.locator('#identity .v12Stats').is_visible();assert p.locator('#identity .v12Stats').inner_text()==public_stats;assert not p.locator('.v5CompletionProgress').is_visible();assert p.locator('#pContent .ucCard').count()==2;assert 'A pinned post' in p.locator('#pContent .ucCard').first.inner_text() and 'Pinned' in p.locator('#pContent .ucCard').first.inner_text();p.locator('#pBack').click()
  # Synthetic authenticated UI fixture only; true adapter verified separately in VM tests.
  p.evaluate("""m=>{const actual=UC;window.profileFixtureCalls=[];window.UC={...actual,uid:m.id,self:{role:'Member',profile:m,titles:[m.title,{id:'award-b',name:'Another title',detail:'Second owned title',color:'#9cf2c5'}]},publishProgress:async()=>true,saveProfile:async(change,uid)=>{if(uid!==m.id)throw Error('wrong account');profileFixtureCalls.push(change);if(window.profileFixtureNoop)return true;Object.assign(m,change.name!==undefined?{name:change.name}:{},change.status!==undefined?{status:change.status}:{},change.bio!==undefined?{bio:change.bio}:{});Object.assign(m.appearance,change.appearance||{});if('titleId' in change)m.title=UC.self.titles.find(x=>x.id===change.titleId)||null;applyMember(UC.self);return true},togglePostPin:async(id,uid)=>{if(uid!==m.id)throw Error('wrong account');const post=m.posts.find(p=>p.id===id);post.pinned=!post.pinned;applyMember(UC.self);return post.pinned}};questStore.select('uc-quests-v1:'+m.id);questStore.setReady();applyMember(UC.self);openProfile()}""",member)
  p.locator('#profile[aria-hidden="false"]').wait_for()
  def menu():
   p.locator('#identity .v12Edit').click();p.locator('.ucDefEditor[open][data-editor-page=menu]').wait_for()
  def close():p.get_by_role('button',name='Close Edit Profile').click()
  def apply():
   p.locator('.ucDefApply').click();p.locator('.ucDefEditor[data-editor-page=menu]').wait_for()
  def choose(name):p.get_by_role('button',name=name,exact=True).click()
  p.locator('#titleBadge').click();p.get_by_label('Search available titles').fill('Another');assert p.locator('.ucDefChoices .ucDefOption').count()==1;shot('awarded-title-picker');p.locator('.ucDefChoices .ucDefOption').click();apply();close();assert 'Another title' in p.locator('#titleBadge').inner_text();assert p.evaluate('profileFixtureCalls.at(-1).titleId')=='award-b'
  menu();assert p.locator('.ucDefRow').evaluate_all('(xs)=>xs.map(x=>x.dataset.setting)')==['name','title','status','country','avatar','decoration','banner','biography'];assert not p.locator('input[type=file]').count();shot('real-editor')
  assert not p.locator('.ucDefDecorationCredit').count()
  choose('Avatar Decoration')
  # Separate diagnostic assertions: inventory expansion must not weaken legacy-only authorisation.
  decoration_count=p.locator('.uc-deco-count').inner_text()
  decoration_filter=p.locator('.uc-deco-filter').inner_text()
  decoration_save_visible=p.locator('.uc-deco-save').is_visible()
  print('DECORATION INVENTORY',device,repr(decoration_count),'saved filter present', 'Saved decorations' in decoration_filter,'save visible',decoration_save_visible,flush=True)
  assert decoration_count=='464 decorations',decoration_count
  credit=p.get_by_role('link',name='Data from itemshop.gg');assert credit.is_visible() and credit.get_attribute('href')=='https://itemshop.gg/discord' and credit.get_attribute('rel')=='noopener noreferrer'
  assert credit.evaluate('(e)=>e.getBoundingClientRect().right<=document.documentElement.clientWidth+1')
  assert p.evaluate('UCDefinitiveDecoration.legacy.length')==82
  legacy_json=p.evaluate('JSON.stringify(UCDefinitiveDecoration.legacy)')
  assert hashlib.sha256(legacy_json.encode('utf-8')).hexdigest()==EXPECTED_LEGACY_SHA256
  assert sorted(p.evaluate('UCDefinitiveDecoration.verified.map(r=>r.key)'))==EXPECTED_VERIFIED_KEYS
  assert sorted(p.evaluate('UCVerifiedDecorations.records.map(r=>r.key)'))==EXPECTED_VERIFIED_KEYS
  assert 'Saved decorations' not in decoration_filter
  assert not decoration_save_visible
  # Expanded art is preview-only for this legacy account; existing save path must not equip it.
  frame_before=p.evaluate('UC.self.profile.appearance.frame')
  writes_before=p.evaluate('profileFixtureCalls.length')
  p.get_by_label('Search decorations or collections').fill('Blueberry Jam')
  p.locator('[data-deco-name="Blueberry Jam"]').click()
  p.wait_for_function("document.querySelector('.uc-deco-status')?.dataset.state==='ready'")
  assert 'Preview only' in p.locator('.uc-deco-status').inner_text()
  assert p.locator('.ucDefApply').is_disabled()
  assert p.evaluate('UC.self.profile.appearance.frame')==frame_before
  assert p.evaluate('profileFixtureCalls.length')==writes_before
  p.get_by_label('Search decorations or collections').fill('Victory Crown');p.locator('[data-deco-name="Fortnite Victory Crown"]').click();p.wait_for_function("document.querySelector('.uc-deco-status')?.dataset.state==='ready'");shot('legacy-decoration-fixture')
  p.get_by_label('Search decorations or collections').fill('Lunar Flowers');p.locator('[data-deco-name="Lunar Flowers"]').click();p.wait_for_function("document.querySelector('.uc-deco-status')?.dataset.state==='failed'");assert not p.locator('.ucDefApply').is_enabled();shot('unavailable-decoration');p.get_by_role('button',name='Cancel',exact=True).click()
  choose('Display Name');p.locator('.ucDefContent').get_by_label('Display Name',exact=True).fill('Updated fixture');p.evaluate('window.profileFixtureNoop=true');p.locator('.ucDefApply').click();p.locator('.ucDefMessage').filter(has_text='not confirmed').wait_for();assert p.locator('.ucDefContent').get_by_label('Display Name',exact=True).input_value()=='Updated fixture';assert p.evaluate('UC.self.profile.name')=='Fixture player';p.evaluate('window.profileFixtureNoop=false');apply();assert p.evaluate('UC.self.profile.name')=='Updated fixture'
  choose('Status');p.locator('.ucDefContent').get_by_label('Status',exact=True).fill('Updated status');apply();assert p.evaluate('UC.self.profile.status')=='Updated status'
  choose('Country');p.get_by_label('Search countries or regions').fill('Japan');p.locator('.ucDefChoices button').filter(has_text='Japan').click();apply();assert p.evaluate("JSON.stringify(profileFixtureCalls.at(-1))")==json.dumps({'appearance':{'region':'JP'}},separators=(',',':'))
  choose('Biography');assert p.locator('.ucBiographyTools button').count()==13;assert p.get_by_label('Bio formatting').input_value()=='legacy';assert p.locator('.ucDefContent .ucAFM u').inner_text()=='Original underline';shot('legacy-bio-editor');p.get_by_role('button',name='Cancel',exact=True).click()
  choose('Title');p.get_by_label('Search available titles').fill('None');p.locator('.ucDefChoices .ucDefOption').click();apply();assert p.locator('#titleBadge').is_hidden();close()
  assert p.locator('#identity').inner_text().find('Japan')>=0;assert p.locator('.profileBio u').inner_text()=='Original underline';assert p.evaluate('UC.self.profile.posts[0].pinned')==True
  p.evaluate("()=>{UC.self.profile.appearance.frame='Retired frame fixture';applyMember(UC.self)}");menu();choose('Avatar Decoration');assert 'retained' in p.locator('.uc-deco-status').inner_text();p.get_by_role('button',name='Cancel',exact=True).click();assert p.evaluate("UC.self.profile.appearance.frame")=='Retired frame fixture'
  # Genuine URL replacement only, current custom presentation and local profile data retained.
  close();p.evaluate("""()=>{UC.self.profile.appearance.profilePresentation={avatarSize:132,bannerHeight:180,bannerZoom:140,bannerX:40,bannerY:20,nameStyle:'Condensed',nameColor:'#FFB8A4'};UC.self.profile.appearance.profileSocials={Discord:'https://fixture.invalid/social'};applyMember(UC.self)}""")
  assert p.locator('#identity').get_attribute('data-name-style')=='Condensed';menu();choose('Banner');assert not p.locator('.ucDefContent input[type=range],.ucDefContent input[type=file]').count();p.get_by_label('Banner image URL').fill('javascript:alert(1)');assert p.locator('.ucDefApply').is_disabled();p.get_by_label('Banner image URL').fill('https://fixture.invalid/banner.svg?new=1');p.locator('.ucDefApply:enabled').wait_for();apply();assert p.evaluate('profileFixtureCalls.at(-1).appearance.banner')=='https://fixture.invalid/banner.svg?new=1';assert p.evaluate('UC.self.profile.appearance.profilePresentation.bannerZoom')==140;assert p.evaluate('UC.self.profile.appearance.profileSocials.Discord')=='https://fixture.invalid/social';assert p.locator('#identity .sky img').evaluate('e=>e.style.transform')=='scale(1.4)'
  choose('Biography');p.locator('.ucBiographySyntax summary').click();p.get_by_label('Bio formatting').select_option('afm');assert p.locator('.ucDefContent .ucAFM strong').inner_text()=='Original underline';p.once('dialog',lambda d:d.accept());p.get_by_role('button',name='Cancel',exact=True).click();assert p.locator('.profileBio u').inner_text()=='Original underline'
  choose('Biography');p.locator('.ucBiographySyntax summary').click();p.get_by_label('Bio formatting').select_option('afm');draft='~~~__Centered title__~~~\nimg47%(https://fixture.invalid/avatar.svg) img47%(https://fixture.invalid/avatar.svg)\nSecond line\n\n- Item\n  - Nested\n\n~!Hidden secret ![Hidden image](https://fixture.invalid/hidden.svg)!~';p.get_by_label('Public bio').fill(draft);assert p.locator('.ucDefContent .ucAFM strong').inner_text()=='Centered title';assert p.locator('.ucDefContent .ucAFM img.ucAFMImage').count()==2;shot('afm-editor');apply();close();assert p.evaluate('profileFixtureCalls.at(-1).bio')==p.evaluate('s=>ucAFM.encode(s,"afm")',draft);assert p.locator('.profileBio .ucAFM strong').inner_text()=='Centered title';assert p.locator('.profileBio .ucAFM ul ul li').inner_text()=='Nested';p.locator('#pScroll').evaluate('(e)=>e.scrollTop=0');shot('afm-profile-header');p.locator('.profileBio').scroll_into_view_if_needed();shot('afm-profile-bio')
  menu();choose('Biography');assert p.get_by_label('Bio formatting').input_value()=='afm';assert p.get_by_label('Public bio').input_value()==draft;p.wait_for_timeout(150);assert not any('fixture.invalid/hidden.svg' in u for u in external);p.get_by_role('button',name='Cancel',exact=True).click();close()
  assert p.locator('#profile').evaluate('e=>e.scrollWidth<=e.clientWidth+1');assert not err,err
  results.append({'viewport':device,'primary_tabs':True,'completionist_panels_preserved':True,'legacy_bio':True,'verified_server_badge':True,'actual_owned_titles_fixture':True,'legacy_decoration_catalogue':82,'verified_decoration_catalogue':382,'total_decoration_catalogue':464,'appearance_only_changes':True,'pin_retained_in_activity_only':True,'legacy_only_editor':True,'page_errors':err,'production_requests_made':False});c.close()
 b.close()
(OUT/'profile-main-results.json').write_text(json.dumps(results,indent=2));print(json.dumps(results));s.shutdown()
