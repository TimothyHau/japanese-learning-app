// Course content. Item ids are built from the Japanese text and saved with people's progress:
// add new entries freely, but changing the Japanese of an existing one resets progress on it.

const LINES = [
  { id: 'h', letter: 'H', name: 'Hiragana', color: '#c8281e', about: 'The first alphabet. Start here.' },
  { id: 'k', letter: 'K', name: 'Katakana', color: '#0a62a9', about: 'The second alphabet, for borrowed words.' },
  { id: 'w', letter: 'W', name: 'Words', color: '#8a3a8f', about: 'Everyday vocabulary by topic.' },
  { id: 'j', letter: 'J', name: 'Kanji', color: '#0b6b6b', about: 'The characters you will see most.' },
  { id: 's', letter: 'S', name: 'Sentences', color: '#a84a00', about: 'Grammar, one pattern at a time.' },
];

// Kana rows: [kana, romaji] pairs, hiragana. Katakana is derived from these.
const ROWS = {
  a: 'あa いi うu えe おo', k: 'かka きki くku けke こko', s: 'さsa しshi すsu せse そso',
  t: 'たta ちchi つtsu てte とto', n: 'なna にni ぬnu ねne のno', h: 'はha ひhi ふfu へhe ほho',
  m: 'まma みmi むmu めme もmo', y: 'やya ゆyu よyo', r: 'らra りri るru れre ろro', w: 'わwa をwo んn',
  g: 'がga ぎgi ぐgu げge ごgo', z: 'ざza じji ずzu ぜze ぞzo', d: 'だda ぢji づzu でde どdo',
  b: 'ばba びbi ぶbu べbe ぼbo', p: 'ぱpa ぴpi ぷpu ぺpe ぽpo',
  ky: 'きゃkya きゅkyu きょkyo', sh: 'しゃsha しゅshu しょsho', ch: 'ちゃcha ちゅchu ちょcho', ny: 'にゃnya にゅnyu にょnyo',
  hy: 'ひゃhya ひゅhyu ひょhyo', my: 'みゃmya みゅmyu みょmyo', ry: 'りゃrya りゅryu りょryo',
  gy: 'ぎゃgya ぎゅgyu ぎょgyo', j: 'じゃja じゅju じょjo', by: 'びゃbya びゅbyu びょbyo', py: 'ぴゃpya ぴゅpyu ぴょpyo',
};

const KANA_STATIONS = [
  ['あいうえお', 'The five vowels', 'a', 'Every Japanese sound ends in one of these vowels, apart from ん. Say them short and clean: ah, ee, oo, eh, oh.'],
  ['かきくけこ', 'The K row', 'k', 'The same five vowels with a k in front. Every row works this way.'],
  ['さしすせそ', 'The S row', 's', 'One surprise: there is no “si” sound, so this one is “shi”.'],
  ['たちつてと', 'The T row', 't', 'Two surprises: “chi” and “tsu”.'],
  ['なにぬねの', 'The N row', 'n', ''],
  ['はひふへほ', 'The H row', 'h', '“fu” is softer than an English f: blow gently with both lips. As a grammar particle は is said “wa” and へ is said “e”.'],
  ['まみむめも', 'The M row', 'm', ''],
  ['らりるれろ', 'The R row', 'r', 'The Japanese r is one light tap of the tongue, between an English r, l and d.'],
  ['やゆよ・わをん', 'Y, W and N', 'y w', 'を is said “o” and is only used as a grammar particle. ん is the only consonant that stands alone.'],
  ['が・ざ', 'Two dots: G and Z', 'g z', 'Two small dots make the sound voiced: k becomes g, and s becomes z.'],
  ['だ・ば・ぱ', 'D, B and P', 'd b p', 'Two dots turn t into d and h into b. A small circle turns h into p. ぢ and づ are rare and sound the same as じ and ず.'],
  ['きゃ・しゃ', 'Small ゃゅょ, part 1', 'ky sh ch ny', 'A small ゃ, ゅ or ょ blends into the sound before it. きや is two beats, “ki-ya”. きゃ is one beat, “kya”.'],
  ['ひゃ・みゃ', 'Small ゃゅょ, part 2', 'hy my ry', ''],
  ['ぎゃ・じゃ', 'Small ゃゅょ, part 3', 'gy j by py', ''],
];

