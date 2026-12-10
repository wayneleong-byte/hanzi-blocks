// 漢字積木 — 部件與字形資料庫
// 依據：黃沛榮（2003）《漢字教學的理論與實踐》，樂學書局，頁 102–112。
// 部件表照錄原文 88 個；「衤」為補訂（原文列「礻」，惟「裡」左旁實為衣字旁）。

export const SOURCE = {
  author: '黃沛榮',
  year: 2003,
  title: '漢字教學的理論與實踐',
  publisher: '樂學書局',
  pages: '102–112',
  bookKeys: 42,
  bookParts: 88,
  bookStandalone: 65,
  bookCombined: 507,
  bookTotal: 614,
};

// 部件：字|讀音|部件名稱|可否獨立成字|補訂
const PART_ROWS = `
女|nǚ|女字旁|1
生|shēng|生字|1
夕|xī|夕字|1
口|kǒu|口字|1
穴|xué|穴寶蓋|1
工|gōng|工字|1
气|qì|气字頭|0
米|mǐ|米字|1
言|yán|言字|1
辶|chuò|走之底|0
礻|shì|示字旁|0
里|lǐ|里字|1
忄|xīn|豎心旁|0
合|hé|合字|1
子|zǐ|子字|1
戶|hù|戶字|1
方|fāng|方字|1
尸|shī|尸字頭|1
至|zhì|至字|1
亻|rén|單人旁|0
立|lì|立字|1
罒|wǎng|网字頭|0
直|zhí|直字|1
父|fù|父字|1
斤|jīn|斤字|1
豆|dòu|豆字|1
頁|yè|頁字|1
車|chē|車字|1
欠|qiàn|欠字|1
石|shí|石字|1
更|gèng|更字|1
者|zhě|者字|1
灬|huǒ|四點底|0
食|shí|食字|1
反|fǎn|反字|1
大|dà|大字|1
隹|zhuī|隹字|0
田|tián|田字|1
甬|yǒng|甬字|0
力|lì|力字|1
日|rì|日字|1
士|shì|士字|1
寸|cùn|寸字|1
尚|shàng|尚字|1
巾|jīn|巾字|1
氵|shuǐ|三點水|0
𠂉|rén|人字頭|0
母|mǔ|母字|1
魚|yú|魚字|1
羊|yáng|羊字|1
金|jīn|金字|1
十|shí|十字|1
糸|mì|糸字|0
白|bái|白字|1
水|shuǐ|水字|1
厶|sī|私字邊|0
月|yuè|月字|1
匕|bǐ|匕字|1
句|jù|句字|1
禾|hé|禾字|1
乂|yì|乂字|0
𠂇|zuǒ|左字頭|0
可|kě|可字|1
王|wáng|王字|1
木|mù|木字|1
目|mù|目字|1
心|xīn|心字|1
竹|zhú|竹字頭|1
廾|gǒng|廾字底|0
舟|zhōu|舟字|1
几|jī|几字|1
又|yòu|又字|1
皿|mǐn|皿字底|1
臣|chén|臣字|1
土|tǔ|土字|1
弓|gōng|弓字|1
虫|chóng|虫字|1
八|bā|八字|1
刀|dāo|刀字|1
貝|bèi|貝字|1
囗|wéi|國字框|0
彔|lù|彔字|0
艹|cǎo|草花頭|0
世|shì|世字|1
扌|shǒu|提手旁|0
一|yī|一字|1
龰|zǒu|走字底|0
阝|fù|左耳旁|0
衤|yī|衣字旁|0|1
`.trim();

