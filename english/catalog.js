"use strict";

const FlowCatalog = (() => {
  const groups = [
    ["Foundations", "基础句型"],
    ["Time and aspect", "时间与体"],
    ["Connected sentences", "复句与语态"],
    ["Advanced structures", "进阶表达"]
  ];
  const supplement = globalThis.EnglishFlowGrammar;
  const books = [];
  const topics = [
    ["wh-main","Wh-questions with main verbs","实义动词特殊疑问句","When does the library open?","用实义动词对主语以外的成分提问时，一般现在时通常用疑问词 + do/does + 主语 + 动词原形，一般过去时用 did，后面也接动词原形。疑问词作主语时，普通肯定问句直接接谓语，例如 Who called?（谁打了电话？）。"],
    ["be","Questions with be","be 动词疑问句","Where are the keys?","有 am/is/are 时，把 be 移到主语前。问地点用 where，be 与主语单复数一致。"],
    ["articles","Articles","冠词","I saw a bird. The bird was blue.","a/an 用于非特指的单数可数名词。the 表示双方可以确定所指。a/an 看后一个词的开头音。"],
    ["determiners","Demonstratives","指示限定词","These books are mine.","this/that 配单数，these/those 配复数。指示限定词已经限定了名词，无需再加 the。"],
    ["count","Countable and uncountable nouns","可数与不可数名词","We need some equipment.","通常不能说 an equipment。可用 a piece of equipment 表示一件设备。"],
    ["there","There is and there are","存在句","There are two chairs by the window.","用 there is/are 引入地点里的事物。在标准书面英语中按后续名词短语的数选择 is 或 are。"],
    ["present-simple","Present simple","一般现在时","My aunt works on Saturdays.","用一般现在时表达习惯、常态和一般事实。肯定句中第三人称单数通常给实义动词加 -s 或 -es。"],
    ["present-continuous","Present continuous","现在进行时","The children are drawing a map.","am/is/are + -ing 常表示正发生或暂时发生的事情。know 等状态动词一般不用进行体。"],
    ["past-simple","Past simple","一般过去时","We met last Tuesday.","用过去式描述结束的过去事件。疑问句用了 did 后，实义动词回到原形。"],
    ["past-continuous","Past continuous","过去进行时","I was cooking when the phone rang.","was/were + -ing 表示过去某时正在进行的动作，常用于交代背景。"],
    ["present-perfect","Present perfect","现在完成时","She has already sent the email.","have/has + 过去分词。常用于截至现在的经历或与现在相关的结果。带 yesterday 这类已结束时间时通常选一般过去时。"],
    ["future","Talking about the future","将来表达","We are meeting the tutor tomorrow.","已安排活动可用现在进行时。已有意图常用 be going to，临时决定或预测常见 will。用法会随语境变化。"],
    ["modals","Modal verbs","情态动词","You should check the address.","情态动词之后通常接动词原形。should 常用于建议，must 可表示强制要求；mustn't 表示禁止。"],
    ["comparisons","Comparatives and superlatives","比较级与最高级","This route is shorter than the other one.","比较级可由 -er 或 more 构成。最高级常用 the。good 的比较级是不规则的 better。"],
    ["relative","Relative clauses","定语从句","The book that you lent me was useful.","限定性从句说明所指对象。非限定性从句补充信息，通常用逗号隔开，不能用 that 引导。"],
    ["condition-one","Real conditions","真实条件句","If it rains, we will practise indoors.","表示有可能发生的将来条件时，if 分句通常用一般现在时，主句可用 will、can 或祈使句。"],
    ["passive","Passive voice","被动语态","The results were published on Friday.","被动常用 be + 过去分词。由 be 承担时态和数。施事者未知或不重要时，可省略 by 短语。"],
    ["reported","Reported speech","间接引语","Mia said she was busy.","转述时要按语境调整人称和时间指代。过去时引述后常见时态后移；仍然成立的事实有时可以保留原时态。"],
    ["past-perfect","Past perfect","过去完成时","The train had left before we arrived.","had + 过去分词建立先于过去参照点的动作。事件先后已有明确连接词时，过去完成时并非总是必需。"],
    ["perfect-continuous","Perfect continuous","完成进行体","I have been learning English for two years.","have/has been + -ing 强调截至现在的一段活动或近期过程。know 等状态动词通常用完成时。"],
    ["condition-unreal","Unreal and past conditions","虚拟与过去条件","If I had known, I would have called.","对没有发生的过去情况作假设，常用 if + had + 过去分词，结果用 would have + 过去分词。"],
    ["non-finite","Infinitives and -ing forms","不定式与 -ing 形式","She stopped to answer the phone.","某些动词接不定式和 -ing 时意义改变。stop to do 表示停下来去做另一件事，stop doing 表示停止正在做的事。"],
    ["inversion","Negative inversion","否定成分前置与倒装","Rarely do we see snow here.","正式英语中，rarely 等否定或限制性副词前置常引起主语和助动词倒装。没有原有助动词时可用 do/does/did。"],
    ["cleft","Cleft sentences","分裂句与强调","It was Maya who found the mistake.","It is/was X who/that… 可以突出人物或其他句子成分。选 X 时先问你希望读者关注什么。"]
  ].map(([id, title, zh, example, note], index) => ({
    id, title, zh, example, note, group: Math.floor(index / 6)
  })).concat(supplement.extra.map(({id, title, zh, example, note}, index) => ({
    id,title,zh,example,note,group:index<8 ? 1 : index<17 || index>=26 ? 0 : index<23 ? 2 : 3
  })));
  groups.forEach(([title,zh],i)=>books.push({volume:i+1,title,zh,groupSize:6,lessons:topics.filter(v=>v.group===i).map(({id,title,zh},k)=>({n:k+1,id,title,zh}))}));
  globalThis.EnglishFlowCourses = books;
  const topicById = new Map(topics.map(topic => [topic.id, topic]));
  function findCourses(volume, query) {
    const text = query.trim().toLowerCase();
    const number = /^(?:lesson\s*)?(\d+)\s*(?:课)?$/i.exec(text);
    return books.filter(book => !volume || book.volume === Number(volume)).map(book => ({
      ...book,
      lessons: book.lessons.filter(item => !text || (number ? item.n === Number(number[1]) :
        item.title.toLowerCase().includes(text) || item.zh.includes(text)))
    })).filter(book => book.lessons.length);
  }

  return { groups, books, topics, topicById, findCourses };
})();
globalThis.FlowCatalog = FlowCatalog;