const HINTS = {
  あ: 'An apple cut open, with the stem on top.', い: 'Two eels swimming side by side.', う: 'Someone bent double: “ooh, my back!”',
  え: 'An exerciser mid-stretch: “eh, one more.”', お: 'A golf green with the ball flying off to the right: “Oh!”',
  か: 'A karate kick snapping a stick: “kah!”', き: 'A key with two teeth.', く: 'The open beak of a cuckoo.', け: 'A keg, with its tap on the right.', こ: 'Two koi, one above the other.',
  さ: 'Like き with one bar fewer. A salsa dancer leaning back.', し: 'A fish hook. She is fishing.', す: 'A curly straw, sipping soup.', せ: 'A mouth with one tooth showing, all set to bite.', そ: 'A zigzag of thread: sew, sew.',
  た: 'Looks like the letters t and a.', ち: 'Like a 5, and it faces the opposite way from さ. Five cheeky kids.', つ: 'A tsunami wave curling over.', て: 'A capital T with a bent stem.', と: 'A toe with a thorn in it.',
  な: 'A knot being tied. “Nah, not done yet.”', に: 'A needle on the left, thread on the right.', ぬ: 'Noodles, with a loop at the end.', ね: 'A cat with a curled tail. Cat is ねこ, neko.', の: 'A “no entry” sign.',
  は: 'A capital H whose right side ends in a loop.', ひ: 'A wide grin: hee hee.', ふ: 'Mount Fuji with a puff of cloud on each side.', へ: 'A low hill. “Hey!” from the top.', ほ: 'は with one more bar on top. Ho ho!',
  ま: 'A mast with two sails and a loop of rope.', み: 'Looks like 21. “Me, at 21.”', む: 'A cow with its tail in the air: moo.', め: 'An eye, and め means eye. Like ぬ without the last loop.', も: 'A hook with two worms, to catch more fish.',
  や: 'A yak with one horn.', ゆ: 'A unique round fish, seen from the side.', よ: 'A yo-yo hanging from a finger.',
  ら: 'A rabbit sitting up.', り: 'Two reeds by a river.', る: 'A route that ends in a loop.', れ: 'A runner with one leg kicked out, ready to race.', ろ: 'The same road as る, but with no loop.',
  わ: 'Like ね without the loop at the end.', を: 'Someone stepping into cold water: “whoa!”', ん: 'Looks like a handwritten n.',
  シ: 'The short strokes stack up on the left and the long one sweeps up. Compare ツ.', ツ: 'The short strokes hang in a row from the top and the long one sweeps down. Compare シ.',
  ソ: 'One short stroke at the top, and the long one sweeps down. Compare ン.', ン: 'One short stroke at the left, and the long one sweeps up. Compare ソ.',
  ヲ: 'Very rare today. You only need to recognise it.',
};

// One example word per basic katakana.
const KATA_WORDS = 'アイス|ice cream イギリス|the UK ウイルス|virus エアコン|air conditioner オレンジ|orange カメラ|camera キーボード|keyboard クラス|class ケーキ|cake コーヒー|coffee サラダ|salad シャツ|shirt スポーツ|sport セーター|sweater ソース|sauce タクシー|taxi チーズ|cheese ツアー|tour テレビ|TV トイレ|toilet ナイフ|knife テニス|tennis カヌー|canoe ネクタイ|necktie ノート|notebook ハンバーガー|hamburger ヒーター|heater フランス|France ヘリコプター|helicopter ホテル|hotel マスク|mask ミルク|milk ゲーム|game メール|email メモ|memo タイヤ|tyre ユーモア|humour ヨーグルト|yogurt ラジオ|radio アメリカ|America ビル|building レストラン|restaurant ロボット|robot ワイン|wine'
  .match(/\S+\|.*?(?=\s[ァ-ヶー]+\||$)/g).map(x => x.split('|'));
const KATA_ORDER = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワ';