// 關鍵字：字|結構|拼音|釋義|詞語|粵拼
const KEY_ROWS = `
姓|lr(女,生)|xìng|姓氏|姓名,百姓|sing3
名|tb(夕,口)|míng|名字|名字,名勝|ming4
空|tb(穴,工)|kōng|天空;空無|天空,空氣|hung1
氣|str(气,米)|qì|氣息|空氣,天氣|hei3
這|sbl(辶,言)|zhè|這個|這裡,這些|ze5
裡|lr(衤,里)|lǐ|內部|這裡,心裡|lei5
恰|lr(忄,合)|qià|剛好|恰好,恰巧|hap1
好|lr(女,子)|hǎo|良好|好人,你好|hou2
房|stl(戶,方)|fáng|房間|房屋,房子|fong4
屋|stl(尸,至)|wū|屋子|房屋,屋頂|uk1
位|lr(亻,立)|wèi|位置|位置,座位|wai6
置|tb(罒,直)|zhì|擺放|位置,放置|zi3
斧|tb(父,斤)|fǔ|斧頭|斧頭,斧子|fu2
頭|lr(豆,頁)|tóu|頭部|頭部,斧頭|tau4
軟|lr(車,欠)|ruǎn|不硬|軟硬,柔軟|jyun5
硬|lr(石,更)|yìng|堅硬|軟硬,硬幣|ngaang6
煮|tb(者,灬)|zhǔ|烹煮|煮飯,煮食|zyu2
飯|lr(食,反)|fàn|米飯|煮飯,飯盒|faan6
奮|tmb(大,隹,田)|fèn|振作|奮勇,興奮|fan5
勇|tb(甬,力)|yǒng|勇敢|奮勇,勇敢|jung5
時|lr(日,tb(士,寸))|shí|時間|時常,小時|si4
常|tb(尚,巾)|cháng|經常|時常,正常|soeng4
海|lr(氵,tb(𠂉,母))|hǎi|大海|海鮮,海洋|hoi2
鮮|lr(魚,羊)|xiān|新鮮|海鮮,新鮮|sin1
針|lr(金,十)|zhēn|縫衣針|針線,時針|zam1
線|lr(糸,tb(白,水))|xiàn|線條|針線,線條|sin3
能|cols(厶,匕,月,匕)|néng|能夠|能夠,能力|nang4
夠|lr(句,tb(夕,夕))|gòu|足夠|能夠,足夠|gau3
稀|lr(禾,tmb(乂,𠂇,巾))|xī|少見|稀奇,稀少|hei1
奇|tb(大,可)|qí|特別|稀奇,奇怪|kei4
理|lr(王,里)|lǐ|道理|理想,道理|lei5
想|tb(lr(木,目),心)|xiǎng|思考|理想,想念|soeng2
算|tmb(竹,目,廾)|suàn|計算|算盤,計算|syun3
盤|tb(lr(舟,tb(几,又)),皿)|pán|盤子|算盤,盤子|pun4
堅|tb(lr(臣,又),土)|jiān|堅定|堅強,堅持|gin1
強|l_tb(弓,厶,虫)|qiáng|有力|堅強,強大|koeng4
貧|tb(tb(八,刀),貝)|pín|窮困|貧困,貧窮|pan4
困|full(囗,木)|kùn|包圍|貧困,困難|kwan3
綠|lr(糸,彔)|lǜ|綠色|綠葉,綠色|luk6
葉|tmb(艹,世,木)|yè|葉子|綠葉,樹葉|jip6
提|lr(扌,tmb(日,一,龰))|tí|提起|提防,提起|tai4
防|lr(阝,方)|fáng|防備|提防,防守|fong4
`.trim();

