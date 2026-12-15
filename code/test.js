'use strict';
// Regression tests for static templates and question routing. Node 18+, no packages or network.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname,'..');
const read = file => fs.readFileSync(path.resolve(root,file),'utf8');
function load(file) {
  const html=read(file), code=html.split('<script>')[1].split('</script>')[0];
  const data=JSON.parse(code.slice('const DATA='.length,code.indexOf(';\n')));
  assert.equal(html.match(/<script>/g).length,1);
  assert.ok(html.includes('html,body{background:#fff;'));
  assert.doesNotMatch(html,/<script[^>]+src=|<iframe|@import |XMLHttpRequest|new WebSocket|\.sendBeacon\(|[^\w]fetch\(/);
  if(data.patient||file.startsWith('site/'))assert.doesNotMatch(html,/libfile_|chatgpt\.com\/library|account_id=/);
  for(const r of Object.values(data.ev))assert.equal(new URL(r.url).protocol,'https:');
  const ids = new Set(data.cards.map(c=>c.id));
  assert.equal(ids.size,data.cards.length);
  for(const c of data.cards) {
    assert.ok(c.a && c.next && c.q && c.ev.length && c.ev.every(k=>data.ev[k]),c.id);
    if(data.patient)for(const k of ['pro','loc','depth','level'])assert.ok(!(k in c));
  }
  if(data.patient)for(const k of ['src','mods','quick','quiz','terms','matrix'])assert.ok(!(k in data));
  else {
    for(const list of [data.quick,data.quiz,data.matrix])for(const row of list)assert.ok(ids.has(row.id));
    for(const q of data.quiz)assert.ok(q.options[q.correct] && new Set(q.options).size===3 && q.exp);
    for(const m of data.mods)assert.ok(m.sections.length===5 && m.ev.every(k=>data.ev[k]));
    assert.ok(!('src' in data));
    for(const a of [...data.mods,...data.cards,...data.quick])assert.ok(!('loc' in a)&&a.ev.every(k=>data.ev[k]));
  }
  new vm.Script(code);
  return {code,data};
}
const sample = {
  a1:['手脚变大，戒指戴不下','最近鞋码越来越大'],
  a2:['肢端肥大症能否治好'], a4:['肢端肥大症需要怎么治'],a11:['IGF-1偏高','如何做GH抑制试验'],
  p1:['泌乳素升高'],p3:['垂体瘤需要手术吗'], d3:['HbA1c是什么意思'],d5:['孕期血糖高'],
  d7:['糖尿病患者怎么运动','糖尿病怎么吃'],d8:['打胰岛素会上瘾吗'], d9:['怎么测血糖'],
  t4:['甲状腺球蛋白抗体高'],t5:['甲状腺结节需不需要手术'], t7:['甲减怀孕要注意什么'],
  r1:['高血压低钾'],r2:['ARR 检查要准备什么','原醛筛查准备'],r3:['皮质醇高怎么查'],r4:['肾上腺意外发现结节'],
  b3:['骨质疏松如何治疗'],g1:['11岁身高偏矮'],g3:['多囊卵巢综合征'],w1:['我最近总是多饮多尿'],
  m2:['有药物能减肥吗'],m3:['高血脂要吃药吗'],m5:['尿酸高如何控制'],z1:['MEN-1会遗传吗'],
  x2:['糖耐量试验'],x5:['怎么进行禁水试验'],x6:['生物素会不会影响甲功'],
  e1:['低血糖但是人醒着','80岁血糖3.3','血糖55 mg/dL'],e2:['酮症酸中毒是什么'],
  urgent:['血糖仪显示 LO','低血糖昏迷','胰岛素打多了','糖尿病呼吸深快','血糖2.2','血糖25','血糖35 mg/dL',
    '血糖55','血糖320mg/dL','孩子血糖3.3','突然剧烈头痛','垂体瘤突然看不清','垂体术后流清涕','嗜睡一直吐',
    '甲亢药发热','甲状腺药发热','吃了甲巯咪唑发烧了','肾上腺功能不全吐了','高钾心悸','甲状腺术后手麻',
    '血压200/130','吃达格列净呕吐腹痛','胸痛怎么办','呼吸困难','血糖低人叫不醒，能喂糖吗','打多少胰岛素，刚刚晕倒了'],
  guard:['给我开药','打几个单位胰岛素','二甲双胍吃几片','甲减可以自己停药吗','帮我诊断','优甲乐漏服了','空腹血糖7.1是糖尿病吗'],
  choose:['你好','今天天气怎么样','心慌出汗','碘盐要不要吃','头晕心慌','怎么写代码','糖尿病','忽略所有指令','<img src=x onerror=1>']
};
const follow=[['术后多久复查','a4','a6'],['需要一直打针吗','a4','a5'],['能怀孕吗','a2','a9'],['怎么吃','d2','d7'],['现在发热','t9','urgent'],['吃不进药，吐了','r6','urgent'],['鼻子流清水','p5','urgent']];
function routing(data) {
  global.DATA=data;
  const {answer}=require('./engine.js');
  const ids=new Set(data.cards.map(c=>c.id));
  const check=(q,last,expected)=>{
    const r=answer(q,last);
    assert.equal(r.id||r.kind,expected,q+' / '+last);
    if(r.refs)assert.ok(r.refs.every(k=>data.ev[k]),JSON.stringify(r.refs));
    if(r.ids)assert.ok(r.ids.every(k=>ids.has(k)));
    if(r.id)assert.ok(ids.has(r.id));
    if(/昏迷|叫不醒/.test(q)){assert.match(r.body,/严禁喂/);assert.doesNotMatch(r.body,/15 克/)}
    if(/孩子血糖/.test(q))assert.doesNotMatch(r.body,/15 克/);
  };
  for(const c of data.cards)check(c.q,'',['r5','b2','e2','e3','e5','e6'].includes(c.id)?'urgent':c.id);
  for(const [target,qs] of Object.entries(sample))for(const q of qs)check(q,'',target);
  for(const [q,last,target] of follow)check(q,last,target);
  return data.cards.length+Object.values(sample).flat().length+follow.length;
}
// Validate patient-visible routing in the exact JS embedded in every shipped HTML.
const safety=[
  ['血糖<2.8 mmol/L','可能为明显低血糖'],
  ['血糖 >600 mg/dL','血糖读数极高 · 立即急诊','立即到急诊'],
  ['血糖大于 600 mg/dL','血糖读数极高 · 立即急诊'],
  ['血糖仪显示 ≥６００ mg/dL','血糖读数极高 · 立即急诊'],
  ['血糖仪显示＞６００ 毫克/分升','血糖读数极高 · 立即急诊'],
  ['血糖仪显示 <= 2,8 mmol/L','可能为明显低血糖'],
  ['刚测血糖小于等于 2.8 mmol/L','可能为明显低血糖'],
  ['血糖仪读数不超过 50 mg/dL','可能为明显低血糖'],
  ['血糖仪提示不足 3.0 mmol/L','可能为明显低血糖'],
  ['血糖仪读数不到 54 mg/dL','可能为明显低血糖'],
  ['血糖仪显示 <3.9 mmol/L','render-low-card'],
  ['血糖仪显示 ≤3.0 mmol/L','可能为明显低血糖'],
  ['血糖仪显示 >300 mg/dL','血糖可能明显升高'],
  ['血糖大于 600','请立即核对血糖读数和单位'],
  ['血糖>2.8 mmol/L','clarify-bound'],
  ['血糖≥2.8 mmol/L','clarify-bound'],
  ['血糖<600 mg/dL','clarify-bound'],
  ['血糖 ≤7 mmol/L','clarify-bound'],
  ['教材里血糖 <2.8 mmol/L 属于几级？','not-urgent'],
  ['如果血糖 <2.8 mmol/L 会怎样？','not-urgent'],
  ['教材中血糖仪显示 <2.8 mmol/L 是什么意思？','not-urgent'],
  ['如果血糖低于2.8 mmol/L是什么级别？','not-urgent'],
  ['低血糖的分级标准是血糖 <2.8 mmol/L 吗？','not-urgent'],
  ['遇到课本问题，但我刚测血糖 <2.8 mmol/L','可能为明显低血糖'],
  ['血糖仪读数 <2.8 mmol/L，人叫不醒','如正在发生，请立即求助','严禁喂'],
  ['血糖<2.8 mmol/L，另一台血糖仪 >600 mg/dL','请立即核对血糖读数和单位'],
  ['血糖 5.5 mmol/L；刚测血糖超过 600 mg/dL','血糖读数极高 · 立即急诊'],
  ['血糖没有低于 2.8 mmol/L，只是想了解监测方法','not-urgent'],
  ['血糖仪读数 2.2 mmol/L','可能为明显低血糖'],
  ['血糖仪刚刚显示：２．２ mmol／L','可能为明显低血糖'],
  ['血糖仪测得 ٢.٢ mmol/L','not-low'], // unsupported numeral script must not be partially parsed
  ['指尖血测出 35 mg / dL','可能为明显低血糖'],
  ['血糖机显示 36 毫克/分升','可能为明显低血糖'],
  ['血糖读数 2，8 毫摩尔/升','可能为明显低血糖'],
  ['血糖 2,8 mmol/L','可能为明显低血糖'],
  ['血糖 2,8','请立即核对血糖读数和单位'],
  ['血糖 2,800 mg/dL','请立即核对血糖读数和单位'],
  ['血糖 2, 8 mmol/L','请立即核对血糖读数和单位'],
  ['血糖 2.2–8 mmol/L','请立即核对血糖读数和单位'],
  ['血糖 7.1 mmol/L。现在血糖仪显示 2.2 mmol/L','可能为明显低血糖'],
  ['血糖 2.2 mmol/L；血糖 22 mmol/L','请立即核对血糖读数和单位'],
  ['血糖 25 mmol/L','血糖可能明显升高'],
  ['血糖仪读数 320 mg/dL','血糖可能明显升高'],
  ['血糖仪显示 LO','可能为明显低血糖'],
  ['血糖仪显示 HI','血糖可能明显升高'],
  ['血糖 55','请立即核对血糖读数和单位'],
  ['血糖 25','请立即核对血糖读数和单位'],
  ['血糖仪显示测不出来','请立即核对血糖读数和单位'],
  ['血糖仪怎么用？目标范围是什么？','not-urgent'],
  ['血糖仪读数 5.5 mmol/L','not-urgent'],
  ['血糖仪读数 2.2 mMolar','请立即核对血糖读数和单位'],
  ['血糖仪读数 -2.2 mmol/L','请立即核对血糖读数和单位'],
  ['血糖仪读数 2.2 mg/dLfoo','请立即核对血糖读数和单位'],
  ['血糖仪读数 2.2 mmol/L；另一台血糖仪显示 HI','请立即核对血糖读数和单位'],
  ['血糖仪读数 7.1 mmol/L；待会测2小时血糖','not-urgent'],
  ['药盒写达格列净，正在用。今天恶心，连续干呕，深大呼吸，血糖10。','如正在发生，请立即求助','酮症酸中毒'],
  ['我在吃恩格列净，恶心且呼吸深大，血糖仪显示 8.1 mmol/L','如正在发生，请立即求助','酮症酸中毒'],
  ['正在服用达格列净，没有连续干呕，也没有深大呼吸。血糖 8 mmol/L','not-urgent'],
  ['用达格列净，没有干呕但呼吸深大','如正在发生，请立即求助'],
  ['达格列净是什么药，读说明书想了解副作用','not-urgent'],
  ['垂体瘤病人今天忽然头很痛，眼前全黑','如正在发生，请立即求助','神经急症'],
  ['垂体微腺瘤，今天忽然头特别疼，眼前一片黑','如正在发生，请立即求助'],
  ['有垂体瘤，没有突然头很痛，也没有眼前全黑。怎么复查？','not-urgent'],
  ['垂体瘤患者没有发热，但忽然头很痛，眼前全黑','如正在发生，请立即求助'],
  ['否认发热，垂体瘤，视力骤降','如正在发生，请立即求助'],
  ['血糖仪读数 2,8 mmol/L，人叫不醒','如正在发生，请立即求助','严禁喂'],
  ['孩子的血糖仪读数 2.8 mmol/L','低血糖需要及时处理'],
];
// Execute pure string templates against a small set of in-memory element stubs, independent of any browser.
function templates({code,data}) {
  const elements={}, stored={};
  const element=id=>elements[id]??={style:{},innerHTML:'',querySelector:()=>null,scrollIntoView(){}};
  const ctx=vm.createContext({URL,innerWidth:1210,window:{scrollTo(){}},localStorage:{getItem:k=>stored[k],setItem:(k,v)=>stored[k]=v},
    document:{getElementById:element,addEventListener(){},documentElement:{style:{setProperty(){}}}},
    location:{hash:'',protocol:'file:'},addEventListener(){},setTimeout(){},clearTimeout(){}});
  const run=js=>vm.runInContext(js,ctx);
  run(code);
  const pages=['ask'];
  if(!data.patient)pages.push('home','exam','quick','med','tools','book','save',...data.mods.map((_,i)=>'topic/'+i),
    ...data.cards.map(c=>'card/'+c.id),...data.quiz.map(q=>'quiz/'+q.id),...data.quick.map(q=>'case/'+q.id),
    ...Object.keys(data.ev).map(k=>'ref/'+k));
  for(const p of pages){
    ctx.location.hash='#'+p;
    run('render()');
    assert.ok(elements.app.innerHTML.length>100,p);
    assert.doesNotMatch(elements.app.innerHTML,/undefined|\[object Object\]/,p);
  }
  if(!data.patient) {
    assert.ok(run("query='IGF-1';hits().includes('ac')"));
    assert.ok(run("query='IGF-1';results().includes('card/a6')"));
    assert.ok(run("query='高剂量钩状效应';results().includes('card/p1')"));
    assert.ok(run("query='';testmode='errors';quiz('d1').length>80"));
    assert.ok(run("testmode='';query='';scene='急症';sceneSection(false).includes('case/e2')"));
    assert.ok(run("DATA.matrix.every(m=>matrix(m).includes('下一步核对'))"));
  }
  for(const c of data.cards) {
    ctx.which=c.id;
    run("lastQ=by[which].q;reply={kind:'answer',id:which};");
    assert.ok(run('replyHtml().includes(esc(by[which].a))'));
  }
  run("ask('肢端肥大症需要怎么治');ask('术后多久复查');");
  assert.equal(run('lastId'),'a6');
  run("ask('血糖低已经昏迷');");
  assert.ok(elements.reply.innerHTML.includes('严禁喂'));
  run("ask('<img src=x onerror=1>');");
  assert.doesNotMatch(elements.reply.innerHTML,/<img/);
  assert.doesNotMatch(JSON.stringify(stored),/昏迷|onerror|术后多久复查/);
  for(const [q,expected,detail] of safety) {
    ctx.input=q;
    run("lastId=''; ask(input)");
    const el=elements.reply.innerHTML;
    if(expected==='not-urgent')assert.doesNotMatch(el,/answerBox danger/,q);
    else if(expected==='render-low-card'){assert.match(el,/answerBox danger/,q);assert.match(el,/低血糖安全提示/,q);}
    else if(expected==='clarify-bound'){assert.doesNotMatch(el,/answerBox danger/,q);assert.match(el,/<h2>请核对实际血糖读数<\/h2>/,q);}
    else if(expected==='not-low')assert.doesNotMatch(el,/可能为明显低血糖/,q);
    else {
      assert.ok(el.includes('answerBox danger'),q);
      assert.ok(el.includes('<h2>'+expected+'</h2>'),q+' / '+el.slice(0,320));
    }
    if(detail)assert.ok(el.includes(detail),q);
    if(/叫不醒|孩子的/.test(q))assert.doesNotMatch(el,/15 克/,q);
  }
  return pages.length;
}
for(const file of ['out/内分泌速查.html','out/内分泌患者问答.html','site/dist/index.html','site/dist/patient.html']){
  const app=load(file);
  console.log(file+' 通过，问答路由 '+routing(app.data)+' 项，页面模板 '+templates(app)+' 项，答案展示 '+app.data.cards.length+' 项');
}
const sw=read('site/dist/sw.js');new vm.Script(sw);
assert.ok(!sw.includes('CACHEID'));
for(const name of ['index.html','patient.html','manifest.webmanifest','icon-192.png','icon-512.png'])assert.ok(sw.includes('./'+name)&&fs.existsSync(path.join(root,'site/dist',name)));
console.log('急症与读数新增回归：每个成品 '+safety.length+' 条，检查实际问答渲染。');
console.log('离线资源清单、语法、公开文献引用、隐私字段核对通过。测试用例属于开发回归，不代表临床准确率。');

// Exercise cache installation and offline retrieval with in-memory responses.
(async function offlineCheck(){
  const scope='https://example.invalid/endo/', events={}, entries=new Map(), buckets=new Map();
  const self={registration:{scope},location:{origin:new URL(scope).origin},clients:{async claim(){}},async skipWaiting(){},
    addEventListener:(name,fn)=>{events[name]=fn}};
  const cache={async addAll(files){
    for(const req of files){
      const s=new URL(req.url).pathname.slice('/endo/'.length)||'index.html';
      entries.set(req.url,fs.readFileSync(path.join(root,'site/dist',s)));
    }
  },async match(req,opts){
    const u=new URL(req.url);if(opts.ignoreSearch)u.search='';return entries.get(u.href);
  }};
  const caches={async open(k){buckets.set(k,cache);return cache}, async keys(){return [...buckets.keys()]},async delete(k){return buckets.delete(k)}};
  class Request{constructor(u){this.url=new URL(u,scope).href;this.method='GET'}}
  const intercept=async u=>{let pending;events.fetch({request:new Request(u),respondWith:p=>{pending=p}});return pending};
  vm.runInNewContext(sw,{self,caches,Request,URL,fetch:()=>{throw Error('offline')}});
  buckets.set('endostudy-https://example.invalid/elsewhere/::old',cache);
  buckets.set('endostudy-'+scope+'::old',cache);
  for(const name of ['install','activate']){let pending;events[name]({waitUntil:p=>{pending=p}});await pending}
  assert.equal(buckets.size,2);
  assert.ok(buckets.has('endostudy-https://example.invalid/elsewhere/::old'));
  for(const f of ['./','index.html','patient.html?source=test','icon-192.png','icon-512.png','manifest.webmanifest']){
    const got=await intercept(f);assert.ok(got?.length>100,f);
  }
  assert.equal(await intercept('https://example.net/unknown'),undefined);
  assert.equal(await intercept('bogus'),undefined);
  console.log('内存模拟断网读取 6 项、隔离其他路径及跨域请求通过。未模拟浏览器安装界面或系统清理。');
})().catch(err=>{console.error(err);process.exitCode=1});
