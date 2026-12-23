const $=s=>document.querySelector(s);
const cases=[
['english','English Flow','2025.09—2025.11','让查词、收藏和复习留在一堂课里。','运营','我把查词浮窗放在原题旁边，让学习者可以回到原句，选中生词后再从题库里找一句话练习。',['172 张|当次新增双语词卡','212 道|专项练习与复测题','3 种|浏览器窗口宽度'],[['设计查词入口','首页直接进入当前课。原项目的浮窗可拖动、缩放并记住位置。本页用三组例句展示查词、收藏与复习的路径。'],['我怎么验证','按 53 个知识点、每个知识点两轮、每轮两题核对练习用词。用 390、768 和 1180 像素宽的浏览器窗口检查查词、存词和重开页面。'],['题库的边界','复习题来自已配对的例句。这里用预设答案核对，不做开放式语义评分，也不读取个人学习记录。']]],
['site','个人网站与求职简历网站','2026.10—2026.12','把个人记录整理成能直接试用的项目选集。','运营','个人站按项目、文章和相册归档。求职站按访客的任务重新组织，保留看案例、试原型和下载材料三条路径。',[],[['个人站 · 2026.10—11','我负责内容整理、页面设计和验收，区分访客浏览与后台维护。私人相册和后台资料未接入当前站点。'],['求职站 · 2026.11—12','第一版首页挑选五个项目，为每个项目写一句摘要。现在的首页突出鞋类运营，项目列表按启动月份排列。访客可以看账号作品，也能直接试用工具。'],['在本站试一遍','从本页的两个入口分别打开个人网站和首版简历展示页。点击“下载材料”可以查看简历和作品集。']]],
['forest','木本植物生物量计算器','2026.09—2026.10','导入三条样木记录，找出哪一条没有计算结果。','运营','林业调查表里混有不同树种，一处录入错误就会让一行数据没有估算结果。我把适用条件检查放在计算之前，保留行号和原因，方便回到原表复核。',['26 条|核对的课程原表方程','20 株|公开样本中的杉木','+43.32%|该批样本的合计偏差'],[['原工具','按省份、树种和尺寸匹配方程，Excel 批量导出保留原始行号、模型名称与未命中原因。下方演示限定福建、杉木与马尾松，计算地上干重。'],['样本复核','福建洋口 20 株杉木地上干重的实测合计为 1,971.23 kg，一元模型估算合计为 2,825.14 kg。该偏差只描述这批样木和这个模型。'],['方法来源','采用 V02 表 A.6 中对应地区、树种和胸径条件的系数。样木来自 Huang 等（2025）表 3。演示用于解释计算过程。']]],
['studio','电商内容工作台','2026.06—2026.08','商品资料没写的参数，能不能直接放进口播？','运营','经营鞋类账号时，我见过直接使用供应商宣传语后内容被下架的情况。我把这次经历写成需求文档，做了提炼卖点、分平台写稿、人工复核的个人原型。',['4 组|提示词','30 次|提示词测试','5 轮|另做的工作流运行'],[['个人职责','从自己的创业经历中整理需求，画出 10 个节点和 3 条异常分支，设计 10 条用例。用扣子跑通三平台脚本输出，单独制作审核原型。'],['为什么要限制可用卖点','供应商单方标注的鞋底厚度连续 5 次被当成已核实信息。我把脚本可用内容限定为鞋型、颜色和尺码，再测试时三份样稿均未引用厚度。'],['收纳盒怎么变成了拖鞋','输入收纳盒资料，快手分支却在讲棉拖鞋。修正引用的字段后，三个平台都写回了收纳盒。原工作流在资料不全时仍会出稿。下面的网页工作台用规则补了拦截，缺关键参数时会列出待补项。'],['测试边界','在飞书录入 3 份商品资料与 6 条模拟任务。页面使用教学资料卡、预设样稿和本地规则，不调用模型、不连接店铺，也不会实际发布。']]],
['shoes','鞋类电商自主创业','2026.04—2026.10','从选品、出镜试穿到私域维护。抖音累计播放 30 万+，快手 20 万+。','运营','我是 4 人创业团队的主要负责人，制定账号运营计划、对接厂家、挑选鞋款，也负责写文案、出镜试穿、拍摄和剪辑。',['30 万+|抖音 2 个自营账号累计播放','20 万+|快手 2 个自营账号累计播放','500+ 人|去重后的私域客户及粉丝'],[['拍什么','对比同款短视频，把顾客反复问的尺码、材质问题带到选品和试穿环节，筛出适合实拍的款式。'],['怎么拍','我负责写脚本和文案，自己出镜试穿、拍摄并剪辑，结合两个平台的内容特点调整开场和节奏。'],['发布之后','每周整理私域咨询，更新客服话术和选品建议。两个平台各自营 2 个账号。另协助同行运营的 1 个账号未计入播放量。'],['后续项目','用供应商的宣传语时，视频曾被下架。后来我做了电商内容工作台，试着让每条口播都能对上商品资料。工作台里的商品与脚本均为模拟样例。']]],
["travel","小红书旅游宣传片","2023.06—2024.08","负责剪辑与发布，作品累计浏览 5 万+。","运营","我负责短片剪辑，并将成片发布到小红书。",[],[["视频剪辑","使用已有的旅游素材剪辑宣传短片，选取画面并衔接镜头。"],["节奏调整","结合小红书用户的观看偏好，调整片段时长和镜头切换节奏。"],["平台发布","负责将剪辑完成的旅游短片发布到小红书，作品累计浏览 5 万+。"]]],
['club','花悟世界协会','2022.11—2024.06','组织 30 余人的协会团队，单场活动参与 100 余人。','运营','担任协会社长，负责活动方案、预算、采购和现场协调。',['30 余人|团队规模','100 余人|单场活动参与','2 个|校园改造项目'],[['活动组织','安排园艺技能培训，按照进度分配任务，跟进物料制作和现场布置。'],['方案与施工','参与教学楼前花坛美化等两项改造，负责方案设计，和协会成员共同完成改造。']]],
["garden","武汉长河科技发展有限公司","2023.04—2023.06","独立策划并剪辑园区宣传视频，通过线上渠道分发，累计浏览超过 1 万次。","运营","项目助理",[],[["视频推广","独立策划并剪辑园区宣传视频，通过线上渠道分发，累计浏览超过 1 万次。"],["空间规划","参与植物园部分区域的空间规划与方案设计，使用 CAD 和 SU 绘制方案图。"],["养护记录","建立植物生长台账，对比不同时期的照片，记录长势变化并提出养护调整建议。"]]],
['research','大熊猫分布区兽类研究','2026.05—2026.08','共同第一作者。我们比较了气候和土地用途的变化对 23 种兽类分布的影响。','运营','气候变了，哪些地方还适合动物生活？我们研究了大熊猫分布区的 23 种兽类，比较气候和土地用途变化对它们的影响。',[],[]]
];
const demos=['studio','forest','english'];
const order=['english','shoes','research','studio','forest','site','club','garden','travel'];
const months={"research": "2026.05", "shoes": "2026.04", "studio": "2026.06", "forest": "2026.09", "english": "2025.09", "site": "2026.10"};
$('#list').innerHTML=order.map(key=>cases.find(c=>c[0]===key)).map(([id,n,d,s])=>
 (id==='club'?'<h3 style="margin:2.5rem 0 1rem">其他实践</h3>':'')+'<a class="row" href="#'+id+'"><span class="date">'+(months[id]||d)+'</span><h3>'+n+'</h3><p>'+s+'</p><span>'+(demos.includes(id)?'试用':'查看')+' ↗</span></a>').join('');