// 組合字：字|結構|拼音|釋義|詞語
const COMBO_ROWS = `
林|lr(木,木)|lín|樹木成群|樹林,森林
森|tb(木,lr(木,木))|sēn|樹木茂密|森林,森嚴
村|lr(木,寸)|cūn|鄉下聚居地|鄉村,農村
杜|lr(木,土)|dù|杜樹;姓氏|杜絕,杜鵑
杏|tb(木,口)|xìng|杏樹果實|杏仁,銀杏
呆|tb(口,木)|dāi|發愣|發呆,呆板
相|lr(木,目)|xiāng|互相|相信,互相
查|tb(木,tb(日,一))|chá|翻查|檢查,查字典
果|tb(田,木)|guǒ|果實|水果,結果
東|nest(木,日)|dōng|東方|東面,東西
束|nest(木,口)|shù|綑綁|束縛,結束
李|tb(木,子)|lǐ|李子;姓氏|李子,行李
本|tb(木,一)|běn|根本|書本,本來
末|tb(一,木)|mò|末端|末尾,周末
休|lr(亻,木)|xiū|休息|休息,休假
析|lr(木,斤)|xī|分開|分析,解析
板|lr(木,反)|bǎn|木板|木板,黑板
松|lr(木,tb(八,厶))|sōng|松樹|松樹,松鼠
柏|lr(木,白)|bǎi|柏樹|柏樹,柏林
桂|lr(木,tb(土,土))|guì|桂花|桂花,桂圓
桔|lr(木,tb(士,口))|jú|桔子|桔子,桔梗
枯|lr(木,tb(十,口))|kū|乾枯|枯葉,乾枯
枝|lr(木,tb(十,又))|zhī|樹枝|樹枝,一枝筆
棚|lcr(木,月,月)|péng|棚架|棚架,涼棚
棉|lr(木,tb(白,巾))|mián|棉花|棉花,棉被
桶|lr(木,甬)|tǒng|水桶|水桶,木桶
棵|lr(木,tb(田,木))|kē|量詞|一棵樹,幾棵
朵|tb(几,木)|duǒ|花朵|花朵,一朵花
集|tb(隹,木)|jí|集合|集合,集體
杆|lr(木,tb(一,十))|gān|杆子|旗杆,欄杆
椅|lr(木,tb(大,可))|yǐ|椅子|椅子,輪椅
泪|lr(氵,目)|lèi|眼淚|眼淚,淚水
盼|lr(目,tb(八,刀))|pàn|盼望|盼望,期盼
睏|lr(目,full(囗,木))|kùn|想睡|睏覺,疲倦
早|tb(日,十)|zǎo|早晨|早上,早晨
昌|tb(日,日)|chāng|興盛|昌盛,昌明
晶|tb(日,lr(日,日))|jīng|光亮|水晶,晶瑩
明|lr(日,月)|míng|明亮|明白,光明
旦|tb(日,一)|dàn|天亮|元旦,旦夕
星|tb(日,生)|xīng|星星|星星,星期
音|tb(立,日)|yīn|聲音|聲音,音樂
章|tb(立,tb(日,十))|zhāng|章節|章節,文章
童|tb(立,里)|tóng|兒童|兒童,童話
意|tb(tb(立,日),心)|yì|意思|意思,注意
暗|lr(日,tb(立,日))|àn|黑暗|黑暗,暗號
唱|lr(口,tb(日,日))|chàng|唱歌|唱歌,合唱
暑|tb(日,者)|shǔ|炎熱|暑假,避暑
著|tb(艹,者)|zhù|著名|著名,著作
諸|lr(言,者)|zhū|眾多|諸位,諸如
堵|lr(土,者)|dǔ|堵塞|堵塞,圍堵
署|tb(罒,者)|shǔ|署名|署名,部署
薯|tb(艹,tb(罒,者))|shǔ|薯類|馬鈴薯,番薯
旱|tb(日,tb(一,十))|hàn|乾旱|乾旱,旱災
朋|lr(月,月)|péng|朋友|朋友,朋輩
肚|lr(月,土)|dù|腹部|肚子,肚皮
肪|lr(月,方)|fáng|脂肪|脂肪,脂肪酸
古|tb(十,口)|gǔ|古代|古代,古老
吉|tb(士,口)|jí|吉利|吉祥,吉日
吐|lr(口,土)|tǔ|吐出|吐氣,嘔吐
叭|lr(口,八)|bā|喇叭|喇叭,叭叭
只|tb(口,八)|zhǐ|只有|只有,只是
另|tb(口,力)|lìng|另外|另外,另類
加|lr(力,口)|jiā|增加|加法,參加
叻|lr(口,力)|lè|聰明(粵語)|叻仔,好叻
叨|lr(口,刀)|dāo|叨念|嘮叨,叨唸
召|tb(刀,口)|zhào|召集|召集,號召
呵|lr(口,可)|hē|呵氣|呵護,笑呵呵
哥|tb(可,可)|gē|哥哥|哥哥,大哥
味|lr(口,tb(一,木))|wèi|味道|味道,氣味
咽|lr(口,full(囗,大))|yàn|吞嚥|吞嚥,咽喉
哇|lr(口,tb(土,土))|wā|哇叫|哇哇,哇啦
哈|lr(口,合)|hā|哈氣|哈哈,哈欠
員|tb(口,貝)|yuán|人員|員工,隊員
損|lr(扌,tb(口,貝))|sǔn|損壞|損壞,損失
哩|lr(口,里)|lǐ|英里|英里,哩數
埋|lr(土,里)|mái|埋藏|埋藏,埋伏
鯉|lr(魚,里)|lǐ|鯉魚|鯉魚,錦鯉
咖|lr(口,lr(力,口))|kā|咖啡|咖啡,咖喱
品|tb(口,lr(口,口))|pǐn|物品|物品,品嚐
呂|tb(口,口)|lǚ|姓氏|呂宋,姓呂
回|full(囗,口)|huí|回來|回家,回來
固|full(囗,tb(十,口))|gù|固定|固定,堅固
因|full(囗,大)|yīn|原因|原因,因為
恩|tb(full(囗,大),心)|ēn|恩情|恩情,感恩
囡|full(囗,女)|nān|小孩|囡囡,小囡
男|tb(田,力)|nán|男性|男生,男子
思|tb(田,心)|sī|思考|思考,意思
累|tb(田,糸)|lèi|疲累|疲累,累積
細|lr(糸,田)|xì|細小|細心,仔細
苗|tb(艹,田)|miáo|幼苗|幼苗,樹苗
絲|lr(糸,糸)|sī|絲線|絲線,絲瓜
什|lr(亻,十)|shén|甚麼|甚麼,為甚麼
干|tb(一,十)|gān|冒犯|干涉,干預
天|tb(一,大)|tiān|天空|天空,天氣
夫|tb(一,大)|fū|丈夫|夫人,農夫
志|tb(士,心)|zhì|志願|志願,同志
芯|tb(艹,心)|xīn|中心部分|芯片,燈芯
怡|lr(忄,tb(厶,口))|yí|和悅|怡然,心曠神怡
怕|lr(忄,白)|pà|害怕|害怕,恐怕
性|lr(忄,生)|xìng|性質|性格,個性
悔|lr(忄,tb(𠂉,母))|huǐ|懊悔|後悔,悔改
悍|lr(忄,tb(日,tb(一,十)))|hàn|兇悍|悍衛,強悍
憧|lr(忄,tb(立,里))|chōng|嚮往|憧憬,憧憧
社|lr(礻,土)|shè|社會|社會,社區
祥|lr(礻,羊)|xiáng|吉祥|吉祥,祥和
祈|lr(礻,斤)|qí|祈求|祈禱,祈求
福|lr(礻,tmb(一,口,田))|fú|福氣|幸福,祝福
祿|lr(礻,彔)|lù|俸祿|俸祿,福祿
汁|lr(氵,十)|zhī|液汁|果汁,墨汁
汗|lr(氵,tb(一,十))|hàn|汗水|汗水,流汗
江|lr(氵,工)|jiāng|大河|江河,長江
汽|lr(氵,气)|qì|水蒸氣|汽車,汽水
河|lr(氵,可)|hé|河流|河流,河水
泊|lr(氵,白)|bó|停船|停泊,湖泊
洄|lr(氵,full(囗,口))|huí|水流回旋|洄游,溯洄
洇|lr(氵,full(囗,大))|yīn|墨水化開|洇開,洇濕
洋|lr(氵,羊)|yáng|海洋|海洋,洋蔥
洽|lr(氵,合)|qià|商談|洽談,融洽
尿|stl(尸,水)|niào|小便|尿液,尿布
屎|stl(尸,米)|shǐ|大便|屎尿,耳屎
粉|lr(米,tb(八,刀))|fěn|粉末|粉筆,麵粉
粒|lr(米,立)|lì|顆粒|米粒,顆粒
籽|lr(米,子)|zǐ|種子|菜籽,棉籽
迷|sbl(辶,米)|mí|分辨不清|迷路,著迷
咪|lr(口,米)|mī|貓叫聲|貓咪,咪高峰
眯|lr(目,米)|mī|微閉眼睛|眯眼,笑眯眯
罕|tb(罒,tb(一,十))|hǎn|稀少|罕見,稀罕
值|lr(亻,直)|zhí|價值|價值,值日
植|lr(木,直)|zhí|栽種|植物,種植
圭|tb(土,土)|guī|古代玉器|圭表,圭臬
支|tb(十,又)|zhī|支撐|支持,一支筆
公|tb(八,厶)|gōng|公共|公園,公平
分|tb(八,刀)|fēn|分開|分開,分鐘
寺|tb(士,寸)|sì|寺院|寺廟,佛寺
每|tb(𠂉,母)|měi|每一個|每天,每逢
泉|tb(白,水)|quán|泉水|泉水,溫泉
帛|tb(白,巾)|bó|絲織品|布帛,玉帛
多|tb(夕,夕)|duō|數量大|多少,很多
殳|tb(几,又)|shū|古代兵器|殳書,執殳
般|lr(舟,tb(几,又))|bān|種類|一般,百般
是|tmb(日,一,龰)|shì|正確|是的,不是
希|tmb(乂,𠂇,巾)|xī|盼望|希望,希奇
臤|lr(臣,又)|qiān|堅固貌|臤臤,堅臤
未|tb(一,木)|wèi|尚未|未來,未必
盆|tb(tb(八,刀),皿)|pén|盆子|花盆,臉盆
竿|tmb(竹,一,十)|gān|竹竿|竹竿,釣竿
舫|lr(舟,方)|fǎng|畫舫|畫舫,遊舫
蚣|lr(虫,tb(八,厶))|gōng|蜈蚣|蜈蚣,蚣蝮
蚵|lr(虫,可)|é|蚵仔|蚵仔煎,蚵嗲
蛤|lr(虫,合)|gé|蛤蜊|蛤蜊,蛤蟆
蛙|lr(虫,tb(土,土))|wā|青蛙|青蛙,蛙泳
蝶|lr(虫,tb(世,木))|dié|蝴蝶|蝴蝶,蝶泳
貢|tb(工,貝)|gòng|進貢|貢獻,進貢
販|lr(貝,反)|fàn|買賣|販賣,小販
項|lr(工,頁)|xiàng|項目|項目,款項
頌|lr(tb(八,厶),頁)|sòng|讚頌|頌讚,歌頌
頒|lr(tb(八,刀),頁)|bān|頒發|頒發,頒獎
顆|lr(tb(田,木),頁)|kē|顆粒|顆粒,一顆星
頃|lr(匕,頁)|qǐng|片刻|頃刻,少頃
頡|lr(tb(士,口),頁)|jié|倉頡|倉頡,頡頏
題|lr(tmb(日,一,龰),頁)|tí|題目|問題,題目
軚|lr(車,大)|dài|方向盤(粵語)|軚盤,扭軚
釦|lr(金,口)|kòu|鈕釦|鈕釦,釦子
鈑|lr(金,反)|bǎn|金屬板|鈑金,鋼鈑
鉑|lr(金,白)|bó|鉑金|鉑金,鉑銥
錄|lr(金,彔)|lù|記錄|記錄,錄影
錦|lr(金,tb(白,巾))|jǐn|織錦|錦繡,錦標
鯧|lr(魚,tb(日,日))|chāng|鯧魚|鯧魚,白鯧
鰓|lr(魚,tb(田,心))|sāi|魚鰓|魚鰓,鰓蓋
鮭|lr(魚,tb(土,土))|guī|鮭魚|鮭魚,鮭鱒
咩|lr(口,羊)|miē|羊叫聲|咩咩,咩事
詳|lr(言,羊)|xiáng|詳細|詳細,安詳
信|lr(亻,言)|xìn|相信|相信,寫信
計|lr(言,十)|jì|計算|計算,計劃
討|lr(言,寸)|tǎo|討論|討論,討厭
訪|lr(言,方)|fǎng|訪問|訪問,採訪
坊|lr(土,方)|fāng|街坊|街坊,作坊
居|stl(尸,tb(十,口))|jū|居住|居住,鄰居
仿|lr(亻,方)|fǎng|模仿|模仿,仿效
芳|tb(艹,方)|fāng|芳香|芳香,芬芳
紡|lr(糸,方)|fǎng|紡織|紡織,紡紗
仔|lr(亻,子)|zǐ|仔細;小孩|仔細,狗仔
伯|lr(亻,白)|bó|伯父|伯伯,伯父
估|lr(亻,tb(十,口))|gū|估計|估計,評估
何|lr(亻,可)|hé|甚麼|如何,何必
倡|lr(亻,tb(日,日))|chàng|提倡|提倡,倡議
睹|lr(目,者)|dǔ|看見|目睹,睹物
返|sbl(辶,反)|fǎn|回去|返回,返學
扳|lr(扌,反)|bān|扳動|扳手,扳開
吹|lr(口,欠)|chuī|吹氣|吹風,吹奏
坎|lr(土,欠)|kǎn|坑坎|坎坷,坎肩
砍|lr(石,欠)|kǎn|砍劈|砍柴,砍伐
碌|lr(石,彔)|lù|忙碌|忙碌,庸碌
碟|lr(石,tb(世,木))|dié|碟子|碟子,一碟飯
磐|tb(lr(舟,tb(几,又)),石)|pán|大石|磐石,堅如磐石
逗|sbl(辶,豆)|dòu|逗趣|逗號,逗留
近|sbl(辶,斤)|jìn|距離短|近排,遠近
芹|tb(艹,斤)|qín|芹菜|芹菜,香芹
折|lr(扌,斤)|zhé|折斷|折斷,摺紙
甥|lr(生,tb(田,力))|shēng|外甥|外甥,舅甥
孖|lr(子,子)|mā|成雙(粵語)|孖仔,孖生
汐|lr(氵,夕)|xì|晚潮|潮汐,汐止
矽|lr(石,夕)|xī|矽元素|矽谷,矽砂
台|tb(厶,口)|tái|平台|颱風,平台
右|tb(𠂇,口)|yòu|右邊|右邊,左右
左|tb(𠂇,工)|zuǒ|左邊|左邊,左右
吩|lr(口,tb(八,刀))|fēn|吩咐|吩咐,囑吩
和|lr(禾,口)|hé|平和|和平,溫和
咕|lr(口,tb(十,口))|gū|咕嚕|咕嚕,咕噥
咭|lr(口,tb(士,口))|kā|卡片(粵語)|咭片,賀咭
哆|lr(口,tb(夕,夕))|duō|哆嗦|哆嗦,哆嗦
咗|lr(口,tb(𠂇,工))|zo|表示完成(粵語)|食咗,去咗
`.trim();

