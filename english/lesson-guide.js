"use strict";

globalThis.EnglishFlowGuidedQuestions = {
  first:[
    ["They develop software.（对 software 提问）",["What do they develop?"],["develop","software"]],
    ["She improves her English every morning.（对 every morning 提问）",["When does she improve her English?"],["improves","every morning"]],
    ["My colleagues work in a modern office.（对 in a modern office 提问）",["Where do my colleagues work?"],["colleagues","modern","office"]],
    ["He has a calendar.（对 a calendar 提问）",["What does he have?"],["calendar"]],
    ["他设计什么？",["What does he design?"],["design"]],
    ["你在哪里工作？",["Where do you work?"],[]],
    ["她什么时候看这个节目？",["When does she watch this programme?","When does she watch this program?","What time does she watch this programme?","What time does she watch this program?"],["watch","programme"]]
  ],
  retest:[
    ["你什么时候学习英语？",["When do you study English?","What time do you study English?"],["study"]],
    ["你设计什么？",["What do you design?"],["design"]],
    ["她在哪里见客户？",["Where does she meet customers?","Where does she meet clients?"],["meet","customers"]],
    ["他什么时候看这个节目？",["When does he watch this programme?","When does he watch this program?","What time does he watch this programme?","What time does he watch this program?"],["watch","programme"]]
  ]
};

