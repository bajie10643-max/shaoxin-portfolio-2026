"use strict";

globalThis.EnglishFlowPageLookup = (() => {
  const chinese = /\p{Script=Han}/u;
  const words = /[A-Za-z]+(?:[-’'][A-Za-z]+)*/gu;
  const chineseRuns = /\p{Script=Han}+/gu;
  const segmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter("zh-CN",{granularity:"word"}) : null;
  const contextTerms = {
    "在哪里":"where","什么时候":"when / what time","为什么":"why","什么":"what",
    "练习英语":"practise English (UK) / practice English (US)","乘坐公交车":"take the bus",
    "乘公交车":"take the bus","公交车":"bus","学习英语":"study English","看这个节目":"watch this programme (UK) / program (US)",
    "在办公室":"in the office","见客户":"meet customers / meet clients","每天早上":"every morning",
    "这个节目":"this programme (UK) / this program (US)","实义动词":"main verb / lexical verb",
    "特殊疑问句":"Wh-question","一般疑问句":"yes-no question","疑问词":"question word",
    "动词原形":"base form of a verb","助动词":"auxiliary verb","第三人称单数":"third-person singular",
    "不及物动词":"intransitive verb","及物动词":"transitive verb","目标词":"target word",
    "词形变化":"inflection","词形与派生":"word forms and derivation","长难句":"long and complex sentence",
    "定语从句":"relative clause","主语":"subject","谓语":"predicate / verb phrase","宾语":"object",
    "限定词":"determiner","查词":"look up a word","待复核":"needs review","语法错误":"grammatical error",
    "词汇提示":"vocabulary hint","造句":"make a sentence","复测":"retest"
  };
  const localWords = () => globalThis.EnglishFlowDictionary ?? {en:{},zh:{}};
  const keyOf = text => text.normalize("NFKC").replaceAll("’","'").toLowerCase().trim();

  function englishEntry(text) {
    const key = keyOf(text);
    const entry = localWords().en[key];
    return Array.isArray(entry) ? {meaning:entry[0],ipa:entry[1]} : null;
  }

  function termAt(text,offset) {
    const left = [...text.matchAll(words)].find(part=>part.index<=offset && offset<part.index+part[0].length);
    if (left) return {text:left[0],start:left.index};
    const run = [...text.matchAll(chineseRuns)].find(part=>part.index<=offset && offset<part.index+part[0].length);
    if (!run) return null;
    const relative = offset-run.index;
    const value = run[0];
    const from = Math.max(0,relative-10);
    for (let length=Math.min(11,value.length);length>=2;length-=1) {
      for (let start=from;start<=relative&&start+length<=value.length;start+=1) {
        if (relative>=start+length) continue;
        const candidate=value.slice(start,start+length);
        if (Object.hasOwn(contextTerms,candidate)) return {text:candidate,start:run.index+start};
      }
    }
    const word=segmenter?.segment(value).containing(relative);
    if (word&&Object.hasOwn(localWords().zh,word.segment)) return {text:word.segment,start:run.index+word.index};
    for (let length=Math.min(7,value.length);length>=2;length-=1) {
      for (let start=from;start<=relative&&start+length<=value.length;start+=1) {
        if (relative>=start+length) continue;
        const candidate=value.slice(start,start+length);
        if (Object.hasOwn(localWords().zh,candidate)) return {text:candidate,start:run.index+start};
      }
    }
    return word ? {text:word.segment,start:run.index+word.index} : {text:value[relative],start:offset};
  }

  function fromPointer(doc,event) {
    const position = doc.caretPositionFromPoint?.(event.clientX,event.clientY);
    const fallback = position ? null : doc.caretRangeFromPoint?.(event.clientX,event.clientY);
    const node = position?.offsetNode ?? fallback?.startContainer;
    const offset = position?.offset ?? fallback?.startOffset;
    if (!node || node.nodeType!==3) return null;
    for (const index of [offset,offset-1]) {
      const term=termAt(node.data,index);
      if (!term) continue;
      const range=doc.createRange();
      range.setStart(node,term.start);
      range.setEnd(node,term.start+term.text.length);
      for (const box of range.getClientRects()) {
        if (event.clientX>=box.left&&event.clientX<=box.right&&event.clientY>=box.top&&event.clientY<=box.bottom) {
          return {...term,source:node.parentElement?.closest("p, li, td, h1, h2, h3, h4")?.textContent??node.data};
        }
      }
    }
    return null;
  }

  function mount({find,element,bilingual,button,speak,lookup,saved,saveWord,onConsult}) {
    const main=find("main");
    if (typeof document.caretRangeFromPoint!=="function"&&typeof document.caretPositionFromPoint!=="function") return;
    const sheet=find("page-dictionary");
    const toggle=find("lookup-mode");
    const result=find("dictionary-content");
    const input=find("dictionary-query");
    const fitWindow=globalThis.EnglishFlowLookupWindow(sheet,{
      titlebar:find("dictionary-titlebar"),moveHandle:find("dictionary-move"),
      resizeStart:find("dictionary-resize-start"),resizeHandle:find("dictionary-resize"),reset:find("dictionary-reset")
    });
    let mode=false;
    let returnFocus;

    function open(term,context="",focus=false) {
      const value=term.trim().replace(/\s+/gu," ").slice(0,72);
      if (!value) return;
      const isChinese=chinese.test(value);
      sheet.hidden=false;
      fitWindow();
      input.value=value;
      result.replaceChildren(element("h3",value,"dictionary-headword"));
      if (isChinese) {
        const meaning=contextTerms[value]??localWords().zh[value];
        result.append(meaning?element("p",meaning,"dictionary-definition"):
          bilingual(element("p"),"Try a shorter phrase or check the surrounding sentence.","可以换成较短的词组，或结合原句判断。"));
        if (meaning) {
          const choices=meaning.split(" / ");
          const phrase=accent=>(choices.find(item=>item.endsWith("("+accent+")"))??choices[0]).replace(/\s*\((?:UK|US)\)$/u,"");
          const voice=element("div","","dictionary-actions");
          voice.append(button("UK","英音",()=>speak(phrase("UK"),"en-GB")),button("US","美音",()=>speak(phrase("US"),"en-US")));
          result.append(voice);
        }
      } else {
        const card=globalThis.EnglishFlowWords.lookup(keyOf(value));
        const lexicon=englishEntry(value);
        const own=lookup(keyOf(value));
        const meaning=own?.meaning??card?.meaning??lexicon?.meaning;
        const ipa=own?.ipa??lexicon?.ipa;
        if (ipa) result.append(element("p",ipa,"minor"));
        result.append(meaning?element("p",meaning.replaceAll("\\n","\n"),"dictionary-definition"):
          bilingual(element("p"),"No local entry for this expression.","本地词典未收录这个表达。可试其中的单词。"));
        const voice=element("div","","dictionary-actions");
        voice.append(button("UK","英音",()=>speak(value,"en-GB")),button("US","美音",()=>speak(value,"en-US")));
        result.append(voice);
        if(card) {
          const list=element("dl","","dictionary-details");
          for(const [name,phrase] of [
            [["Common phrase","常用搭配"],card.everyday],
            [["Reading & writing","备考搭配"],card.exam],
            [["Word forms","词形与派生"],card.forms]
          ]) list.append(bilingual(element("dt"),...name),bilingual(element("dd"),...phrase));
          result.append(list);
        }
        const canonical=own ? keyOf(value) : card?.word??keyOf(value);
        if(meaning) {
          const action=button("Save word","存入生词库",()=>{
            if(saveWord(canonical)) { action.disabled=true; bilingual(action,"Saved","已存入"); }
          });
          if(saved(canonical)) {action.disabled=true;bilingual(action,"Saved","已存入");}
          voice.before(action);
        }
      }
      if(context)result.append(bilingual(element("p","","minor"),"In this passage","所在原文"),element("p",context.trim().slice(0,240),"dictionary-context"));
      sheet.querySelector(".lookup-sheet-body").scrollTop=0;
      if(focus) input.focus();
    }

    function setMode(value) {
      mode=value;
      document.body.dataset.lookupMode=String(mode);
      toggle.setAttribute("aria-pressed",String(mode));
    }

    function close(restoreFocus=true) {
      sheet.hidden=true;
      setMode(false);
      if(restoreFocus) returnFocus?.focus();
      returnFocus=null;
    }

    toggle.addEventListener("click",()=>{
      if(mode){close();return;}
      setMode(true);
      returnFocus=toggle;
      sheet.hidden=false;
      fitWindow();
      input.focus();
    });
    find("dictionary-close").addEventListener("click",()=>close());
    window.addEventListener("hashchange",()=>{if(!sheet.hidden)close(false);});
    find("dictionary-form").addEventListener("submit",event=>{event.preventDefault();open(input.value,"",true);});
    document.addEventListener("keydown",event=>{
      if(event.key==="Escape"&&!sheet.hidden)close();
    });
    document.addEventListener("click",event=>{
      const target=event.target;
      if(!target?.closest||sheet.contains(target)||toggle.contains(target))return;
      if(target.closest("input,textarea,select,option,[contenteditable],.no-page-lookup"))return;
      const existing=target.closest("[data-lookup-word]");
      if(existing&&!mode){
        onConsult(target,existing.dataset.lookupWord);
        open(existing.dataset.lookupWord,existing.closest("p,li")?.textContent??"");
        return;
      }
      if(!mode&&(!main.contains(target)||target.closest("a,button,summary,label")))return;
      if(!event.detail||window.getSelection()?.toString().trim())return;
      const match=fromPointer(document,event);
      if(!match)return;
      event.preventDefault();
      if(mode)event.stopPropagation();
      onConsult(target,match.text);
      open(match.text,match.source);
    },true);
  }

  return {englishEntry,termAt,mount};
})();

;(()=>{
 const q=id=>document.getElementById(id);
 q('try-office').addEventListener('click',()=>{
  const query=q('dictionary-query');
  query.value='office';
  q('dictionary-form').requestSubmit();
  query.blur();
  const panel=q('dictionary-content');
  const guide=document.createElement('p');
  guide.className='sx-hint';
  guide.append("试一试：存入 office，去词库勾选它，再选「单句中译英」练习。 ");
  const a=document.createElement('a');a.href='#vocabulary';a.textContent='前往生词库 →';
  a.onclick=()=>q('dictionary-close').click();
  guide.append(a);panel.prepend(guide);
 });
})();