const READING_STATION = ['っ・ー', 'Small っ and long sounds', 'A small っ is a one-beat pause before the next consonant: きって is “ki(pause)te”. A doubled vowel is held for two beats, and it can change the meaning.',
  'きって|postage stamp|Small っ: stop for one beat before “te”.;ざっし|magazine|Small っ: hold your breath before “shi”.;ゆっくり|slowly|Small っ: pause before “ku”.;いっぱい|full, a lot|Small っ before “pa”.;おばさん|aunt|Short “ba”. Compare おばあさん.;おばあさん|grandmother|Long “baa”, held for two beats. Compare おばさん.;おおきい|big|Both the “oo” and the “ii” are long.'];

// name, English, "japanese|kana|meaning;…"
const WORD_STATIONS = [
  ['あいさつ', 'Greetings', 'おはようございます|おはようございます|good morning;こんにちは|こんにちは|hello, good afternoon;こんばんは|こんばんは|good evening;ありがとうございます|ありがとうございます|thank you;すみません|すみません|excuse me, sorry;はい|はい|yes;いいえ|いいえ|no;おねがいします|おねがいします|please;さようなら|さようなら|goodbye;おやすみなさい|おやすみなさい|good night'],
  ['かず', 'Numbers one to ten', '一|いち|one;二|に|two;三|さん|three;四|よん|four;五|ご|five;六|ろく|six;七|なな|seven;八|はち|eight;九|きゅう|nine;十|じゅう|ten'],
  ['ひと', 'People', '私|わたし|I, me;人|ひと|person;友達|ともだち|friend;先生|せんせい|teacher;学生|がくせい|student;お母さん|おかあさん|mother;お父さん|おとうさん|father;子供|こども|child;男の人|おとこのひと|man;女の人|おんなのひと|woman'],
  ['たべもの', 'Food', 'ご飯|ごはん|cooked rice, meal;パン|パン|bread;肉|にく|meat;魚|さかな|fish;野菜|やさい|vegetables;果物|くだもの|fruit;卵|たまご|egg;りんご|りんご|apple;ラーメン|ラーメン|ramen;寿司|すし|sushi'],
  ['のみもの', 'Drinks and eating out', '水|みず|water;お茶|おちゃ|green tea;コーヒー|コーヒー|coffee;牛乳|ぎゅうにゅう|milk;お酒|おさけ|alcohol, sake;メニュー|メニュー|menu;お会計|おかいけい|the bill;箸|はし|chopsticks;レストラン|レストラン|restaurant;おいしい|おいしい|delicious'],
  ['ばしょ', 'Places in town', '駅|えき|station;家|いえ|house, home;学校|がっこう|school;店|みせ|shop;病院|びょういん|hospital;銀行|ぎんこう|bank;ホテル|ホテル|hotel;トイレ|トイレ|toilet;公園|こうえん|park;コンビニ|コンビニ|convenience store'],
  ['りょこう', 'Getting around', '電車|でんしゃ|train;バス|バス|bus;車|くるま|car;飛行機|ひこうき|aeroplane;自転車|じてんしゃ|bicycle;切符|きっぷ|ticket;空港|くうこう|airport;地図|ちず|map;右|みぎ|right (direction);左|ひだり|left (direction)'],
  ['じかん', 'Time', '今|いま|now;今日|きょう|today;明日|あした|tomorrow;昨日|きのう|yesterday;毎日|まいにち|every day;朝|あさ|morning;昼|ひる|midday;夜|よる|night;時間|じかん|time;週末|しゅうまつ|weekend'],
  ['ようび', 'Days of the week', '月曜日|げつようび|Monday;火曜日|かようび|Tuesday;水曜日|すいようび|Wednesday;木曜日|もくようび|Thursday;金曜日|きんようび|Friday;土曜日|どようび|Saturday;日曜日|にちようび|Sunday'],
  ['どうし', 'Everyday verbs', '食べます|たべます|to eat;飲みます|のみます|to drink;行きます|いきます|to go;来ます|きます|to come;見ます|みます|to see, watch;聞きます|ききます|to listen, ask;読みます|よみます|to read;書きます|かきます|to write;話します|はなします|to speak;買います|かいます|to buy'],
  ['けいようし', 'Describing things', '大きい|おおきい|big;小さい|ちいさい|small;新しい|あたらしい|new;古い|ふるい|old (of things);高い|たかい|expensive, tall;安い|やすい|cheap;暑い|あつい|hot (weather);寒い|さむい|cold (weather);いい|いい|good;楽しい|たのしい|fun'],
  ['かいもの', 'Shopping', '円|えん|yen;お金|おかね|money;いくら|いくら|how much;服|ふく|clothes;靴|くつ|shoes;本|ほん|book;電話|でんわ|telephone;傘|かさ|umbrella;財布|さいふ|wallet;カード|カード|card'],
  ['しつもん', 'Asking and pointing', '何|なに|what;誰|だれ|who;どこ|どこ|where;いつ|いつ|when;どうして|どうして|why;どれ|どれ|which one;これ|これ|this one;それ|それ|that one, near you;あれ|あれ|that one, over there;ここ|ここ|here'],
  ['しぜん', 'Weather and nature', '天気|てんき|weather;雨|あめ|rain;雪|ゆき|snow;山|やま|mountain;海|うみ|sea;川|かわ|river;空|そら|sky;花|はな|flower;犬|いぬ|dog;猫|ねこ|cat'],
  ['かぞく', 'Family', '家族|かぞく|family;両親|りょうしん|parents;兄|あに|older brother;姉|あね|older sister;弟|おとうと|younger brother;妹|いもうと|younger sister;おじいさん|おじいさん|grandfather;夫|おっと|husband;妻|つま|wife;赤ちゃん|あかちゃん|baby'],
  ['いろ', 'Colours', '色|いろ|colour;赤い|あかい|red;青い|あおい|blue;白い|しろい|white;黒い|くろい|black;黄色い|きいろい|yellow;緑|みどり|green;茶色|ちゃいろ|brown;灰色|はいいろ|grey;ピンク|ピンク|pink'],
  ['からだ', 'Body and health', '頭|あたま|head;顔|かお|face;耳|みみ|ear;鼻|はな|nose;お腹|おなか|stomach;薬|くすり|medicine;熱|ねつ|fever;風邪|かぜ|a cold;痛い|いたい|painful, sore;元気|げんき|healthy, well'],
  ['うち', 'Around the house', '部屋|へや|room;ドア|ドア|door;窓|まど|window;机|つくえ|desk;椅子|いす|chair;ベッド|ベッド|bed;台所|だいどころ|kitchen;お風呂|おふろ|bath;冷蔵庫|れいぞうこ|fridge;鍵|かぎ|key'],
  ['せいかつ', 'Daily routine', '起きます|おきます|to get up;寝ます|ねます|to sleep;働きます|はたらきます|to work;勉強します|べんきょうします|to study;休みます|やすみます|to rest;洗います|あらいます|to wash;作ります|つくります|to make;掃除します|そうじします|to clean;出かけます|でかけます|to go out;帰ります|かえります|to go home'],
  ['うごき', 'More verbs', '待ちます|まちます|to wait;会います|あいます|to meet;使います|つかいます|to use;乗ります|のります|to ride, get on;歩きます|あるきます|to walk;開けます|あけます|to open;閉めます|しめます|to close;教えます|おしえます|to teach, tell;忘れます|わすれます|to forget;分かります|わかります|to understand'],
  ['きせつ', 'Seasons and dates', '春|はる|spring;夏|なつ|summer;秋|あき|autumn;冬|ふゆ|winter;先週|せんしゅう|last week;来週|らいしゅう|next week;去年|きょねん|last year;来年|らいねん|next year;午前|ごぜん|a.m.;午後|ごご|p.m., afternoon'],
  ['あじ', 'Meals and flavours', '朝ご飯|あさごはん|breakfast;昼ご飯|ひるごはん|lunch;晩ご飯|ばんごはん|dinner;鶏肉|とりにく|chicken;うどん|うどん|udon noodles;天ぷら|てんぷら|tempura;塩|しお|salt;砂糖|さとう|sugar;甘い|あまい|sweet;辛い|からい|spicy'],
  ['みち', 'Finding your way', '道|みち|road, way;橋|はし|bridge;信号|しんごう|traffic light;交番|こうばん|police box;地下鉄|ちかてつ|subway;新幹線|しんかんせん|bullet train;バス停|バスてい|bus stop;近い|ちかい|near;遠い|とおい|far;まっすぐ|まっすぐ|straight ahead'],
  ['たび', 'On holiday', '旅行|りょこう|trip, travel;予約|よやく|reservation;荷物|にもつ|luggage;パスポート|パスポート|passport;旅館|りょかん|traditional inn;温泉|おんせん|hot spring;神社|じんじゃ|shrine;お寺|おてら|temple;お城|おしろ|castle;お土産|おみやげ|souvenir'],
  ['しごと', 'Work and study', '仕事|しごと|work, job;会社|かいしゃ|company;会議|かいぎ|meeting;教室|きょうしつ|classroom;宿題|しゅくだい|homework;試験|しけん|exam;質問|しつもん|question;紙|かみ|paper;鉛筆|えんぴつ|pencil;英語|えいご|English language'],
  ['メディア', 'Screens and media', 'パソコン|パソコン|computer;スマホ|スマホ|smartphone;インターネット|インターネット|internet;ニュース|ニュース|news;新聞|しんぶん|newspaper;写真|しゃしん|photo;映画|えいが|film;音楽|おんがく|music;電気|でんき|electricity, light;時計|とけい|clock, watch'],
  ['しゅみ', 'Hobbies', '趣味|しゅみ|hobby;料理|りょうり|cooking;散歩|さんぽ|a walk;野球|やきゅう|baseball;サッカー|サッカー|football, soccer;歌|うた|song;漫画|まんが|manga;アニメ|アニメ|anime;泳ぎます|およぎます|to swim;走ります|はしります|to run'],
  ['きもち', 'Feelings', '嬉しい|うれしい|happy, glad;悲しい|かなしい|sad;怖い|こわい|scary, afraid;眠い|ねむい|sleepy;忙しい|いそがしい|busy;面白い|おもしろい|interesting, funny;疲れました|つかれました|I’m tired;好き|すき|liked, favourite;嫌い|きらい|disliked, hated;大丈夫|だいじょうぶ|all right, OK'],
  ['ようす', 'More describing', '長い|ながい|long;短い|みじかい|short (length);重い|おもい|heavy;軽い|かるい|light (weight);速い|はやい|fast;遅い|おそい|slow, late;熱い|あつい|hot (to touch);冷たい|つめたい|cold (to touch);難しい|むずかしい|difficult;きれい|きれい|beautiful, clean'],
  ['まち', 'Around town', '町|まち|town;郵便局|ゆうびんきょく|post office;図書館|としょかん|library;美術館|びじゅつかん|art museum;動物園|どうぶつえん|zoo;本屋|ほんや|bookshop;スーパー|スーパー|supermarket;薬局|やっきょく|pharmacy;喫茶店|きっさてん|café;警察|けいさつ|police'],
  ['いきもの', 'Animals and the wild', '動物|どうぶつ|animal;鳥|とり|bird;馬|うま|horse;牛|うし|cow;豚|ぶた|pig;虫|むし|insect;森|もり|forest;島|しま|island;星|ほし|star;風|かぜ|wind'],
  ['ふく', 'Clothes', '帽子|ぼうし|hat;眼鏡|めがね|glasses;上着|うわぎ|jacket;ズボン|ズボン|trousers;スカート|スカート|skirt;コート|コート|coat;靴下|くつした|socks;手袋|てぶくろ|gloves;鞄|かばん|bag;着物|きもの|kimono'],
  ['ことば', 'Handy little words', 'とても|とても|very;たくさん|たくさん|a lot, many;少し|すこし|a little;いつも|いつも|always;時々|ときどき|sometimes;もう|もう|already;まだ|まだ|still, not yet;また|また|again;一緒に|いっしょに|together;多分|たぶん|probably, maybe'],
];
// Kanji with several readings: when the device voice stands in for a missing recording, give it the kana.
const SAY_KANA = '一 二 三 四 五 六 七 八 九 十 私 人 家 明日 何 空 月 風 紙 町 道'.split(' ');