globalThis.EnglishFlowLessonGuide = ({element,bilingual,button,speak},topic,begin,{
  standalone=false,practiceLabel=["Go to the questions","开始做题"]
}={}) => {
  const guide = element("section","","lesson-guide");
  const plate = element("div","","guide-plate");
  const title = bilingual(element("h2"),"Learn, try, then practise","先学一句，再动手做题");
  guide.append(title);

  function practiceButton(className="button primary") {
    return button(...practiceLabel,begin,className);
  }

  function exampleCards(examples) {
    const grid=element("div","","guide-example-grid");
    for (const [en,zh,source,sourceZh,question,questionZh] of examples) {
      const card=element("div","","guide-example");
      card.append(bilingual(element("h3"),en,zh),bilingual(element("p"),source,sourceZh),
        bilingual(element("p","","guide-question"),question,questionZh));
      grid.append(card);
    }
    return grid;
  }

  if (topic.id!=="wh-main") {
    const stages = element("ol","","guide-stages");
    for (const labels of [["Read the rule","先看规律"],["Read the example","看例句"],["Try the questions","做小组练习"]]) {
      stages.append(bilingual(element("li"),...labels));
    }
    const example = element("p",topic.example,"guide-sentence");
    example.lang="en";
    const details = bilingual(element("a"),"Open bilingual explanation","打开双语讲解");
    details.href="#topic-"+topic.id;
    plate.append(stages,element("p",topic.note),example,button("Play example","朗读例句",()=>speak(topic.example)), " ",details," ",practiceButton());
    guide.append(plate);
    return guide;
  }

  const labels=[["See the change","看句型怎么变"],["Build a question","自己拼一句"],
    standalone?["Key notes","核心笔记"]:["Try it","动手做题"]];
  const tools=element("div","","guide-switches");
  const stages=labels.map(([en,zh],index)=>button(en,zh,()=>show(index)));
  tools.append(...stages);
  if (standalone) tools.append(practiceButton("button primary guide-quick-practice"));
  guide.append(tools,plate);

  function parts(pieces) {
    const row=element("div","","guide-roles");
    for(const [english,role] of pieces){
      const chunk=element("span","","guide-role");
      const word=element("strong",english);
      word.lang="en";
      const label=element("small",role);
      label.lang="zh-CN";
      chunk.append(word,label);
      row.append(chunk);
    }
    return row;
  }

  function show(current) {
    stages.forEach((control,index)=>control.setAttribute("aria-pressed",String(index===current)));
    plate.replaceChildren();
    if (current===0) {
      const contrast=exampleCards([
        ["Be as the main verb","be 表示所在位置","She is in the office.","她在办公室。","Where is she?","她在哪里？"],
        ["Ordinary action verb","实义动词表示工作","She works in the office.","她在办公室工作。","Where does she work?","她在哪里工作？"]
      ]);
      const examples=element("ol","","guide-transform");
      const rows=[
        [["Find the part to ask about","找出要提问的部分"],[["He","主语"],["likes","谓语"],["music.","提问部分"]],"他喜欢音乐。"],
        [["Make a yes–no question","先变成一般疑问句"],[["Does","助动词"],["he","主语"],["like","动词原形"],["music?","原宾语"]],"他喜欢音乐吗？"],
        [["Put the question word first","把疑问词放在句首"],[["What","疑问词"],["does","助动词"],["he","主语"],["like?","动词原形"]],"他喜欢什么？"]
      ];
      for(const [step,pieces,translation] of rows){
        const item=element("li");
        item.append(bilingual(element("h3"),...step),parts(pieces),element("p",translation,"guide-translation"));
        examples.append(item);
      }
      const note=bilingual(element("p","","guide-note"),"Use does with he, she or it. Use do with I, you, we or they. After do or does, use the base verb.",
        "he、she、it 用 does。I、you、we、they 用 do。do 或 does 后，实义动词用原形。");
      const links=element("div","","training-actions");
      links.append(button("Try a different subject","换个主语试试",()=>show(1),"button primary"));
      if (!standalone) links.append(guidedRoundLink());
      links.append(practiceButton());
      plate.append(contrast,examples,note,links);
    } else if (current===1) {
      const subjects=[["he","他",true],["she","她",true],["you","你",false],["my colleague","我的同事",true],["my colleagues","我的同事们",false]];
      const questions=[["What","喜欢什么","like","喜欢什么？"],["Where","在哪里工作","work","在哪里工作？"],
        ["When","什么时候学习","study","什么时候学习？"],["Why","为什么步行上学","walk to school","为什么步行上学？"]];
      const subject = element("select");
      const question = element("select");
      const subjectLabel=bilingual(element("label"),"Subject","选择主语");
      const questionLabel=bilingual(element("label"),"Question","选择提问内容");
      subjects.forEach(([en,zh],index)=>{const option=element("option",en+" · "+zh);option.value=String(index);subject.append(option);});
      questions.forEach(([en,zh],index)=>{const option=element("option",en+" · "+zh);option.value=String(index);question.append(option);});
      subject.value="0";question.value="0";
      subjectLabel.append(subject);questionLabel.append(question);
      const controls=element("div","","guide-selectors");
      controls.append(subjectLabel,questionLabel);
      const output=element("div","","guide-output");
      output.setAttribute("aria-live","polite");
      const paint=()=>{
        const [person,personZh,third]=subjects[Number(subject.value)];
        const [wh,,verb,action]=questions[Number(question.value)];
        const auxiliary=third?"does":"do";
        const sentence=[wh,auxiliary,person,verb+"?"].join(" ");
        output.replaceChildren(parts([[wh,"疑问词"],[auxiliary,"助动词"],[person,"主语"],[verb+"?","动词原形及必要成分"]]),
          element("p",personZh+action,"guide-translation"),
          button("Play this question","朗读这句",()=>speak(sentence)));
      };
      subject.addEventListener("change",paint);question.addEventListener("change",paint);paint();
      plate.append(controls,output,practiceButton());
    } else {
      const focus=exampleCards([
        ["Ask about the action","问他在做什么","He is working in the office.","提问部分：working","What is he doing in the office?","他正在办公室做什么？"],
        ["Ask about the place","问他在哪里","He is working in the office.","提问部分：in the office","Where is he working?","他正在什么地方工作？"]
      ]);
      const sheet=element("details","","guide-notebook");
      const lines=[
        "be 动词：疑问词 + am/is/are + 主语？  Where is she? 她在哪里？",
        "普通实义动词：疑问词 + do/does + 主语 + 动词原形？ What does she like? 她喜欢什么？",
        "提问的对象决定疑问词。先判断谓语类型，再选择助动词或 be，保留必要成分。",
        "以上 do/does 示例用于一般现在时的非主语提问。Who works here? 里的 Who 自己就是主语。"
      ];
      const copy=button("Copy notes","复制笔记",async()=>{
        try {
          await navigator.clipboard.writeText(lines.join("\n"));
          bilingual(copy,"Copied","已复制");
        } catch { bilingual(copy,"Select and copy","请选择文字复制"); }
      });
      sheet.append(bilingual(element("summary"),"Key notes","核心知识笔记"),...lines.map(line=>element("p",line)),copy);
      plate.append(focus,sheet,bilingual(element("p","","guide-note"),"Choose the question word, decide between do and does, then use the base form.",
        "先选疑问词，再判断 do 还是 does，最后写实义动词原形。点英文或中文都能查词。"),practiceButton());
      if (!standalone) plate.append(" ",guidedRoundLink());
    }
  }

  function guidedRoundLink() {
    const link=bilingual(element("a","","button secondary"),"7-question guided round","七题引导练习");
    link.href="#train-topic-wh-main/guided";
    return link;
  }

  show(0);
  return guide;
};