const photos={
 english:[['lesson.jpg','选择课程，进入练习。'],['office.jpg','在例句旁查 office 的含义，点 Save word 收藏。'],['words.jpg','在个人词库选中 office，进入单句翻译。'],['quiz.jpg','练习题：我的办公室在二楼。'],['grade.jpg','提交后对照参考答案和判题结果。']],
 studio:[['storyboard.jpg','选择平台，对照已确认的鞋型、颜色与尺码。'],['audit.jpg','第 4 镜写了“鞋底厚约 2.5 厘米，绝对防滑”。厚度没有实测，防滑也缺少依据，因此退回修改。'],['passed.jpg','第二版展示鞋跟和尺码标。两次提交，一次退回、一次通过。这是模拟审核记录，没有向平台发布。'],['studio.jpg','原型记录 · 在扣子中分平台写稿。']],
 forest:[['tree-entry.jpg','选择福建、杉木，载入胸径 12.4 厘米的样木。'],['tree-total.jpg','查看结果：地上 26.5165 kg，整株 32.4760 kg。'],['tree-warn.jpg','将胸径改为 0，页面提示重新输入正数。'],['tree-import.jpg','在批量计算页导入示例表，按行选择省级模型。'],['tree-rows.jpg','对照 4 行计算结果，保留源表行号和样地编号。']],
 garden:[['garden.svg?v=1223','园区记录和宣传视频的工作内容']],
 travel:[['travel.svg?v=1223','小红书旅行短片的剪辑与发布']],
 research:[['research.svg','林学科研、外业调查和专科测量竞赛']],
 club:[['club.svg','协会培训、校园活动和改造项目']]
};
const refs={english:8,forest:6,studio:5,shoes:3};
function gallery(id){
 if(id==='research')return `<section class="studytext"><aside><strong>23</strong><p>种中大型陆生兽类</p></aside><div>
<article><h2>哪种变化的影响更大？</h2><p>在研究设定的三种情景下，模型预测气候变化对这些动物分布的影响比土地用途变化更大。</p></article>
<article><h2>我们怎么比较？</h2><p>先只改变气候，再只改变土地用途，最后让两者一起变。每次都看同一片地方可能出现哪些动物。这里预测的是适合它们生活的区域，无法据此判断野外实际有多少只动物。</p></article>
<article><h2>我在团队里做了什么？</h2><p>我参与整理数据和建模，把预测结果画成地图。对照几张地图，就能看出适合动物生活的区域有何变化。我也核对图表中的数据，参与论文初稿写作和校对。</p></article>
</div></section>
<section class="paper"><p><strong>共同第一作者 · 邵欣（Xin Shao）</strong></p>
<p class="meta">论文署名第 3 位，前 4 位作者贡献相同。2026 年 8 月发表于 Ecological Indicators。</p>
<details><summary>研究方法与期刊信息</summary><p>团队用 MaxEnt 模型预测每种动物可能出现的地区，再把不同物种的分布图叠在一起，比较每个地区有哪些动物、共有多少种。</p>
<p>Ecological Indicators，190 卷，文章编号 115287。<br>DOI　10.1016/j.ecolind.2026.115287</p></details>
<div class="paper-links"><a class="btn" target="_blank" rel="noopener noreferrer" href="https://doi.org/10.1016/j.ecolind.2026.115287">查看期刊原文 ↗</a>
<a class="link" target="_blank" rel="noopener noreferrer" href="https://www.sciencedirect.com/science/article/pii/S1470160X26006886/pdf#page=1">查看首页署名 ↗</a>
<a class="link" href="ops-portfolio.pdf#page=2">作品集第 2 页 ↗</a></div></section>`;

 const links=refs[id]?'<a class="link" href="ops-portfolio.pdf#page='+refs[id]+'">产品运营作品集 · 第 '+refs[id]+' 页 ↗</a>':'';
 let galleryBody='';
 if(id==='shoes')galleryBody=`<h2>两个抖音账号的作品页</h2>
<p>这是我曾运营的两个自营账号。主页获赞、粉丝数为截图时平台显示的累计值，不能据此推算运营期新增人数。下图可点开查看。</p>
<div class="accounts"><article><h3>零感 Club</h3><p>把鞋子上脚、平价鞋开箱分成两个合集。置顶作品从鞋盒和整双鞋两个角度展示同一类配色。</p><img src="zero-stat.jpg" alt="零感 Club 主页显示 5927 获赞，2119 粉丝"><a class="zoom" href="zero.jpg"><img src="zero.jpg" alt="零感 Club 的置顶作品和鞋型展示"></a></article>
<article><h3>王权制造</h3><p>用实拍图呈现鞋标、鞋面和鞋型。拍多种配色时把同款放在一起，便于横向比较。</p><img src="crown-stat.jpg" alt="王权制造主页显示 10.6 万获赞，1.5 万粉丝"><a class="zoom" href="crown.jpg"><img src="crown.jpg" alt="王权制造六条作品画面，含多色对比和细节图"></a></article></div>`+'<p class="basis">统计范围　/　本人汇总的四个自营账号，抖音、快手各两个。另协助同行的一个账号未计入。私域人数按客户及粉丝去重，不能据此推算成交数。</p><section class="flow"><div><small>01　选品</small><h3>向厂家核对资料</h3><p>挑选适合试穿展示的鞋款，整理尺码和材质信息。</p></div><div><small>02　拍摄</small><h3>自己出镜试穿</h3><p>从顾客常问的问题里选题，按平台调整文案、开场和剪辑节奏。</p></div><div><small>03　私域维护</small><h3>每周整理咨询</h3><p>把反复出现的尺码和材质问题整理成客服话术，反馈给下一轮选品。</p></div></section>';
 else if(id==='site')galleryBody='<div class="pair">'+[['resume','求职简历网站','切换三幅山林插画，浏览首版精选的五个项目。'],['personal','个人网站','打开深色主页，浏览项目和展开手记。']].map(([key,name,desc])=>'<a href="'+key+'.html"><img src="'+key+'.png" alt="'+name+'首页截图"><h3>打开'+name+' ↗</h3><p>'+desc+'</p></a>').join('')+'</div><p class="fine">两页均为公开展示版，照片换为原创插画。项目与下载入口共用本站内容，私人相册和管理后台未开放。</p>';
 else {
 const pics=photos[id],isDemo=demos.includes(id);
 galleryBody='<div class="heading"><h2>'+(isDemo?'项目截图':'经历图解')+'</h2><span>'+(isDemo?'项目界面 · 点击图片放大':'按简历与本人记录整理 · 非平台后台截图')+'</span></div>'+
 (id==='forest'?'<p>前 3 图为单株试算，后 2 图为示例表批量导入。下面的三行练习仅计算地上干重。</p>':'')+
 '<div class="shots '+id+'">'+pics.map(([url,desc],idx)=>'<figure><a href="'+url+'" target="_blank" rel="noopener" class="zoom"><img src="'+url+'" alt="'+desc+'"></a><figcaption>0'+(idx+1)+'　'+desc+'</figcaption></figure>').join('')+'</div>'
 }
 return '<section class="exhibit">'+galleryBody+'<div class="sources">'+links+'</div></section>'
}

