'use strict';
const $=id=>document.getElementById(id),root=$('app'),standalone=DATA.patient;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
 brand:'M3 12h4l3-8 4 16 3-8h4', home:'M3 12h4l3-8 4 16 3-8h4',
 quick:'M8 5H5v16h14V5h-3 M9 3h6v4H9z M8 11h8 M8 15h8',
 med:'M5 19a5 5 0 0 1 0-7l7-7a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7 0z M9 8l7 7',
 save:'M12 2l3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5 1.2-7-5-5 7-1z',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 ask:'M21 12a9 8 0 0 1-9 8 10 8 0 0 1-4-1l-5 2 1-5a9 8 0 1 1 17-4z M8 12h.1m4 0h.1m4 0h.1',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0z M15 15l6 6',note:'M16 3l5 5L9 20l-6 1 1-6z M13 6l5 5',
 tools:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0z M12 11v5 M12 7.5v.5',flag:'M5 22V3m0 1c4-4 9 4 15 0v10c-6 4-11-4-15 0',
 0:'M3 13C0 5 9 1 13 4c5-1 9 3 8 8 1 3-2 5-5 5 M5 6q5 1 4 5m8-6q-4 2-3 5M3 13q1 3 6 2l2-2 2 1v3 M10 19a3 2 0 1 0 6 0 3 2 0 1 0-6 0 M18 9l3 2',
 1:'M12 2C9 7 5 10 5 15a7 7 0 0 0 14 0c0-5-4-8-7-13z M8 15q0 3 3 4 M10 11h4m-2-2v4',
 2:'M10 10C9 6 5 2 3 5S2 17 5 19s5-2 5-5h4c0 3 2 7 5 5s4-11 2-14-6 1-7 5z M11 3h2m-2 3h2m-2 11h2m-2 3h2',
 3:'M9 8C6 6 2 8 2 14c0 8 8 7 7 2-2-4 4-5 0-8z M15 8c3-2 7 0 7 6 0 8-8 7-7 2 2-4-4-5 0-8z M3 6q5-5 7 0M14 6q3-5 7 0M8 13q3 1 3 8m5-8q-3 1-3 8',
 4:'M17 3q-3-2-4 1l-1 3-5 5-3 1q-3 1-1 4l2 1 1 2q2 3 5 0l1-3 5-5 3-1q3-2 0-5l-2-1z M9 14l5-5',
 5:'M4 3v18h5V3zM4 7h3m-3 4h2m-2 4h3 M14 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0 M12 14v-2q4-4 8 0v2m-6 0v7m4-7v7',
 6:'M12 2C9 7 6 10 6 14a6 6 0 1 0 12 0c0-4-3-7-6-12zM2 19q2-2 5 0t5 0 5 0 5 0M9 12h6m-3-3v6',
 7:'M4 4h16q2 0 2 3l-2 12q0 2-2 2H6q-2 0-2-2L2 7q0-3 2-3zM7 10q5-5 10 0M12 12l3-4',
 8:'M6 2c0 10 12 10 12 20M18 2C18 12 6 12 6 22M7 5h10M9 9h6M9 15h6M7 19h10',
 9:'M6 3h12M8 3v14a4 4 0 0 0 8 0V3 M8 12q2-2 4 0t4 0M8 6h3m-3 3h2',
 10:'M4 3h16q2 0 2 2v14q0 2-2 2H4q-2 0-2-2V5q0-2 2-2zM10 6h4v4h4v4h-4v4h-4v-4H6v-4h4z'};
