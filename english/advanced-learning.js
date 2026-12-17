"use strict";

globalThis.EnglishFlowAdvanced = (() => {
  const topics = globalThis.EnglishFlowTopicPractice;
  const retests = globalThis.EnglishFlowTopicRetests;
  const rounds = new Map();
  for (const [id, questions] of Object.entries(topics)) {
    rounds.set(id,{id,retest:false,questions});
    rounds.set(id+"/retest",{id,retest:true,first:id,questions:retests[id]});
  }
  const guided=globalThis.EnglishFlowGuidedQuestions;
  if (guided) {
    const first="wh-main/guided";
    const next="wh-main/guided-retest";
    rounds.set(first,{id:"wh-main",retest:false,guided:true,next,hints:guided.first,
      questions:guided.first.map(([prompt,answers])=>[prompt,...answers])});
    rounds.set(next,{id:"wh-main",retest:true,guided:true,first,hints:guided.retest,
      questions:guided.retest.map(([prompt,answers])=>[prompt,...answers])});
  }
  const passages = globalThis.EnglishFlowListening;
  const reading = globalThis.EnglishFlowStudy.reading;
  const challenges = globalThis.EnglishFlowChallenges;
  const byId = new Map(passages.map(passage => [passage.id, passage]));
  const clean = value => typeof value === "string" ? value.slice(0, 4000) : "";
  const normalize = value => clean(value).trim().toLowerCase()
    .replace(/’/gu, "'").replace(/[?!.，,。？！]+$/u, "").replace(/\s+/gu, " ");
  const tokens = value => normalize(value).match(/[a-z0-9]+(?:'[a-z0-9]+)?/gu) ?? [];

  function checkDictation(text, reference) {
    const expected = tokens(reference);
    const submitted = tokens(text);
    let row = new Uint16Array(submitted.length + 1);
    for (const word of expected) {
      const next = new Uint16Array(row.length);
      for (let j = 1; j < next.length; j += 1) {
        next[j] = word === submitted[j - 1] ? row[j - 1] + 1 : Math.max(row[j], next[j - 1]);
      }
      row = next;
    }
    return { matched:row[submitted.length], expected:expected.length, submitted:submitted.length };
  }

  function restore(raw) {
    const state = { topics:Object.create(null), listening:Object.create(null), passage:passages[0].id,
      reading:Object.create(null),readingMode:"sentence",challenges:Object.create(null),challengeLevel:"mixed" };
    for (const [key, round] of rounds) {
      const previous = raw?.topics?.[key];
      if (!Array.isArray(previous) || (round.retest && !isSubmitted(state.topics[round.first]))) continue;
      const entries = round.questions.map((_, index) => {
        const entry = previous[index];
        const lookups=Array.isArray(entry?.lookups)
          ? [...new Set(entry.lookups.filter(word=>typeof word==="string"&&word.length>0&&word.length<=72))].slice(0,50):[];
        return {text:clean(entry?.text), submitted:entry?.submitted === true,lookups};
      });
      if (!isSubmitted(entries)) for (const entry of entries) entry.submitted = false;
      state.topics[key] = entries;
    }
    for (const id of byId.keys()) {
      const previous = raw?.listening?.[id];
      if (!previous) continue;
      const text = clean(previous.text);
      state.listening[id] = {text, submitted:Boolean(text.trim() && previous.submitted === true), transfer:clean(previous.transfer)};
    }
    if (byId.has(raw?.passage)) state.passage = raw.passage;
    if (["sentence","passage","writing"].includes(raw?.readingMode)) state.readingMode=raw.readingMode;
    for (const [id,task] of Object.entries(reading)) {
      const previous=raw?.reading?.[id];
      if(!Array.isArray(previous?.answers))continue;
      const answers=task.units.map((_,index)=>clean(previous.answers[index]));
      state.reading[id]={answers,submitted:previous.submitted===true&&answers.some(answer=>answer.trim())};
    }
    if(typeof raw?.challengeLevel==="string"&&Object.hasOwn(challenges,raw.challengeLevel)){
      state.challengeLevel=raw.challengeLevel;
    }
    for(const [id,task] of Object.entries(challenges)){
      const previous=raw?.challenges?.[id];
      if(!Array.isArray(previous?.answers))continue;
      const answers=task.items.map((item,index)=>{
        const value=clean(previous.answers[index]);
        if(!item.options)return value;
        return item.options.some((_,choice)=>String(choice)===value)?value:"";
      });
      state.challenges[id]={answers,submitted:previous.submitted===true&&answers.some(answer=>answer.trim())};
    }
    return state;
  }

  function gradeTopic(key, index, text) {
    const prompt = rounds.get(key)?.questions[index];
    if (!prompt) return "blank";
    const result=globalThis.EnglishFlowTranslation.assess(text,prompt.slice(1)).kind;
    return result==="accepted"?"correct":result==="blank"?"blank":"review";
  }

  function isSubmitted(entries) {
    return Boolean(entries?.length && entries.every(entry=>entry.submitted) && entries.some(entry=>normalize(entry.text)));
  }

  function submittedTopicRounds(state) {
    return Object.entries(state?.topics ?? {}).flatMap(([key,entries]) => {
      const round=rounds.get(key);
      if (!round || !isSubmitted(entries)) return [];
      const results=entries.map((entry,index)=>gradeTopic(key,index,entry.text));
      return [{key,id:round.id,retest:round.retest,answered:results.filter(result=>result!=="blank").length}];
    });
  }

  function suggestReview(state, current, available) {
    const sameGroup = available.filter(topic => topic.id !== current.id && topic.group === current.group);
    const attempted = topic => isSubmitted(state.topics[topic.id]);
    const needsReview = topic => {
      const retestKey = topic.id+"/retest";
      const key = isSubmitted(state.topics[retestKey]) ? retestKey : topic.id;
      return state.topics[key]?.some((entry,index) =>
        entry.submitted && gradeTopic(key,index,entry.text)==="review");
    };
    return sameGroup.find(needsReview) ?? sameGroup.find(topic => !attempted(topic));
  }

  function mount({find, element, bilingual, button, tableWithHead, getState, rememberTopic, onStudy, save, speak, playbackBar, sampleButtons, renderProgress,translationHint,translationNotes,wordSupport,buildLessonGuide,saveConsultedWords}) {
    let visibleRound;
    let updateConsults;
    function recordLookup(index,value) {
      const entry=getState().topics[visibleRound]?.[Number(index)];
      if (!entry||entry.submitted||entry.lookups.includes(value)||entry.lookups.length>=50) return;
      entry.lookups.push(value);
      save();
      updateConsults?.();
    }
    function textInput(label, translation, value, onInput, limit, lang="en") {
      const wrapper = bilingual(element("label"), label, translation);
      const input = element("textarea");
      input.lang = lang;
      input.rows = 3;
      input.maxLength = limit;
      input.value = value;
      input.addEventListener("input", () => onInput(input.value));
      wrapper.append(input);
      return wrapper;
    }

    function renderTopic(key) {
      visibleRound=key;
      updateConsults=null;
      const panel = find("topic-practice");
      const round = rounds.get(key);
      if (!round) {
        panel.replaceChildren(bilingual(element("p"),"Topic unavailable.","未找到该知识点。"));
        return;
      }
      const {id,retest,questions} = round;
      const topic = globalThis.FlowCatalog?.topicById.get(id);
      const title = bilingual(element("h1"), topic?.title ?? "Grammar practice", topic?.zh ?? "语法练习");
      const back = bilingual(element("a"), "Back to explanation", "返回讲解");
      back.href = "#topic-" + id;
      const state = getState();
      if (retest && !isSubmitted(state.topics[round.first])) {
        const start = bilingual(element("a"),"Open the first round","打开首轮");
        start.href = "#train-topic-" + round.first;
        panel.replaceChildren(back,title,bilingual(element("p"),"Complete the first round first.","请先完成首轮。"),start);
        return;
      }
      const entries = state.topics[key] ??= questions.map(() => ({text:"", submitted:false,lookups:[]}));
      const stage = bilingual(element("p","","minor"),...(retest ? ["Fresh retest","新语境复测"] : ["First round","首轮练习"]));
      if (isSubmitted(entries)) {
        const table = tableWithHead([["No.","题号"],["Question","原题"],["Your answer","你的答案"],
          ["Reference answer","参考答案"],["Result","结果"]],"feedback-table");
        const body = element("tbody");
        const labels = {blank:["Unanswered","未作答"], correct:["Matched","符合参考表达"], review:["Needs review","待复核"]};
        let matched = 0;
        let pending = 0;
        const breakdown={withHelp:[0,0],withoutHelp:[0,0]};
        const followUp=element("section","","guided-follow-up");
        followUp.append(bilingual(element("h2"),"Review the questions to improve","集中讲解错题"));
        for (const [index,entry] of entries.entries()) {
          const [prompt,...references] = questions[index];
          const row = element("tr");
          const result = gradeTopic(key,index,entry.text);
          if (result === "correct") matched += 1;
          if (result === "review") pending += 1;
          if(result!=="blank"){
            const counts=entry.lookups.length?breakdown.withHelp:breakdown.withoutHelp;
            counts[1]+=1;
            if(result==="correct")counts[0]+=1;
          }
          const examples=element("td");
          for(const reference of references){
            const line=element("p",reference);
            line.append(" ",button("Play","朗读",()=>speak(reference),"voice-chip"));
            examples.append(line);
          }
          const feedback=element("td");
          const verdict=bilingual(element("span"),...labels[result]);
          verdict.dataset.feedback=result;
          feedback.append(verdict,...translationNotes(entry.text,references,verdict));
          if(result!=="blank")feedback.append(entry.lookups.length?
            bilingual(element("p","","minor"),"Looked up","本题查过词"):
            bilingual(element("p","","minor"),"No lookup","本题未查词"));
          if(round.guided&&result==="review") {
            const note=element("div","","guided-correction");
            note.append(bilingual(element("h3"),"Question "+(index+1),"第 "+(index+1)+" 题"),
              element("p",prompt),
              bilingual(element("p","","guide-note"),"Compare the part you are asking about and the auxiliary.",
                "先确认所问成分，再核对 do/does、动词原形和需要保留的限定词。"),
              element("p",references[0],"guide-question"),...translationNotes(entry.text,references),...wordSupport(references));
            followUp.append(note);
          }
          examples.append(...wordSupport(references));
          row.append(element("td",String(index+1)),element("td",prompt),element("td",entry.text),examples,feedback);
          body.append(row);
        }
        table.append(body);
        const wrapper = element("div","","vocabulary-scroll");
        wrapper.append(table);
        const passed = matched / entries.length >= .9;
        const status = bilingual(element("p"),...(passed ? ["Round passed","本轮通过"] : pending ?
          ["Review pending","本轮待复核"] : ["More practice needed","本轮待巩固"]));
        const relatedRound = retest ? round.first : round.next??id+"/retest";
        const link = bilingual(element("a"),...(retest ? ["First-round results","查看首轮结果"] :
          isSubmitted(state.topics[relatedRound]) ? ["Retest results","查看复测结果"] :
            ["Fresh retest","开始新语境复测"]));
        link.href = "#train-topic-"+relatedRound;
        const summary=element("div","","guided-scores");
        for(const [labels,[right,total]] of [
          [["Matched","匹配参考表达"],[matched,entries.length]],
          [["Looked up","查词后作答"],breakdown.withHelp],
          [["No lookup","未查词作答"],breakdown.withoutHelp]
        ])summary.append(bilingual(element("p"),labels[0]+" "+right+"/"+total,labels[1]+" "+right+"/"+total));
        panel.replaceChildren(back,title,stage,status,summary,playbackBar(),wrapper);
        if(followUp.children.length>1)panel.append(followUp);
        panel.append(link);
        const challenge=bilingual(element("a","","button secondary"),"Try a challenge","进入综合挑战");
        challenge.href="#training-challenge";
        panel.append(" ",challenge);
        const recommendation = globalThis.FlowCatalog && topic &&
          suggestReview(state,topic,globalThis.FlowCatalog.topics);
        if (recommendation) {
          const weak = state.topics[recommendation.id]?.some(entry=>entry.submitted);
          const heading = weak ? ["Review a related topic","回顾相关薄弱项"] : ["Try a related topic","练习相关知识点"];
          const link = bilingual(element("a"),recommendation.title,recommendation.zh);
          link.href = (weak ? "#topic-" : "#train-topic-")+recommendation.id;
          const related = bilingual(element("p"),...heading);
          related.append(" · ",link);
          panel.append(related);
        }
        return;
      }
      const form = element("form");
      form.className="guided-question-list";
      const meter=element("progress");
      meter.max=entries.length;
      meter.setAttribute("aria-label","Questions entered · 已填写题目");
      const count=element("p","","minor");
      const consulted=element("div","","guided-lookup-log");
      const refreshCounts=()=>{
        const attempted=entries.filter(entry=>entry.text.trim()).length;
        const queried=[...new Set(entries.flatMap(entry=>entry.lookups))];
        meter.value=attempted;
        bilingual(count,attempted+" / "+entries.length+" entered","已填写 "+attempted+" / "+entries.length+" 题");
        bilingual(consulted,"Words checked: "+queried.length,"本轮查词 "+queried.length+" 个");
        if(queried.length)consulted.append(element("p",queried.join(" · "),"guide-consulted"));
      };
      updateConsults=refreshCounts;
      refreshCounts();
      form.append(count,meter);
      for (const [index,entry] of entries.entries()) {
        const [prompt] = questions[index];
        const card = element("section", "", "guided-question");
        card.dataset.topicQuestion=String(index);
        card.append(element("h2",(index+1)+". "+prompt));
        const hints=round.hints?.[index]?.[2]??[];
        if(hints.length){
          const terms=bilingual(element("p","","guide-hints"),"Vocabulary","词汇提示");
          for(const word of hints){
            const hint=button(word,"查词",null,"inline-word");
            hint.dataset.lookupWord=word;
            terms.append(" ",hint);
          }
          card.append(terms);
        }
        card.append(textInput("Your English answer","你的英文回答",entry.text,value => {
          entry.text=value;
          if(value.trim())rememberTopic(key);
          save();
          refreshCounts();
        }, 4000));
        form.append(card);
      }
      const status = element("p");
      status.setAttribute("role","status");
      const submit = button("Submit round","提交本轮",null,"button primary");
      submit.type = "submit";
      form.append(consulted,submit,status);
      form.addEventListener("submit",event => {
        event.preventDefault();
        if (isSubmitted(entries)) return;
        if (entries.every((entry,index) => gradeTopic(key,index,entry.text) === "blank")) {
          bilingual(status,"Enter at least one answer.","请先填写至少一道题。");
          return;
        }
        for (const entry of entries) entry.submitted = true;
        if(round.guided)saveConsultedWords(entries.flatMap(entry=>entry.lookups));
        rememberTopic(key);
        onStudy();
        save();
        renderTopic(key);
        renderProgress();
        panel.querySelector("a")?.focus();
      });
      const relatedWords=wordSupport([topic?.example??"",...questions.map(([,reference])=>reference)],{preview:true,limit:3});
      const intro=topic&&!retest&&!round.guided?[buildLessonGuide(topic,form)]:[];
      panel.replaceChildren(back,title,stage,...intro,translationHint(),...relatedWords,form);
    }

    function renderListening() {
      const panel = find("listening-practice");
      const state = getState();
      const passage = byId.get(state.passage);
      const entry = state.listening[passage.id] ??= {text:"",submitted:false,transfer:""};
      const label = bilingual(element("label"),"Listening set","听力篇目");
      const select = element("select");
      for (const item of passages) {
        const option = element("option", item.level.join(" · ")+" — "+item.title.join(" · "));
        option.value = item.id;
        select.append(option);
      }
      select.value = passage.id;
      select.addEventListener("change",()=>{
        state.passage=select.value;
        save();
        renderListening();
        find("listening-practice").querySelector("select")?.focus();
      });
      label.append(select);
      const heading = bilingual(element("h3"),...passage.title);
      panel.replaceChildren(label,heading,playbackBar(passage.script));
      if (!entry.submitted) {
        const preview={station:"go time plan",garden:"care project volunteer",evidence:"research evidence compare"};
        panel.append(...wordSupport([preview[passage.id]],{preview:true}));
        const status = element("p");
        status.setAttribute("role","status");
        panel.append(textInput("Write what you hear","写下你听到的内容",entry.text,value=>{
          entry.text=value;
          save();
        }, 4000),button("Check dictation","核对听写",()=>{
          if (!tokens(entry.text).length) {
            bilingual(status,"Enter at least one English word.","请先写下至少一个英文词。");
            return;
          }
          entry.submitted=true;
          onStudy();
          save();
          renderListening();
          renderProgress();
        }),status);
        return;
      }
      const score = checkDictation(entry.text,passage.script);
      const feedback = bilingual(element("p"),"Word order match "+score.matched+" / "+score.expected,
        "按词序匹配 "+score.matched+" / "+score.expected+" 个参考词，听写共 "+score.submitted+" 词。");
      feedback.dataset.feedback=score.matched===score.expected&&score.matched===score.submitted?"correct":"error";
      const transcript = element("p",passage.script);
      transcript.lang = "en";
      const translation = element("p",passage.translation);
      translation.lang = "zh-CN";
      panel.append(feedback,bilingual(element("strong"),"Your dictation","你的听写"),element("p",entry.text),
        bilingual(element("strong"),"Transcript","听力原文"),transcript,translation,
        bilingual(element("strong"),"Sentence structure","句子结构"),element("p",passage.structure),
        ...wordSupport([passage.script],{limit:4}));
      const repeat = element("details");
      repeat.append(bilingual(element("summary"),"Shadow and retell","跟读与复述"),
        bilingual(element("p"),"Replay one sentence and say it aloud. Then close the transcript and retell the idea in your own words.",
          "逐句播放并跟读，随后收起原文，用自己的话复述大意。"));
      for (const [index, sentence] of (passage.script.match(/[^.!?]+[.!?]+/gu) ?? []).entries()) {
        repeat.append(button("Play sentence "+(index+1),"播放第 "+(index+1)+" 句",()=>speak(sentence.trim())));
      }
      const reading = element("details");
      reading.append(bilingual(element("summary"),"Read the transcript","精读和对照译文"),transcript,translation);
      panel.append(reading,repeat,
        bilingual(element("strong"),"Transfer task","迁移练习"),element("p",passage.transfer),
        textInput("Write a new example","写一个新例子",entry.transfer,value=>{
          entry.transfer=value;
          save();
        }, 4000));
    }

    const bySentence=text=>text.match(/[^.!?]+(?:[.!?]+|$)/gu)?.map(part=>part.trim())??[text];

    function renderReading(containerId) {
      const panel=find(containerId);
      const state=getState();
      const complex=containerId==="structure-practice";
      const mode=complex?"complex":state.readingMode;
      const task=reading[mode];
      const entry=state.reading[mode]??={answers:task.units.map(()=>""),submitted:false};
      const writing=mode==="writing";
      const paragraphs=mode==="passage"||writing;
      panel.replaceChildren();
      if(!complex){
        const label=bilingual(element("label","","reading-mode"),"Practice type","题型");
        const select=element("select");
        select.dataset.readingMode="true";
        for(const id of ["sentence","passage","writing"]){
          const option=element("option",reading[id].label.join(" · "));
          option.value=id;
          select.append(option);
        }
        select.value=mode;
        select.addEventListener("change",()=>{
          state.readingMode=select.value;
          save();
          renderReading(containerId);
          panel.querySelector("select")?.focus();
        });
        label.append(select);
        panel.append(label);
      }
      const title=bilingual(element("h3"),...task.title);
      title.tabIndex=-1;
      const completeAudio=paragraphs&&(!writing||entry.submitted)?
        task.units.flatMap(([english])=>bySentence(english)):null;
      panel.append(title,playbackBar(completeAudio,["Play passage","朗读全文"]));
      if(writing&&!entry.submitted)panel.append(translationHint(),
        ...wordSupport(task.units.map(([english])=>english),{preview:true,limit:3}));
      const list=element("ol","","reading-units");
      for(const [index,[english,chinese,structure]] of task.units.entries()){
        const row=element("li");
        const source=element("p",writing?chinese:english);
        source.lang=writing?"zh-CN":"en";
        row.append(source);
        if(!writing||entry.submitted){
          const labels=paragraphs?["Play paragraph","朗读本段"]:["Play sentence","朗读本句"];
          row.append(button(...labels,()=>speak(paragraphs?bySentence(english):english),"voice-chip"));
        }
        if(mode==="passage"&&index===0){
          row.append(bilingual(element("p","","minor"),"Device voice · library","设备发音 · library"),sampleButtons());
        }
        if(structure){
          const explanation=element("p",structure,"reading-breakdown");
          explanation.lang="zh-CN";
          explanation.hidden=true;
          const toggle=button("Show structure","看拆解",()=>{
            explanation.hidden=!explanation.hidden;
            toggle.setAttribute("aria-expanded",String(!explanation.hidden));
            bilingual(toggle,...(explanation.hidden?["Show structure","看拆解"]:["Hide structure","收起拆解"]));
          },"voice-chip");
          toggle.setAttribute("aria-expanded","false");
          row.append(" ",toggle,explanation);
        }
        if(!writing||entry.submitted)row.append(...wordSupport([english],{preview:!entry.submitted}));
        if(entry.submitted){
          const reference=element("p",writing?english:chinese);
          reference.lang=writing?"en":"zh-CN";
          row.append(bilingual(element("strong"),"Your translation","你的译文"),element("p",entry.answers[index]||"—"),
            bilingual(element("strong"),"Reference translation","参考译文"),reference);
          if(writing)row.append(...translationNotes(entry.answers[index],[english]));
        }else{
          const lang=writing?"en":"zh-CN";
          row.append(textInput(writing?"Your English translation":"Your Chinese translation",writing?"填写英文译文":"填写中文译文",
            entry.answers[index],value=>{
              entry.answers[index]=value;
              save();
            },4000,lang));
        }
        list.append(row);
      }
      panel.append(list);
      if(entry.submitted)return;
      const status=element("p");
      status.setAttribute("role","status");
      panel.append(button("Compare translation","对照参考译文",()=>{
        if(!entry.answers.some(answer=>answer.trim())){
          bilingual(status,"Translate at least one item first.","请至少完成一项翻译。");
          return;
        }
        entry.submitted=true;
        onStudy();
        save();
        renderReading(containerId);
        renderProgress();
        panel.querySelector("h3")?.focus();
      },"button primary"),status);
    }

    function renderChallenge() {
      const panel=find("challenge-practice");
      const state=getState();
      const id=state.challengeLevel;
      const task=challenges[id];
      const entry=state.challenges[id];
      const label=bilingual(element("label","","reading-mode"),"Target level","选择目标难度");
      const select=element("select");
      select.dataset.challengeLevel="true";
      for(const [key,deck] of Object.entries(challenges)){
        const option=element("option",deck.title.join(" · "));
        option.value=key;
        select.append(option);
      }
      select.value=id;
      select.addEventListener("change",()=>{
        state.challengeLevel=select.value;
        save();
        renderChallenge();
        panel.querySelector("select")?.focus();
      });
      label.append(select);
      panel.replaceChildren(label,bilingual(element("p","","challenge-focus"),...task.focus),
        bilingual(element("p","","minor"),task.items.length+" original practice tasks","本档 "+task.items.length+" 道原创练习"));
      if(!entry?.submitted){
        const preview={mixed:"study time work",cet4:"book open volunteer",cet6:"project result research",
          postgrad2:"value alternative support",postgrad1:"value care condition",ielts:"appointment compare explain",toefl:"research measure support"};
        panel.append(...wordSupport([preview[id]],{preview:true,limit:3}));
      }
      if(!entry){
        panel.append(button("Start challenge","开始本档挑战",()=>{
          state.challenges[id]={answers:task.items.map(()=>""),submitted:false};
          save();
          renderChallenge();
          panel.querySelector("h3")?.focus();
        },"button primary"));
        return;
      }
      const title=bilingual(element("h3"),...task.title);
      title.tabIndex=-1;
      panel.append(title);
      if(task.items.some(item=>item.audio||item.listen))panel.append(playbackBar());
      const translation=id==="mixed"||id==="cet4";
      if(translation&&!entry.submitted)panel.append(translationHint());
      const set=element("ol","","reading-units");
      for(const [index,item] of task.items.entries()){
        const row=element("li");
        const listening=item.listen||item.audio;
        if(item.source&&(!listening||entry.submitted))row.append(element("p",item.source));
        if(item.audio)row.append(sampleButtons());
        else if(item.listen)row.append(button("Play talk","朗读听力材料",()=>speak(bySentence(item.source)),"voice-chip"));
        const question=bilingual(element("p","","challenge-question"),item.prompt,item.zh);
        row.append(question);
        const answer=entry.answers[index];
        if(entry.submitted){
          const selected=item.options?item.options[Number(answer)]:answer;
          const reference=item.options?item.options[item.correct]:item.reference;
          if(item.options){
            const result=answer===""?"blank":Number(answer)===item.correct?"correct":"error";
            const labels={blank:["Unanswered","未作答"],correct:["Correct","正确"],error:["Incorrect","答错了"]};
            const verdict=bilingual(element("p"),...labels[result]);
            verdict.dataset.feedback=result;
            row.append(verdict);
          }
          row.append(bilingual(element("strong"),"Your answer","你的答案"),element("p",answer?selected:"—"),
            bilingual(element("strong"),"Reference answer","参考答案"),element("p",reference),element("p",item.note));
          if(translation&&!item.options)row.append(...translationNotes(answer,[reference]));
          row.append(...wordSupport([reference,item.source??"",task.items[0].source??""]));
        }else if(item.options){
          const options=bilingual(element("label"),"Your choice","请选择");
          const choice=element("select");
          const blank=element("option","Choose an answer · 请选择答案");
          blank.value="";
          choice.append(blank);
          for(const [number,text] of item.options.entries()){
            const option=element("option",text);
            option.value=String(number);
            choice.append(option);
          }
          choice.value=answer;
          choice.addEventListener("change",()=>{entry.answers[index]=choice.value;save();});
          options.append(choice);
          row.append(options);
        }else{
          const lang=["postgrad1","postgrad2","cet6"].includes(id)?"zh-CN":"en";
          row.append(textInput("Your answer","你的答案",answer,value=>{entry.answers[index]=value;save();},4000,lang));
        }
        set.append(row);
      }
      panel.append(set);
      if(entry.submitted)return;
      const status=element("p");
      status.setAttribute("role","status");
      panel.append(button("Submit challenge","提交挑战",()=>{
        if(entry.submitted)return;
        if(!entry.answers.some(answer=>answer.trim())){
          bilingual(status,"Answer at least one question.","请至少作答一道题。");
          return;
        }
        entry.submitted=true;
        onStudy();
        save();
        renderChallenge();
        renderProgress();
        panel.querySelector("h3")?.focus();
      },"button primary"),status);
    }

    return { renderTopic, renderListening, renderReading, renderChallenge, recordLookup };
  }

  return { restore, gradeTopic, submittedTopicRounds, suggestReview, checkDictation, mount };
})();
