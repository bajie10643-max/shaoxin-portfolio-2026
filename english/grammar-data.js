"use strict";

const grammarSupplement = (() => {
  const englishGrammar = "English Grammar in Use";
  const practical = "Practical English Usage";
  const advanced = "Advanced Grammar in Use";
  const cambridge = "The Cambridge Grammar of the English Language";
  const sources = {
    "wh-main": ["Essential Grammar in Use, Unit 7（PDF 第 14–15 页）", englishGrammar + ", Units 49–50", cambridge + ", Chapter 10"],
    be: ["Essential Grammar in Use, Units 1–2", englishGrammar + ", Unit 49"],
    articles: [englishGrammar + ", Units 71–78", practical + ", Entries 133–142"],
    determiners: [practical + ", section Determiners", cambridge + ", Chapter 5"],
    count: [englishGrammar + ", Units 69–70", cambridge + ", Chapter 5"],
    there: [englishGrammar + ", Unit 84", cambridge + ", Chapter 16"],
    "present-simple": ["Essential Grammar in Use, Units 5–7", englishGrammar + ", Unit 2", practical + ", Entries 30–31"],
    "present-continuous": [englishGrammar + ", Units 1, 3–4", practical + ", Entry 32"],
    "past-simple": [englishGrammar + ", Unit 5", practical + ", Entry 44"],
    "past-continuous": [englishGrammar + ", Unit 6", practical + ", Entry 45"],
    "present-perfect": [englishGrammar + ", Units 7–8, 13–14", practical + ", Entries 47–49"],
    future: [englishGrammar + ", Units 19–23", practical + ", Entries 35–39"],
    modals: [practical + ", Entry 68 and the Modals section", cambridge + ", Chapter 3"],
    comparisons: [englishGrammar + ", Units 105–108", cambridge + ", Chapter 13"],
    relative: [englishGrammar + ", Units 92–96", cambridge + ", Chapter 12"],
    "condition-one": [englishGrammar + ", Units 25 and 38", practical + ", section Conditionals"],
    passive: [englishGrammar + ", Units 42–46", practical + ", section Passives"],
    reported: [englishGrammar + ", Units 47–48", cambridge + ", Chapter 11"],
    "past-perfect": [englishGrammar + ", Unit 15", practical + ", Entries 53–54"],
    "perfect-continuous": [englishGrammar + ", Units 9–10", practical + ", Entries 50–51"],
    "condition-unreal": [englishGrammar + ", Units 39–40", practical + ", section Conditionals"],
    "non-finite": [englishGrammar + ", Units 53–68", cambridge + ", Chapter 14"],
    inversion: [cambridge + ", Chapter 16", advanced + ", Units 99–100"],
    cleft: [cambridge + ", Chapter 16", advanced + ", Unit 98"]
  };
  const extra = [
    ["past-perfect-continuous","Past perfect continuous","过去完成进行时","They had been waiting for an hour when the doors opened.","had been + -ing 描述持续到过去参照时刻的一段活动。过去完成简单体更突出完成或结果。","english-grammar-reference/perfect-aspect",[englishGrammar + ", Unit 16",practical + ", Entry 55"]],
    ["future-continuous","Future continuous","将来进行时","At nine tomorrow, I will be taking an exam.","will be + -ing 表示在将来参照点正在进行的事，也可用来询问已经预计会发生的安排。","b1-b2",[englishGrammar + ", Unit 24"]],
    ["future-perfect","Future perfect","将来完成时","By Friday, she will have finished the draft.","will have + 过去分词表示站在将来的时点回看此前预计完成的事。明确参照时间有助于表达期限。","b1-b2",[englishGrammar + ", Unit 24"]],
    ["future-perfect-continuous","Future perfect continuous","将来完成进行形式","By May, she will have been teaching for five years.","will have been + -ing 用于预估活动持续到未来参照点的时长，常搭配 by 和 for。","english-grammar-reference/verb-phrases",[cambridge + ", Chapter 3"]],
    ["future-past","Future in the past","过去将来表达","She said she would arrive after lunch.","以过去为参照表达当时的将来，可用 would 或 was/were going to。后者常侧重当时的计划。","english-grammar-reference/past-tense",[practical + ", Entry 43"]],
    ["future-past-continuous","Future in the past · continuous","过去将来进行形式","He told me he would be working at noon.","would be + -ing 可表达从过去视角看、预计在以后某刻正在进行的活动。","english-grammar-reference/verb-phrases",[practical + ", Entry 43",cambridge + ", Chapter 3"]],
    ["future-past-perfect","Future in the past · perfect","过去将来完成形式","She expected that she would have finished by noon.","would have + 过去分词有时用于从过去视角预期以后完成。语境也可能显示它是虚拟条件的结果。","english-grammar-reference/verb-phrases",[practical + ", Entry 43",cambridge + ", Chapter 3"]],
    ["future-past-perfect-continuous","Future in the past · perfect continuous","过去将来完成进行形式","He expected that by June he would have been training for a year.","would have been + -ing 结合过去参照、后续时间点和持续过程。实际语境中注意与虚拟条件句区分。","english-grammar-reference/verb-phrases",[practical + ", Entry 43",cambridge + ", Chapter 3"]],
    ["subject-agreement","Subject–verb agreement","主谓一致","The box of notebooks is heavy.","先找名词短语的中心词。这里 box 是单数，of 后面的 notebooks 不决定动词的数。","english-grammar-reference",[practical + ", section Nouns and Noun Phrases; Agreement",cambridge + ", Chapter 5"]],
    ["personal-pronouns","Subject and object pronouns","人称代词主格与宾格","They invited her to dinner.","作一般陈述句的主语用主格，作动词或介词的宾语通常用宾格。","english-grammar-reference",[practical + ", section Pronouns",cambridge + ", Chapter 5"]],
    ["possessives","Possessives","所有格与物主代词","This is my jacket. That one is yours.","my 等放在名词前，mine 等可独立替代名词短语。名词的 ’s 常表示归属或相关关系。","a1-a2",[practical + ", section Nouns and Noun Phrases",cambridge + ", Chapter 5"]],
    ["quantifiers","Quantifiers","数量限定词","There aren't many seats, but there is a little room.","many 修饰可数复数，much 修饰不可数名词。a few 与 a little 通常强调还有一些。","english-grammar-reference",[englishGrammar + ", Units 85–91",cambridge + ", Chapter 5"]],
    ["prepositions","Prepositions of time and place","时间与地点介词","The meeting starts at nine on Monday.","at 常用于具体钟点，on 常用于日期或星期，in 常用于较长时间段。固定搭配需单独核对。","a1-a2",[englishGrammar + ", Units 121–128",cambridge + ", Chapter 7"]],
    ["adverbs","Adverb position","副词位置","I usually cycle to work.","频率副词常放在实义动词前、主句的 be 后。其他副词的位置随类别、焦点和句子结构变化。","english-grammar-reference",[englishGrammar + ", Unit 110",cambridge + ", Chapter 8"]],
    ["negation","Negation","否定句","She doesn't drive to work.","用 not 否定时，有助动词通常把 not 放在助动词后。一般现在或过去的实义动词否定常需 do/does/did。","english-grammar-reference",[englishGrammar + ", Units 2 and 5",cambridge + ", Chapter 9"]],
    ["imperatives","Imperatives","祈使句","Please turn the lights off.","普通祈使句通常省略第二人称主语，使用动词原形。否定祈使句通常用 don't，连 be 也可以用 don't be。","english-grammar-reference",[cambridge + ", Chapter 10"]],
    ["tags","Question tags","反意疑问句","You can swim, can't you?","常见形式使陈述部分与附加问句一肯一否。反意问句保留相应助动词，主语通常换为代词。","b1-b2",[englishGrammar + ", Unit 52",cambridge + ", Chapter 10"]],
    ["embedded-questions","Embedded questions","嵌入式疑问句","Do you know where the station is?","嵌入式疑问句通常用陈述语序。有无整句问号取决于外层句子的形式。","b1-b2",[englishGrammar + ", Unit 50",cambridge + ", Chapter 11"]],
    ["phrasal-verbs","Phrasal verbs","短语动词","Please turn it off.","可分离的动词与小品词结构中，代词宾语通常须置于二者之间。注意与不可分离的动词加介词结构区分。","english-grammar-reference",[practical + ", Entries 12–13",cambridge + ", Chapter 4"]],
    ["participles","Participle clauses","分词从句","Walking home, I saw a fox.","分词从句的隐含主语通常须与主句主语一致。分词形式本身不决定主句的时间。","b1-b2",[englishGrammar + ", Units 68 and 97",cambridge + ", Chapter 14"]],
    ["purpose","Purpose and result","目的与结果","I took a taxi so that I could arrive on time.","to + 动词原形可表达同一主语的目的；so that 可接完整从句。遇到不同主语时选能明确表达施事者的结构。","english-grammar-reference",[englishGrammar + ", Unit 64",cambridge + ", Chapter 8"]],
    ["concessive","Concession and contrast","让步与对比","Although it was raining, we went out.","although 后接从句，despite 通常接名词性成分或 -ing 形式。不要把 despite 直接当 although 使用。","b1-b2",[englishGrammar + ", Unit 113",cambridge + ", Chapter 8"]],
    ["wish","Wish and if only","愿望与遗憾","I wish I had checked the address.","对过去事实的遗憾常用 wish + 过去完成时。对现在假设常用过去形式，时间参照来自上下文。","b1-b2",[englishGrammar + ", Units 39–41",practical + ", section Conditionals"]],
    ["emphasis","Emphatic do","强调用 do","I do understand your concern.","肯定陈述中 do/does/did 可用于强调、纠正或对比。随后的实义动词使用原形。","english-grammar-reference",[cambridge + ", Chapter 3"]],
    ["coordination","Coordination","并列结构","We checked the dates and corrected the table.","and、or、but 可连接两个或多个可并列的结构。列举时保持成分逻辑和句法形式一致。","english-grammar-reference",[cambridge + ", Chapter 15"]],
    ["ellipsis","Ellipsis and substitution","省略与替代","Nina can play chess, and Leo can too.","在上下文能恢复省略内容时，可用助动词等保留句法结构。省略后仍需清楚能指向哪些信息。","c1",[cambridge + ", Chapter 17",advanced + ", section Information and connection"]],
    ["word-classes","Word classes","词性","The careful driver drove slowly.","driver 是名词，drove 是动词，careful 是形容词，slowly 是副词。词性要结合词在句中的位置与用法判断。","foundation",[cambridge + ", Chapters 2–3, 5–6"]],
    ["clause-elements","Clause elements","句子成分","The teacher gave us a map.","The teacher 是主语，gave 是谓语动词，us 和 a map 分别表示接受者和所给之物。一个短语可作为整体在句中承担成分。","foundation",[cambridge + ", Chapters 3–4"]],
    ["linking-verbs","Linking verbs","系动词与主语补语","The soup tastes good.","tastes 在这里连接主语与描述主语的 good。good 是形容词，说明汤的味道。taste 也可作及物动词，如 taste the soup（尝汤）。","foundation",[cambridge + ", Chapter 4"]]
  ].map(([id,title,zh,example,note,page,refs]) => ({id,title,zh,example,note,page,refs}));

  return { extra, sources, readingMap:[] };
})();
globalThis.EnglishFlowGrammar = grammarSupplement;