const icon=(k,n=19)=>'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(n>25?1.25:1.75)+'"><path d="'+(paths[k]||paths.book)+'"/></svg>';
const ev=DATA.ev, cards=DATA.cards, by=Object.fromEntries(cards.map(x=>[x.id,x])), mods=DATA.mods||[],qr=DATA.quick||[],qs=DATA.quiz||[];
const key='endo-study.v1',patientKey='endo-patient.v1';
let st={notes:{},favs:[],wrong:[],done:[],mail:'',last:'',size:0},canStore=true,timeout,query='',filter='',scene='',testmode='',lastQ='',lastId='',reply=null,scope='',topic='',showN=24;
try{const k=standalone?patientKey:key;Object.assign(st,JSON.parse(localStorage.getItem(k)||'{}'));localStorage.setItem(k,JSON.stringify(st))}catch(e){canStore=false}
const save=()=>{try{localStorage.setItem(standalone?patientKey:key,JSON.stringify(st));canStore=true}catch{canStore=false}return canStore};
const msg=s=>{$('toast').textContent=s;clearTimeout(timeout);timeout=setTimeout(()=>$('toast').textContent='',2600)};
const btn=(txt,act,id='',cl='')=>'<button type="button" class="'+cl+'" data-act="'+act+'" data-id="'+esc(id)+'">'+txt+'</button>';
const tag=(s,cl='')=>'<span class="tag '+cl+'">'+esc(s)+'</span>';
const link=(p,s,cl='')=>'<a class="'+cl+'" href="#'+esc(p)+'">'+s+'</a>';
const external=(url,s)=>'<a class="ref" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">'+esc(s)+'</a>';
const refs=(keys)=>[...new Set(keys)].map(k=>external(ev[k].url,ev[k].name)).join('<br>');
const trail=(s,mid='')=>'<div class="trail">'+link('home','首页')+' / '+mid+esc(s)+'</div>';
const heading=(s,r='',low=false)=>'<div class="heading '+(low?'low':'')+'"><h'+(low?'2':'1')+'>'+esc(s)+'</h'+(low?'2':'1')+'>'+r+'</div>';
const groupName=i=>mods[i]?.title||'';
const bar=(vals,act,sel)=>'<div class="tags">'+vals.map(([v,s])=>btn(esc(s),act,v,'pill '+(String(v)===String(sel)?'active':''))).join('')+'</div>';
const star=id=>'<button type="button" class="star '+(st.favs.includes(id)?'yes':'')+'" aria-pressed="'+st.favs.includes(id)+'" aria-label="'+(st.favs.includes(id)?'取消收藏':'收藏')+'" data-act="star" data-id="'+id+'">'+icon('save')+'</button>';
const orient=['解剖与生理','机制与分型','诊断思路','影像与辅助检查','治疗及随访'];
const refblock=c=>'<div class="split"><h4>公开依据</h4><p class="small">点击标题查看关联主题及原文入口。</p><div class="gap">'+c.ev.map(k=>link('ref/'+k,esc(ev[k].name),'ref')).join('<br>')+'</div></div>';
function path(){return (location.hash.slice(1)||(standalone?'ask':'home')).split('/')}
function go(p){if(location.hash==='#'+p)render();else location.hash=p}
function nav(p){
 let active=['topic','card','exam','quiz'].includes(p)?'home':['ref','sources'].includes(p)?'book':p==='case'?'quick':p;
 const logo='<span class="mark">'+icon('brand',24)+'</span>'+(standalone?'内分泌问答':'内分泌速查')+'<i> Endo</i>';
 $('header').innerHTML='<div class="wrap"><div class="top '+(standalone?'solo':'')+'">'+link(standalone?'ask':'home',logo,'brand')+(standalone?'':'<nav class="nav">'+[['home','首页'],['quick','临床速查'],['med','用药索引'],['save','收藏'],['book','知识库'],['ask','患者问答']].map(([k,s])=>link(k,icon(k)+s,k===active?'on':'')).join('')+'</nav>')+'<div class="tools">'+(standalone?btn('大字','size','','bare'):link('tools',icon('tools',16)+' 工具','bare'))+btn('报错','feedback','','bare warn')+'</div></div></div>';
 $('footer').innerHTML='<div class="foot row"><span>'+(standalone||p==='ask'?'本地科普问答 · 不保存提问 · 不用于个人诊断或处方':'个人学习资料 · 临床执行以现行指南及所在医院规范为准')+'</span><span>2026.12 · v1.0</span></div>';
}
const sel=(value='',id='filter')=>'<select id="'+id+'" aria-label="按分册筛选"><option value="">全部分册</option>'+mods.map((m,i)=>'<option value="'+i+'" '+(String(i)===String(value)?'selected':'')+'>'+esc(m.title)+'</option>').join('')+'</select>';
const searchbar=(hint,choose=true)=>'<div class="searchbar">'+icon('search',22)+'<input id="search" aria-label="检索" type="search" autocomplete="off" value="'+esc(query)+'" placeholder="'+hint+'">'+(choose?sel(filter):'')+'</div>';
function course(m,i){
 const a=cards.filter(x=>x.m===i);
 return link('topic/'+i,'<span class="stamp tone'+i%6+'">'+icon(i,38)+'</span><div><h3>'+esc(m.title)+'</h3><small>'+a.length+' 节 · '+qs.filter(q=>by[q.id].m===i).length+' 题</small></div>','course')
}
function tiles(list,fn,cl=''){return list.length?'<div class="grid '+cl+'">'+list.map(fn).join('')+'</div>':'<p class="small space">当前条件下没有匹配项。可更换关键词或清除筛选。</p>'}
function tile(x,type='c'){
 const c=by[x.id],q=type==='q',id=(q?'case/':'card/')+x.id;
 return '<article class="tile"><div class="row"><div class="tags">'+(q?tag(x.scene,x.scene==='急症'?'red':x.scene==='围术期'?'amber':'blue'):c.level?tag(c.level,'amber'):'')+'<span class="meta">'+esc(groupName(c.m))+'</span></div>'+star(id)+'</div><h3>'+link(id,esc(x.title),'mainlink')+'</h3><p class="clamp">'+esc(q?x.plan:c.pro)+'</p>'+(st.done.includes(x.id)&&!q?'<span class="meta">已学完</span>':'')+'</article>'
}
const deck=()=>'<div class="courses">'+mods.map(course).join('')+link('exam','<span class="stamp amber">'+icon('flag',37)+'</span><div><h3>规培考点</h3><small>'+cards.filter(c=>c.level).length+' 节 · 分层复习</small></div>','course gold')+'</div>';
const cats=[['','全部'],...['急症','门诊','病房','围术期','检查','随访'].map(s=>[s,s])];
const within=c=>filter===''||by[c.id]?.m===+filter;
function matching(t,q=query){
 const s=norm(t);return q.trim().split(/\s+/).filter(Boolean).every(w=>{w=norm(w);if(!w)return true;
 if(has(s,w))return true;
 const a=DATA.terms?.find(l=>l.some(x=>norm(x)===w));return a?.some(x=>has(s,norm(x)))||false;})
}
function sceneSection(home){
 const list=qr.filter(x=>within(x)&&(!scene||x.scene===scene)&&(home||matching([x.title,x.plan,x.review,x.drug,x.watch,by[x.id].key,groupName(by[x.id].m)].join(' '))));
 return (home?heading('临床速查','<span class="small">场景 · 讨论 · 用药</span>',true):'')+'<div class="row space">'+bar(cats,'scene',scene)+'<span class="small">'+list.length+' 项</span></div><p class="small space">仅供教学讨论。急症请立即呼救。实际处理请遵循现行指南与当地流程。</p>'+tiles(list,x=>tile(x,'q'))
}
function homeBody(){
 if(query.trim())return results(true);
 return (filter===''?deck():'<div class="space">'+tiles(cards.filter(within),c=>tile(c))+'</div>')+'<details class="strip"><summary><span>'+cards.length+' 个主题</span>按主题查找课程</summary>'+mods.map((m,i)=>'<div class="gap"><b>'+esc(m.title)+'</b><div class="chips">'+cards.filter(c=>c.m===i).map(c=>link('card/'+c.id,esc(c.title))).join('')+'</div></div>').join('')+'</details><hr class="sep">'+sceneSection(true)
}
function home(){return heading('课程学习','<span class="small">'+mods.length+' 个分册 · '+cards.length+' 小节 · '+qs.length+' 道自测</span>')+searchbar(innerWidth<610?'搜疾病、药名、缩写':'搜疾病、症状、解剖结构、药名或英文缩写')+'<div id="results">'+homeBody()+'</div>'}
function textFor(c){return [c.title,c.key,c.q,c.a,c.next,c.pro,...(c.depth||[]),groupName(c.m),...c.ev.map(k=>ev[k].name)].join(' ')}
function linkedCards(key){return cards.filter(c=>c.ev.includes(key)||qr.some(x=>x.id===c.id&&x.ev.includes(key)))}
function hits(){
 const matches=new Set(cards.filter(c=>within(c)&&matching(textFor(c))).map(c=>c.id));
 return Object.keys(ev).filter(k=>{
  const related=linkedCards(k).filter(within);
  return (filter===''||related.length>0)&&(matching(ev[k].name+' '+k)||related.some(c=>matches.has(c.id)))
 }).sort((a,b)=>Number(matching(ev[b].name))-Number(matching(ev[a].name)))
}
function resultRows(rows){
 return rows.slice(0,showN).map(k=>link('ref/'+k,'<strong>'+esc(ev[k].name)+'</strong><span>'+esc(new URL(ev[k].url).hostname)+'</span>','pickRow')).join('')+(rows.length>showN?btn('显示更多','more','','gap'):'')
}
function results(home=false){
 let rank=c=>norm(c.title).includes(norm(query))?0:norm(c.key).includes(norm(query))?1:2;
 const a=cards.filter(c=>within(c)&&matching(textFor(c))).sort((a,b)=>rank(a)-rank(b)),q=qr.filter(c=>within(c)&&matching([c.title,c.plan,c.review,c.drug,c.watch].join(' '))),mm=mods.filter((m,i)=>(filter===''||i===+filter)&&matching([m.title,m.intro,...m.sections].join(' '))),qq=qs.filter(c=>within(c)&&matching([c.q,c.exp,...c.options].join(' ')));
 let rows=hits();
 let html='<div class="row space"><div class="small">'+a.length+' 小节 · '+q.length+' 速查 · '+mm.length+' 分册导读 · '+qq.length+' 自测题'+' · '+rows.length+' 条公开来源'+'</div>'+btn('清除检索','clear','','bare')+'</div>';
 if(!home)html+=bar([['','全部'],['content','课程'],['clinical','速查'],['test','自测'],['orig','公开来源']],'scope',scope);
 if((!scope||scope==='content')&&mm.length)html+='<div class="chips">'+mm.map(m=>link('topic/'+mods.indexOf(m),esc(m.title)+' · 导读')).join('')+'</div>';
 if((!scope||scope==='content')&&a.length)html+=heading('知识小节','',true)+tiles(a.slice(0,home?6:showN),c=>tile(c))+(a.length>showN&&!home?btn('显示更多','more','','gap'):'');
 if((!scope||scope==='clinical')&&q.length)html+=heading('临床速查','',true)+tiles(q.slice(0,home?3:99),x=>tile(x,'q'));
 if((!scope||scope==='test')&&qq.length)html+=heading('相关自测','',true)+qq.slice(0,home?3:99).map(x=>link('quiz/'+x.id,esc(x.q),'pickRow')).join('');
 if((!scope||scope==='orig')&&rows.length)html+=heading('公开来源','<span class="small">标题及关联主题匹配</span>',true)+resultRows(home?rows.slice(0,4):rows);
 if(!a.length&&!q.length&&!mm.length&&!qq.length&&!rows.length||scope==='orig'&&!rows.length||scope==='content'&&!a.length&&!mm.length||scope==='clinical'&&!q.length||scope==='test'&&!qq.length)html+='<div class="notice">本范围暂无匹配。试试更短的词，或选择全部分册查看关联来源。</div>';
 if(home)html+=btn('进入知识库查看全部结果','fullsearch','','primary space');return html
}
function sources(){
 return '<p class="small space">检索课程、临床讨论、患者问答和自测全文，支持 '+DATA.terms.length+' 组中英文术语。下方为公开参考来源目录，点击条目可查看相关课程。外部原文需要联网。</p>'+heading('公开指南、共识和健康教育','<span class="small">'+Object.keys(ev).length+' 条来源</span>',true)+tiles(Object.entries(ev),([k,s])=>'<article class="tile"><div class="tags">'+tag(new URL(s.url).hostname)+'</div><h3>'+link('ref/'+k,esc(s.name),'mainlink')+'</h3><span class="meta">'+(k==='training'?'规培考点':linkedCards(k).length+' 个关联小节')+'</span></article>')
}
function book(){return heading('知识库',link('exam','规培考点','link'))+searchbar('搜索全文或公开参考来源')+'<div id="results">'+(query.trim()||filter!==''?results():sources())+'</div>'}
function showRef(k){
 const s=ev[k],related=linkedCards(k);
 return trail('公开来源',link('book','知识库')+' / ')+heading(esc(s.name))+'<section class="box space">'+external(s.url,'联网查看原始来源 ↗')+'<p class="small gap">'+esc(new URL(s.url).hostname)+' · 请核对版本、适用人群与原文证据。</p></section>'+heading('关联内容','',true)+(k==='training'?link('exam','规培考点','pill'):tiles(related,c=>tile(c)))
}
function topicPage(i){
 const m=mods[i],ls=cards.filter(c=>c.m===+i),q=qs.filter(x=>by[x.id].m===+i);
 return trail(m.title)+heading(m.title,btn('本册自测','test',q[0].id,'primary'))+'<div class="caption">'+esc(m.intro)+'</div><div class="sides gap"><section class="box copy">'+m.sections.map((s,j)=>'<h3>'+orient[j]+'</h3><p>'+esc(s)+'</p>').join('')+refblock(m)+'</section><aside class="box"><h3>学习目录</h3><p class="small">'+ls.filter(c=>st.done.includes(c.id)).length+' / '+ls.length+' 节已完成</p>'+ls.map(c=>link('card/'+c.id,(st.done.includes(c.id)?'✓　':'')+esc(c.title),'pickRow')).join('')+'</aside></div>'+heading('专题学习','',true)+tiles(ls,c=>tile(c))+'<div class="space">'+lab(i)+'</div>'
}
function lab(i){
 const groups=DATA.matrix.filter(a=>+a.m===+i);
 return groups.length?'<section class="box"><h3>交互对照表</h3><p class="small">选择一种情况，比较线索、解释和复核方法。仅用于学习。</p><div class="rail space">'+groups.map((a,j)=>btn(esc(a.s),'matrix',DATA.matrix.indexOf(a),'pill '+(j?'':'active'))).join('')+'</div><div id="studyTable">'+matrix(groups[0])+'</div></section>':''
}
function matrix(a){return '<div class="tablebox"><table class="three"><tbody>'+['线索','怎样理解','下一步核对'].map((w,j)=>'<tr><th>'+w+'</th><td>'+esc(a.content[j])+'</td></tr>').join('')+'</tbody></table></div>'+link('card/'+a.id,esc(by[a.id].title)+' · 回看本节','link')}
function study(){
 const levels=['掌握','基本要求','较高要求'];
 return trail('规培考点')+heading('规培考点',btn('开始自测','test','all','primary'))+'<p class="small">按中国医师协会《住院医师规范化培训内容与标准（2022 年版）》内科培训细则的内分泌科轮转目的与表 20–22 对照。本站题目为自编练习，对照内容为选编。</p>'+external(ev.training.url,'查阅原文 · 内科培训细则第 14–15 页')+'<div class="row space">'+bar([['','全部'],...levels.map(x=>[x,x])],'level',topic)+sel(filter)+'</div>'+levels.filter(s=>!topic||s===topic).map(s=>{let a=cards.filter(c=>c.level===s&&within(c));return a.length?heading(s,'<span class="small">'+a.length+' 小节</span>',true)+tiles(a,c=>tile(c)):''}).join('')+(!cards.some(c=>within(c)&&c.level&&(!topic||c.level===topic))?'<p class="small">本范围未列单独考点，请切换筛选。</p>':'')
}
function editor(id){
 return '<section class="box"><div class="row"><h3>写笔记</h3>'+link('save','我的笔记','link')+'</div><p class="small">按章节保存。请勿填写患者身份信息。</p><textarea maxlength="20000" class="note gap" id="note" data-k="'+id+'" placeholder="记录复习要点、疑问或错题…" aria-label="章节笔记">'+esc(st.notes[id]||'')+'</textarea><p id="state" class="meta">'+(canStore?'自动保存在当前浏览器':'浏览器存储不可用，请导出备份')+'</p></section>'
}
function itemPage(id,isCase){
 const c=by[id],x=qr.find(a=>a.id===id),q=qs.find(a=>a.id===id),next=cards[cards.indexOf(c)+1],a=cards.filter(b=>b.m===c.m&&b.id!==id),h=isCase?x.title:c.title;
 return trail(h,isCase?link('quick','临床速查')+' / ':link('topic/'+c.m,esc(groupName(c.m)))+' / ')+heading(h,'<div class="tools">'+(c.level?tag(c.level,'amber'):'')+star((isCase?'case/':'card/')+id)+btn(icon('note',16)+' 写笔记','note','','bare')+'</div>')+
 '<div class="sides"><article><div class="box copy">'+(isCase?tag(x.scene,x.scene==='急症'?'red':'')+'<div class="notice warm">教学讨论仅供复习，不提供个人处方或具体医嘱。</div><h3>思考题</h3><p>'+esc(x.plan)+'</p><h3>要点解析</h3><p>'+esc(x.review)+'</p>'+(x.drug==='—'?'':'<h3>相关药物</h3><p>'+esc(x.drug)+'</p>')+'<h3>注意事项</h3><p>'+esc(x.watch)+'</p><div class="split">'+link('card/'+id,'关联课程 · '+esc(c.title),'link')+'</div>':'<div class="caption">'+esc(groupName(c.m))+'</div><h3>临床要点</h3><p>'+esc(c.pro)+'</p>'+(c.depth?'<h3>'+esc(c.depth[0])+'</h3><p>'+esc(c.depth[1])+'</p><p>'+esc(c.depth[2])+'</p>':'')+'<h3>患者常问</h3><p><b>'+esc(c.q)+'</b></p><p>'+esc(c.a)+'</p><div class="notice">'+esc(c.next)+'</div>'+(x?link('case/'+id,'临床速查 · '+esc(x.title),'pill'):'')+'<div class="space">'+btn(st.done.includes(id)?'已学完 · 撤销':'标记为已学完','done',id,'primary')+' '+(q?link('quiz/'+id,'本节自测','pill'):'')+'</div>')+refblock(isCase?x:c)+'</div>'+
 (!isCase&&next&&next.m===c.m?'<div class="row gap">'+link('topic/'+c.m,'本册目录','bare')+link('card/'+next.id,'下一节 · '+esc(next.title),'link')+'</div>':'')+
 '</article><aside>'+editor(id)+'<section class="box"><h4>同册主题</h4>'+a.slice(0,5).map(v=>link('card/'+v.id,esc(v.title),'pickRow')).join('')+'</section></aside></div>'
}
function quiz(id){
 const x=qs.find(s=>s.id===id),c=by[id];let pool=qs.filter(q=>(!testmode||testmode==='all'||testmode==='errors'&&st.wrong.includes(q.id)||String(by[q.id].m)===testmode));if(!pool.includes(x))pool=qs;let idx=pool.indexOf(x),next=pool[idx+1];
 return trail('自测',link('topic/'+c.m,esc(groupName(c.m)))+' / ')+heading('章节自测','<span class="small">本组第 '+(idx+1)+' / '+pool.length+' 题</span>')+'<div class="sides"><section class="box"><div class="caption">'+esc(c.title)+'</div><h3>'+esc(x.q)+'</h3><div class="stack space" id="opts">'+x.options.map((s,j)=>btn('<b>'+'ABC'[j]+'</b> '+esc(s),'opt',j,'qopt')).join('')+'</div><div id="explain" role="status" hidden></div><div class="row split">'+link('card/'+id,'查阅本节','link')+(next?link('quiz/'+next.id,'下一题','pill'):link('save','复习错题','pill'))+'</div></section><aside>'+editor(id)+'</aside></div>'
}
function medList(){
 let list=qr.filter(x=>x.drug!=='—'&&within(x)&&matching([x.drug,x.title,x.watch,by[x.id].key].join(' ')));
 return heading('用药与监测','<span class="small">'+list.length+' 个用药场景</span>',true)+'<p class="small space">用于查找用药目的、监测指标与风险，点击药名查看关联情境。剂量、禁忌与相互作用须回查正式说明书。</p>'+list.map(x=>link('case/'+x.id,'<strong>'+esc(x.drug)+'</strong><span>'+esc(x.title)+'　·　'+esc(x.watch)+'</span>','pickRow')).join('')+(!list.length?'<p>请换用通用药名或切换分册。</p>':'')
}
function saved(){
 const records=Object.entries(st.notes).filter(([k,s])=>by[k]&&s.trim()),wr=st.wrong.filter(id=>by[id]);
 return heading('收藏与笔记',link('tools','备份与导入','link'))+'<p class="small">已学 '+st.done.length+' / '+cards.length+' 节。笔记、错题和收藏仅保存在本机当前浏览器。'+(canStore?'':'存储受限，请先导出。')+'</p>'+heading('个人笔记','<span class="small">'+records.length+' 条</span>',true)+(records.length?records.map(([k,s])=>link('card/'+k,'<strong>'+esc(by[k].title)+'</strong><span style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(s)+'</span>','pickRow')).join(''):'<p class="small">在课程或自测页选择「写笔记」，内容会自动汇总到这里。</p>')+heading('错题复习',wr.length?btn('重做错题','test','errors','pill'):'',true)+(wr.length?wr.map(id=>link('quiz/'+id,esc(by[id].title),'pickRow')).join(''):'<p class="small">暂时没有错题。答错后会自动加入，再次答对后移除。</p>')+heading('我的收藏','',true)+(st.favs.length?tiles(st.favs,s=>{let [t,id]=s.split('/');return t==='card'?tile(by[id]):tile(qr.find(x=>x.id===id),'q')}):'<p class="small">点击课程或速查卡片的星标即可收藏。</p>')
}
let cacheState='';
function toolsPage(){
 const hosted=location.protocol.startsWith('http');
 return heading('学习工具')+'<div class="grid two"><section class="box"><h3>离线学习</h3><p>下载当前版本的独立 HTML，可在电脑浏览器中直接打开。离线包不包含你的笔记、问题和设置。</p><div class="rail gap">'+btn('保存离线包','download','','primary')+(hosted&&'serviceWorker' in navigator?btn('缓存到本机','cache'):'')+'</div><p class="small" id="cacheState">'+esc(cacheState|| (hosted?'首次缓存需保持网络连接。':'当前为单文件版，课程和问答已内置。'))+'</p><h4 class="split">添加到手机桌面</h4><p class="small">在 HTTPS 站点用 iPhone Safari 打开，点「分享」并选「添加到主屏幕」。从桌面打开后进入这里缓存，再断网验证。文件预览无法安装，缓存也可能被系统清理。</p></section>'+
 '<section class="box"><h3>笔记与学习进度</h3><p>已记录 '+Object.keys(st.notes).length+' 条笔记、'+st.favs.length+' 项收藏和 '+st.wrong.length+' 道错题。</p><p class="small">换设备、移动文件或清理浏览器数据前请备份。导入会合并记录，不同版本的同一笔记会保留两份文字。</p><div class="rail gap">'+btn('导出备份','backup','','primary')+btn('导入备份','restore')+btn('导出笔记','md')+'<input id="file" type="file" accept=".json" hidden></div><div class="split">'+btn('切换字号','size')+' '+link('save','查看我的笔记','pill')+'</div></section>'+
 '<section class="box"><h3>题目与对照表</h3><div class="rail space">'+btn('全部自测','test','all','primary')+link('exam','规培考点','pill')+'</div><p class="small">打开分册可切换典型检验组合，练习判断与复核。</p><div class="chips">'+[0,1,2,3,4,6,9,10].map(i=>link('topic/'+i,esc(groupName(i)))).join('')+'</div></section>'+
 '<section class="box"><h3>反馈设置</h3><p class="small">可选填收件邮箱，保存在本机。报错只在本机生成邮件草稿，内容由你核对发送，不会附带笔记或问答记录。</p><label for="mail" class="small">反馈收件地址</label><input id="mail" type="email" placeholder="未设置时由邮件应用补填" value="'+esc(st.mail)+'"><div class="rail gap">'+btn('保存地址','mail')+btn('报错','feedback')+'</div></section></div>'+
 '<section class="box space"><h3>收录与使用范围</h3><p>本版按主题提供公开指南、共识及健康教育资料的出处。各机构资料的适用人群和发布时间可能不同，请查阅原始文件。</p><p class="small">患者问答由本地规则选取编写好的答案，不能保证识别所有急症，也不提供个人诊断、处方和风险预测。</p>'+link('book','查阅来源目录','link')+'</section>'
}
function patient(){
 let hot=['a6','t5','d1','p1','g1','x3'];
 return '<section class="chatwrap"><div class="chat-title"><div class="caption">患者问答　/　离线可用</div><h1>想了解哪方面的问题？</h1><p class="small">本机匹配 '+cards.length+' 个科普主题，无需账号。只回答一般问题，请勿输入姓名或病历号。</p></div>'+
 '<div class="alert minor">突发剧烈头痛、视力骤降、意识异常或呼吸困难，请立即呼叫当地急救，勿等待问答结果。</div>'+
 '<form id="askForm" class="ask"><textarea rows="2" id="question" maxlength="350" placeholder="例如，肢端肥大症术后多久复查？" aria-label="输入健康问题"></textarea><div class="row"><span class="small" id="follow">'+(lastId?'可接着问 · '+esc(by[lastId].title):'本地检索 · 不上传问题')+'</span><div class="rail">'+btn('清空对话','reset','','bare')+'<button class="primary" type="submit">提问</button></div></div></form>'+
 '<div id="reply" aria-live="polite" class="reply">'+(reply?replyHtml():'')+'</div>'+heading('常见问题','',true)+'<div class="grid two">'+hot.map(id=>btn(esc(by[id].q),'ask',id,'pick')).join('')+'</div><details class="block"><summary>浏览全部问题</summary>'+DATA.names.map((n,i)=>'<h4 class="space">'+esc(n)+'</h4><div class="stack">'+cards.filter(c=>c.m===i).map(c=>btn(esc(c.q),'ask',c.id,'pick')).join('')+'</div>').join('')+'</details><p class="small">根据预设问答和规则匹配，可能误解问题或漏掉风险。不能替代医生判断。若情况加重请及时就医。外部资料仅在手动点开时联网。</p></section>'
}
function replyHtml(){
 const a=reply,c=by[a.id],r=a.kind==='urgent',links=ids=>'<div class="stack gap">'+ids.map(id=>btn(esc(by[id].q),'ask',id,'pick')).join('')+'</div>';
 const prompt='<p class="small" style="overflow-wrap:anywhere">你的问题　'+esc(lastQ)+'</p>';
 if(a.kind==='choose')return '<article class="box answerBox">'+prompt+'<h3 class="gap">'+(a.ids.length?'请选择更接近的问题':'暂时没有找到可靠的对应回答')+'</h3><p>请补充具体疾病、检查或药名，一次问一个问题。若有明显不适，请及时就医。</p>'+links(a.ids.length?a.ids:['a6','t1','x2'])+'</article>';
 if(!c)return '<article class="box answerBox '+(r?'danger':'')+'">'+prompt+'<h2>'+esc(a.title)+'</h2><p>'+esc(a.body)+'</p><details class="block"><summary>查看依据</summary>'+refs(a.refs)+'</details></article>';
 const rel=cards.filter(x=>x.m===c.m&&x.id!==c.id).sort((x,y)=>Number(y.id[0]===c.id[0])-Number(x.id[0]===c.id[0])).slice(0,3);
 return '<article class="box answerBox '+(a.alert?'danger':'')+'">'+prompt+'<div class="caption gap">'+(a.alert?'低血糖安全提示':'匹配主题 · '+esc(c.title))+'</div><h2>'+esc(c.q)+'</h2><p>'+esc(c.a)+'</p><div class="notice '+(a.alert?'danger':'')+'"><b>接下来可以做什么</b><p>'+esc(c.next)+'</p></div><p class="meta">科普依据　'+esc(c.ev.map(k=>ev[k].name).join(' / '))+'</p><details class="block"><summary>查看公开来源</summary>'+refs(c.ev)+'</details>'+(!standalone?link('card/'+c.id,'专业版 · 查看课程与依据','link'):'')+'</article><p class="small gap">还可以问</p>'+links(rel.map(x=>x.id))
}
function ask(s,fixed){
 s=s.trim().slice(0,350);if(!s)return msg('请先填写问题');
 lastQ=s;reply=fixed?{kind:'answer',id:fixed}:answer(s,lastId);lastId=reply.id||'';$('reply').innerHTML=replyHtml();$('question').value='';$('follow').textContent=lastId?'可接着问 · '+by[lastId].title:'本地检索 · 不上传问题';
 $('reply').style.scrollMarginTop='115px';$('reply').scrollIntoView({block:'start'})
}
function render(up=true){
 let [p,id,n]=path();if(standalone)p='ask';
 document.documentElement.style.setProperty('--size',st.size?'18px':'16px');
 const methods={
 home,book,ask:patient,ref:()=>Object.hasOwn(ev,id)?showRef(id):book(),
 topic:()=>mods[+id]?topicPage(+id):home(),exam:study,quiz:()=>qs.some(q=>q.id===id)?quiz(id):study(),
 card:()=>Object.hasOwn(by,id)?itemPage(id,false):home(),case:()=>qr.some(x=>x.id===id)?itemPage(id,true):home(),save:saved,tools:toolsPage,
 quick:()=>heading('临床速查','<span class="small">按分册或场景筛选</span>')+searchbar('搜临床情境或检查项目')+'<div id="results">'+sceneSection(false)+'</div>',
 med:()=>heading('用药索引')+searchbar('搜药名、药物类别或病种')+'<div id="results">'+medList()+'</div>'};
 if(!Object.hasOwn(methods,p))p='home';
 nav(p);root.innerHTML=methods[p]();if(!canStore&&!standalone)root.insertAdjacentHTML('afterbegin','<p class="alert">浏览器存储不可用，笔记暂存于本页，关闭前请到工具导出。</p>');
 if(up)window.scrollTo(0,0);
 const current=$('header').querySelector('.nav .on');if(current&&current.parentElement.scrollWidth>current.parentElement.clientWidth)current.parentElement.scrollLeft=current.offsetLeft-25;
}
function updateResults(){
 let p=path()[0];if(!$('results'))return;
 $('results').innerHTML=p==='home'?homeBody():p==='quick'?sceneSection(false):p==='med'?medList():query.trim()||filter!==''?results():sources()
}
function download(name,text,type='text/plain;charset=utf-8'){
 const u=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)
}
function exportPage(){
 const copy=document.documentElement.cloneNode(true);
 for(let k of ['app','header','footer','toast','modal']){const el=copy.querySelector('#'+k);el.innerHTML='';el.removeAttribute('open')}
 copy.querySelectorAll('link[rel="manifest"],link[rel="apple-touch-icon"]').forEach(n=>n.remove());
 copy.removeAttribute('style');download('内分泌速查_离线版.html','<!doctype html>\n'+copy.outerHTML,'text/html;charset=utf-8')
}
function feedback(){
 let [p,id]=path();let where=standalone||p==='ask'?'患者问答':(Object.hasOwn(by,id)?by[id].title:root.querySelector('h1,h2')?.textContent||'课程');
 $('modal').innerHTML='<div class="row"><h2>错误反馈</h2>'+btn('关闭','close','','bare')+'</div><p class="small">位置　'+esc(where)+'</p><p class="small">请勿填写患者个人信息。仅生成草稿，不会自动发送。</p><label>问题类型　<select id="errType"><option>知识内容</option><option>内容遗漏</option><option>网页异常</option><option>其他建议</option></select></label><label>说明<textarea id="err" rows="4" maxlength="900" placeholder="请说明问题，必要时附参考出处"></textarea></label><label>收件邮箱（可留空）<input type="email" id="to" value="'+esc(st.mail)+'"></label><div class="rail">'+btn('生成邮件草稿','draft',where,'primary')+btn('保存为文本','draftfile',where)+'</div><div id="mailout" class="gap"></div>';
 $('modal').showModal()
}
function draft(where,local){
 const to=$('to').value.trim(),subject='内分泌速查反馈 · '+$('errType').value,txt=$('err').value.trim();
 if(!txt){$('err').focus();$('mailout').textContent='请填写说明。';return}
 if(!validMail(to)){$('mailout').textContent='邮箱格式有误。';return}
 const body='页面　'+where+'\n版本　1.0 / 2026.12\n问题类型　'+$('errType').value+'\n\n'+txt;
 if(local)return download('内分泌速查反馈.txt',subject+'\n\n'+body);
 const path='mailto:'+to+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
 $('mailout').innerHTML='<p class="small">草稿已生成，请在邮件应用内检查收件人和正文后决定是否发送。</p><a href="'+esc(path)+'" class="pill gap">打开邮件草稿</a>';
}
const validMail=s=>!s||/^[a-zA-Z0-9._+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(s);
function toggle(a,id,on=!a.includes(id)){if(on&&!a.includes(id))a.push(id);if(!on&&a.includes(id))a.splice(a.indexOf(id),1)}
async function readBackup(f){
 if(!f||f.size>6e6)return msg('请选择小于 6 MB 的备份文件');
 try{
 let b=JSON.parse(await f.text());
 if(b.schema!==key||!b.notes||!Array.isArray(b.favs)||!Array.isArray(b.wrong)||!Array.isArray(b.done))throw Error();
 for(let c of cards){
 const a=b.notes[c.id];if(typeof a==='string'&&a.trim()&&a.length<=20000&&!st.notes[c.id]?.includes(a))st.notes[c.id]=st.notes[c.id]?st.notes[c.id]+'\n\n〔导入〕\n'+a:a;
 if(b.done.includes(c.id))toggle(st.done,c.id,true);
 if(b.wrong.includes(c.id)&&qs.some(q=>q.id===c.id))toggle(st.wrong,c.id,true);
 for(let p of ['card/','case/'])if(b.favs.includes(p+c.id)&&(p==='card/'||qr.some(q=>q.id===c.id)))toggle(st.favs,p+c.id,true)
 }
 msg(save()?'已合并本机记录':'已合并到本页，存储受限，请及时导出');render(false)
 }catch{msg('备份格式不匹配，未导入')}
}
async function cacheSite(){
 const z=$('cacheState');z.textContent='正在缓存课程、问答与图标…';
 try{await navigator.serviceWorker.register('./sw.js');await Promise.race([navigator.serviceWorker.ready,new Promise((_,fail)=>setTimeout(fail,15000))]);
 const entry=await caches.match('./index.html');if(!entry)throw Error();z.textContent='已找到本机离线副本。请在断网后重新打开验证。';cacheState=z.textContent
 }catch{z.textContent='此环境未能完成缓存。请使用保存离线包。'}
}
function onAction(b){
 const a=b.dataset.act,id=b.dataset.id,p=path()[0];
 switch(a){
 case 'scene':scene=id;updateResults();break;
 case 'scope':scope=id;updateResults();break;
 case 'level':topic=id;render(false);break;
 case 'clear':query=filter=scope=scene='';render(false);break;
 case 'fullsearch':keepQuery=true;go('book');break;
 case 'find':query=id;filter=scope='';keepQuery=true;go('book');break;
 case 'more':showN+=40;updateResults();break;
 case 'done':toggle(st.done,id);save();render(false);break;
 case 'star':toggle(st.favs,id);save();if(p==='save')render(false);else b.outerHTML=star(id);break;
 case 'note':$('note')?.focus();$('note')?.scrollIntoView({block:'center'});break;
 case 'ask':ask(by[id].q,id);break;
 case 'reset':reply=null;lastQ=lastId='';render();break;
 case 'matrix':$('studyTable').innerHTML=matrix(DATA.matrix[+id]);b.parentElement.querySelectorAll('button').forEach(n=>n.classList.toggle('active',b===n));break;
 case 'test':{testmode=id==='all'?'all':id==='errors'?'errors':String(by[id].m);const first=qs.find(x=>testmode==='all'||testmode==='errors'&&st.wrong.includes(x.id)||testmode===String(by[x.id].m));if(first)go('quiz/'+first.id);break}
 case 'opt':{const x=qs.find(s=>s.id===path()[1]),correct=+id===x.correct;
 $('opts').querySelectorAll('button').forEach((el,i)=>{el.disabled=true;if(i===x.correct)el.classList.add('correct');else if(i===+id)el.classList.add('wrong')});
 toggle(st.wrong,x.id,!correct);save();
 $('explain').hidden=false;$('explain').innerHTML='<p class="notice '+(correct?'':'warm')+'"><b>'+(correct?'回答正确':'已加入错题 · 正确选项 '+'ABC'[x.correct])+'</b><br>'+esc(x.exp)+'</p>';break}
 case 'download':exportPage();break;
 case 'size':st.size=st.size?0:1;save();render(false);break;
 case 'backup':download('内分泌学习备份.json',JSON.stringify({schema:key,notes:st.notes,favs:st.favs,wrong:st.wrong,done:st.done},null,2),'application/json');break;
 case 'restore':$('file').click();break;
 case 'md':download('内分泌学习笔记.md','# 内分泌学习笔记\n\n'+Object.entries(st.notes).map(([k,v])=>'## '+by[k].title+'\n\n'+v+'\n').join('\n'));break;
 case 'mail':{let v=$('mail').value.trim();if(!validMail(v))return msg('请核对邮箱格式');st.mail=v;msg(save()?'反馈设置已保存':'只能保存在当前页面');break}
 case 'cache':cacheSite();break;
 case 'feedback':feedback();break;
 case 'draft':case 'draftfile':draft(id,a==='draftfile');break;
 case 'close':$('modal').close();$('modal').innerHTML='';break
 }
}
let keepQuery=false,delay;
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b){e.preventDefault();onAction(b)}else if(e.target.closest('a[href^="#quiz/"]')&&path()[0]!=='quiz')testmode='all'});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='askForm')ask($('question').value)});
document.addEventListener('keydown',e=>{if(e.target.id==='question'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();ask(e.target.value)}if(e.target.id==='search'&&e.key==='Enter'&&!e.isComposing&&path()[0]==='home'){e.preventDefault();keepQuery=true;go('book')}});
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.id==='search'){query=t.value;showN=24;clearTimeout(delay);delay=setTimeout(updateResults,115)}
 if(t.id==='note'){if(t.value.trim())st.notes[t.dataset.k]=t.value;else delete st.notes[t.dataset.k];$('state').textContent=save()?'已自动保存到当前浏览器':'保存失败，请导出备份'}
});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='filter'){filter=t.value;showN=24;if(path()[0]==='exam')render(false);else updateResults()}if(t.id==='file')readBackup(t.files[0])});
addEventListener('hashchange',()=>{clearTimeout(delay);if(!keepQuery)query=filter=scene=scope=topic='';keepQuery=false;showN=24;if(path()[0]!=='ask'){lastQ=lastId='';reply=null}render()});
render();