function parseStruct(src) {
  const s = Array.from(src);
  let i = 0;
  function read() {
    if (i < s.length && /[a-z_]/.test(s[i])) {
      let name = '';
      while (i < s.length && /[a-z_]/.test(s[i])) name += s[i++];
      if (s[i] === '(') {
        i++;
        const kids = [];
        while (s[i] !== ')') {
          kids.push(read());
          if (s[i] === ',') i++;
        }
        i++;
        return { op: name, kids };
      }
      return { op: 'leaf', ch: name };
    }
    const ch = s[i++];
    return { op: 'leaf', ch };
  }
  return read();
}

export function leaves(n, out = []) {
  if (n.op === 'leaf') out.push(n.ch);
  else n.kids.forEach((k) => leaves(k, out));
  return out;
}

// 把嵌套結構摺成單層積木格，供「積木工坊」逐格拼砌
export function flatten(n) {
  if (n.op === 'leaf') return null;
  const kids = n.kids.map((k) => (k.op === 'leaf' ? k.ch : flatten(k)));
  const ops = n.kids.map((k) => (k.op === 'leaf' ? null : flatten(k)));
  const L = (x) => typeof x === 'string';
  const pick = (i) => (L(kids[i]) ? [kids[i]] : kids[i].parts);
  const op = n.op;
  const shape = (i) => (ops[i] ? ops[i].op : null);

  if (op === 'lr' && kids.length === 2) {
    if (L(kids[0]) && L(kids[1])) return { op: 'lr', parts: kids };
    if (L(kids[0]) && shape(1) === 'tb') return { op: 'l_tb', parts: [kids[0], ...pick(1)] };
    if (L(kids[0]) && shape(1) === 'tmb') return { op: 'l_tmb', parts: [kids[0], ...pick(1)] };
    if (L(kids[0]) && shape(1) === 'full') return { op: 'l_full', parts: [kids[0], ...pick(1)] };
    if (L(kids[0]) && shape(1) === 'lr') return { op: 'lcr', parts: [kids[0], ...pick(1)] };
    if (shape(0) === 'tb' && L(kids[1])) return { op: 'tb_r', parts: [...pick(0), kids[1]] };
    if (shape(0) === 'tmb' && L(kids[1])) return { op: 'tmb_r', parts: [...pick(0), kids[1]] };
    if (shape(0) === 'lr' && L(kids[1])) return { op: 'lcr', parts: [...pick(0), kids[1]] };
  }
  if (op === 'tb' && kids.length === 2) {
    if (L(kids[0]) && L(kids[1])) return { op: 'tb', parts: kids };
    if (L(kids[0]) && shape(1) === 'lr') return { op: 't_lr', parts: [kids[0], ...pick(1)] };
    if (shape(0) === 'lr' && L(kids[1])) return { op: 'lr_t', parts: [...pick(0), kids[1]] };
    if (L(kids[0]) && shape(1) === 'tb') return { op: 'tmb', parts: [kids[0], ...pick(1)] };
    if (shape(0) === 'tb' && L(kids[1])) return { op: 'tmb', parts: [...pick(0), kids[1]] };
    if (shape(0) === 'full' && L(kids[1])) return { op: 'tb_full', parts: [...pick(0), kids[1]] };
    if (shape(0) === 'l_tb' && L(kids[1])) return { op: 't_ltb', parts: [...pick(0), kids[1]] };
  }
  if (op === 'full' && kids.length === 2) {
    if (L(kids[0]) && L(kids[1])) return { op: 'full', parts: kids };
    if (L(kids[0]) && shape(1) === 'tb') return { op: 'full_tb', parts: [kids[0], ...pick(1)] };
  }
  if (['stl', 'sbl', 'str', 'nest'].includes(op) && kids.length === 2) {
    if (L(kids[0]) && L(kids[1])) return { op, parts: kids };
    if (L(kids[0]) && shape(1) === 'tb') return { op: `${op}_tb`, parts: [kids[0], ...pick(1)] };
  }
  const FLAT_OPS = ['lcr', 'tmb', 'cols', 'sbl', 'stl', 'str', 'nest',
    'l_tb', 'tb_r', 'lr_t', 't_lr', 'l_full', 'full_tb', 'tb_full', 'l_tmb', 't_ltb', 'tmb_r',
    'stl_tb', 'sbl_tb', 'str_tb', 'nest_tb'];
  if (FLAT_OPS.includes(op) && kids.every(L)) return { op, parts: kids };
  return null;
}