if (typeof document !== "undefined") {
  const create = (tag, text) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    return el;
  };
  const link = (text, url) => {
    const a = create("a", text);
    a.href = url;
    return a;
  };

  const outline = document.getElementById("course-list");
  const knowledge = document.getElementById("knowledge-list");
  const bookSelect = document.getElementById("course-book");
  const courseQuery = document.getElementById("course-query");
  const readMap = new Map(globalThis.EnglishFlowGrammar.readingMap.map(([book, lesson, ...ids]) => [book+"-"+lesson,ids]));

  for (const book of FlowCatalog.books) {
    const option = create("option","Unit "+book.volume+" · 第"+book.volume+"单元 "+book.zh);
    option.value = String(book.volume);
    bookSelect.append(option);
  }

  function renderCourses(targetId = "") {
    outline.replaceChildren();
    const books = FlowCatalog.findCourses(targetId ? "" : bookSelect.value, targetId ? "" : courseQuery.value);
    let count = 0;
    for (const book of books) {
      const box = create("details");
      box.open = Boolean(bookSelect.value || courseQuery.value || targetId.startsWith("lesson-"+book.volume+"-"));
      box.append(create("summary", "Unit "+book.volume+" · "+book.title+" · 第"+book.volume+"单元 "+book.zh));
      const modules = new Map();
      for (const item of book.lessons) {
        count += 1;
        const number = Math.floor((item.n - 1) / book.groupSize) + 1;
        const first = (number - 1) * book.groupSize + 1;
        const last = Math.min(number * book.groupSize, FlowCatalog.books[book.volume - 1].lessons.length);
        if (!modules.has(number)) {
          const module = create("details");
          const list = create("ul");
          module.className = "course-range";
          module.open = Boolean(courseQuery.value);
          module.append(create("summary","Lessons "+first+"–"+last+" · 第 "+first+"–"+last+" 课"), list);
          box.append(module);
          modules.set(number,{module,list});
        }
        const {module,list} = modules.get(number);
        const row = create("li");
        const key = book.volume+"-"+item.n;
        row.id = "lesson-"+key;
        if (row.id === targetId) module.open = true;
        row.append(create("strong","Lesson "+item.n+" · 第"+item.n+"课"));
        const label = create("span",item.title);
        label.className = "course-title";
        label.lang = "en";
        const translation = create("small",item.zh);
        translation.lang = "zh-CN";
        translation.className = "ui-translation";
        label.append(" ",translation);
        row.append(" ",label);
        row.append(" ", link("Open · 进入","#topic-"+item.id));list.append(row);
      }
      outline.append(box);
    }
    document.getElementById("course-count").textContent = count ? count + (count === 1 ? " lesson" : " lessons") + " · 共 "+count+" 课" : "No matching lessons. · 没有找到课程。";
  }
  bookSelect.addEventListener("change", () => renderCourses());
  courseQuery.addEventListener("input", () => renderCourses());
  renderCourses(window.location.hash.startsWith("#lesson-") ? window.location.hash.slice(1) : "");

  const examplesZh = [
    "图书馆什么时候开门？","钥匙在哪里？","我看到一只鸟。那只鸟是蓝色的。","这些书是我的。","我们需要一些设备。","窗边有两把椅子。",
    "我姑姑每周六都上班。","孩子们正在画地图。","我们上周二见过面。","电话响时我正在做饭。","她已经发了那封邮件。","我们明天和导师见面。",
    "你应该核对一下地址。","这条路线比另一条短。","你借给我的那本书很有用。","如果下雨，我们就在室内练习。","结果在周五公布。","米娅说她很忙。",
    "我们到达之前火车已经开走了。","我已经学了两年英语。","我要是知道，早就打电话了。","她停下来接电话。","我们这里很少见到雪。","是玛雅发现了这个错误。",
    "开门时他们已经等了一个小时。","明天九点我正在考试。","到星期五她就会写完初稿。","到五月她就教了五年书。","她说她午饭后会到。","他告诉我，他中午会在工作。","她预计到中午就能完成。","他原以为到六月自己就训练满一年了。",
    "那箱笔记本很重。","他们邀请她共进晚餐。","这是我的夹克，那件是你的。","座位不多，但还有一点空间。","会议周一九点开始。","我通常骑车上班。","她不开车上班。","请关灯。","你会游泳，对吧？","你知道车站在哪里吗？","请把它关掉。","我步行回家时看见了一只狐狸。","我坐了出租车，好准时到达。","虽然在下雨，我们还是出去了。","我要是核对过地址就好了。","我确实理解你的顾虑。","我们核对了日期，也改正了表格。","妮娜会下棋，利奥也会。"
  ];
  examplesZh.push("细心的司机开得很慢。","老师给了我们一张地图。","这汤尝起来不错。");
  const entries = new Map();
  for (const [index, topic] of FlowCatalog.topics.entries()) {
    const record = create("details");
    record.id = "topic-" + topic.id;
    const heading = create("summary", topic.title + " ");
    const label = create("span", topic.zh);
    label.lang = "zh-CN";
    heading.append(label);
    const note = create("p", topic.note);
    note.lang = "zh-CN";
    note.className = "grammar-summary";
    const example = create("p", topic.example);
    example.className = "grammar-example";
    example.lang = "en";
    const translation = create("small", examplesZh[index]);
    translation.lang = "zh-CN";
    translation.className = "ui-translation";
    example.append(" ",translation);
    const vocabulary = create("div");
    vocabulary.id = "topic-vocabulary-" + topic.id;
    record.append(heading,note,example,vocabulary);
    if(topic.id==="be"){
      const contrast=create("div");
      contrast.className="metric-grid grammar-contrast";
      for(const [title,subject,sentence,zh] of [
        ["Singular · 单数","My colleague","Where is my colleague?","我的同事在哪里？（一位）"],
        ["Plural · 复数","My colleagues","Where are my colleagues?","我的同事们在哪里？（多人）"]
      ]){
        const card=create("div");
        const cn=create("p",zh);
        cn.lang="zh-CN";
        card.append(create("strong",title),create("p",subject),create("p",sentence),cn);
        contrast.append(card);
      }
      record.append(contrast);
    }
    if (topic.id === "wh-main") record.append(link("Start practice · 开始练习", "#practice"));
    record.append(" ",link("Topic exercises · 知识点专项练习", "#train-topic-"+topic.id));
    knowledge.append(record);
    entries.set(topic.id, record);
  }

  function openTopic() {
    const fragment = window.location.hash;
    const scroll = node => {
      if(window.requestAnimationFrame)window.requestAnimationFrame(()=>node?.scrollIntoView());
      else node?.scrollIntoView();
    };
    if (fragment.startsWith("#lesson-")) {
      renderCourses(fragment.slice(1));
      scroll(document.getElementById(fragment.slice(1)));
    }
    const entry = fragment.startsWith("#topic-") ? entries.get(fragment.slice(7)) : null;
    if (entry) {
      const selected = FlowCatalog.topicById.get(fragment.slice(7));
      document.getElementById("grammar-group").value = String(selected.group);
      document.getElementById("grammar-search").value = "";
      filterTopics();
      entry.hidden = false;
      entry.open = true;
      scroll(entry);
    }
  }
  const filter = document.getElementById("grammar-search");
  const grammarGroup = document.getElementById("grammar-group");
  function filterTopics() {
    const query = filter.value.trim().toLowerCase();
    let visible = 0;
    for (const topic of FlowCatalog.topics) {
      const hit = query ? [topic.title, topic.zh, topic.note, topic.example].some(text => text.toLowerCase().includes(query))
        : topic.group === Number(grammarGroup.value);
      entries.get(topic.id).hidden = !hit;
      if (hit) visible += 1;
    }
    document.getElementById("grammar-result").textContent = visible ? visible + (visible === 1 ? " topic" : " topics") + " · 共 "+visible+" 个知识点" : "No matching topics. · 没有找到知识点。";
  }
  filter.addEventListener("input", filterTopics);
  grammarGroup.addEventListener("change", () => { filter.value = ""; filterTopics(); });
  window.addEventListener("hashchange", openTopic);
  filterTopics();
  openTopic();

}
