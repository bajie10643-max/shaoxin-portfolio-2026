"use strict";

// Short original practice sets inspired by distinct exam skills.
globalThis.EnglishFlowChallenges = {
  mixed: {
    title:["Mixed review","综合复习"],
    focus:["Combine question forms, time clues and reading for meaning.","把特殊疑问句、时态线索和阅读理解放在同一轮练。"],
    items:[
      {prompt:"Ask why the speaker took the bus yesterday. Use a full English question.",zh:"用完整的英语疑问句询问对方昨天为什么坐公交车。",
        reference:"Why did you take the bus yesterday?",note:"yesterday 指过去，主句用 did，后面的 take 用原形。"},
      {source:"Grace usually studies at home, but this week she is working in the library because her building is being painted.",
        prompt:"What changed this week?",zh:"这周发生了什么变化？",options:["Grace moved into the library.","Grace is studying somewhere different.","Grace stopped studying."],correct:1,
        note:"usually 和 this week 对比了习惯与短期变化。"}
    ]
  },
  cet4: {
    title:["CET-4","英语四级"],
    focus:["Listen for a stated reason and translate a familiar situation into English.","练听力细节与生活场景汉译英，重点是听准原因和写清动作。"],
    items:[
      {source:"When the town library closed for repairs, the staff expected readers to wait until it reopened.",audio:"library",
        prompt:"Why was the library closed?",zh:"图书馆为什么关门？先听录音。",options:["It was being repaired.","There were not enough staff.","Readers had moved away."],correct:0,
        note:"for repairs 直接说明关门原因。"},
      {prompt:"Translate the short paragraph into English.",zh:"把这段话译成英语。",
        source:"为了方便居民借书，社区在周末开放了一间阅览室。志愿者还帮助第一次来的人办理借书手续。",
        reference:"To make it easier for residents to borrow books, the community opened a reading room at weekends. Volunteers also helped first-time visitors register to borrow books.",
        note:"注意说明目的，保留周末和首次到访这两个信息。"}
    ]
  },
  cet6: {
    title:["CET-6","英语六级"],
    focus:["Understand a short talk and infer what the speaker recommends.","练讲话要点和隐含建议，区分举例细节与讲者结论。"],
    items:[
      {source:"At the start of the park project, the organisers counted visitors each afternoon. The number looked impressive, so they added more activities. But interviews showed that many visitors wanted a quieter place to sit. The organisers eventually cut the number of events and put in more benches.",
        listen:true,prompt:"What did the organisers learn?",zh:"听短讲话。组织者最后发现了什么？",
        options:["Visitor numbers were enough to guide the project.","Visitors wanted more events in the park.","Visitor preferences mattered more than the initial headcount alone."],correct:2,
        note:"转折后才给出访谈结果以及实际调整。"},
      {source:"A high number of downloads does not necessarily mean that people continue to use a service.",
        prompt:"Translate the sentence, preserving the qualification.",zh:"把句子译成中文，保留其中的限定语气。",
        reference:"下载量高，并不一定意味着人们会继续使用这项服务。",note:"does not necessarily 表示「并不一定」，不能处理成绝对的否定。"}
    ]
  },
  postgrad2: {
    title:["Postgraduate English II","考研英语二"],
    focus:["Translate a coherent paragraph and identify the author’s main point.","练篇章翻译和主旨，重点是段落衔接、指代和意思准确。"],
    items:[
      {source:"Many small shops have introduced online ordering, but their most valuable service still takes place face to face. A shopkeeper who remembers what a customer needs can suggest a cheaper alternative or warn that a product will not suit them. Over time, this kind of advice may matter more to a customer than a quicker checkout.",
        prompt:"Translate the paragraph into Chinese.",zh:"将全段译成中文，留意转折和指代。",
        reference:"许多小店已经开通网上订购，但最有价值的服务仍然发生在面对面交流中。记得顾客需求的店主可以建议更便宜的替代品，也可以提醒顾客某件商品不适合他们。久而久之，这类建议对顾客的重要性可能超过更快的结账速度。",
        note:"this kind of advice 指前一句的替代建议和购物提醒。"},
      {prompt:"Which sentence best captures the paragraph’s main point?",zh:"哪一项最能概括上一段的主旨？",
        options:["Online orders are always cheaper.","Personal advice remains valuable in small shops.","Small shops should close their websites."],correct:1,note:"作者强调面对面建议的价值，网上订购用来引出对比。"}
    ]
  },
  postgrad1: {
    title:["Postgraduate English I","考研英语一"],
    focus:["Unpack a long sentence and infer the author’s position from a qualified claim.","练长难句翻译和推断，重点是还原主干并准确读出作者的限定立场。"],
    items:[
      {source:"What makes a public space successful is not simply the number of people who pass through it, but whether those who would otherwise remain isolated have a reason to stay.",
        prompt:"Translate the long sentence into Chinese.",zh:"翻译长难句，先判断主干和对比的两项。",
        reference:"一个公共空间是否成功，看的不仅是有多少人从那里经过，还要看那些本可能孤立无援的人是否有留下来的理由。",
        note:"主干是 What makes … is not simply … but whether …。who would otherwise remain isolated 修饰 those。"},
      {prompt:"Which view can be inferred from the sentence above?",zh:"从上句可以推断，作者赞同哪种观点？",
        options:["Every visitor should be counted twice.","Visitor counts only partly explain a public space’s value.","Successful spaces should admit fewer visitors."],correct:1,
        note:"not simply 表示人数只是部分因素，作者还看这个空间是否鼓励停留。"}
    ]
  },
  ielts: {
    title:["IELTS Academic","雅思学术类"],
    focus:["Distinguish an unsupported statement from a contradiction, then develop a spoken response.","练阅读证据判断和口语展开，可先开口再用文字记录。"],
    items:[
      {source:"The university opened its advice centre on weekdays. Students could book appointments online, although the report did not compare waiting times before and after the booking system was introduced.",
        prompt:"Statement: The online system reduced waiting times.",zh:"判断陈述「网上预约系统缩短了等待时间」。",
        options:["True","False","Not given"],correct:2,note:"原文没有比较前后等待时间，无法从文中判断陈述真假。"},
      {prompt:"Describe a public place that helped you learn something. Explain where it was, what you did there, and why it helped.",zh:"说一说曾帮你学习的公共场所。交代地点、你在那里做了什么、它为何有帮助。可写下你的口语提纲。",
        reference:"I used to study in a library near our station. Every Saturday I took one article and told a friend what it argued. Having to explain the main point made me notice gaps in my understanding.",
        note:"参考表达给出了地点、活动和原因。用自己的经历，并加一个具体细节。"}
    ]
  },
  toefl: {
    title:["TOEFL iBT","托福 iBT"],
    focus:["Read for an academic conclusion and contribute a reasoned reply to a classroom discussion.","练学术阅读结论和课堂讨论写作，重点是找结论并补充理由。"],
    items:[
      {source:"Researchers planted the same species on two rooftops. One roof had shallow soil, while the other had deeper soil. After a dry week, the deeper soil still held enough water for most plants. The researchers concluded that soil depth affected how long the plants could survive without rain.",
        prompt:"What conclusion did the researchers draw?",zh:"研究人员得出了什么结论？",
        options:["The two roofs contained different kinds of plants.","Roof gardens always need daily watering.","Deeper soil helped plants survive longer without rain."],correct:2,
        note:"最后一句给出结论，前句的结果为结论提供依据。"},
      {source:"Professor: Should the university turn unused rooftops into gardens? Mina: Gardens could cool buildings. Leo: Maintenance might be expensive.",
        prompt:"Write a short reply that responds to one classmate and adds your own reason.",zh:"写一段课堂讨论回复，回应一位同学，再补充自己的理由。",
        reference:"I agree with Leo that maintenance could be expensive, so I would begin with one small roof. It could serve as a research site for biology classes, giving students a chance to test which plants survive with limited watering.",
        note:"回应 Leo 后补充了试点做法和新的教学收益。"}
    ]
  }
};