// "kanji|reading|meaning|example|example kana|example meaning;…"
const KANJI_STATIONS = [
  ['すうじ', 'Numbers one to eight', '一|いち|one|一つ|ひとつ|one thing;二|に|two|二人|ふたり|two people;三|さん|three|三つ|みっつ|three things;四|よん|four|四月|しがつ|April;五|ご|five|五円|ごえん|five yen;六|ろく|six|六月|ろくがつ|June;七|なな|seven|七月|しちがつ|July;八|はち|eight|八百|はっぴゃく|eight hundred'],
  ['おかね', 'Big numbers, money and time', '九|きゅう|nine|九時|くじ|nine o’clock;十|じゅう|ten|十円|じゅうえん|ten yen;百|ひゃく|hundred|三百|さんびゃく|three hundred;千|せん|thousand|三千|さんぜん|three thousand;万|まん|ten thousand|一万円|いちまんえん|10,000 yen;円|えん|yen|百円|ひゃくえん|100 yen;時|じ|hour, o’clock|時間|じかん|time;半|はん|half|半分|はんぶん|half of something'],
  ['ようび', 'Weekday characters', '日|ひ|sun, day|日曜日|にちようび|Sunday;月|つき|moon, month|月曜日|げつようび|Monday;火|ひ|fire|火曜日|かようび|Tuesday;水|みず|water|水曜日|すいようび|Wednesday;木|き|tree|木曜日|もくようび|Thursday;金|かね|money, gold|金曜日|きんようび|Friday;土|つち|soil, earth|土曜日|どようび|Saturday;今|いま|now|今月|こんげつ|this month'],
  ['からだ', 'People and body', '人|ひと|person|日本人|にほんじん|Japanese person;男|おとこ|man, male|男の子|おとこのこ|boy;女|おんな|woman, female|女の子|おんなのこ|girl;子|こ|child|子供|こども|child;口|くち|mouth, opening|入口|いりぐち|entrance;目|め|eye|目薬|めぐすり|eye drops;手|て|hand|手紙|てがみ|letter;足|あし|foot, leg|足音|あしおと|footsteps'],
  ['しぜん', 'Land and travel', '山|やま|mountain|火山|かざん|volcano;川|かわ|river|小川|おがわ|stream;田|た|rice field|田中|たなか|Tanaka (a surname);雨|あめ|rain|大雨|おおあめ|heavy rain;花|はな|flower|花火|はなび|fireworks;車|くるま|car|電車|でんしゃ|train;駅|えき|station|駅前|えきまえ|in front of the station;国|くに|country|外国|がいこく|foreign country'],
  ['かんばん', 'Characters on signs', '上|うえ|above, up|上着|うわぎ|jacket;下|した|below, down|地下鉄|ちかてつ|subway;中|なか|inside, middle|中国|ちゅうごく|China;大|だい|big|大学|だいがく|university;小|しょう|small|小学校|しょうがっこう|primary school;出|しゅつ|go out|出口|でぐち|exit;入|にゅう|go in|入学|にゅうがく|starting school;本|ほん|book, origin|日本語|にほんご|Japanese language'],
  ['ほうがく', 'Directions and study', '左|ひだり|left|左手|ひだりて|left hand;右|みぎ|right|右手|みぎて|right hand;東|ひがし|east|東京|とうきょう|Tokyo;西|にし|west|西口|にしぐち|west exit;南|みなみ|south|南口|みなみぐち|south exit;北|きた|north|北海道|ほっかいどう|Hokkaido;先|さき|ahead, before|先生|せんせい|teacher;学|がく|study|学生|がくせい|student'],
];