// 每個積木格在米字格內的相對位置 [x, y, w, h]；outer 表示外框部件佔滿全格
export const GEOM = {
  lr: [[0, 0, .5, 1], [.5, 0, .5, 1]],
  tb: [[0, 0, 1, .5], [0, .5, 1, .5]],
  lcr: [[0, 0, .34, 1], [.33, 0, .34, 1], [.66, 0, .34, 1]],
  tmb: [[0, 0, 1, .34], [0, .33, 1, .34], [0, .66, 1, .34]],
  l_tb: [[0, 0, .5, 1], [.5, 0, .5, .5], [.5, .5, .5, .5]],
  tb_r: [[0, 0, .5, .5], [0, .5, .5, .5], [.5, 0, .5, 1]],
  lr_t: [[0, 0, .5, .58], [.5, 0, .5, .58], [0, .58, 1, .42]],
  t_lr: [[0, 0, 1, .5], [0, .5, .5, .5], [.5, .5, .5, .5]],
  cols: [[0, 0, .5, .5], [.5, 0, .5, .5], [0, .5, .5, .5], [.5, .5, .5, .5]],
  full: [[0, 0, 1, 1, 1], [.2, .2, .6, .6]],
  full_tb: [[0, 0, 1, 1, 1], [.2, .16, .6, .34], [.2, .5, .6, .34]],
  tb_full: [[0, 0, 1, .66, 1], [.2, .13, .6, .4], [0, .66, 1, .34]],
  l_full: [[0, 0, .42, 1], [.42, 0, .58, 1, 1], [.55, .22, .34, .56]],
  l_tmb: [[0, 0, .4, 1], [.4, 0, .6, .34], [.4, .33, .6, .34], [.4, .66, .6, .34]],
  t_ltb: [[0, 0, .5, .68], [.5, 0, .5, .34], [.5, .34, .5, .34], [0, .68, 1, .32]],
  tmb_r: [[0, 0, .5, .34], [0, .33, .5, .34], [0, .66, .5, .34], [.5, 0, .5, 1]],
  sbl: [[0, 0, 1, 1, 1], [.3, .04, .68, .7]],
  stl: [[0, 0, 1, 1, 1], [.26, .3, .72, .68]],
  str: [[0, 0, 1, 1, 1], [.14, .34, .64, .6]],
  nest: [[0, 0, 1, 1, 1], [.22, .26, .56, .48]],
  stl_tb: [[0, 0, 1, 1, 1], [.26, .28, .72, .35], [.26, .63, .72, .35]],
  sbl_tb: [[0, 0, 1, 1, 1], [.3, .04, .68, .35], [.3, .39, .68, .35]],
  str_tb: [[0, 0, 1, 1, 1], [.14, .34, .64, .3], [.14, .64, .64, .3]],
  nest_tb: [[0, 0, 1, 1, 1], [.22, .26, .56, .24], [.22, .5, .56, .24]],
};