const viewer=document.querySelector('dialog');
viewer.querySelector('.close').onclick=()=>viewer.close();
const magnify=viewer.querySelector('.enlarge'),pan=viewer.querySelector('.pan');
 function magnified(flag){pan.classList.toggle('large',flag);magnify.textContent=flag?'适应屏幕':'放大';magnify.setAttribute('aria-pressed',String(flag));pan.scrollTop=pan.scrollLeft=0}
 magnify.onclick=()=>magnified(!pan.classList.contains('large'));
 viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
document.addEventListener('click',e=>{
 const jump=e.target.closest('.routejump');
 if(jump){e.preventDefault();$('#demo').scrollIntoView();return}
 const a=e.target.closest('a.zoom');if(!a||!viewer.showModal||e.ctrlKey||e.metaKey)return;
 e.preventDefault();viewer.querySelector('img').src=a.href;viewer.querySelector('img').alt=a.firstElementChild.alt;viewer.querySelector('a').href=a.href;viewer.showModal();magnified(matchMedia('(max-width:780px)').matches);
});
function route(){
 if(viewer.open)viewer.close();

 let id=location.hash.slice(1)||'home',dt=$('#detail'),c=cases.find(a=>a[0]===id);
 dt.hidden=!c;$('#home').hidden=!!c;
 if(!c){dt.innerHTML='';document.title='邵欣 · 产品运营作品集';if(id==='ops')id='work';if(!['try','work','files','about','evidence'].includes(id))scrollTo(0,0);else document.getElementById(id).scrollIntoView();return}
 let [,n,date,,role,lead,stats,parts]=c;
 document.title=n+' · 邵欣';
 let extras={site:'<a class="btn" href="#ops">产品运营项目</a>',shoes:'<a class="btn" href="#studio">试用脚本审核</a>',forest:'<a class="link" target="_blank" rel="noopener" href="https://www.frontiersin.org/journals/plant-science/articles/10.3389/fpls.2025.1599094/full#T3">查看原始论文表 3</a>　<a class="link" href="https://www.mee.gov.cn/xxgk2018/xxgk06/202610/W020261010335705613030.pdf#page=25" rel="noopener" target="_blank">方程来源</a>'};
 dt.innerHTML='<div class="trail"><a href="#work">返回项目选集</a><a href="#files">下载材料</a></div><div class="tag">'+date+'</div><h1 class="title">'+n+'</h1><p class="lede">'+lead+'</p>'+(stats.length?'<div class="stats">'+stats.map(a=>'<div><strong>'+a.split('|')[0]+'</strong><small>'+a.split('|')[1]+'</small></div>').join('')+'</div>':'')+(demos.includes(id)?'<div class="actions quick"><a class="btn" href="'+id+'/index.html">打开'+({english:'English Flow',forest:'生物量计算器',studio:'电商内容工作台'})[id]+' ↗</a><a href="#demo" class="routejump">在本页快速体验 ↓</a></div><p class="fine">'+({english:'访客版使用独立学习档案，提供语法练习、课内查词和复习，未公开私人教材。',forest:'可做单株试算和 Excel 批量计算。请使用示例数据，记录仅在当前浏览器中保存。',studio:'先选收纳盒试缺项拦截，或选择棉拖鞋插入风险稿。仅在浏览器内运行。<a class="link" href="studio/prototype.html">看早期三屏原型 ↗</a>'})[id]+'</p>':'')+gallery(id)+'<div id="demo"></div>'+(id==='research'?'':'<section class="story"><h2>'+(id==='shoes'?'从运营到工具':'项目记录')+'</h2>'+(id==='shoes'?parts.slice(-1):parts).map(([k,v])=>'<article><h3>'+k+'</h3><p>'+v+'</p></article>').join('')+'</section>')+(extras[id]||'')+'<div class="trail bottom"><a href="#work">返回项目选集</a><a href="#try">更多在线体验</a></div>';
 if(demos.includes(id)){ $('#demo').className='demo';({english,studio,forest})[id]() }
 dt.focus({preventScroll:true});scrollTo(0,0)
}
function studio(){
 const data=[
 ['保温杯','材质为 316 不锈钢。未提供医用认证或保温实测。','316 医用级内胆，保温效果特别好。','“医用级”和保温效果都缺证据。','这款保温杯的内胆为 316 不锈钢。'],
 ['棉拖鞋','带后跟，米白和燕麦棕两色，36 至 41 码。鞋底厚度仅由供应商标注。','这款带后跟的棉拖鞋，鞋底厚约 2.5 厘米。','厚度没有实测依据，建议只保留已核实的鞋型、颜色和尺码。','这款棉拖鞋带后跟，有米白和燕麦棕两色，尺码从 36 到 41 码。'],
 ['收纳盒','品类为桌面收纳盒，材质、尺寸、层数和承重均待补。','在家穿拖鞋的姐妹看过来。','脚本引用了上一个商品的内容，且新商品缺少关键字段。','待补材质、尺寸、层数与承重，暂缓出稿。']];
 $('#demo').innerHTML='<h2>判断这条口播能否发布</h2><p>模拟任务 · 浏览器内预设脚本，操作不会实际发布。</p><div class="switch" id="goods">'+data.map((r,i)=>'<button data-i="'+i+'">'+r[0]+'</button>').join('')+'</div><div class="columns"><div><h3>商品资料</h3><p id="facts"></p><h3>待审口播</h3><blockquote id="copy"></blockquote><div class="actions"><button class="btn" id="back">退回修改</button><button class="link" id="pass">通过审核</button></div></div><div class="sheet" aria-live="polite" id="review"></div></div>';
 let i=0,rev=false;
 function show(n){i=n;rev=false;$('#facts').textContent=data[i][1];$('#copy').textContent=data[i][2];$('#pass').disabled=false;$('#back').disabled=false;$('#review').innerHTML='<h3>你的判断</h3><p>试着逐项核对口播中的信息，再选择退回或通过。</p>';document.querySelectorAll('#goods button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))}
 $('#goods').onclick=e=>{if(e.target.dataset.i!==undefined)show(+e.target.dataset.i)};
 $('#pass').onclick=()=>{if(rev)$('#pass').disabled=true;$('#review').innerHTML=rev?'<h3>复核通过</h3><p>修订稿只保留了资料能够支持的表述。模拟任务已结束。</p>':'<h3 class="signal">还有风险，暂不通过</h3><p>'+data[i][3]+' 请退回修改。</p>'};
 $('#back').onclick=()=>{rev=true;$('#review').innerHTML='<h3>退回原因</h3><p>'+data[i][3]+'</p><h3>'+(i===2?'待补资料':'修订稿')+'</h3><p>'+data[i][4]+'</p>'+(i===2?'':'<button id="apply" class="btn">应用修订稿</button>');$('#pass').disabled=true;$('#back').disabled=true;if(i!==2)$('#apply').onclick=()=>{$('#copy').textContent=data[i][4];$('#pass').disabled=false;$('#review').innerHTML='<p>口播已更新。核对后可再次选择通过审核。</p>'}};
 show(0)
}
function english(){
 const cards=[['office','办公室','She is in the ','我的办公室在二楼。','My office is on the second floor.'],['forest','森林','We walk through the ','这片森林很安静。','The forest is quiet.'],['garden','花园','They are in the ','我们有一个小花园。','We have a small garden.']];
 $('#demo').innerHTML='<h2>在原句里查一个词</h2><p>点击带下划线的单词，收藏后进入翻译练习。刷新即可清空本次体验。</p><div class="columns"><div id="examples">'+cards.map(([w,,s],i)=>'<div class="sentence">'+s+'<button class="word" data-k="'+i+'">'+w+'</button>.</div>').join('')+'<div id="saved"></div></div><div id="learn" aria-live="polite" class="sheet"></div></div>';
 let picked=new Set();
 function pick(i){let [w,m]=cards[i];document.querySelectorAll('.word').forEach((el,j)=>el.classList.toggle('active',i===j));$('#learn').innerHTML='<small>例句查词</small><h3>'+w+'</h3><p>'+m+'</p><button id="collect" class="btn">'+(picked.has(i)?'开始复习':'收藏并复习')+'</button>';
 $('#collect').onclick=()=>{picked.add(i);$('#saved').innerHTML='本次收藏　'+[...picked].map(k=>'<button class="link" data-k="'+k+'">'+cards[k][0]+'</button>').join('');train(i)}}
 function train(i){let c=cards[i];$('#learn').innerHTML='<small>单句中译英</small><form><label for="answer">'+c[3]+'</label><input id="answer" autocomplete="off" placeholder="输入英文句子" required maxlength="140"><button class="btn">核对例句</button> <button type="button" id="reveal">查看例句</button><p id="feedback"></p></form>';const norm=s=>s.toLowerCase().replace(/[.,!?。]/g,'').trim().replace(/\s+/g,' ');$('#learn form').onsubmit=e=>{e.preventDefault();$('#feedback').textContent=norm($('#answer').value)===norm(c[4])?'与参考例句一致。':'与预设例句不同，其他译法也可能成立。参考例句为 '+c[4]};$('#reveal').onclick=()=>$('#feedback').textContent=c[4]}
 $('#examples').onclick=e=>{let k=e.target.dataset.k;if(k!=null)pick(+k)};pick(0)
}
function forest(){
 let sample=[['杉木',12.4],['杉木',11.8],['未知树种',12]],last=null;
 function value(n,d){if(!Number.isFinite(d)||d<=0||d>35.7)return null;let k=n==='杉木'?(d>=5?[.04363,2.54589]:[.20848,1.57405]):n==='马尾松'?(d>=5?[.09949,2.40859]:[.14769,2.16312]):null;return k?k[0]*Math.pow(d,k[1]):null}
 $('#demo').innerHTML='<h2>找出未匹配的那一行</h2><p>福建单地区演示 · 三行练习数据。胸径输入限 0 至 35.7 厘米之间，不含 0。试试把第三行改为马尾松。</p><div class="columns"><div><div class="measure"><span>树种</span><span>胸径 cm</span><span style="text-align:right">地上干重</span></div><div id="rows"></div><div class="actions"><button class="btn" id="fix">预览更正</button><button id="reset">重置</button></div></div><div class="sheet" id="results" aria-live="polite"></div></div><details><summary>查看计算公式</summary><p>胸径 D 用厘米，结果用 kg。福建杉木 D ≥ 5 时用 0.04363 × D<sup>2.54589</sup>，小于 5 时用 0.20848 × D<sup>1.57405</sup>。马尾松分别用 0.09949 × D<sup>2.40859</sup> 和 0.14769 × D<sup>2.16312</sup>。</p></details>';
 function reset(){last=null;$('#rows').innerHTML=sample.map(([n,d],i)=>'<div class="measure"><select aria-label="第'+(i+1)+'行树种">'+['杉木','马尾松','未知树种'].map(t=>'<option '+(t===n?'selected':'')+'>'+t+'</option>').join('')+'</select><input type="number" aria-label="第'+(i+1)+'行胸径" min="0.01" max="35.7" step="any" value="'+d+'"><output></output></div>').join('');calc(true)}
 function calc(commit){let rows=[...document.querySelectorAll('#rows .measure')],changed=[],bad=[],sum=0;
 let now=rows.map((r,j)=>{let n=r.children[0].value,d=Number(r.children[1].value),v=value(n,d),id=n+d;
 if(last&&last[j]!==id)changed.push(j+1);if(v===null)bad.push('第 '+(j+1)+' 行'+(n==='未知树种'?'树种未匹配':'胸径超出演示范围'));else sum+=v;
 r.children[2].textContent=v===null?'未计算':v.toFixed(2)+' kg';return id});
 if(commit)last=now;
 $('#results').innerHTML='<h3>'+(commit?'已计算 '+(3-bad.length)+' / 3 行':'更正预览')+'</h3><p>'+(changed.length?'变更行号 '+changed.join('、')+'。':'')+ (bad.length?bad.join('。')+'。':'所有行均已匹配。')+'</p><p>'+(commit?'有效行合计':'预览合计，尚未确认')+' '+sum.toFixed(2)+' kg</p>'+(commit?'':'<button id="recalc" class="btn">确认重算</button>');
 if(!commit)$('#recalc').onclick=()=>calc(true)}
 $('#reset').onclick=reset;$('#fix').onclick=()=>calc(false);$('#rows').oninput=()=>calc(false);reset()
}
window.addEventListener('hashchange',route);route();
