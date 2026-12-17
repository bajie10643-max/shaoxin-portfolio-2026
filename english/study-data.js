"use strict";

globalThis.EnglishFlowStudy = {
  rounds: [
    [
      ["w1a","你的同事通常在哪里工作？",["Where does your colleague usually work?"],"第三人称单数用 does，work 保持原形。",{"同事":"colleague","工作":"work"}],
      ["w1b","你通常什么时候看这个节目？",["When do you usually watch this programme?","When do you usually watch this program?"],"you 搭配 do，保留题干里的 this。英美拼写都可以。",{"节目":"programme"}],
      ["w1c","他们为什么每天早上步行？",["Why do they walk every morning?"],"they 搭配 do；询问原因用 why。",{"早上":"morning","步行":"walk"}],
      ["w1d","她怎样提高自己的英语？",["How does she improve her English?"],"she 搭配 does；improve 用原形。",{"提高":"improve"}]
    ],
    [
      ["w2a","你在哪里开发软件？",["Where do you develop software?"],"you 搭配 do；software 通常作不可数名词。",{"开发":"develop","软件":"software"}],
      ["w2b","他为什么喜欢这个办公室？",["Why does he like this office?"],"he 搭配 does；保留表示特指的 this。",{"办公室":"office"}],
      ["w2c","他们通常什么时候吃早餐？",["When do they usually have breakfast?","When do they usually eat breakfast?"],"询问时间用 when；复数主语搭配 do。",{"早餐":"breakfast"}],
      ["w2d","她在哪里放日历？",["Where does she put the calendar?","Where does she keep the calendar?"],"does 后用原形，具体的日历可用 the calendar。",{"日历":"calendar"}]
    ],
    [
      ["w3a","你的同事怎样使用这个软件？",["How does your colleague use this software?"],"询问方式用 how，单数主语搭配 does。",{"同事":"colleague","软件":"software"}],
      ["w3b","你为什么每天走路去上班？",["Why do you walk to work every day?","Why do you go to work on foot every day?"],"you 搭配 do，walk to work 和 go to work on foot 都可以。",{"走路":"walk","上班":"work"}],
      ["w3c","他们通常在哪里吃早餐？",["Where do they usually have breakfast?","Where do they usually eat breakfast?"],"where 询问地点，they 搭配 do。",{"早餐":"breakfast"}],
      ["w3d","这个节目什么时候开始？",["When does this programme start?","When does this program start?"],"this programme 是第三人称单数，does 后用 start。",{"节目":"programme"}]
    ]
  ].map(round => round.map(([id,prompt,answers,rule,terms])=>({id,prompt,answers,rule,terms}))),
  reviewPrompts: {
    breakfast:["我们在一起吃早餐。","We have breakfast together."],
    calendar:["把会议写进日历里。","Put the meeting on the calendar."],
    coast:["他们住在海岸附近。","They live near the coast."],
    colleague:["我的同事在附近工作。","My colleague works nearby."],
    develop:["他们开发新工具。","They develop new tools."],
    improve:["我想提高英语水平。","I want to improve my English."],
    improves:["她的英语每天都有进步。","Her English improves every day."],
    infant:["那个婴儿正在睡觉。","The infant is asleep."],
    leave:["你通常几点离开？","When do you usually leave?"],
    modern:["这是一栋现代化的建筑。","This is a modern building."],
    morning:["我每天早上都读书。","I read every morning."],
    office:["我的办公室在二楼。","My office is on the second floor."],
    programme:["这个节目九点开始。","The programme starts at nine."],
    software:["她正在学习使用这款软件。","She is learning to use this software."],
    surname:["你的姓氏是什么？","What is your surname?"],
    walk:["我每天步行去上班。","I walk to work every day."],
    where:["他们在哪里吃早餐？","Where do they have breakfast?"],
    why:["你为什么想学英语？","Why do you want to learn English?"],
    work:["你在哪里工作？","Where do you work?"],
    yesterday:["他昨天到了。","He arrived yesterday."]
  },
  speechIpa: {
    calendar:"/ˈkælɪndɚ/", coast:"/koʊst/", colleague:"/ˈkɑːliːɡ/", modern:"/ˈmɑːdɚn/",
    morning:"/ˈmɔːrnɪŋ/", office:"/ˈɑːfɪs/", programme:"/ˈproʊɡræm/", software:"/ˈsɑːftwer/",
    surname:"/ˈsɝːneɪm/", where:"/wer/", work:"/wɝːk/", yesterday:"/ˈjestɚdeɪ/"
  },
  articles: {
    coast: {
      title:["A morning at the coast","海岸边的一个早晨"],
      lines:[
      ["Yesterday, my colleague and I met for breakfast near the coast.","昨天，我和同事在海岸附近见面吃早餐。","主语 my colleague and I 并列。met 是过去式，near the coast 作地点状语。"],
      ["We had come to a modern office to work on a programme for local families.","我们到一间现代化的办公室，为当地家庭策划一个项目。","had come 是过去完成时，to work on… 表示目的，for local families 修饰 programme。"],
      ["Our team wanted to develop software that could help parents record an infant’s routine.","团队想开发一款软件，帮助父母记录婴儿的日常作息。","wanted to develop 是主句谓语与补足成分，that 引导限定性定语从句，修饰 software。"],
      ["I asked where we should put the calendar and why the form needed a surname.","我问应该把日历放在哪里，以及为什么表格需要填写姓氏。","where 和 why 引导并列的嵌入式疑问句，内部使用陈述语序。"],
      ["Before we leave each morning, we take a short walk and discuss how to improve the design.","每天早上离开前，我们都散一小会儿步，讨论怎样改进这项设计。","before 引导时间状语从句，take 与 discuss 并列，how to improve 作 discuss 的宾语。"],
      ["The programme improves when we listen to what families actually need.","当我们听取家庭的实际需求时，这个项目会变得更好。","improves 与单数主语一致，when 引导时间状语从句，what families actually need 是 listen to 的宾语。"]
      ]
    },
    library: {
      title:["A morning at the library","图书馆里的一个早晨"],
      lines:[
        ["Yesterday morning, my colleague and I ate breakfast before taking a walk to the library.","昨天早上，我和同事吃过早餐，步行去了图书馆。","before taking… 表示时间先后。my colleague and I 为并列主语。"],
        ["The modern library office was running a programme for families who had just moved away from the coast.","这家现代化图书馆的办公室正在为刚从沿海搬来的家庭开展一个项目。","was running 描述过去的背景动作。who 引导的从句修饰 families，had moved 表示搬家发生得更早。"],
        ["We had agreed to develop software that would help parents find a reading group for an infant.","我们已经商定开发一款软件，帮助家长给婴儿找读书小组。","to develop 作 agreed 的补足语。that 引出修饰 software 的定语从句。"],
        ["A parent showed us where the calendar was hidden and asked why the form needed a surname.","一位家长给我们指出日历藏在页面的什么地方，又问表格为什么需要填写姓氏。","where 和 why 引导嵌入式疑问句，内部保持陈述语序。"],
        ["Before we could leave, we wrote down two ways to improve our work on the form.","离开前，我们写下了两种改进表格设计的方法。","before 引导时间从句。to improve our work on the form 修饰 two ways。"],
        ["The service improves when we test it with the people who will use it.","每当我们和将来会使用这项服务的人一起做测试，服务质量就会提高。","improves 与单数主语一致。who will use it 修饰 the people。"]
      ]
    }
  },
  reading: {
    sentence: {
      label:["Single sentences","单句英译中"],
      title:["Messages from daily life","日常消息"],
      units:[
        ["Could you let me know whether the library will stay open after six?","你能告诉我图书馆六点以后是否还开着吗？"],
        ["I took a longer route because the road by the river was closed.","因为河边的路封了，我绕了远一点的路。"],
        ["The appointment that we booked last week has been moved to Friday.","我们上周预约的时间已经改到星期五了。"]
      ]
    },
    passage: {
      label:["English to Chinese passage","篇章英译中"],
      title:["The library that moved outdoors","搬到户外的图书馆"],
      units:[
        ["When the town library closed for repairs, the staff expected readers to wait until it reopened. Within a week, however, people were asking where they could return books and whether they could keep using the reading club. The staff chose a temporary location in a small park where three bus routes stopped nearby.",
          "镇图书馆因维修闭馆时，工作人员以为读者会等到重新开放。可不到一周，就有人问去哪里还书、还能不能继续参加读书会。工作人员于是选了一个小公园作临时场地，附近有三条公交线路停靠。"],
        ["At first, they brought two boxes of novels and a folding table. When a sudden shower soaked the corner of one box, they moved the books beneath a shelter and used clear bags to keep the returned ones dry. A volunteer also drew a simple map for visitors who had never been to the park.",
          "起初，他们带了两箱小说和一张折叠桌。一场突如其来的阵雨淋湿了一个箱角，他们便将书搬到遮雨棚下，并用透明袋装还回来的书，以免受潮。一位志愿者还为没来过公园的读者画了一张简易地图。"],
        ["By the end of the month, some of the regular readers had started bringing a friend. Parents usually arrived earlier, while commuters stopped on their way home. This pattern helped the staff choose two shorter opening periods instead of keeping someone at the table throughout the afternoon.",
          "到了月底，有些常来的读者已经开始带朋友一起来。家长通常来得早些，上班族则在回家的路上顺道过来。工作人员根据这个规律安排了两个较短的开放时段，省去了整个下午都派人在桌前值守。"],
        ["After the library reopened, the team kept one outdoor session every Saturday. They had wanted only to lend books during the repairs, but the park had given local people another place to meet and talk. What began as a temporary solution became a regular part of the library service.",
          "图书馆重新开放后，团队保留了每周六的一次户外活动。他们原本只想在维修期间继续借书，但公园给了附近居民一个见面聊天的新地点。起初为解燃眉之急而采取的办法，最终成了图书馆的常规服务。"]
      ]
    },
    writing: {
      label:["Chinese to English passage","篇章中译英"],
      title:["A garden beside the station","车站旁的小花园"],
      units:[
        ["The land beside the station had been empty for years. When local residents suggested turning it into a garden, the town council first asked how the plants would be watered in summer.",
          "车站旁边的那块地已经闲置多年。附近居民提议把它改成花园时，镇议会首先问的是夏天怎么给植物浇水。"],
        ["The volunteers made a weekly schedule and put a tank near the gate to collect rainwater. Those who could only help at weekends planted herbs that did not need much attention.",
          "志愿者排了每周的轮班表，并在门口附近放了一个水箱收集雨水。只能在周末帮忙的人种了一些不太需要照料的香草。"],
        ["By the end of the first summer, passengers had started stopping in the garden while they waited for their trains. The volunteers decided to add two benches the following year so that more people could sit there.",
          "第一个夏天结束时，乘客已经开始在等车时到花园里停留。志愿者决定第二年添两张长椅，让更多人可以坐在那里。"]
      ]
    },
    complex: {
      title:["Break down the sentence","长难句拆解"],
      units:[
        ["The volunteers who had agreed to open the garden on Saturdays changed their schedule after they realised that most visitors arrived before nine.",
          "原本答应每周六开放花园的志愿者发现，大多数访客九点前就到了，于是改了值班时间。",
          "主干是 The volunteers changed their schedule。who had agreed… 修饰 volunteers。after 引出改变时间的背景，其中 that most visitors arrived before nine 是 realised 的宾语从句。"],
        ["Although the first results looked promising, the researchers waited until the measurements could be repeated, because a pattern that appears only once may be caused by chance.",
          "尽管初步结果看起来不错，研究人员还是等到测量可以重复进行，因为只出现一次的规律可能只是偶然。",
          "主干是 the researchers waited。Although 引出让步，until 指明等到什么时候，because 交代原因。that appears only once 修饰 pattern。"],
        ["What made the route difficult was not the distance between the villages but the fact that the bridge, which had been shut since Monday, was the only safe crossing after dark.",
          "这条路线难走，并不是因为两个村子相距太远，而是因为从星期一就关闭的那座桥是天黑后唯一安全的过河通道。",
          "主干是 What made the route difficult was not … but …。What 引出的主语从句说明要解释的问题。that 从句说明 fact 的内容，which 从句补充说桥什么时候关闭。"]
      ]
    }
  },
  soundGroups: [
    ["vowels","Vowels","单元音"],
    ["glides","Diphthongs","双元音"],
    ["consonants","Consonants","辅音"]
  ],
  phonics: [
    ["vowels","ship","/ʃɪp/","sheep","/ʃiːp/","/ɪ/ 比 /iː/ 短，舌位也稍低。"],
    ["vowels","full","/fʊl/","fool","/fuːl/","/ʊ/ 通常更短，/uː/ 的嘴唇更圆。"],
    ["vowels","bed","/bed/","bad","/bæd/","/æ/ 的下巴比 /e/ 张得更开。"],
    ["vowels","sit","/sɪt/","seat","/siːt/","sit 的元音是 /ɪ/。seat 的 /iː/ 更长，舌位更高。"],
    ["vowels","cap","/kæp/","cup","/kʌp/","/æ/ 的舌位靠前，/ʌ/ 的舌位更居中。"],
    ["vowels","pool","/puːl/","pull","/pʊl/","pool 的元音 /uː/ 通常比 pull 的 /ʊ/ 更长。"],
    ["vowels","hat","/hæt/","hut","/hʌt/","hat 的 /æ/ 位置靠前，hut 的 /ʌ/ 更居中。"],
    ["vowels","beat","/biːt/","bet","/bet/","/iː/ 发音时舌位比 /e/ 高。"],
    ["glides","late","/leɪt/","light","/laɪt/","/eɪ/ 和 /aɪ/ 都向 /ɪ/ 滑动。/aɪ/ 起点的嘴张得更大。"],
    ["glides","coat","/kəʊt/","kite","/kaɪt/","coat 的元音滑向圆唇，kite 的元音滑向前面的 /ɪ/。"],
    ["glides","coin","/kɔɪn/","cane","/keɪn/","/ɔɪ/ 用圆唇起音，/eɪ/ 用不圆唇起音。"],
    ["glides","sale","/seɪl/","soil","/sɔɪl/","sale 的起音靠前，soil 的起音更靠后，嘴唇更圆。"],
    ["glides","load","/ləʊd/","loud","/laʊd/","loud 的起点 /a/ 开口更大。"],
    ["glides","buy","/baɪ/","boy","/bɔɪ/","/aɪ/ 开口较大，/ɔɪ/ 先圆唇再收向 /ɪ/。"],
    ["glides","now","/naʊ/","no","/nəʊ/","now 从更开的位置滑向 /ʊ/。"],
    ["glides","day","/deɪ/","die","/daɪ/","die 的起点开口比 day 大。"],
    ["consonants","thin","/θɪn/","sin","/sɪn/","/θ/ 时舌尖轻触齿缘，/s/ 时舌尖留在牙齿后面。"],
    ["consonants","then","/ðen/","den","/den/","/ð/ 带持续摩擦，/d/ 先阻住气流再释放。"],
    ["consonants","fan","/fæn/","van","/væn/","上下发音位置相同。/v/ 声带振动，/f/ 不振动。"],
    ["consonants","sip","/sɪp/","zip","/zɪp/","/z/ 有声带振动，/s/ 没有。"],
    ["consonants","right","/raɪt/","light","/laɪt/","发 /l/ 时舌尖触上齿龈，发 /r/ 时通常不触碰。"],
    ["consonants","chair","/tʃeə/","share","/ʃeə/","/tʃ/ 开始时气流有短暂停顿，/ʃ/ 可以持续发音。"],
    ["consonants","rice","/raɪs/","rise","/raɪz/","听词尾，rise 的 /z/ 带声带振动。"],
    ["consonants","cap","/kæp/","cab","/kæb/","词尾 /p/ 和 /b/ 的区别也会影响前面元音的时长。"]
  ].map(([group,a,ipaA,b,ipaB,guide])=>({group,a,ipaA,b,ipaB,guide}))
};