export const PARTS = PART_ROWS.split('\n').map((r) => {
  const [ch, py, name, standalone, supp] = r.split('|');
  return { ch, py, name, standalone: standalone === '1', supplement: supp === '1' };
});

export const PART_MAP = new Map(PARTS.map((p) => [p.ch, p]));

function build(row, kind) {
  const f = row.split('|');
  const [ch, struct, py, gloss, words, jyut] = f;
  const tree = parseStruct(struct);
  const flat = flatten(tree);
  return {
    ch,
    struct,
    tree,
    flat,
    parts: leaves(tree),
    py,
    gloss,
    words: words.split(','),
    jyut: jyut || null,
    kind,
  };
}

const keyList = KEY_ROWS.split('\n').map((r) => build(r, 'key'));
const comboList = COMBO_ROWS.split('\n').filter((r) => r.trim()).map((r) => build(r, 'combo'));

export const KEYS = keyList;
export const COMBOS = comboList;

export const ALL = [...keyList, ...comboList];
export const CHAR_MAP = new Map();
ALL.forEach((c) => { if (!CHAR_MAP.has(c.ch)) CHAR_MAP.set(c.ch, c); });

// 21 組示範詞語
export const KEY_WORDS = [
  '姓名', '空氣', '這裡', '恰好', '房屋', '位置', '斧頭', '軟硬', '煮飯', '奮勇',
  '時常', '海鮮', '針線', '能夠', '稀奇', '理想', '算盤', '堅強', '貧困', '綠葉', '提防',
];

