"use strict";

const playbackRates = [0.5, 0.75, 1, 1.25, 1.5, 1.75];
const phoneticGroups=globalThis.EnglishFlowPhonetics;
const phoneticSymbols=new Set(phoneticGroups.flatMap(group=>group.sounds.map(sound=>sound.symbol)));
const learningWords=globalThis.EnglishFlowWords;

const EnglishFlow = (() => {
  const questions = [
    { id: "work", prompt: "你姐姐在哪里工作？", cue: "Ask about a place.", answers: ["Where does your sister work?"], rule: "Use does with your sister. Work stays in its base form.", words: ["where", "work"] },
    { id: "leave", prompt: "他们昨天几点离开的？", cue: "Ask about a specific time in the past.", answers: ["What time did they leave yesterday?", "At what time did they leave yesterday?"], rule: "Use did for the past. Follow it with leave, the base form.", words: ["leave", "yesterday"] },
    { id: "walk", prompt: "你为什么步行去上学？", cue: "Ask for a reason.", answers: ["Why do you walk to school?", "Why do you go to school on foot?"], rule: "Use why for a reason and do with you in the present simple.", words: ["why", "walk"] },
    { id: "subject", prompt: "谁每天早上做早餐？", cue: "Ask who performs the action.", answers: ["Who makes breakfast every morning?", "Who cooks breakfast every morning?", "Who prepares breakfast every morning?"], rule: "Who is the subject here. In an ordinary affirmative question, put makes straight after who.", words: ["breakfast", "morning"] }
  ];
  const dictionary = {
    coast: { meaning: "海岸", example: "They live near the coast." },
    improves: { meaning: "提高；改善（第三人称单数）", example: "She improves with practice." },
    programme: { meaning: "节目；计划", example: "The programme starts at nine." },
    calendar: { meaning: "日历", example: "The calendar is on the desk." },
    colleague: { meaning: "同事", example: "My colleague works nearby." },
    develop: { meaning: "开发；发展", example: "They develop new tools." },
    improve: { meaning: "改善；提高", example: "She wants to improve her English." },
    infant: { meaning: "婴儿", example: "The infant is asleep." },
    modern: { meaning: "现代的", example: "They work in a modern building." },
    office: { meaning: "办公室", example: "Where is your office?" },
    software: { meaning: "软件", example: "They develop software." },
    surname: { meaning: "姓氏", example: "What is your surname?" },
    breakfast: { meaning: "早餐", example: "Who makes breakfast?" },
    leave: { meaning: "离开", example: "What time did they leave?" },
    morning: { meaning: "早上", example: "She reads every morning." },
    walk: { meaning: "步行", example: "I walk to school." },
    where: { meaning: "在哪里", example: "Where does she work?" },
    why: { meaning: "为什么", example: "Why do you walk to school?" },
    work: { meaning: "工作", example: "Where does your sister work?" },
    yesterday: { meaning: "昨天", example: "They left yesterday." }
  };
  const ipa = {
    breakfast:"/ˈbrekfəst/", calendar:"/ˈkælɪndə/", coast:"/kəʊst/", colleague:"/ˈkɒliːɡ/",
    develop:"/dɪˈveləp/", improve:"/ɪmˈpruːv/", improves:"/ɪmˈpruːvz/", infant:"/ˈɪnfənt/",
    leave:"/liːv/", modern:"/ˈmɒdn/", morning:"/ˈmɔːnɪŋ/", office:"/ˈɒfɪs/",
    programme:"/ˈprəʊɡræm/", software:"/ˈsɒftweə/", surname:"/ˈsɜːneɪm/",
    walk:"/wɔːk/", where:"/weə/", why:"/waɪ/", work:"/wɜːk/", yesterday:"/ˈjestədeɪ/"
  };
  for (const word of Object.keys(dictionary)) dictionary[word].ipa = ipa[word];
  for (const [word,card] of learningWords.cards) {
    if (!Object.hasOwn(dictionary,word)) dictionary[word]={meaning:card.meaning,example:card.example[0]};
  }
  const isCount = (value) => Number.isSafeInteger(value) && value >= 0;
  const hasWord = (word) => Object.hasOwn(dictionary, word);
  function definition(word) {
    if (hasWord(word)) return dictionary[word];
    if (typeof word!=="string"||word.length>50||!/^[a-z]+(?:[-'][a-z]+)*$/u.test(word)) return null;
    const entry=globalThis.EnglishFlowPageLookup?.englishEntry(word);
    if (entry) dictionary[word]=entry;
    return entry??null;
  }
  const reviewPrompt = word => Object.hasOwn(globalThis.EnglishFlowStudy.reviewPrompts,word)
    ? globalThis.EnglishFlowStudy.reviewPrompts[word] : learningWords.cards.get(word)?.example.slice().reverse()??
      (hasWord(word)?["根据释义写出英文词："+dictionary[word].meaning,word]:null);
  function checkAnswer(question, answer) {
    return globalThis.EnglishFlowTranslation.assess(answer,question.answers).kind==="accepted";
  }

  function importHistory(state, history) {
    if (state.history || !history ||
        !isCount(history.total) || !isCount(history.recentCorrect) ||
        !isCount(history.recentTotal) || history.recentTotal === 0 ||
        history.recentCorrect > history.recentTotal || history.recentTotal > history.total) {
      return false;
    }
    state.history = { total: history.total, recentCorrect: history.recentCorrect, recentTotal: history.recentTotal };
    return true;
  }

  function applyProfile(state, profile) {
    if (profile?.format !== 1 || !Array.isArray(profile.words) || profile.words.length > 100 ||
        !isCount(profile.historicalLookups) || profile.historicalLookups < profile.words.length) return false;
    const revision = profile.revision ?? 1;
    if (![1, 2].includes(revision) || revision <= (state.profile?.revision ?? 0)) return false;
    const valid = { history: null };
    if (!importHistory(valid, profile.history)) return false;
    const words = [...new Set(profile.words.filter(word => typeof word === "string" && hasWord(word)))];
    if (words.length !== profile.words.length) return false;
    if (state.profile && Object.keys(valid.history).some(key => valid.history[key] !== state.history?.[key])) return false;
    if (!state.history) state.history = valid.history;
    state.profile = { revision, historicalLookups: profile.historicalLookups, words, focus: "wh-main" };
    return true;
  }

  const rounds = globalThis.EnglishFlowStudy.rounds;
  function getQuestions(state) { return state.round < 0 ? questions : rounds[state.round]; }

  function answerEntry(question, text, assisted) {
    return { id:question.id, text, assisted:Boolean(assisted), result:!text.trim() ? "blank" : checkAnswer(question,text) ? "correct" : "review" };
  }

  function getTotal(state) {
    return (state.history?.total ?? 0) + [state.answers, ...state.sessions.map(session=>session.answers)]
      .flat().filter(answer=>answer.result!=="blank").length +
      globalThis.EnglishFlowAdvanced.submittedTopicRounds(state.extended).reduce((total,round)=>total+round.answered,0);
  }

  const studyDayFormatter = new Intl.DateTimeFormat("en-CA", {
    timeZone:"Asia/Shanghai", year:"numeric", month:"2-digit", day:"2-digit"
  });
  const millisecondsPerDay = 86_400_000;

  function studyDate(value) {
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return null;
    const parts = Object.fromEntries(studyDayFormatter.formatToParts(date).map(({type,value})=>[type,value]));
    return parts.year.padStart(4,"0")+"-"+parts.month+"-"+parts.day;
  }

  function dayNumber(day) {
    if (typeof day!=="string" || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return NaN;
    const time=Date.parse(day+"T00:00:00Z");
    if (!Number.isFinite(time) || new Date(time).toISOString().slice(0,10)!==day) return NaN;
    return time/millisecondsPerDay;
  }

  function recordStudyDay(state, now = Date.now()) {
    const day=studyDate(now);
    if (!day || state.studyDays.includes(day)) return false;
    state.studyDays.push(day);
    return true;
  }

  function studyDayStats(state, now = Date.now()) {
    const today=dayNumber(studyDate(now));
    const days=new Set(state.studyDays.map(dayNumber).filter(day=>day<=today));
    const events=[state.submittedAt,...state.sessions.map(session=>session.date),...state.wordSessions.map(session=>session.date)];
    for (const event of events) {
      if (typeof event!=="string") continue;
      const day=dayNumber(studyDate(event));
      if (day<=today) days.add(day);
    }
    const checkedIn=days.has(today);
    let current=checkedIn?today:today-1;
    while (days.has(current)) current-=1;
    return {total:days.size,streak:(checkedIn?today:today-1)-current,checkedIn};
  }

  function setDraft(state,id,text,assisted) {
    if (!getQuestions(state).some(question=>question.id===id)||typeof text!=="string") return false;
    state.draft[id]={text:text.slice(0,240),assisted:Boolean(assisted)};
    return true;
  }

  function submitPractice(state, answers, assisted = []) {
    const pending = getQuestions(state).filter(question => !state.answers.some(entry => entry.id === question.id));
    if (!pending.length || !pending.some(({id})=>String(answers?.[id]??"").trim())) return false;
    if (pending.some(({id})=>typeof (answers?.[id]??"")!=="string" || (answers?.[id]??"").length>240)) return false;
    for (const question of pending) state.answers.push(answerEntry(question,answers[question.id]??"",assisted.includes(question.id)));
    state.submittedAt=new Date().toISOString();
    recordStudyDay(state,state.submittedAt);
    state.draft=Object.create(null);
    return true;
  }

  function startRetest(state) {
    if (state.answers.length!==getQuestions(state).length || state.round+1>=rounds.length) return false;
    state.sessions.push({round:state.round,answers:state.answers,date:state.submittedAt});
    state.round+=1;
    state.answers=[];
    state.draft=Object.create(null);
    state.submittedAt=null;
    return true;
  }

  function trainingArticle(articleId,words) {
    const articles=globalThis.EnglishFlowStudy.articles;
    if (articleId!=="vocabulary-context") return Object.hasOwn(articles,articleId)?articles[articleId]:null;
    return {
      title:["Vocabulary in context","生词语境句组"],
      lines:words.map(word=>{
        const [chinese,english]=reviewPrompt(word);
        return [english,chinese];
      })
    };
  }

  function makeWordTraining(state, requested, mode, savedArticleId) {
    if (!["sentence","article"].includes(mode)||!Array.isArray(requested)) return null;
    const words=[...new Set(requested)].filter(word=>hasWord(word)&&(state.words[word]?.lookups>0||state.profile?.words.includes(word)));
    if (!words.length||words.length!==new Set(requested).size) return null;
    if (!words.every(reviewPrompt)) return null;
    if (mode==="sentence") return {id:state.nextTrainingId,mode,words};
    if (words.some(word=>reviewPrompt(word)[1]===word)) return null;
    const articles=globalThis.EnglishFlowStudy.articles;
    const articleIds=Object.keys(articles);
    const previous=state.wordSessions.filter(session=>session.articleId).at(-1);
    const articleId=Object.hasOwn(articles,savedArticleId) ? savedArticleId :
      articleIds[(articleIds.indexOf(previous?.articleId)+1)%articleIds.length];
    const article=articles[articleId];
    const matches=(line,word)=>new RegExp("\\b"+word+"\\b","i").test(line);
    const covered=words.map(word=>article.lines.findIndex(([line])=>matches(line,word)));
    if (savedArticleId==="vocabulary-context"||covered.includes(-1)) {
      return {id:state.nextTrainingId,mode,words,articleId:"vocabulary-context",articleLength:words.length};
    }
    const size=Math.max(2,...covered.map(index=>index+1));
    return {id:state.nextTrainingId,mode,words,articleId,articleLength:size};
  }

  function recommendWords(rows, batchSize = 20) {
    return [...rows].sort((a,b)=>(a.reviews??0)-(b.reviews??0)||(b.lookups??0)-(a.lookups??0)||
      (a.lastReview??0)-(b.lastReview??0)||a.word.localeCompare(b.word)).slice(0,batchSize).map(row=>row.word);
  }

  function completeWordTraining(state, training, answers, articleText = "") {
    if (!training || training.id!==state.nextTrainingId || !Array.isArray(training.words)) return false;
    const attempts=training.words.filter(word=>typeof answers?.[word]==="string" && answers[word].trim());
    if (!attempts.length) return false;
    for (const word of attempts) reviewWord(state,word);
    state.wordSessions.push({
      id:training.id, mode:training.mode, date:new Date().toISOString(),
      words:attempts, responses:Object.fromEntries(attempts.map(word=>[word,answers[word]])),
      articleText:training.mode==="article"?articleText.slice(0,16000):"",
      ...(training.mode==="article"?{articleId:training.articleId,articleLength:training.articleLength}:{})
    });
    if (training.articleId==="vocabulary-context") state.wordSessions.at(-1).contextWords=training.words;
    recordStudyDay(state,state.wordSessions.at(-1).date);
    state.nextTrainingId+=1;
    state.trainingDraft=null;
    return true;
  }

  function readState(raw) {
    const state = { history:null,profile:null,answers:[],words:Object.create(null),round:0,sessions:[],
      submittedAt:null,draft:Object.create(null),selected:[],trainingDraft:null,wordSessions:[],nextTrainingId:1,settings:{accent:"en-GB",rate:1,repeat:1},
      extended:globalThis.EnglishFlowAdvanced.restore(null),learningFocus:"practice",studyDays:[],
      phonetics:{selected:phoneticGroups[0].sounds[0].symbol,studied:[]} };
    let stored;
    try { stored=JSON.parse(raw); } catch { return state; }
    if (!stored || typeof stored!=="object") return state;
    if (Array.isArray(stored.studyDays)) {
      state.studyDays=[...new Set(stored.studyDays.filter(day=>Number.isFinite(dayNumber(day))))];
    }
    state.extended=globalThis.EnglishFlowAdvanced.restore(stored.extended);
    if(phoneticSymbols.has(stored.phonetics?.selected))state.phonetics.selected=stored.phonetics.selected;
    if(Array.isArray(stored.phonetics?.studied)){
      state.phonetics.studied=[...new Set(stored.phonetics.studied.filter(symbol=>phoneticSymbols.has(symbol)))];
    }
    if(typeof stored.learningFocus==="string"&&Object.hasOwn(state.extended.topics,stored.learningFocus)){
      state.learningFocus=stored.learningFocus;
    }
    importHistory(state, stored.history);
    if (stored.profile) applyProfile(state, { ...stored.profile, format:1,history:state.history });
    if (Number.isInteger(stored.round)&&stored.round>=-1&&stored.round<rounds.length) state.round=stored.round;
    else if (stored.answers?.some?.(entry=>questions.some(question=>question.id===entry?.id))) state.round=-1;

    function restoreAnswers(round, entries) {
      const available=new Map(getQuestions({round}).map(question=>[question.id,question]));
      const results=[];
      if (Array.isArray(entries)) for (const entry of entries) {
        const question=available.get(entry?.id);
        if (!question||typeof entry.text!=="string"||entry.text.length>240) continue;
        available.delete(question.id);
        results.push(answerEntry(question,entry.text,entry.assisted));
      }
      return results;
    }
    state.answers=restoreAnswers(state.round,stored.answers);
    if (typeof stored.submittedAt==="string"&&!Number.isNaN(Date.parse(stored.submittedAt))) state.submittedAt=stored.submittedAt;
    if (Array.isArray(stored.sessions)) for (const session of stored.sessions.slice(0,rounds.length+1)) {
      if (!session || !Number.isInteger(session.round) || session.round < -1 || session.round >= state.round ||
        state.sessions.some(item=>item.round===session.round)) continue;
      const answers=restoreAnswers(session.round,session.answers);
      if (answers.length===getQuestions(session).length) state.sessions.push({round:session.round,answers,date:session.date??null});
    }
    for (const [id,entry] of Object.entries(stored.draft??{})) if(entry) setDraft(state,id,entry.text,entry.assisted);
    for (const word of Object.keys(stored.words??{})) {
      if (!definition(word)) continue;
      const entry=stored.words?.[word];
      if (entry&&isCount(entry.lookups)&&isCount(entry.reviews)&&(entry.lookups>0||(entry.reviews>0&&state.profile?.words.includes(word)))) {
        state.words[word]={lookups:entry.lookups,reviews:entry.reviews,lastLookup:isCount(entry.lastLookup)?entry.lastLookup:0,lastReview:isCount(entry.lastReview)?entry.lastReview:0};
      }
    }
    const belongs=word=>typeof word==="string" && (state.profile?.words.includes(word)||state.words[word]?.lookups>0);
    if (Array.isArray(stored.selected)) state.selected=[...new Set(stored.selected.filter(belongs))];
    if (isCount(stored.nextTrainingId)&&stored.nextTrainingId>0) state.nextTrainingId=stored.nextTrainingId;
    if (Array.isArray(stored.wordSessions)) {
      const seen=new Set();
      for(const session of stored.wordSessions) {
        if(!session||!isCount(session.id)||!session.id||session.id>=state.nextTrainingId||seen.has(session.id)||
          !["sentence","article"].includes(session.mode)||!Array.isArray(session.words))continue;
        const words=[...new Set(session.words)].filter(word=>belongs(word)&&typeof session.responses?.[word]==="string");
        if(!words.length)continue;
        seen.add(session.id);
        const contextWords=session.articleId==="vocabulary-context"&&Array.isArray(session.contextWords)
          ? [...new Set(session.contextWords)].filter(word=>belongs(word)&&reviewPrompt(word)):null;
        const source=session.articleId!=="vocabulary-context"||contextWords?.length
          ? trainingArticle(session.articleId,contextWords):null;
        const article=source && Array.isArray(source.lines) && Number.isInteger(session.articleLength) &&
          session.articleLength>0 && session.articleLength<=source.lines.length && session.mode==="article";
        state.wordSessions.push({id:session.id,mode:session.mode,date:typeof session.date==="string"?session.date:null,words,
          responses:Object.fromEntries(words.map(word=>[word,session.responses[word].slice(0,16000)])),
          articleText:typeof session.articleText==="string"?session.articleText.slice(0,16000):"",
          ...(article?{articleId:session.articleId,articleLength:session.articleLength}:{}),
          ...(article&&contextWords?{contextWords}:{})});
      }
    }
    if (stored.trainingDraft?.training?.id===state.nextTrainingId&&Array.isArray(stored.trainingDraft.training.words)) {
      const {words,mode,articleId}=stored.trainingDraft.training;
      const t=makeWordTraining(state,words,mode,articleId??"coast");
      if (t) state.trainingDraft={training:t,text:typeof stored.trainingDraft.text==="string"?stored.trainingDraft.text.slice(0,16000):"",answers:Object.fromEntries(t.words.map(word=>[word,String(stored.trainingDraft.answers?.[word]??"").slice(0,400)]))};
    }
    if (["en-GB","en-US"].includes(stored.settings?.accent)) state.settings.accent=stored.settings.accent;
    if (playbackRates.includes(stored.settings?.rate)) state.settings.rate=stored.settings.rate;
    if ([1,2,3].includes(stored.settings?.repeat)) state.settings.repeat=stored.settings.repeat;
    return state;
  }

  function lookUp(state, word) {
    if (!definition(word)) return false;
    const entry = state.words[word] ?? { lookups: 0, reviews: 0 };
    entry.lookups += 1;
    entry.lastLookup=Date.now();
    state.words[word] = entry;
    return dictionary[word];
  }

  function reviewWord(state, word) {
    if (!hasWord(word) || (!state.words[word] && !state.profile?.words.includes(word))) return false;
    const entry = state.words[word] ?? {lookups:0,reviews:0};
    entry.reviews += 1;
    entry.lastReview=Date.now();
    state.words[word] = entry;
    return true;
  }

  return { dictionary, definition, checkAnswer, readState, importHistory, lookUp, applyProfile, submitPractice, getQuestions, getTotal, setDraft, startRetest, makeWordTraining, completeWordTraining, recommendWords, recordStudyDay, studyDayStats, reviewPrompt, trainingArticle };
})();

globalThis.EnglishFlow = EnglishFlow;

if (typeof document !== "undefined") {
  startLearning();
}

function startLearning() {
  const study = globalThis.EnglishFlowStudy;
  const find = id => document.getElementById(id);
  const profiles = {personal:"sx-visit.english-flow.v1",new:"sx-visit.english-flow.new.v1",backup:"sx-visit.english-flow.backup.v1"};
  const profileKey = "sx-visit.english-flow.active-profile.v2";
  const revealed = new Set();
  let page = 0;
  let active = "new";
  let state = EnglishFlow.readState(null);
  let speechJob = 0;
  let recordedAudio = null;
  let restartSpeech = null;

  function element(tag, value, className) {
    const node = document.createElement(tag);
    if (value) node.textContent = value;
    if (className) node.className = className;
    return node;
  }

  function bilingual(node, english, chinese) {
    const translation = element("small", chinese, "ui-translation");
    translation.lang = "zh-CN";
    node.replaceChildren(english, " ", translation);
    return node;
  }

  function button(english,chinese,callback,className="button secondary") {
    const control=bilingual(element("button","",className),english,chinese);
    control.type="button";
    if(callback)control.addEventListener("click",callback);
    return control;
  }

  function wordSupport(sources,{preview=false,limit=2,open=false}={}) {
    const cards=learningWords.select(sources,limit);
    if (!cards.length) return [];
    const details=element("details","","word-support");
    details.open=open;
    details.append(bilingual(element("summary"),...(preview?["Vocabulary help","学习中查词"]:["Vocabulary to review","配套词汇与搭配"])));
    let rendered=false;
    const fill=()=>{
      if (!details.open||rendered) return;
      rendered=true;
      for (const card of cards) details.append(wordCard(card,preview));
    };
    details.addEventListener("toggle",fill);
    fill();
    return [details];
  }

  function wordCard(card,preview) {
    const block=element("div","","word-support-card");
    const title=bilingual(element("strong"),card.word,card.meaning);
    const play=button("Play","朗读",()=>speak(card.word),"voice-chip");
    const terms=element("dl");
    const lines=[
      [["Everyday use","常用搭配"],card.everyday],
      [["Reading & writing","备考读写搭配"],card.exam],
      [["Word forms","词形与派生"],card.forms]
    ];
    if (!preview) lines.push([["Example","双语例句"],card.example]);
    for (const [label,value] of lines) {
      const phrase=bilingual(element("dd"),...value);
      phrase.lang="en";
      terms.append(bilingual(element("dt"),...label),phrase);
    }
    block.append(title," ",play,terms);
    const storeWord=button("Save word","存到生词库",()=>{
      if (!isSavedWord(card.word)) {
        EnglishFlow.lookUp(state,card.word);
        save();renderVocabulary();renderProgress();
      }
      storeWord.disabled=true;
      bilingual(storeWord,"Saved","已存入生词库");
    },"voice-chip");
    if (isSavedWord(card.word)) {
      storeWord.disabled=true;
      bilingual(storeWord,"Saved","已存入生词库");
    }
    block.append(storeWord);
    return block;
  }

  function save() {
    try {
      localStorage.setItem(profiles[active],JSON.stringify(state));
      localStorage.setItem(profileKey,active);
      find("storage-status").textContent="";
    } catch {
      bilingual(find("storage-status"),"This browser could not save progress.","此浏览器无法保存进度。");
    }
  }

  try {
    const choice=localStorage.getItem(profileKey);
    if(Object.hasOwn(profiles,choice))active=choice;
    state=EnglishFlow.readState(localStorage.getItem(profiles[active]));
  } catch {
    bilingual(find("storage-status"),"Browser storage unavailable.","浏览器存储不可用。");
  }
  const allWords=()=>[...new Set([...(state.profile?.words??[]),...Object.keys(state.words).filter(word=>state.words[word].lookups>0)])];
  const isSavedWord=word=>Boolean(state.words[word]?.lookups||state.profile?.words.includes(word));
  const current=()=>EnglishFlow.getQuestions(state);
  const submitted=()=>state.answers.length===current().length;
  const knownParts={breakfast:"n.",calendar:"n.",coast:"n.",colleague:"n.",develop:"v.",improve:"v.",improves:"v.",infant:"n.",leave:"v.",modern:"adj.",morning:"n.",office:"n.",programme:"n.",software:"n.",surname:"n.",walk:"v.",where:"adv.",why:"adv.",work:"v.",yesterday:"adv."};
  const legacyTerms={work:{"哪里":"where","工作":"work"},leave:{"离开":"leave","昨天":"yesterday"},walk:{"为什么":"why","步行":"walk"},subject:{"早餐":"breakfast","早上":"morning"}};
  const ipa=(word,accent)=>accent==="en-US"?(study.speechIpa[word]??EnglishFlow.dictionary[word].ipa):EnglishFlow.dictionary[word].ipa;
  const answerLabels={correct:["Correct","正确"],review:["Needs review","待复核"],blank:["Unanswered","未作答"]};
  const catalog=globalThis.FlowCatalog;
  const moduleGoals=[
    ["Build short sentences and ask clear questions. Practise word order, articles and question forms.",
      "把词组成完整句子，学会用 be 或 do 提问。练习时会写短句、补冠词，或把陈述句改成问句。"],
    ["Describe habits, actions in progress and completed events. Choose verb forms from time clues.",
      "区分习惯、正在发生和已完成的动作。根据时间线索，选择恰当的动词形式。"],
    ["Connect ideas, describe people and things, and change the focus of a sentence.",
      "用并列或从句连接想法，补充人物和事物的信息，再用条件句或被动句表达不同重点。"],
    ["Express emphasis, sequence and hypothetical situations in longer sentences.",
      "在较长的句子里表达强调、事件先后和假设。练习倒装、分裂句和更复杂的时间关系。"]
  ];

  const focusTopic=()=>catalog.topicById.get(state.learningFocus==="practice"?"wh-main":state.learningFocus.split("/")[0]);

  function renderHomeFocus() {
    const topic=focusTopic();
    const [english,chinese]=catalog.groups[topic.group];
    const order=(topic.group+1)+" / "+catalog.groups.length;
    bilingual(find("current-module"),"Current · "+order+" · "+english,"当前模块 "+order+" · "+chinese);
    bilingual(find("current-topic"),topic.title,topic.zh);
    const goal=find("current-goal");
    if(topic.id==="wh-main"){
      bilingual(goal,"Ask when, where or why with do, does and did.","学会用 do、does、did 问时间、地点和原因。");
    }else{
      goal.textContent=topic.note;
    }
    find("current-preview").href="#topic-"+topic.id;
    find("lesson-example").hidden=topic.id!=="wh-main";
    const main=state.learningFocus==="practice";
    const entries=state.extended.topics[state.learningFocus];
    const complete=main?submitted():entries?.every(entry=>entry.submitted);
    const drafted=main?current().filter(q=>state.draft[q.id]?.text.trim()).length:
      (entries?.filter(entry=>entry.text.trim()).length??0);
    const stage=main?(state.round>0?"Retest "+state.round:"Current practice"):
      (state.learningFocus.endsWith("retest")?"Retest":"First round");
    const stageZh=main?(state.round>0?"第 "+state.round+" 轮复测":"当前练习"):
      (state.learningFocus.endsWith("retest")?"复测":"首轮");
    const status=complete?["Submitted","已提交"]:drafted?
      [drafted+" drafted","已填 "+drafted+" 题"]:["Ready to practise","可开始练习"];
    bilingual(find("current-round"),stage+" · "+status[0],stageZh+" · "+status[1]);
    const resume=find("continue");
    resume.href=main?"#practice":"#train-topic-"+state.learningFocus;
    bilingual(resume,...(complete?["View results","查看本轮结果"]:drafted?["Resume answers","继续答题"]:["Go to practice","直接做题"]));
  }

  function openCurrentLesson() {
    const topic=focusTopic();
    const title=bilingual(find("learn-now-title"),topic.title,topic.zh);
    const first=topic.id==="wh-main"?"wh-main/guided":topic.id;
    const retest=topic.id==="wh-main"?"wh-main/guided-retest":topic.id+"/retest";
    const firstSubmitted=state.extended.topics[first]?.every(entry=>entry.submitted);
    const retestSubmitted=state.extended.topics[retest]?.every(entry=>entry.submitted);
    const destination="#train-topic-"+(firstSubmitted?retest:first);
    const practiceLabel=firstSubmitted?(retestSubmitted?["Review retest","查看复测结果"]:["Start retest","开始复测"]):undefined;
    const guide=globalThis.EnglishFlowLessonGuide({element,bilingual,button,speak},topic,()=>{
      window.location.hash=destination;
    },{standalone:true,practiceLabel});
    find("learn-now-content").replaceChildren(guide);
    title.focus();
  }

  function renderLearningPath() {
    const currentTopic=focusTopic();
    const done=new Set(globalThis.EnglishFlowAdvanced.submittedTopicRounds(state.extended)
      .filter(round=>!round.retest).map(round=>round.id));
    if(submitted()||state.sessions.length)done.add("wh-main");
    const cards=catalog.groups.map(([title,zh],group)=>{
      const topics=catalog.topics.filter(topic=>topic.group===group);
      const count=topics.filter(topic=>done.has(topic.id)).length;
      const card=element("details","","learning-module");
      const caption=element("summary");
      caption.append(bilingual(element("strong"),(group+1)+". "+title,zh),
        bilingual(element("span","","module-progress"),count+" / "+topics.length+" submitted","首轮已提交 "+count+" / "+topics.length));
      if(group===currentTopic.group){
        card.setAttribute("aria-current","step");
        caption.append(bilingual(element("span","","module-marker"),"Current module","当前模块"));
      }
      const description=bilingual(element("p","","module-goal"),...moduleGoals[group]);
      const list=element("ul","","module-topics");
      for(const topic of topics){
        const row=element("li");
        const link=bilingual(element("a"),topic.title,topic.zh);
        link.href="#topic-"+topic.id;
        row.append(link);
        if(topic.id===currentTopic.id){
          row.setAttribute("aria-current","step");
          row.append(bilingual(element("span","","module-marker"),"Current lesson","当前课"));
        }else if(done.has(topic.id)){
          row.append(bilingual(element("span","","minor"),"Submitted","已提交"));
        }
        list.append(row);
      }
      card.append(caption,description,list);
      return card;
    });
    find("learning-modules").replaceChildren(...cards);
  }

  function renderCourseWords(fromRoute=false) {
    const deepLink=fromRoute?/^#lesson-(\d+)-(\d+)$/.exec(window.location.hash):null;
    const volume=deepLink?.[1]??find("course-book").value;
    const query=deepLink?.[2]??find("course-query").value;
    const titles=catalog.findCourses(volume,query).flatMap(book=>book.lessons.map(lesson=>lesson.title));
    const examples=["work read time","plan travel develop","report explain compare","research evidence condition"];
    const vocabulary=wordSupport([...titles,examples[Number(volume||1)-1]],{limit:3});
    find("course-words").replaceChildren(...(titles.length?vocabulary:[]));
  }

  function renderStudyDays() {
    const {total,streak,checkedIn}=EnglishFlow.studyDayStats(state);
    for (const panel of ["home","progress"]) {
      find(panel+"-study-days").textContent=String(total);
      find(panel+"-study-streak").textContent=String(streak);
    }
    const action=find("check-in-today");
    action.disabled=checkedIn;
    bilingual(action,...(checkedIn?["Checked in today","今日已打卡"]:["Check in today","今日打卡"]));
    bilingual(find("check-in-status"),...(checkedIn
      ? ["Today is recorded.","今天的学习已计入。"]
      : ["Practice also checks you in.","完成练习也会自动打卡。"]));
  }

  function renderProgress() {
    renderStudyDays();
    const drafts=current().filter(question=>state.draft[question.id]?.text.trim()).length;
    const done=state.answers.filter(answer=>answer.result!=="blank").length+drafts;
    const total=EnglishFlow.getTotal(state);
    const historical=state.history?.total??0;
    const sessions=[...state.sessions,...(submitted()?[{round:state.round,answers:state.answers,date:state.submittedAt}]:[])];
    const topicRounds=globalThis.EnglishFlowAdvanced.submittedTopicRounds(state.extended);
    const readingRounds=Object.keys(study.reading).filter(id=>state.extended.reading[id]?.submitted);
    const challenges=Object.keys(globalThis.EnglishFlowChallenges).filter(id=>state.extended.challenges[id]?.submitted);
    const count=done+" / "+current().length;
    bilingual(find("practice-count"),count+" answered","已答 "+count);
    find("practice-progress").value=done;
    renderHomeFocus();
    bilingual(find("summary"),total+" answers","累计答题 "+total+" 道");
    for(const [id,value] of Object.entries({"home-answers":total,"home-words":allWords().length,"home-rounds":sessions.length+topicRounds.length,"progress-old":historical,"progress-new":total-historical,"progress-total":total}))find(id).textContent=String(value);
    const history=find("historical-score");
    history.replaceChildren();
    if(state.history) {
      const {recentCorrect,recentTotal}=state.history;
      const score=recentCorrect+" / "+recentTotal+" ("+(100*recentCorrect/recentTotal).toFixed(1)+"%)";
      bilingual(history,"Previous assessment: "+score,"历史最近一轮答对 "+score);
      bilingual(find("progress-history-note"),"Historical totals restored. Individual records and exact historical lookup counts are incomplete.","历史总数已恢复，原逐题记录和精确查词次数仍有缺失。");
    } else find("progress-history-note").replaceChildren();
    find("restore").hidden=active!=="personal"||Boolean(state.profile);
    find("history-form").hidden=Boolean(state.history);

    const list=find("session-history");
    list.replaceChildren();
    if(!sessions.length&&!state.wordSessions.length&&!topicRounds.length&&!readingRounds.length&&!challenges.length&&
      !Object.values(state.extended.listening).some(entry=>entry.submitted)) {
      list.append(bilingual(element("p"),"No new rounds yet.","暂无新增练习轮。"));
    }
    for(const [index,session] of sessions.entries()) {
      const card=element("details","","settings-card");
      const heading=bilingual(element("summary"),"Round "+(index+1),"第 "+(index+1)+" 轮");
      card.append(heading);
      if(session.date)card.append(element("p",new Date(session.date).toLocaleString(),"minor"));
      card.append(feedbackTable(EnglishFlow.getQuestions(session),session.answers,false));
      list.append(card);
    }
    for(const session of state.wordSessions) {
      const card=element("details","","settings-card");
      card.append(bilingual(element("summary"),...(session.mode==="article"?["Article translation","文章英译中"]:["Sentence translation","单句中译英"])));
      if(session.date&&!Number.isNaN(Date.parse(session.date)))card.append(element("p",new Date(session.date).toLocaleString(),"minor"));
      if(session.articleId){
        const article=EnglishFlow.trainingArticle(session.articleId,session.contextWords);
        card.append(bilingual(element("h3"),...article.title),
          articleReview(article.lines.slice(0,session.articleLength),session.articleText.split(/\r?\n/u)));
      }
      else if(session.mode==="article")card.append(element("p",session.articleText),...wordSupport(session.words,{limit:4}));
      else {
        const items=wordTrainingItems(session.words);
        card.append(feedbackTable(items,wordTrainingAnswers(items,session.responses),false));
      }
      list.append(card);
    }
    for(const {key,id,retest,answered} of topicRounds) {
      const topic=globalThis.FlowCatalog?.topicById.get(id);
      if (!topic) continue;
      const link=bilingual(element("a"),topic.title,topic.zh);
      link.href="#train-topic-"+key;
      const label=retest ? ["Topic retest","知识点复测"] : ["First round","首轮练习"];
      const count=bilingual(element("span"),label[0]+" · "+answered+" checked",label[1]+" · 已核对 "+answered+" 题");
      const row=element("p");
      row.append(link," · ",count);
      list.append(row);
    }
    for(const passage of globalThis.EnglishFlowListening) {
      if (!state.extended.listening[passage.id]?.submitted) continue;
      const link=bilingual(element("a"),...passage.title);
      link.href="#training-listening";
      link.addEventListener("click",()=>{
        state.extended.passage=passage.id;
        save();
        advanced.renderListening();
      });
      const row=element("p");
      row.append(link," · ",bilingual(element("span"),"Dictation checked","听写已核对"));
      list.append(row);
    }
    for(const id of readingRounds){
      const complex=id==="complex";
      const link=bilingual(element("a"),...study.reading[id].title);
      link.href=complex?"#training-structures":"#training-reading";
      link.addEventListener("click",()=>{
        if(complex)return;
        state.extended.readingMode=id;
        save();
        advanced.renderReading("reading-practice");
      });
      const row=element("p");
      row.append(link," · ",bilingual(element("span"),"Translation saved","译文已保存"));
      list.append(row);
    }
    for(const id of challenges){
      const link=bilingual(element("a"),...globalThis.EnglishFlowChallenges[id].title);
      link.href="#training-challenge";
      link.addEventListener("click",()=>{
        state.extended.challengeLevel=id;
        save();
        advanced.renderChallenge();
      });
      const row=element("p");
      row.append(link," · ",bilingual(element("span"),"Challenge submitted","挑战已提交"));
      list.append(row);
    }
  }

  function stopPlayback(){
    speechJob+=1;
    restartSpeech=null;
    window.speechSynthesis?.cancel();
    recordedAudio?.pause();
    recordedAudio=null;
  }

  function sampleButtons(){
    const group=element("div","","sample-voices");
    group.append(button("UK sample","英音样音",()=>speak("library","en-GB"),"voice-chip"),
      button("US sample","美音样音",()=>speak("library","en-US"),"voice-chip"));
    return group;
  }

  function speak(text, accent=state.settings.accent) {
    const status=find("voice-status");
    const synth=window.speechSynthesis;
    if(!synth||typeof SpeechSynthesisUtterance!=="function") {
      bilingual(status,"Pronunciation unavailable.","当前浏览器无法朗读。");
      return false;
    }
    const local=synth.getVoices().find(v=>v.localService&&v.lang.replaceAll("_","-").toLowerCase()===accent.toLowerCase());
    if(!local) {
      const british=accent==="en-GB";
      bilingual(status,british?"British voice unavailable on this device.":"American voice unavailable on this device.",
        british?"设备未提供本地英音，可在系统语音设置中添加英国英语。":"设备未提供本地美音，可在系统语音设置中添加美国英语。");
      return false;
    }
    const {repeat}=state.settings;
    const passages=Array.isArray(text)?text:[text];
    if(!passages.length)return false;
    stopPlayback();
    status.replaceChildren();
    function play(left,index=0) {
      if(!left){restartSpeech=null;return;}
      const job=++speechJob;
      const utterance=new SpeechSynthesisUtterance(passages[index]);
      utterance.lang=accent;
      utterance.voice=local;
      utterance.rate=state.settings.rate;
      utterance.onend=()=>{
        if(job===speechJob){
          if(index+1===passages.length)play(left-1);
          else play(left,index+1);
        }
      };
      utterance.onerror=()=>{
        if(job===speechJob){
          restartSpeech=null;
          bilingual(status,"Could not play audio.","无法播放。");
        }
      };
      restartSpeech=()=>{
        speechJob+=1;
        synth.cancel();
        play(left,index);
      };
      synth.speak(utterance);
    }
    play(repeat);
    return true;
  }

  function syncPlaybackRate() {
    for(const control of document.querySelectorAll("[data-playback-rate]")){
      control.setAttribute("aria-pressed",String(Number(control.dataset.playbackRate)===state.settings.rate));
    }
  }

  function changePlaybackRate(value) {
    const rate=Number(value);
    if(!playbackRates.includes(rate)||state.settings.rate===rate)return;
    state.settings.rate=rate;
    if(recordedAudio)recordedAudio.playbackRate=rate;
    else restartSpeech?.();
    save();
    syncPlaybackRate();
  }

  function rateControl() {
    const controls=element("div","","playback-rate");
    controls.setAttribute("role","group");
    controls.setAttribute("aria-label","Playback speed · 播放语速");
    controls.append(bilingual(element("span","","rate-label"),"Speed","语速"));
    for(const rate of playbackRates){
      const control=element("button",rate+"×","voice-chip rate-button");
      control.type="button";
      control.dataset.playbackRate=String(rate);
      control.setAttribute("aria-label",rate+" times · "+rate+" 倍速");
      control.setAttribute("aria-pressed",String(state.settings.rate===rate));
      control.addEventListener("click",()=>changePlaybackRate(rate));
      controls.append(control);
    }
    return controls;
  }

  function playbackBar(source, labels=["Play audio","播放音频"]) {
    const group=element("div","","playback-tools");
    if(source)group.append(button(...labels,()=>speak(source)));
    group.append(rateControl(),button("Stop","停止朗读",stopPlayback,"voice-chip"));
    return group;
  }

  function pronunciations(word) {
    const group=element("div","","word-voices");
    for(const [accent,english,chinese] of [["en-GB","UK","英音"],["en-US","US","美音"]]) {
      const control=button(english,chinese,()=>speak(word,accent),"voice-chip");
      control.dataset.accent=accent;
      control.setAttribute("aria-label","Play "+english+" pronunciation of "+word+" · "+word+" 的"+chinese);
      const phonetic=element("span",ipa(word,accent)??"—","word-ipa");
      group.append(control,phonetic);
    }
    return group;
  }

  function lookUp(word,result) {
    const definition=EnglishFlow.lookUp(state,word);
    if(!definition) {bilingual(result,"Word not found.","未找到这个词。");return false;}
    const zh=element("span",definition.meaning);
    zh.lang="zh-CN";
    const part=knownParts[word];
    result.replaceChildren(element("strong",word,"headword")," ");
    if(part) result.append(bilingual(element("span"),part,{n:"名词",v:"动词",adv:"副词",adj:"形容词"}[part.slice(0,-1)])," · ");
    result.append(zh,pronunciations(word),...wordSupport([word],{open:true}));
    save();
    renderVocabulary();
    return true;
  }

  function renderVocabulary() {
    const container=find("vocabulary-list");
    const query=find("vocabulary-search").value.trim().toLowerCase();
    const filter=find("vocabulary-filter").value;
    const sort=find("vocabulary-sort").value;
    const size=Number(find("vocabulary-size").value)||25;
    const selectedWords=new Set(state.selected);
    const historicalWords=new Set(state.profile?.words);
    const locale=(a,b)=>a.localeCompare(b);
    const stats=word=>state.words[word]??{};
    const sorter={
      lookups:(a,b)=>(stats(b).lookups??0)-(stats(a).lookups??0)||locale(a,b),
      reviews:(a,b)=>(stats(a).reviews??0)-(stats(b).reviews??0)||(stats(b).lookups??0)-(stats(a).lookups??0)||locale(a,b),
      alphabet:locale,
      recent:(a,b)=>(stats(b).lastLookup??0)-(stats(a).lastLookup??0)||locale(a,b)
    };
    const words=allWords().filter(word=>(word.includes(query)||EnglishFlow.dictionary[word].meaning.includes(query)) &&
      (filter==="new"?!stats(word).reviews:filter==="reviewed"?Boolean(stats(word).reviews):true)).sort(sorter[sort]??sorter.lookups);
    const pages=Math.max(1,Math.ceil(words.length/size));
    page=Math.min(page,pages-1);
    container.replaceChildren(bilingual(element("p","","minor"),
      state.selected.length+" selected","已选 "+state.selected.length+" 个词"));
    if(!words.length) {
      container.append(bilingual(element("p"),"No matching words.","没有匹配的词。"));
      return;
    }
    const table=tableWithHead([["Select","选择"],["No.","编号"],["Word (lookups)","生词（查词次数）"],["Pronunciation","发音与音标"],["Meaning","释义"],["Reviews","复习次数"]],"vocabulary-table");
    const body=element("tbody");
    for(const [index,word] of words.slice(page*size,(page+1)*size).entries()) {
      const row=element("tr");
      const select=element("input");
      select.type="checkbox";
      select.checked=selectedWords.has(word);
      select.setAttribute("aria-label","Select "+word+" · 选择 "+word);
      select.addEventListener("change",()=>{
        state.selected=select.checked?[...new Set([...state.selected,word])]:state.selected.filter(item=>item!==word);
        save();
        const first=container.firstElementChild;
        if(first)bilingual(first,state.selected.length+" selected","已选 "+state.selected.length+" 个词");
      });
      const wordCell=element("td");
      const stat=stats(word);
      const historical=historicalWords.has(word);
      const count=historical ? bilingual(element("span","","word-count"),"Unknown","历史未知") : element("span",String(stat.lookups??0),"word-count");
      if(historical&&stat.lookups)count.append(" +"+stat.lookups);
      wordCell.append(element("strong",word,"headword"),count,...wordSupport([word]));
      const meaning=element("td");
      const gloss=element("button","","inline-word");
      gloss.type="button";
      function paintMeaning() {
        const shown=revealed.has(word);
        gloss.setAttribute("aria-expanded",String(shown));
        if(shown){gloss.lang="zh-CN";gloss.textContent=EnglishFlow.dictionary[word].meaning;}
        else{gloss.lang="en";bilingual(gloss,"Reveal","显示释义");}
      }
      paintMeaning();
      gloss.addEventListener("click",()=>{if(revealed.has(word))revealed.delete(word);else revealed.add(word);paintMeaning();});
      meaning.append(gloss);
      const checkbox=element("td");checkbox.append(select);
      const voices=element("td");voices.append(pronunciations(word));
      const reviews=element("td");
      const reviewed=stat.reviews??0;
      reviews.append(historical ? bilingual(element("span"),"+"+reviewed+" here","本机 +"+reviewed) : String(reviewed));
      row.append(checkbox,element("td",String(page*size+index+1)),wordCell,voices,meaning,reviews);
      body.append(row);
    }
    table.append(body);
    const wrapper=element("div","","vocabulary-scroll");
    wrapper.append(table);
    const controls=element("div","","vocabulary-pager");
    const prior=button("Previous","上一页",()=>{page-=1;renderVocabulary();});
    const next=button("Next","下一页",()=>{page+=1;renderVocabulary();});
    prior.disabled=page===0;next.disabled=page+1>=pages;
    const label=bilingual(element("label"),"Page","页码");
    const jump=element("input");
    jump.type="number";jump.min="1";jump.max=String(pages);jump.value=String(page+1);
    jump.setAttribute("aria-label","Page number · 页码");
    jump.addEventListener("change",()=>{page=Math.min(pages-1,Math.max(0,(Math.trunc(Number(jump.value))||1)-1));renderVocabulary();});
    label.append(jump);
    controls.append(prior,label,next);
    container.append(wrapper,bilingual(element("p","","minor"),"Counts marked ‘here’ are from this browser.","「本机」指当前浏览器里的练习次数。"),controls);
  }

  function tableWithHead(labels,className) {
    const table=element("table","",className);
    const head=element("thead");const row=element("tr");
    for(const pair of labels) {
      const cell=bilingual(element("th"),...pair);
      cell.setAttribute("scope","col");row.append(cell);
    }
    head.append(row);table.append(head);return table;
  }

  function feedbackTable(items,answers,notes) {
    const wrap=element("div","","vocabulary-scroll");
    const table=tableWithHead([["No.","题号"],["Question","原题"],["Your answer","你的答案"],["Reference answer","参考答案"],["Result","结果"]],"feedback-table");
    const body=element("tbody");
    for(const [index,question] of items.entries()) {
      const answer=answers.find(item=>item.id===question.id);
      const result=answer?.result??"blank";
      const cell=element("td");
      const status=bilingual(element("span"),...answerLabels[result]);
      status.dataset.feedback=result;
      cell.append(status);
      if(answer?.text&&!question.wordOnly) cell.append(...translationNotes(answer.text,question.answers,status));
      if(answer?.assisted) cell.append(bilingual(element("p","","minor"),"Lookup used","本题有查词"));
      const key=element("td");
      question.answers.forEach(text=>{
        const reference=element("p",text);
        reference.append(" ",button("Play","朗读",()=>speak(text),"voice-chip"));
        key.append(reference);
      });
      key.append(...wordSupport([...(question.words??[]),...question.answers]));
      const row=element("tr");
      row.append(element("td",String(index+1)),element("td",question.prompt),element("td",answer?.text||"—"),key,cell);
      body.append(row);
    }
    table.append(body);wrap.append(table);
    if(notes) {
      const list=element("ul");
      for(const [i,q] of items.entries()) {
        const entry=answers.find(item=>item.id===q.id);
        if(entry?.result!=="correct"||entry.assisted)list.append(element("li",(i+1)+". "+q.rule));
      }
      if(list.children.length)wrap.append(bilingual(element("h3"),"Points to review","集中讲解"),list);
    }
    return wrap;
  }

  function translationHint(){
    return bilingual(element("p","","minor"),"Try another wording, or use [?] for a missing word.",
      "可以换个说法。想不起来的词可先写 [?]，其他部分继续写。");
  }

  function translationNotes(answer,references,status){
    const result=globalThis.EnglishFlowTranslation.assess(answer,references);
    if(result.kind==="blank")return [];
    const labels={
      gap:["Missing word","有词待补"],
      "gap-review":["Incomplete","译文未完成"],
      grammar:["Grammar correction","语法需调整"],
      word:["Word choice correction","用词需调整"],
      spelling:["Spelling correction","拼写需调整"]
    };
    if(status&&Object.hasOwn(labels,result.kind)){
      const label=result.kind==="grammar"&&result.spelling?["Grammar and spelling","语法和拼写需调整"]:labels[result.kind];
      bilingual(status,...label);
      status.dataset.feedback=["grammar","word","spelling"].includes(result.kind)?"error":"review";
    }
    const notes=element("dl","","translation-feedback");
    const entries=[
      ["grammar",["Grammar","语法"],result.grammar],
      ["word",["Word choice","用词"],result.vocabulary]
    ];
    if(result.spelling)entries.push(["spelling",["Spelling","拼写"],result.spelling]);
    for(const [kind,label,message] of entries){
      const title=bilingual(element("dt"),...label);
      const note=bilingual(element("dd"),...message);
      if(result.kind===kind||kind==="spelling")title.dataset.feedback=note.dataset.feedback="error";
      notes.append(title,note);
    }
    return [notes];
  }

  function renderExercise() {
    const content=find("exercise");
    content.replaceChildren();
    const items=current();
    const guide=find("guided-practice");
    guide.replaceChildren();
    if (!submitted()) guide.append(buildLessonGuide(catalog.topicById.get("wh-main"),content));
    find("practice-audio").replaceChildren(...(submitted()?[playbackBar()]:[]));
    if(submitted()) {
      const passed=state.answers.every(answer=>answer.result==="correct"&&!answer.assisted);
      const needsReview=state.answers.some(answer=>answer.result==="review");
      const result=passed?["Round passed","本轮通过"]
        :needsReview?["Review pending","本轮待复核"]:["Needs consolidation","待巩固"];
      const heading=bilingual(element("h2"),...result);
      heading.tabIndex=-1;
      content.append(heading,feedbackTable(items,state.answers,true));
      if(state.round+1<study.rounds.length)content.append(button("Try a new retest","换一组复测",()=>{
        if(EnglishFlow.startRetest(state)){state.learningFocus="practice";save();renderExercise();renderProgress();}
      },"button primary"));
      else content.append(bilingual(element("p"),"All available retests are used.","已完成当前知识点的可用复测。"));
      const challenge=bilingual(element("a","","button secondary"),"Try a challenge","进入综合挑战");
      challenge.href="#training-challenge";
      content.append(challenge);
      return heading;
    }
    const form=element("form","","practice-form");
    const inputById=new Map();
    for(const [index,question] of items.entries()) {
      const row=element("fieldset","","practice-question");
      row.dataset.practiceQuestion=question.id;
      const legend=element("legend",String(index+1)+".");
      const prompt=element("p","","practice-prompt");prompt.lang="zh-CN";
      const definition=element("p","","minor");definition.setAttribute("role","status");
      const terms=question.terms??legacyTerms[question.id];
      const chunks=terms?question.prompt.split(new RegExp("("+Object.keys(terms).join("|")+")","g")):[question.prompt];
      const input=element("input");
      input.id="answer-"+question.id;
      input.maxLength=240;input.autocomplete="off";
      const already=state.answers.find(answer=>answer.id===question.id);
      input.value=already?.text??state.draft[question.id]?.text??"";
      input.readOnly=Boolean(already);
      if(!already)inputById.set(question.id,input);
      for(const text of chunks) {
        const word=terms?.[text];
        if(!word)prompt.append(text);
        else {
          const trigger=element("button",text,"inline-word");
          trigger.type="button";
          trigger.dataset.lookupWord=word;
          trigger.addEventListener("click",()=>{
            if(lookUp(word,definition)&&!already) {EnglishFlow.setDraft(state,question.id,input.value,true);save();}
          });
          prompt.append(trigger);
        }
      }
      input.addEventListener("input",()=>{
        EnglishFlow.setDraft(state,question.id,input.value,state.draft[question.id]?.assisted);
        if(input.value.trim())state.learningFocus="practice";
        save();renderProgress();
      });
      const label=bilingual(element("label"),"Your answer","你的答案");label.htmlFor=input.id;
      row.append(legend,prompt,definition,label,input);
      form.append(row);
    }
    const action=element("div","","training-actions");
    const submit=button("Submit all answers","提交全部答案",null,"button primary");submit.type="submit";
    action.append(submit,button("Save and exit","保存并退出",()=>{save();window.location.hash="#study";}));
    const status=element("p");status.setAttribute("role","status");
    form.append(action,status);
    form.addEventListener("submit",event=>{
      event.preventDefault();
      const answers=Object.fromEntries([...inputById].map(([id,input])=>[id,input.value]));
      const assisted=Object.entries(state.draft).filter(([,value])=>value.assisted).map(([id])=>id);
      if(!EnglishFlow.submitPractice(state,answers,assisted)) {
        bilingual(status,"Enter at least one answer.","请至少填写一道题，其余可以留空。");return;
      }
      state.learningFocus="practice";
      save();renderProgress();renderExercise()?.focus();
    });
    content.append(bilingual(element("p","","practice-tip"),"Try saying your answers aloud and using English voice typing.","建议先说出来，再用输入法的英语语音输入。"),translationHint(),
      ...wordSupport(items.flatMap(question=>question.words??Object.values(question.terms??{})),{preview:true,limit:4}),form);
    return null;
  }

  function startTraining(mode,useSavedWords=false) {
    if(state.trainingDraft){window.location.hash="#training-translation";return;}
    const words=useSavedWords&&!state.selected.length ? allWords().slice(0,5) : state.selected;
    const training=EnglishFlow.makeWordTraining(state,words,mode);
    if(!training) {
      const status=find(useSavedWords?"training-translation-status":"vocabulary-status");
      bilingual(status,...(mode==="article"&&words.length
        ? ["Try sentence practice for the selected words.","选中的词缺少双语语境句，可以先用单句复习。"]
        : ["Select at least one saved word.","请至少选择一个已保存的词。"]));return;
    }
    state.trainingDraft={training,text:"",answers:{}};
    find("training-translation-status").replaceChildren();
    save();renderTraining();window.location.hash="#training-translation";
  }

  function articleReview(article,answers) {
    const list=element("ol","","settings-card");
    for(const [index,[line,reference,structure]] of article.entries()) {
      const item=element("li");
      item.append(element("p",line),button("Play sentence","朗读本句",()=>speak(line),"voice-chip"),
        bilingual(element("p"),"Your translation","你的译文"),element("p",answers[index]||"—"),
        bilingual(element("p"),"Reference translation","参考译文"),element("p",reference));
      if (structure) {
        const detail=element("details");
        detail.append(bilingual(element("summary"),"Sentence structure","句子结构"),element("p",structure));
        item.append(detail);
      }
      item.append(...wordSupport([line]));
      list.append(item);
    }
    return list;
  }

  function wordTrainingItems(words) {
    return words.flatMap(word=>{
      const prompt=EnglishFlow.reviewPrompt(word);
      return prompt?[{id:word,prompt:prompt[0],answers:[prompt[1]],words:[word],wordOnly:prompt[1]===word}]:[];
    });
  }

  function wordTrainingAnswers(items,answers) {
    return items.map(question=>{
      const text=answers[question.id]??"";
      return {id:question.id,text,result:!text.trim()?"blank":EnglishFlow.checkAnswer(question,text)?"correct":"review"};
    });
  }

  function renderTraining() {
    const container=find("word-training");
    container.replaceChildren();
    const draft=state.trainingDraft;
    if(!draft)return;
    const {training}=draft;
    const context=training.articleId==="vocabulary-context";
    const source=EnglishFlow.trainingArticle(training.articleId,training.words);
    const article=source?.lines.slice(0,training.articleLength);
    const form=element("form","","settings-card");
    const status=element("p");status.setAttribute("role","status");
    const inputs=new Map();
    let translation;
    if(training.mode==="article") {
      form.append(bilingual(element("h2"),...source.title));
      const passage=element("ol","","reading-units");
      const definition=element("p","","minor");
      for(const [index,[line]] of article.entries()){
        const sentence=element("li");
        for (const part of line.split(/([a-zA-Z]+(?:[’'][a-zA-Z]+)?)/u)) {
          const word=part.toLowerCase();
          if(!Object.hasOwn(EnglishFlow.dictionary,word)){sentence.append(part);continue;}
          const lookup=element("button",part,"inline-word");
          lookup.type="button";lookup.dataset.lookupWord=word;
          lookup.addEventListener("click",()=>lookUp(word,definition));sentence.append(lookup);
        }
        sentence.append(" ",button("Play sentence","朗读本句",()=>speak(line),"voice-chip"),
          ...wordSupport(context?[training.words[index],line]:[line],{preview:true}));
        passage.append(sentence);
      }
      form.append(playbackBar(article.map(line=>line[0]),["Play article","朗读全文"]),passage,definition);
      const label=bilingual(element("label"),"Your translation, one source sentence per line","填写全文译文，每个原句另起一行");
      translation=element("textarea");translation.rows=Math.max(5,article.length);translation.maxLength=16000;
      translation.id="article-translation";label.htmlFor=translation.id;
      translation.value=draft.text;
      translation.addEventListener("input",()=>{draft.text=translation.value;save();});
      form.append(label,translation);
    } else {
      form.append(bilingual(element("h2"),"Sentence translation","单句中译英"),
        bilingual(element("p"),"Try saying your answers aloud and using English voice typing.","建议先说出来，再用输入法的英语语音输入。"),translationHint());
      for(const [index,question] of wordTrainingItems(training.words).entries()){
        const word=question.id;
        const label=element("label",(index+1)+". "+question.prompt);label.lang="zh-CN";
        const input=element("input");input.id="review-"+index;label.htmlFor=input.id;input.maxLength=400;
        input.value=draft.answers[word]??"";
        input.addEventListener("input",()=>{draft.answers[word]=input.value;save();});
        inputs.set(word,input);form.append(label,input,...wordSupport([word],{preview:true,limit:1}));
      }
    }
    const submit=button("Submit","提交",null,"button primary");submit.type="submit";
    const actions=element("div","","training-actions");
    actions.append(submit,button("Save and exit","保存并退出",()=>{save();window.location.hash="#vocabulary";}));
    form.append(actions,status);container.append(form);
    form.addEventListener("submit",event=>{
      event.preventDefault();
      if(state.trainingDraft!==draft)return;
      const lines=translation?translation.value.split(/\r?\n/u):[];
      if(translation&&lines.slice(article.length).some(line=>line.trim())){
        bilingual(status,"Use one line per source sentence.","每个原句只填写一行译文。");return;
      }
      const answers=Object.fromEntries(translation?training.words.map((word,index)=>[word,context?(lines[index]??"").trim():
        article.map(([line],i)=>new RegExp("\\b"+word+"\\b","i").test(line)?lines[i]??"":"").join(" ").trim()]):Array.from(inputs,([word,input])=>[word,input.value]));
      if(!EnglishFlow.completeWordTraining(state,training,answers,translation?.value??"")){
        bilingual(status,"Add an answer for at least one target.","请至少作答一个涉及目标词的句子。");return;
      }
      save();renderVocabulary();renderProgress();
      if(translation){
        container.replaceChildren(bilingual(element("h2"),"Translation review","译文对照"),playbackBar(),articleReview(article,lines));
      }else{
        const items=wordTrainingItems(training.words);
        const feedback=wordTrainingAnswers(items,answers);
        container.replaceChildren(bilingual(element("h2"),"Translation review","译文对照"),playbackBar(),feedbackTable(items,feedback,false));
      }
    });
  }

  function renderPhoneticsCourse() {
    const panel=find("phonetics-lessons");
    const {selected,studied}=state.phonetics;
    const currentGroup=phoneticGroups.find(group=>group.sounds.some(sound=>sound.symbol===selected));
    const currentSound=currentGroup.sounds.find(sound=>sound.symbol===selected);
    const groupButtons=element("div","","phonetics-groups");
    const symbols=element("div","","phonetics-symbols");
    const total=phoneticSymbols.size;
    const count=studied.length+" / "+total;
    const progress=bilingual(element("p","","module-marker"),count+" studied","已学 "+count);
    progress.setAttribute("aria-live","polite");

    function choose(symbol,focusSelector) {
      state.phonetics.selected=symbol;
      save();
      renderPhoneticsCourse();
      panel.querySelector(focusSelector)?.focus();
    }

    for(const group of phoneticGroups){
      const control=button(...group.title,()=>choose(group.sounds[0].symbol,'[data-ipa-group="'+group.id+'"]'),"button secondary");
      control.dataset.ipaGroup=group.id;
      control.setAttribute("aria-pressed",String(group===currentGroup));
      groupButtons.append(control);
    }
    for(const sound of currentGroup.sounds){
      const control=element("button","/"+sound.symbol+"/","ipa-symbol");
      control.type="button";
      control.dataset.ipaSymbol=sound.symbol;
      control.setAttribute("aria-label",sound.symbol+" as in "+sound.examples[0][0]+" · 音标 "+sound.symbol+"，例词 "+sound.examples[0][0]+(studied.includes(sound.symbol)?"，已学":""));
      control.setAttribute("aria-pressed",String(sound.symbol===selected));
      if(studied.includes(sound.symbol))control.className+=" studied";
      control.addEventListener("click",()=>choose(sound.symbol,'[data-ipa-symbol="'+sound.symbol+'"]'));
      symbols.append(control);
    }

    const card=element("article","","settings-card phonetics-lesson");
    const title=bilingual(element("h2"),"/"+currentSound.symbol+"/","发音方法");
    title.tabIndex=-1;
    const list=element("div","","phonetics-examples");
    for(const [word,meaning] of currentSound.examples){
      const example=button(word,meaning,()=>speak(word,"en-GB"),"voice-chip phonetics-word");
      example.dataset.ipaWord=word;
      example.setAttribute("aria-label","Play "+word+" · 朗读 "+word+"，"+meaning);
      list.append(example);
    }
    const complete=studied.includes(selected);
    const mark=button(...(complete?["Studied","已学"]:["Mark as studied","标为已学"]),()=>{
      if(!state.phonetics.studied.includes(selected)){
        state.phonetics.studied.push(selected);
        EnglishFlow.recordStudyDay(state);
        save();
        renderPhoneticsCourse();
        panel.querySelector("h2")?.focus();
      }
    },"button primary");
    mark.disabled=complete;
    const practice=bilingual(element("a","","button secondary"),"Practise sound contrasts","做本组辨音练习");
    practice.href="#training-sounds";
    practice.addEventListener("click",()=>renderPhonics(currentGroup.id));
    const actions=element("div","","training-actions");
    actions.append(mark,practice);
    const position=currentGroup.sounds.indexOf(currentSound);
    if(position+1<currentGroup.sounds.length){
      const next=currentGroup.sounds[position+1].symbol;
      actions.append(button("Next sound","学下一个音标",()=>choose(next,"h2")));
    }
    card.append(title,bilingual(element("p","","phonetics-guide"),...currentSound.guide),
      bilingual(element("h3"),"British examples","英音例词"),playbackBar(),list,
      ...wordSupport(currentSound.examples.map(([word])=>word)),actions);
    panel.replaceChildren(progress,groupButtons,bilingual(element("p","","phonetics-guide"),...currentGroup.intro),symbols,card);
  }

  function renderPhonics(group=study.soundGroups[0][0]) {
    const panel=find("phonics");
    const groupLabel=bilingual(element("label"),"Sound group","音标分组");
    const selector=element("select");
    const round=element("div","","sound-round");
    let index=0;
    for(const [id,english,chinese] of study.soundGroups) {
      const option=element("option",english+" · "+chinese);
      option.value=id;
      selector.append(option);
    }
    selector.value=group;
    groupLabel.append(selector);
    panel.replaceChildren(groupLabel,playbackBar(),round);
    selector.addEventListener("change",()=>{index=0;showPair();});

    function showPair() {
      const pairs=study.phonics.filter(item=>item.group===selector.value);
      const pair=pairs[index];
      const words=[pair.a,pair.b];
      const target=words[Math.floor(Math.random()*words.length)];
      const counter=bilingual(element("p","","minor"),(index+1)+" / "+pairs.length,"第 "+(index+1)+" 对，共 "+pairs.length+" 对");
      const response=element("p","","sound-feedback");
      response.setAttribute("role","status");
      const comparison=element("div","","training-actions");
      comparison.hidden=true;
      const vocabulary=element("div");
      vocabulary.hidden=true;
      vocabulary.append(...wordSupport(words));
      const options=element("div","","training-actions");
      const answers=words.map(word=>{
        const answer=element("button",word,"button secondary");
        answer.type="button";
        answer.disabled=true;
        answer.addEventListener("click",()=>{
          const correct=word===target;
          bilingual(response,correct?"Correct · "+target:"You heard "+target, (correct?"答对了。":"刚才播放的是 "+target+"。")+pair.guide);
          response.dataset.feedback=correct?"correct":"error";
          comparison.hidden=false;
          vocabulary.hidden=false;
          for(const choice of answers)choice.disabled=true;
        });
        return answer;
      });
      options.append(...answers);
      for(const [i,word] of words.entries()){
        const symbol=i===0?pair.ipaA:pair.ipaB;
        const play=button(word+" "+symbol,"对照试听",()=>speak(word),"voice-chip");
        comparison.append(play);
      }
      const listen=button("Play sound","听音",()=>{
        if(speak(target)&&comparison.hidden)for(const answer of answers)answer.disabled=false;
      },"button primary");
      const next=button(index+1===pairs.length?"Start again":"Next pair",index+1===pairs.length?"重练本组":"下一对",()=>{
        index=(index+1)%pairs.length;
        showPair();
        round.querySelector("button")?.focus();
      });
      round.replaceChildren(counter,listen,options,...wordSupport(words,{preview:true}),response,comparison,vocabulary,next);
    }
    showPair();
  }

  const trainingModules=["training-translation","training-reading","training-structures","training-listening","training-sounds","training-challenge"];
  function navigate() {
    const hash=window.location.hash;
    const module=trainingModules.find(id=>"#"+id===hash);
    const panel=hash==="#courses"||hash.startsWith("#lesson-")?"courses"
      :hash==="#knowledge"||hash.startsWith("#topic-")?"knowledge"
      :hash.startsWith("#train-topic-")?"topic-practice"
      :module?"training"
      :["#learn-now","#learning-path","#phonetics-course","#vocabulary","#training","#progress","#settings"].includes(hash)?hash.slice(1):"study";
    const practicing=hash==="#practice";
    const menu=practicing||["learn-now","learning-path","courses","knowledge","topic-practice"].includes(panel)?"learning":panel==="study"?"home":panel;
    for(const item of document.querySelectorAll("[data-panel]"))item.hidden=item.dataset.panel!==panel;
    for(const link of document.querySelectorAll("[data-nav]")){
      if(link.dataset.nav===menu)link.setAttribute("aria-current","page");else link.removeAttribute("aria-current");
    }
    find("study-overview").hidden=practicing;
    find("practice").hidden=!practicing;
    find("training-menu").hidden=Boolean(module);
    find("training-tabs").hidden=!module;
    for(const id of trainingModules) {
      find(id).hidden=id!==module;
      const link=find("tab-"+id);
      if(id===module)link.setAttribute("aria-current","page");else link.removeAttribute("aria-current");
    }
    if(practicing)find("lesson-example").open=false;
    if(panel==="study"&&!practicing)renderHomeFocus();
    if(panel==="learn-now")openCurrentLesson();
    if(panel==="study"||panel==="progress")renderStudyDays();
    if(panel==="learning-path")renderLearningPath();
    if(panel==="courses")renderCourseWords(true);
    if(panel==="phonetics-course")renderPhoneticsCourse();
    if(panel==="topic-practice")advanced.renderTopic(hash.slice("#train-topic-".length));
  }

  function applySettings() {
    find("profile-select").value=active;
    find("voice-accent").value=state.settings.accent;
    syncPlaybackRate();
    find("voice-repeat").value=String(state.settings.repeat);
  }
  function buildLessonGuide(topic,questionArea) {
    return globalThis.EnglishFlowLessonGuide({element,bilingual,button,speak},topic,()=>{
      questionArea.querySelector("input,textarea")?.focus();
    });
  }

  const advanced=globalThis.EnglishFlowAdvanced.mount({find,element,bilingual,button,tableWithHead,getState:()=>state.extended,
    rememberTopic:key=>{state.learningFocus=key;},onStudy:()=>EnglishFlow.recordStudyDay(state),
    save,speak,playbackBar,sampleButtons,renderProgress,translationHint,translationNotes,wordSupport,buildLessonGuide,
    saveConsultedWords(words) {
      for (const word of new Set(words.map(value=>value.toLowerCase().replaceAll("’","'")))) EnglishFlow.lookUp(state,word);
      renderVocabulary();
    }
  });

  globalThis.EnglishFlowPageLookup.mount({
    find,element,bilingual,button,speak,lookup:EnglishFlow.definition,saved:isSavedWord,
    saveWord(word) {
      if (!isSavedWord(word)&&!EnglishFlow.lookUp(state,word)) return false;
      save();renderVocabulary();renderProgress();
      return true;
    },
    onConsult(target,word) {
      const practice=target.closest("[data-practice-question]");
      if (practice) {
        const id=practice.dataset.practiceQuestion;
        const input=practice.querySelector("input");
        if (input&&!input.readOnly) {EnglishFlow.setDraft(state,id,input.value,true);save();}
      }
      const topicQuestion=target.closest("[data-topic-question]");
      if (topicQuestion) advanced.recordLookup(topicQuestion.dataset.topicQuestion,word);
    }
  });

  find("check-in-today").addEventListener("click",()=>{
    if (!EnglishFlow.studyDayStats(state).checkedIn&&EnglishFlow.recordStudyDay(state)) save();
    renderStudyDays();
  });
  window.addEventListener("focus",renderStudyDays);
  find("course-book").addEventListener("change",()=>renderCourseWords());
  find("course-query").addEventListener("input",()=>renderCourseWords());

  function refresh(){
    stopPlayback();
    find("home-pattern-words").replaceChildren(...wordSupport(["work where"]));
    for (const topic of catalog.topics) {
      const sources=[topic.example,...(globalThis.EnglishFlowTopicPractice[topic.id]??[]).map(([,reference])=>reference)];
      find("topic-vocabulary-"+topic.id)?.replaceChildren(...wordSupport(sources));
    }
    applySettings();renderProgress();renderExercise();renderVocabulary();renderTraining();renderPhonics();advanced.renderListening();
    advanced.renderReading("reading-practice");advanced.renderReading("structure-practice");navigate();
    advanced.renderChallenge();
  }

  find("example-rate").replaceChildren(rateControl());
  find("vocabulary-rate").replaceChildren(rateControl());
  find("progress-rate").replaceChildren(rateControl());
  find("voice-rate").replaceChildren(rateControl());
  window.addEventListener("hashchange",()=>{
    navigate();
    if(window.location.hash.startsWith("#training"))window.scrollTo?.(0,0);
  });
  find("lookup-form").addEventListener("submit",e=>{e.preventDefault();lookUp(find("word").value.trim().toLowerCase(),find("lookup-result"));renderProgress();});
  for(const id of ["vocabulary-search","vocabulary-sort","vocabulary-filter","vocabulary-size"])find(id).addEventListener(id.endsWith("search")?"input":"change",()=>{page=0;renderVocabulary();});
  find("hide-meanings").addEventListener("click",()=>{revealed.clear();renderVocabulary();});
  find("recommend-words").addEventListener("click",()=>{
    state.selected=EnglishFlow.recommendWords(allWords().map(word=>({word,...state.words[word]})));
    save();renderVocabulary();
  });
  find("vocab-sentence").addEventListener("click",()=>startTraining("sentence"));
  find("vocab-article").addEventListener("click",()=>startTraining("article"));
  find("start-sentence-translation").addEventListener("click",()=>startTraining("sentence",true));
  find("speak-example").addEventListener("click",()=>speak("Where does she work?"));
  find("test-voice").addEventListener("click",()=>speak("Where does she work?"));
  for(const [id,key] of [["voice-accent","accent"],["voice-repeat","repeat"]])find(id).addEventListener("change",()=>{
    state.settings[key]=key==="accent"?find(id).value:Number(find(id).value);
    save();renderVocabulary();
  });
  find("profile-select").addEventListener("change",()=>{
    const choice=find("profile-select").value;
    if(!Object.hasOwn(profiles,choice))return;
    try {
      state=EnglishFlow.readState(localStorage.getItem(profiles[choice]));
      active=choice;revealed.clear();page=0;save();refresh();
    } catch {bilingual(find("settings-status"),"Could not open this profile.","无法打开这个档案。");}
  });
  find("export-backup").addEventListener("click",()=>{
    const url=URL.createObjectURL(new Blob([JSON.stringify({format:"english-flow-backup",version:1,state},null,2)],{type:"application/json"}));
    const anchor=element("a");anchor.href=url;anchor.download="English_Flow_backup.json";anchor.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  find("backup-file").addEventListener("change",async e=>{
    const input=e.currentTarget,file=input.files[0];
    if(!file)return;
    try{
      if(file.size>300000)throw Error("Too large");
      const payload=JSON.parse(await file.text());
      if(payload.format!=="english-flow-backup"||payload.version!==1||!payload.state)throw Error("Invalid backup");
      if(localStorage.getItem(profiles.backup)&&!window.confirm("Replace the restored backup profile? · 覆盖恢复档案？"))return;
      state=EnglishFlow.readState(JSON.stringify(payload.state));active="backup";revealed.clear();page=0;save();refresh();
      bilingual(find("settings-status"),"Backup restored in its own profile.","备份已恢复到独立档案。");
    }catch{bilingual(find("settings-status"),"Could not restore this backup.","无法恢复此备份。");}
    finally{input.value="";}
  });
  find("profile-file").addEventListener("change",async e=>{
    const input=e.currentTarget,file=input.files[0];
    if(!file)return;
    try{
      if(active!=="personal"||file.size>10000||!EnglishFlow.applyProfile(state,JSON.parse(await file.text())))throw Error("Invalid progress file");
      save();refresh();
    } catch {bilingual(find("history-status"),"Could not restore this progress file.","无法恢复此进度文件。");}
    finally{input.value="";}
  });
  find("history-form").addEventListener("submit",event=>{
    event.preventDefault();
    const fields=new FormData(event.currentTarget);
    if(!EnglishFlow.importHistory(state,{total:Number(fields.get("total")),recentCorrect:Number(fields.get("recentCorrect")),recentTotal:Number(fields.get("recentTotal"))})) {
      bilingual(find("history-status"),"Check the answer counts.","请检查题数和答对数。");return;
    }
    save();renderProgress();
  });
  refresh();
}