// Tokens are separated by spaces, "kanji|kana". A leading * gives the first tile away, where word order is flexible.
const SENTENCE_STATIONS = [
  ['です', 'A is B', 'AはBです means “A is B”. は (said “wa”) marks what you are talking about, and です ends the sentence politely. For “is not”, change です to じゃないです.', `
私|わたし は 学生|がくせい です = I am a student.
これ は 水|みず です = This is water.
田中|たなか さん は 先生|せんせい です = Tanaka is a teacher.
今日|きょう は 月曜日|げつようび です = Today is Monday.
私|わたし は 学生|がくせい じゃないです = I am not a student.`],
  ['ですか', 'Asking questions', 'Add か to the end of a sentence to make it a question. The word order stays the same, and the question word sits where the answer would go.', `
これ は 何|なん です か = What is this?
トイレ は どこ です か = Where is the toilet?
駅|えき は どこ です か = Where is the station?
これ は いくら です か = How much is this?
学生|がくせい です か = Are you a student?`],
  ['ください', 'Ordering and asking for things', 'Thing + を + ください means “please give me…”. を (said “o”) marks the thing you want. おねがいします is a little softer. A quantity goes after を.', `
水|みず を ください = Water, please.
これ を ください = This one, please.
メニュー を おねがいします = The menu, please.
お会計|おかいけい を おねがいします = The bill, please.
コーヒー を 二つ|ふたつ ください = Two coffees, please.`],
  ['をたべます', 'Doing things', 'The verb goes last. を marks the thing the action is done to. The ます form covers both “I eat” and “I will eat”. “I” is usually left out.', `
パン を 食べます|たべます = I eat bread.
お茶|おちゃ を 飲みます|のみます = I drink tea.
*毎日|まいにち 本|ほん を 読みます|よみます = I read books every day.
テレビ を 見ます|みます = I watch TV.
何|なに を 買います|かいます か = What will you buy?`],
  ['にいきます', 'Going places', 'に marks a destination or a clock time. で marks the place where something happens, or the means you use, such as a train.', `
駅|えき に 行きます|いきます = I am going to the station.
*明日|あした 学校|がっこう に 行きます|いきます = I will go to school tomorrow.
電車|でんしゃ で 行きます|いきます = I will go by train.
レストラン で 食べます|たべます = I will eat at a restaurant.
七時|しちじ に 来ます|きます = I will come at seven.`],
  ['あります', 'There is, I have', 'あります is for things and います is for people and animals. Both take が. The place comes first, with に. For “there is not”, say ありません or いません.', `
コンビニ が あります = There is a convenience store.
猫|ねこ が います = There is a cat.
お金|おかね が ありません = I have no money.
*ここ に 傘|かさ が あります = There is an umbrella here.
*公園|こうえん に 犬|いぬ が います = There is a dog in the park.`],
  ['ました', 'Past and negative', 'Change the ending of the verb: ます (do), ません (do not), ました (did), ませんでした (did not). と means “with” a person.', `
*昨日|きのう 寿司|すし を 食べました|たべました = I ate sushi yesterday.
肉|にく を 食べません|たべません = I do not eat meat.
映画|えいが を 見ました|みました = I watched a film.
本|ほん を 買いませんでした|かいませんでした = I did not buy the book.
友達|ともだち と 話しました|はなしました = I talked with a friend.`],
  ['たかいです', 'Describing things', 'An adjective ending in い can go straight before a noun, or before です. The adjective itself changes: たかい (expensive), たかくない (not expensive), たかかった (was expensive). ね asks for agreement.', `
この 本|ほん は 高い|たかい です = This book is expensive.
今日|きょう は 寒い|さむい です ね = It is cold today, isn’t it?
新しい|あたらしい 車|くるま を 買いました|かいました = I bought a new car.
ラーメン は おいしかった です = The ramen was delicious.
この 靴|くつ は 高くない|たかくない です = These shoes are not expensive.`],
  ['いきたい', 'Wants and likes', 'Swap ます for たいです to say you want to do something: いきます becomes いきたいです. For things you like, use が 好きです.', `
日本|にほん に 行きたい|いきたい です = I want to go to Japan.
水|みず を 飲みたい|のみたい です = I want to drink water.
犬|いぬ が 好き|すき です = I like dogs.
日本語|にほんご が 好き|すき です = I like Japanese.
何|なに を 食べたい|たべたい です か = What do you want to eat?`],
  ['てください', 'Asking for help', 'The て form of a verb + ください asks someone to do something. The て form + もいいですか asks “may I…?”. These will get you out of most difficult moments.', `
ゆっくり 話して|はなして ください = Please speak slowly.
ちょっと 待って|まって ください = Please wait a moment.
もう 一度|いちど おねがいします = One more time, please.
英語|えいご が 話せます|はなせます か = Can you speak English?
日本語|にほんご が 少し|すこし わかります = I understand a little Japanese.
写真|しゃしん を 撮って|とって も いい です か = May I take a photo?`],
];