// 部件重用：每個部件出現在哪些字
export const USAGE = new Map();
PARTS.forEach((p) => USAGE.set(p.ch, []));
ALL.forEach((c) => {
  new Set(c.parts).forEach((p) => {
    if (USAGE.has(p)) USAGE.get(p).push(c.ch);
  });
});

// 生產力：一個字的部件，能再開出幾多個其他字
export function productivity(ch) {
  const c = CHAR_MAP.get(ch);
  if (!c) return 0;
  const set = new Set();
  new Set(c.parts).forEach((p) => (USAGE.get(p) || []).forEach((x) => { if (x !== ch) set.add(x); }));
  return set.size;
}

// 課文外的常見重用例子（部件認得，但整字未能全拆成 88 部件）
export const RADAR = [
  { part: '木', chars: ['村', '枝', '林', '樹', '橋', '機'] },
  { part: '目', chars: ['眼', '睛', '睡', '睏', '盼', '淚'] },
  { part: '氵', chars: ['河', '江', '湖', '海', '洋', '洗'] },
  { part: '扌', chars: ['打', '拍', '拉', '提', '損', '掃'] },
  { part: '口', chars: ['唱', '問', '吃', '叫', '哈', '員'] },
  { part: '心', chars: ['想', '忘', '思', '意', '恩', '志'] },
  { part: '門', chars: ['問', '開', '悶', '閃', '間', '關'], outside: true },
  { part: '女', chars: ['姓', '好', '如', '媽', '姐', '妹'] },
  { part: '日', chars: ['時', '早', '明', '星', '晴', '晚'] },
  { part: '土', chars: ['埋', '杜', '社', '城', '地', '場'] },
];

