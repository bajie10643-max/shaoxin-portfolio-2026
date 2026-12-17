"use strict";

globalThis.EnglishFlowTranslation = (() => {
  const normalize = (value) => value.normalize("NFKC").toLowerCase().replace(/’/gu, "'")
    .trim().replace(/[.!?]+$/u, "").trim().replace(/\s+/gu, " ");
  const alternatives = {
    "where does your sister work": ["Where is your sister employed?"],
    "where does your colleague usually work": ["Where does your colleague normally work?"],
    "why do you walk to school": ["Why do you go to school on foot?"],
    "why do you walk to work every day": ["Why do you go to work on foot every day?"],
    "when do you usually watch this programme": ["What time do you usually watch this programme?", "What time do you usually watch this program?"],
    "when do they usually have breakfast": ["When do they usually eat breakfast?"],
    "who works at the hospital": ["Who is employed at the hospital?"],
    "i walk to work every day": ["I go to work on foot every day."],
    "they live near the coast": ["They live close to the coast."],
    "i want to improve my english": ["I want to get better at English."]
  };
  const knownWordDifferences = {
    "where does your sister work": {
      "where does your sister live": [
        "Live means reside. The question asks where she works.",
        "live 是「居住」。原题问的是工作地点，这里可用 work。"
      ],
      "where does your sister study": [
        "Study means learn or attend school. The question asks about her job.",
        "study 是「学习、就读」。原题问的是工作地点，这里可用 work。"
      ]
    },
    "where does your colleague usually work": {
      "where does your colleague usually live": [
        "Live means reside. Use work to ask about a workplace.",
        "live 是「居住」。原题问同事通常在哪里工作，这里可用 work。"
      ]
    }
  };
  const verbForms = {
    work:["works","worked","working"], leave:["leaves","left","leaving"], go:["goes","went","gone","going"],
    walk:["walks","walked","walking"], improve:["improves","improved","improving"], use:["uses","used","using"],
    watch:["watches","watched","watching"], develop:["develops","developed","developing"], like:["likes","liked","liking"],
    put:["puts","putting"], keep:["keeps","kept","keeping"], eat:["eats","ate","eaten","eating"],
    have:["has","had","having"], start:["starts","started","starting"], open:["opens","opened","opening"],
    take:["takes","took","taken","taking"], practice:["practices","practiced","practicing"], practise:["practises","practised","practising"]
  };
  const doQuestion = /^(?:(?:at )?what time|where|when|why|how) (do|does|did) (?:you|i|we|they|he|she|it|your (?:sister|friend|colleague)|(?:the|this) (?:programme|program|library))(?: (?:usually|often|always|normally))? ([a-z]+)\b/u;
  const matchedGrammar = ["The sentence structure works.","句子结构正确。"];
  const pendingGrammar = ["Check the sentence structure against the reference.","语法待复核，请对照参考句。"];
  const pendingVocabulary = ["The word choice needs review.","用词待复核。"];

  function assess(answer, references) {
    const candidate = normalize(answer.normalize("NFKC").replace(/(^|\s)\?(?=\s+\S)/gu,"$1[?]"));
    if(!candidate)return {kind:"blank"};
    const examples=references.flatMap(reference=>{
      const key=normalize(reference);
      return Object.hasOwn(alternatives,key)?[reference,...alternatives[key]]:[reference];
    });
    const verified=[...new Set(examples.map(normalize))];
    if(verified.includes(candidate)){
      const alternate=examples.find(example=>normalize(example)!==candidate);
      return {kind:"accepted",grammar:matchedGrammar,vocabulary:alternate?
        ["The wording fits. You can also say “"+alternate+"”","用词符合原意。也可以说「"+alternate+"」"]:
        ["The wording conveys the intended meaning.","用词表达了原意。"]};
    }
    const repaired=candidate.replace(/^((?:when|where|why|how|what|what time) )dose(?= (?:he|she|it)\b)/u,"$1does");
    const spelling=repaired!==candidate
      ? ["The auxiliary is spelled does, in the order d-o-e-s.","助动词写作 does，字母顺序是 d-o-e-s。"]:null;
    if (spelling&&verified.includes(repaired)) {
      return {kind:"spelling",grammar:matchedGrammar,vocabulary:["The wording fits.","主要用词符合题意。"],spelling};
    }
    if (verified.some(reference=>/\bthis programmes?\b|\bthis programs?\b/u.test(reference)&&reference.replace(/\bthis (programmes?|programs?)\b/u,"$1")===repaired)) {
      return {kind:"grammar",grammar:["Keep this before the singular noun programme or program.","保留「这个」对应的 this。单数可数名词 programme / program 在这里需要限定词。"],
        vocabulary:["Programme and program both express the intended word.","programme 是英式拼写；program 是美式拼写。两种拼写都可表示「节目」。"],...(spelling?{spelling}:{})};
    }
    if(candidate.includes("[?]")){
      const parts=candidate.split("[?]");
      const [left,right]=parts;
      const guesses=parts.length===2&&(!left||left.endsWith(" "))&&(!right||right.startsWith(" "))&&
        (left+right).trim().split(/\s+/u).length>=2 ?
        [...new Set(verified.filter(reference=>reference.startsWith(left)&&reference.endsWith(right)&&reference.length>left.length+right.length)
          .map(reference=>reference.slice(left.length,reference.length-right.length)))].slice(0,3) : [];
      if(guesses.length){
        const terms=guesses.join(" / ");
        return {kind:"gap",grammar:["Your written structure matches a reference. Fill the gap to check the whole sentence.","已写部分符合参考结构。补齐后再判断整句。"],
          vocabulary:["You can fill the gap with "+terms+".","这个位置可以填 "+terms+"。"]};
      }
      return {kind:"gap-review",grammar:pendingGrammar,
        vocabulary:["You left a gap. Use the reference to complete the thought.","有词语留空了，请对照参考答案补全。"]};
    }
    for(const reference of verified){
      const wording = knownWordDifferences[reference]?.[candidate];
      if(Array.isArray(wording))return {kind:"word",grammar:matchedGrammar,vocabulary:wording};
      const pattern=doQuestion.exec(reference);
      if(!pattern)continue;
      const [,helper,base]=pattern;
      const verbIndex=pattern[0].split(" ").length-1;
      const referenceWords=reference.split(" ");
      const actualWords=candidate.split(" ");
      if(actualWords.length!==referenceWords.length)continue;
      const changes=referenceWords.map((word,index)=>word!==actualWords[index]?index:-1).filter(index=>index>=0);
      if(changes.length!==1)continue;
      if(changes[0]===verbIndex&&verbForms[base]?.includes(actualWords[verbIndex])){
        return {kind:"grammar",grammar:["Use the base verb "+base+" after "+helper+".",helper+" 后面的实义动词用原形 "+base+"，这里不用 "+actualWords[verbIndex]+"。"],
          vocabulary:["The verb expresses the intended idea.","这个动词的意思符合题意。"]};
      }
      const helperIndex=referenceWords.indexOf(helper);
      const replacement=actualWords[helperIndex];
      if(changes[0]===helperIndex&&[helper,replacement].every(word=>["do","does"].includes(word))){
        return {kind:"grammar",grammar:["This subject takes "+helper+".","这里的主语要搭配 "+helper+"。"],
          vocabulary:["The content words fit the question.","主要用词符合题意。"]};
      }
    }
    return {kind:"review",grammar:pendingGrammar,vocabulary:pendingVocabulary};
  }

  return { assess };
})();