// Speaking practice: other ways a speech recogniser may write a sound, "kana:spelling spelling …".
// It often picks a different word that sounds the same (橋 for はし), and that is still said correctly.
const HEARD = `
いち:1 位置 市|に:2 二|さん:3 産|よん:4|し:4 四|よ:4 四|ご:5|ろく:6 録|なな:7|しち:7 七|はち:8 鉢 蜂|きゅう:9 急 球 級|く:9 九|じゅう:10 銃 重|ひゃく:100|せん:1000 線
まん:万|いちまん:10000 1万|さんびゃく:300 三百|さんぜん:3000 三千|はっぴゃく:800 八百|ひとつ:1つ 一つ|ふたつ:2つ 二つ|みっつ:3つ 三つ|ひとり:1人 一人|ふたり:2人 二人|にん:人|じん:人
がつ:月|げつ:月|にち:日|じ:時 字|いちど:1度 一度|くじ:籤|ごえん:ご縁|えん:園 縁
おねがいします:お願いします|おはようございます:お早うございます|ありがとうございます:有難うございます 有り難うございます|すみません:済みません 住みません|おやすみなさい:お休みなさい|こんにちは:今日は|こんばんは:今晩は|はい:杯 灰 肺
わたし:渡し 私|ともだち:友だち|せんせい:宣誓|こども:子ども|おかあさん:母さん お母さん|ごはん:御飯|さかな:肴|たまご:玉子|りんご:林檎|すし:鮨|コーヒー:珈琲|はし:橋 端|おいしい:美味しい|おいしかった:美味しかった
えき:液 益|みせ:見せ|こうえん:講演 公演 後援|びよういん:美容院|いま:居間|きょう:京 強|あす:明日|きのう:機能|あさ:麻|よる:寄る|しゅうまつ:終末
いきます:生きます|きます:着ます|みます:観ます 診ます|ききます:聴きます 効きます|かきます:描きます|はなします:離します 放します|かいます:飼います|のみます:呑みます|みました:観ました|かいました:飼いました|はなしました:離しました|はなして:離して 放して
たかい:他界|やすい:易い|あつい:熱い 厚い|いい:良い 言い 好い|よい:良い|いくら:幾ら|ふく:福 拭く 吹く 副|かさ:笠|なん:何|なに:何|どこ:何処|なんじ:何時|ここ:個々|てんき:転機|あめ:飴|ゆき:行き|かわ:皮 革 河|はな:鼻 華
きって:切って|きて:来て 着て|いっぱい:一杯|おばさん:叔母さん 伯母さん|おばあさん:お婆さん お祖母さん|いりぐち:入り口|でぐち:出口|うわき:浮気|テレビ:TV|クラス:暮らす
ください:下さい|わかります:分かります 判ります|ちょっと:一寸|います:居ます|あります:有ります|ありません:有りません|とって:取って 撮って|にっぽん:日本|いきたい:生きたい
かぜ:風 風邪|はる:張る 貼る|あき:空き 飽き|とり:取り 採り|ほし:干し 欲し|みち:未知|かみ:髪 神|しお:潮|いろ:居ろ|かぎ:カギ|いす:イス|うし:丑|まち:街 待ち|いたい:遺体 居たい|おもい:思い 想い|はやい:早い|きれい:綺麗 奇麗|すき:隙|きらい:機雷|また:又 股|まだ:未だ|こうばん:降板|おしろ:お白|でんき:伝記 電器 電機|しけん:私見|かいぎ:懐疑|おなか:お中 御中|ぶた:豚|くろい:黒い
おきます:置きます|あいます:合います 遭います|あけます:空けます 明けます|しめます:締めます 占めます|つくります:創ります 造ります|かえります:返ります|のります:載ります|つかれました:憑かれました|よやく:予約|まんが:マンガ|さとう:佐藤 左党|あさごはん:朝ごはん 朝御飯|ひるごはん:昼ごはん 昼御飯|ばんごはん:晩ごはん 晩御飯|てんぷら:天麩羅|おじいさん:お爺さん お祖父さん|いっしょに:一緒に|ときどき:時時|たぶん:多分|うわぎ:上着|おてら:お寺|でかけます:出掛けます|えいが:映画|おっと:良人`;

// Characters people mix up: offered as wrong answers first.
const LOOKALIKES = ['ぬめ', 'ねれわ', 'さちき', 'るろ', 'はほ', 'りい', 'あお', 'まも', 'シツソン', 'クタケ', 'ウワフ', 'コユヨ', 'アマ', 'ナメ', 'チテ', 'ルレ', '日目', '人入', '大小', '土上', '木本', '左右', '千十', '子学', '六大'];