// 課文常用字：整字未必全拆成 88 部件，但認得當中部件（用於「拆字探測」嘅部分辨認）
const OUTSIDE_ROWS = `
眼:目 睛:目 睡:目 淚:氵,目 眨:目 睜:目 眉:目 盾:目
湖:氵 洗:氵 活:氵 流:氵 汗:氵 注:氵 泳:氵 深:氵 清:氵 溫:氵 滿:氵 漢:氵 潮:氵 濟:氵
打:扌 拍:扌,白 拉:扌,立 掃:扌 提:扌 找:扌 抱:扌 抓:扌 推:扌 接:扌 換:扌 撿:扌
問:門,口 開:門 悶:門,心 閃:門 間:門,日 關:門 閒:門,月 闖:門,馬
媽:女 姐:女 妹:女 娘:女 婚:女 嫁:女 始:女 妙:女
晴:日,月 晚:日 春:日 暖:日 昨:日 映:日 曬:日
城:土 地:土 場:土 坡:土 塊:土 坪:土 坦:土
樹:木,寸 橋:木 機:木 桌:木 椅:木 板:木 校:木 桃:木 根:木 森:木
忘:心 念:心 怒:心 忠:心 忍:心 忽:心 您:心 愛:心 感:心 態:心 慈:心 慧:心 慮:心 憂:心 戀:心 應:心 慶:心
情:忄,月 快:忄 慢:忄 忙:忄 怪:忄 恨:忄 惜:忄 慘:忄 愉:忄 慣:忄 憐:忄 憤:忄 懂:忄 懶:忄 懷:忄 懼:忄
們:亻,門 你:亻 他:亻 住:亻 伴:亻 使:亻 來:亻 借:亻 偉:亻 側:亻
說:言 話:言 語:言 讀:言 認:言 識:言 課:言 談:言 論:言 講:言 謝:言 護:言 變:言
吃:口 叫:口 喝:口 呢:口 咬:口 咳:口 哭:口,犬 單:口 嚴:口 器:口
望:月 服:月 期:月 朝:月 朗:月 背:月 育:月
齡:齒 齦:齒 齟:齒 齬:齒 齲:齒
想:木,目,心 枝:木,十,又 村:木,寸
`;
export const OUTSIDE = new Map();
OUTSIDE_ROWS.trim().split(/\s+/).forEach((tok) => {
  const [ch, ps] = tok.split(':');
  if (ch && ps) OUTSIDE.set(ch, ps.split(','));
});

// 教學示範：早學 vs 遲學
export const CASES = [
  {
    ch: '想', verdict: '值得早學', tone: 'good',
    words: ['想念', '理想', '想食'],
    note: '拆出「相」同「心」，「相」再拆「木」「目」。呢幾個部件之後喺「枝、眼、忘」都會再見到。',
    chain: ['想', '相', '木', '目', '心'],
  },
  {
    ch: '齒', verdict: '可以遲啲', tone: 'warn',
    words: ['牙齒', '齒輪'],
    note: '生活用得到，但做部件時初學階段主要只帶出「齡」；「齦、齟、齬、齲」喺基礎教材少見。',
    chain: ['齒', '齡'],
  },
  {
    ch: '匆', verdict: '可以遲啲', tone: 'warn',
    words: ['匆忙', '匆匆', '匆促'],
    note: '「匆」做部件冇出現喺其他標準字入面，帶唔到更多新字形。',
    chain: ['匆'],
  },
];

export const LAYOUT_LABEL = {
  lr: '左右', tb: '上下', lcr: '左中右', tmb: '上中下',
  l_tb: '左一右二', lr_t: '上二下一', t_lr: '上一左二', tb_r: '左二右一', tmb_r: '左三右一',
  cols: '四格', full: '全包圍', full_tb: '圍內上下', tb_full: '上圍下一',
  l_full: '左加全包圍', l_tmb: '左一右三', t_ltb: '上三下一',
  sbl: '左下包圍', stl: '左上包圍', str: '右上包圍', nest: '嵌套',
  stl_tb: '左上圍上下', sbl_tb: '左下圍上下', str_tb: '右上圍上下', nest_tb: '嵌套上下',
};

export const TOP_LAYOUTS = [
  { op: 'lr', label: '左右' },
  { op: 'tb', label: '上下' },
  { op: 'full', label: '全包圍' },
  { op: 'stl', label: '左上包圍' },
  { op: 'sbl', label: '左下包圍' },
  { op: 'str', label: '右上包圍' },
  { op: 'nest', label: '嵌套' },
  { op: 'lcr', label: '左中右' },
  { op: 'tmb', label: '上中下' },
  { op: 'l_tb', label: '左一右二' },
  { op: 'lr_t', label: '上二下一' },
  { op: 't_lr', label: '上一左二' },
  { op: 'tb_r', label: '左二右一' },
  { op: 'tmb_r', label: '左三右一' },
  { op: 'cols', label: '四格' },
  { op: 'l_full', label: '左加全包圍' },
  { op: 'full_tb', label: '圍內上下' },
  { op: 'tb_full', label: '上圍下一' },
  { op: 'l_tmb', label: '左一右三' },
  { op: 't_ltb', label: '上三下一' },
  { op: 'stl_tb', label: '左上圍上下' },
];