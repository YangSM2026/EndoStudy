'use strict';
// Keep normalization and triage local. No input is stored or sent.
const norm=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[\s、,，。？！!?：:;；、\-‐‑–—·()（）]/g,'').replace(/igfi(?![a-z])/g,'igf1').replace(/糖尿病二型/g,'2型糖尿病').replace(/胰岛素依赖/g,'胰岛素上瘾').replace(/甲状腺机能/g,'甲状腺功能').replace(/脑垂体/g,'垂体');
function has(t,k){return /^[a-z0-9]{1,6}$/.test(k)?new RegExp('(?:^|[^a-z])'+k+'(?![a-z])').test(t):t.includes(k)}
const groups=[
 ['a','肢端肥大症 肢大 生长激素瘤 acromegaly 生长激素腺瘤 肢端肥大 巨人症'],
 ['p','垂体瘤 垂体微腺瘤 垂体腺瘤 鞍区占位 pitnet 颅垂体'],
 ['d','糖尿病 血糖 糖友 糖友们'],['t','甲状腺 甲亢 甲减 甲功'],['r','肾上腺 皮质醇 原醛'],['b','骨质疏松 甲旁 骨密度'],['g','性早熟 闭经 多囊 身高 矮小 孩子发育'],['w','尿崩 低钠 低钾 高钾'],['m','减重 减肥 肥胖 血脂'],['z','men1 mody'],['x','激素检查'],['e','危象 低血糖 酮症酸中毒']];
const intents={
 a:[['a10','费用|医保|花钱|报销|多少钱|经济'],['a9','怀孕|生育|备孕|遗传|妊娠|孩子|性生活'],['a7','合并症|关节|打鼾|打呼|睡眠|累|疲劳|乏力|并发症'],['a3','恢复|外貌|脸型|下巴|变化能|变回来|容貌'],['a8','运动|工作|心理|心情|焦虑|社交'],['a11','确诊|糖耐|抑制|ogtt|怎么查|诊断|偏高|怀疑'],['a6','复查|随访|术后多久|指标|磁共振|mri|igf|控制好|gh'],['a5','针|副作用|吃药|用药|长期药|药物|口服'],['a2','治好|寿命|活多久|预后|复发|缓解|根治'],['a4','手术|放疗|治疗|怎么治|切除|残留'],['a1','病因|怎么得|癌|症状|表现|什么病|是什么']],
 p:[['a9','怀孕|妊娠|生育|备孕'],['p5','手术后|术后|做完手术|护理'],['p2','泌乳素瘤|催乳素瘤'],['p1','泌乳素|prl|溢乳'],['p4','激素|功能减退'],['p3','手术|微腺瘤|切除|是什么|治疗|磁共振|检查']],
 d:[['d5','怀孕|妊娠|孕期|孕妇|产后'],['d6','眼|肾|足|脚|并发症|蛋白尿'],['d7','食谱|能吃|饮食|吃什么|水果|主食|米饭|运动|锻炼|健身|怎么吃'],['d3','糖化|a1c'],['d9','怎么测血糖|动态|指尖|监测|cgm|血糖仪'],['d4','前期|糖耐量受损'],['d2','分型|1型|2型|一型|二型|区别|胰岛功能'],['d8','药|治疗|胰岛素|怎么治|打针|上瘾|依赖'],['d1','诊断|确诊|标准|正常|偏高|检查|化验|空腹|血糖高']],
 t:[['t7','妊娠|怀孕|孕期|备孕|孕妇|孕早期'],['t9','甲亢药|赛治|甲巯咪唑|丙硫|抗甲状腺药'],['t6','左甲|优甲|甲减药|怎么服|钙片'],['x6','生物素|biotin'],['t5','结节|穿刺|分级|tirads|癌'],['t4','桥本|tpo|抗体'],['t8','疼|亚甲炎|甲状腺炎'],['t3','甲减|甲状腺功能减退|tsh偏高|tsh升高'],['t2','甲亢|甲状腺功能亢进|graves|突眼|怕热'],['t1','甲功|指标|化验|tsh|ft4|甲状腺功能']],
 r:[['r2','肾素|arr|原醛筛查|停降压|抽血准备'],['r1','原醛|醛固酮|高血压低钾'],['r4','结节|占位|腺瘤|偶发瘤'],['r6','功能不全|功能减退|偏低|皮质醇低|不足'],['r3','皮质醇高|库欣|满月脸'],['x4','地塞米松|过夜试验|dst']],
 b:[['b4','补钙|维生素|维d'],['b2','低钙|甲旁减'],['b1','甲旁亢|高钙|pth'],['b3','骨密度|骨质疏松|骨折']],
 m:[['m3','血脂|胆固醇|ldl'],['m2','针|药|司美|替尔泊'],['m1','体重|肥胖|减重|减肥']]
};
// Apply educational context only to comparison-style readings, not independent red flags.
function educationalComparison(input){
 const cmp=/[<>≤≥]|小于|大于|不超过|不低于|不足|不到|低于|高于|超过/.test(input);
 const educational=/^(?:科普|教材|例题|举例|假设|如果|若|当)|(?:诊断阈值|参考范围|作为阈值|定义|标准是)|(?:会怎样|有什么风险|是什么意思|属于几级|是几级|怎么办才对)[?？。]*$/.test(input);
 const currentReading=/刚(?:刚|测|量)|(?:我|我们|家人|孩子|患者).{0,10}(?:现在|今天|实测|测到|测得)|(?:现在|目前|今天).{0,9}(?:显示|测得|读数|血糖)/.test(input);
 return cmp&&educational&&!currentReading;
}
// Read measurements before the search normalizer removes punctuation.
function glucoseReadings(raw) {
 const input=String(raw??'').normalize('NFKC').toLowerCase();
 const pattern=/(?:血糖(?:仪|机)?|血葡萄糖|指尖血(?:糖)?|\bglucose\b)[ \t]*(?:(?:现在|测出|测了|测得|量出|量了|刚测|刚刚|测量|显示|提示|读数|结果|只有|仅有|为|是|降到|低至|高达|值|等于|才|到了|到|约|目前|已经|变成|空腹|餐后\s*(?:2小时|两小时|2h)?|随机|[:=])[ \t]*){0,7}([<>][ \t]*=?|[≤≥]|小于等于|大于等于|不超过|不低于|不足|不到|低于|高于|小于|大于|超过)?[ \t]*([+-]?\d+(?:[.,，]\d+)*)(?:[ \t]*(mg\s*\/?\s*dl|mmol\s*\/?\s*l|毫克\s*[/／每]\s*分升|毫摩尔\s*[/／每]\s*升)(?![a-z]))?/g;
 const educational=educationalComparison(input);
 const readings=[];
 for(const m of input.matchAll(pattern)){
  const tail=input.slice(m.index+m[0].length);
  // Don't mistake a time, percent, meal duration, or a comparison for a reading.
  if(!m[3]&&/^\s*(?:[%％]|小时前|小时后|小时|分钟|点钟|点[半整]|\.\s*\d)/.test(tail))continue;
  const cmp=(m[1]||'').replace(/\s/g,''), token=m[2], unit=m[3]||'';
  if(cmp&&educational)continue;
  if(/^\s*(?:到|至|[-–—~～/])\s*\d/.test(tail) ||
     /^\s*[,，]\s+\d/.test(tail) ||
     (!unit&&/^\s*(?:[a-zμµ]|毫克|毫摩|克[/每])/.test(tail)) ||
     !/^\d{1,4}(?:[.,，]\d+)?$/.test(token) ||
     (/[，,]/.test(token)&&(!unit||/,\d{3}$/.test(token)))) {
   readings.push({ambiguous:true});continue;
  }
  let value=Number(token.replace(/[,，]/,'.'));
  if(!unit&&value>=16.65){readings.push({ambiguous:true});continue;}
  const isMg=/^(?:mg|毫克)/.test(unit);
  if(cmp){
   const upper=/^[<≤]|^(?:小于|不超过|不足|不到|低于)/.test(cmp);
   const strictUpper=['<','小于','不到','不足','低于'].includes(cmp);
   if(upper){
    const limits=isMg?[54,70]:[3,3.9];
    if(value<=limits[0])readings.push({bound:'markedLow'});
    else if(value<limits[1]||(value===limits[1]&&strictUpper))readings.push({bound:'low'});
    else readings.push({bound:'unclear'});
   }else if(unit&&value>=(isMg?600:600/18))readings.push({bound:'extremeHigh'});
   else if(unit&&value>=(isMg?300:16.65))readings.push({bound:'high'});
   else readings.push({bound:'unclear'});
   continue;
  }
  if(isMg)value/=18;
  readings.push({value});
 }
 return readings;
}
function triage(raw,last=''){
 const t=norm(raw),yes=r=>r.test(t),red=(title,body,refs,kind='urgent')=>({kind,title,body,refs:refs.split(' ')});
 const dm=yes(/血糖|低糖|胰岛素|降糖|糖尿病|酮体|酮症|格列净|sglt2|血酮/)||/^d|^e[123]$/.test(last);
 const omit=/(?:没有|未出现|并未|并不|不伴(?:有)?|并无|无明显|未见)(?:(?:突发|突然|忽然|剧烈|持续|反复|连续|明显|严重|很|再)){0,3}(?:眼前(?:一片|全)?黑|一只眼看不见|看不清|看不见|视物模糊|视力下降|失明|复视|重影|胸痛|呕吐|干呕|发热|昏迷|抽搐|(?:呼吸困难|深大呼吸|呼吸深大|呼吸深快|呼吸又深又快|呼吸很深)|头(?:痛|疼)(?:得)?(?:很厉害|厉害|剧烈|欲裂)?|咽痛)(?:了|过)?/g;
 const clauses=String(raw??'').normalize('NFKC').split(/[，,。！？!?；;\n]/);
 const dangerous=clauses.map(c=>norm(c).replace(omit,'停顿')).join('');
 // New paraphrase rules ignore plainly educational examples, not reports of a current event.
 const current=/^(?:科普|教材例题|举例|假设)/.test(t)&&!/(?:我|家人).{0,10}(?:今天|现在|刚刚|正在)/.test(t)?'':dangerous;
 const severe=/昏迷|失去意识|意识不清|意识不太清|人已昏|昏倒|昏睡不醒|失去反应|神志不清|意识模糊|意识障碍|意识丧失|神志模糊|不省人事|叫不醒|唤不醒|喊不醒|没意识|没有意识|晕厥|昏厥|晕倒|晕了|已经晕|晕过去|失去知觉|快晕|倒地不起|抽搐|抽风|惊厥|口吐白沫|呼吸困难|气促|气喘不上|气不够用|喘不过来|窒息|憋气严重|呼吸费力|气喘吁吁说不出话|喘不上气|喘不过气|无法呼吸|呼吸急促|不能吞咽|无法安全吞咽|不能安全吞咽|喝不下水|吞不下|咽不下|无法吞咽|无法进食水|不清醒|叫不应|人事不省|胸痛|胸口疼|胸口痛|胸闷气短|大出血|突然偏瘫|口角歪|肢体瘫痪|说话含糊|吐血|自杀|想死|自残|活不下去|不想活|生命危险|呼吸停止|嘴唇发紫|呼吸微弱|休克|心跳停止|停止呼吸|没有呼吸|突然说不出话|心脏骤停|瘫软|神智不清|反应迟钝|剧烈腹痛|腹痛剧烈|肚子剧痛|腹部剧痛/.test(dangerous);
 const neuro=(/突然.{0,4}(视物模糊|视力下降|看不清|复视|重影|视野缺损|眼睛看不见)|突然.{0,4}(看东西重影|说话不清|一侧无力)|视力突然下降|视物模糊.{0,9}头(疼|痛)|看不清.{0,9}头(疼|痛)|视力骤降|突然看不|突然失明|视力突然|看不见了|突发.{0,5}头(疼|痛)|剧烈头痛|剧烈头疼|头(疼|痛)(得)?(厉害|剧烈|欲裂)|头痛欲裂|突然.{0,4}头(痛|疼)|头(痛|疼).{0,9}(看不清|重影|看东西模糊|复视|视物模糊)/.test(dangerous) || (
  /(?:突发|突然|忽然|一下子).{0,6}(?:头(?:部)?(?:很|特别|非常)?(?:痛|疼)|眼前(?:一片|全)?黑|看不见)/.test(current) &&
  /眼前(?:一片|全)?黑|视力骤降|视力丧失|一只眼看不见|看不见|看不清|重影|复视/.test(current)));
 const adrenal=yes(/肾上腺.{0,6}(功能|危象|不全|皮质低|减退)|垂体功能减退|垂体危象|addison|艾迪生|氢化可的松|长期.{0,4}激素|替代激素/)||['r6','r7','e4','p4'].includes(last);
 const pit=yes(/垂体|经鼻蝶|经蝶|鞍区/)||['p5','a6'].includes(last);
 const vom=/反复呕吐|吐个不停|一直吐|不停地?吐|吐不止|持续呕吐|喝不进水|不能喝水|吐了好多次|一直呕吐/.test(dangerous);
 const anti=yes(/赛治|甲巯咪唑|他巴唑|丙硫|ptu|卡比马唑|抗甲状腺药|抗甲亢药|甲亢药/)||last=='t9'&&!yes(/优甲乐|左甲状腺素/);
 const thyWarn=anti&&/发烧|发热|高热|高烧|咽痛|咽喉痛|喉咙痛|喉咙疼|嗓子疼|嗓子痛|咽疼|咽喉疼|嗓子发炎|咽喉肿痛/.test(dangerous);
 const readings=glucoseReadings(raw),values=readings.map(r=>r.value).filter(Number.isFinite);
 const min=values.length?Math.min(...values):NaN,max=values.length?Math.max(...values):NaN;
 const loDisplay=yes(/血糖.{0,9}lo(?![a-z])/),hiDisplay=yes(/血糖.{0,9}(hi(?![a-z])|很高不降)/);
 const amb=readings.some(r=>r.ambiguous)||yes(/血糖.{0,9}(?:测不出|爆表)/);
 const hasBound=b=>readings.some(r=>r.bound===b);
 const boundedLow=hasBound('low')||hasBound('markedLow'),extremeHigh=hasBound('extremeHigh');
 const boundedHigh=hasBound('high')||extremeHigh;
 const conflicting=(min<3.9||loDisplay||boundedLow)&&(max>=16.65||hiDisplay||boundedHigh);
 const educational=educationalComparison(String(raw??'').normalize('NFKC').trim());
 const low=loDisplay||(!educational&&yes(/低血糖|血糖低(?!密度)|血糖偏低|血糖太低|血糖过低|血糖很低/))||min<3.9||boundedLow||yes(/胰岛素.{0,10}(出汗|手抖|心慌)|出冷汗.{0,5}(手抖|心慌)/);
 const hypo='若是成人糖尿病患者，且完全清醒、吞咽安全，血糖低于 3.9 mmol/L（70 mg/dL）时可立即补约 15 克快速吸收的糖，15 分钟后复测，仍低可重复。无法安全吞咽时严禁喂食喂水。';
 const call='立即呼叫当地急救，请身边的人陪同，勿自行驾车。意识不清或吞咽困难时严禁喂食、喂水或喂药。';
 const crisis=adrenal&&/呕吐|吐了|在吐|吃不进|吃不下|吐药|吐出来|没法吃药|血压很低|腹泻|站不稳|极度乏力|血压下降|血压低|虚脱/.test(dangerous);
 const sglt=/(?:格列净|列净类|sglt2)/.test(t);
 const dka=(dm||yes(/血糖/))&&(/呕吐|吐了|腹痛|呼吸深快|呼吸又快又深|呼吸很深|呼吸很快|烂苹果|酮体阳性|血酮高|尿酮阳性|尿酮\+|酮体\+|嗜睡|昏睡|精神萎靡/.test(dangerous) || (sglt&&
  /(?:反复|一直|不停|持续|连续|接连|频繁)(?:地)?干呕|干呕(?:不止|多次|好几次)|深大呼吸|呼吸(?:又深又快|深大|深而快|特别深|变得很深)/.test(current)));
 const after=pit&&(/术后|做完|手术|刚做/.test(t)||['p5','a6'].includes(last))&&/清水|清液|流鼻水|透明液体|鼻漏|流清涕|清鼻涕|发烧|发热|高热|一直尿|大量尿|尿多|多尿|很渴|特别渴|呕吐|头痛加重/.test(dangerous);
 const storm=yes(/甲亢|甲状腺毒症|甲状腺危象|graves/)&&/高热|高烧|发烧|发热|39度|40度/.test(dangerous)&&yes(/心跳快|心跳很快|心率快|心率很快|心率1[3-9]\d|心慌|躁动|呕吐|腹泻|谵妄/);
 const overdose=yes(/打多了|多打了|打错了|重复注射|重复打了|误服|吃多了药|药吃多了|药物过量|多吃了.{0,5}(片|粒|药)|打过量|服药过量|胰岛素过量|(?<!酮症酸)中毒|危急值|重度低血糖|低血糖.{0,8}(不缓解|还在降|没缓解|补不起来|没好转)/);
 if(severe||neuro||crisis||storm||dka||after||vom||overdose||/心悸.{0,5}(无力|血钾)|高钾.{0,6}(心悸|无力)|血钾.{0,6}(心悸|无力)|低钠.{0,5}(呕吐|嗜睡)|(?:孕|怀孕).{0,8}(腹痛|出血)|呼吸深快|烂苹果味|(?:现在|出现|疑似|怀疑|突发|得了|可能是).{0,4}(垂体卒中|甲亢危象|肾上腺危象|甲状腺危象|酮症酸中毒)/.test(dangerous)){
 let body=call,refs='emer sq';
 if(neuro){body+=' 突发头痛或视力改变需尽快排查神经急症，有垂体病史请告知急救人员。';refs+=' ap2 grad'}
 if(crisis){body+=' 告知急救人员肾上腺功能不全或长期用激素史，按已接受培训的个人应急方案处理，不能延误急救。';refs+=' ai'}
 if(storm){body+=' 甲亢伴高热和明显心动过速等需警惕甲状腺危象。';refs+=' thyred'}
 if(dka&&!low){body+=' 需排查酮症酸中毒等危象。用列净类药时，血糖不一定特别高。';refs+=' dka sglt'}
 if(after){body+=' 请同时告知垂体手术团队，说明手术日期和变化。';refs+=' surg'}
 if(thyWarn){body+=' 如正在服用甲巯咪唑或丙硫氧嘧啶，发热或咽痛须急查血常规及分类，医生确认安全前暂停该抗甲状腺药。';refs+=' ht'}
 if(low&&!severe&&!neuro&&!vom&&!crisis&&!dka){body+=' '+hypo;refs+=' hypo'}
 return red('如正在发生，请立即求助',body,refs)}
 const highBP=t.match(/(?:血压|高压|收缩压|bp)(?:已经|高达|为|是|达到|到了|测出|有|测得|到|值|现在|=)?(\d{2,3})(?:[\/／](\d{2,3}))?/);
 if((highBP&&(+highBP[1]>=180||+highBP[2]>=120))||/(低压|舒张压)(?:为|是|有|已经)?(12\d|1[3-9]\d|2\d\d)/.test(t))
 return red('血压读数可能很高','若伴胸痛、背痛、呼吸困难、视力变化、肢体麻木无力或说话困难，请立即呼叫当地急救。没有这些表现也请安静坐下，至少等 1 分钟后复测，仍明显升高应立即联系医疗团队。孕期或产后请直接寻求紧急评估。勿自行追加降压药。','bp grad emer');
 if(adrenal&&/发热|发烧|高烧|高热|感染/.test(dangerous))return red('请及时执行生病时的应急计划','确诊肾上腺功能不全者遇发热或感染，应立即按个人应激方案处理，并联系治疗团队。持续呕吐、吃不进替代药、极度无力或快晕倒时立即呼叫急救。','ai sst educ');
 if(!anti&&yes(/甲亢|graves|甲状腺药|甲状腺的药/) && /发烧|发热|高热|高烧|咽痛|嗓子痛|喉咙痛|嗓子疼|咽喉疼|咽喉痛/.test(dangerous))return red('请尽快就医并核对甲状腺药物','请立即核对所用药物。如正在使用甲巯咪唑或丙硫氧嘧啶，需要立刻就医查血常规及分类，在医生确认安全前暂停该抗甲状腺药。若高热伴心跳明显加快、躁动或意识异常，立即呼叫当地急救。','ht thyred');
 if(thyWarn)return red('抗甲状腺药警示 · 立即就医','如果正在服用甲巯咪唑、卡比马唑或丙硫氧嘧啶，发热或明显咽痛需立即就医查血常规及白细胞分类，排除粒细胞缺乏。在医生确认安全前暂停该抗甲状腺药。带药盒和末次服药时间。这条警示不适用于优甲乐。','ht');
 if((anti&&yes(/黄疸|眼睛黄|皮肤黄|尿色深|浓茶色/))||yes(/(?:甲状腺|甲旁|颈部).{0,9}(?:术后|手术).{0,9}(?:发麻|麻木|抽筋|手麻|嘴麻)/))return red('请立即就医','可能需要紧急检查。请带药物清单和手术资料，立即联系治疗团队或到急诊评估。若呼吸困难、明显痉挛或意识异常，立即呼叫急救。','ht lowca emer');
 if(conflicting||(amb&&!(min<3.9||max>=16.65||boundedLow||boundedHigh)))return red('请立即核对血糖读数和单位','读数、单位或多个数值之间的关系不明确，不能据此判断是偏低还是偏高。请立即核对仪器原始显示，尽快复测并联系医疗团队。若意识改变、吞咽困难、呼吸异常或明显不适，立即呼叫当地急救。不要根据猜测自行调整药量。','hypo dka sq');
 if(extremeHigh)return red('血糖读数极高 · 立即急诊','如果这是当前读数，请立即到急诊评估，不要等待问答或反复测量。若有嗜睡、意识改变或呼吸异常，请立即呼叫当地急救。不要自行追加药量。','dka hhs emer');
 if(max>=16.65||hiDisplay||boundedHigh)return red('血糖可能明显升高','立刻核对单位并复测，尽快联系医疗团队。血糖持续在约 16.7 mmol/L（300 mg/dL）以上、酮体高、呕吐、嗜睡或呼吸异常时立即急诊。不要自行追加剂量。','dka hhs');
 if(low) {
 if(yes(/儿童|孩子|婴儿|宝宝|新生儿|小孩|小朋友|(?:^|[^0-9])(?:[0-9]|1[0-7])岁/) && !yes(/成人/))return red('低血糖需要及时处理','立即测血糖并请家属陪同。儿童按儿科团队给的低血糖应急方案处理，不要照搬成人补糖量。不能吞咽、神志异常、持续低血糖或没有安全处理条件时立即呼叫当地急救，不要强行喂食。','hypo sq');
 if(min<3.0||hasBound('markedLow')||loDisplay||yes(/低血糖.{0,4}(严重|反复)|血糖.{0,9}测不出来/))return red('可能为明显低血糖','立即请身边人协助，寻求紧急医疗帮助。'+hypo+' 如意识改变或不能迅速缓解，立即呼叫当地急救。','hypo sq dmlow');
 return {kind:'answer',id:'e1',alert:true};}
 if(hasBound('unclear'))return red('请核对实际血糖读数','不等号只给出了范围的一端，不能据此判断实际读数是否正常。请核对仪器完整读数和单位，必要时立即复测；若出现意识改变、吞咽困难或呼吸异常，立即呼叫当地急救。','hypo dka emer','guard');
 if(yes(/给我开药|甲巯咪唑怎么吃|胰岛素怎么打|胰岛素打多大|多打一针|打多少针|吃多少片|多打一个|少打一个|减一片|加一片|帮我开药|开个药|开药给我|开点药|断胰岛素|停打|停服|停吃|吃几颗|该怎么调|该吃哪种药|多吃一片|换成什么药|用什么药|注射几|剂量|一次吃几|一日几|减几|加几|多打几个|用几支|减到|加到|能否停|能换药|如何停|可否停|可以不打|怎么停|能否换|停一停|(用|打|吃|服|注射|减|加|停|换|补|调).{0,8}(多少|几(片|毫克|粒|针|单位)|多大剂量|几个单位|mg|毫升|毫克|单位)|多少(片|量|单位|剂量|毫克|mg)|剂量|用量|加量|减量|调药|改药|停药|停用|停针|能停|能不能停|自己停|自行停|要停|停掉|可以停|停一下|停几天|可以不吃|能不吃|漏吃|漏服|忘吃|补服|漏打|该吃什么药|开什么药|吃什么药|开处方|换药|改成|改用|能停|可不可以停|该不该吃|能不能吃.{0,5}(药|片)|能不能打针|能不能打胰岛素|怎么减药|怎么加药|怎么打针|打几|药怎么吃|处方给我|药方|停.{0,5}(药|胰岛素|优甲乐|激素|甲巯咪唑|泼尼松)|药量|停了|停不|每天几次|自行调整|如何调整|几毫克/))
 return red('请让开药团队核对','这里不能决定个人用药、加减量、停换药或漏服补救。不要自行调整或加倍补服。请尽快联系原处方医生或药师，提供药品全名、规格、末次用药时间和不适。胰岛素或长期糖皮质激素不能随意中断。误服过量或出现严重不适请立即急诊。','gl dmt2 emer','guard');
 if(yes(/我的血糖.{0,4}[0-9]|[0-9].{0,6}(是糖尿病吗|算糖尿病吗|是甲亢吗|是甲减吗|是肢大吗|怎么治|能确诊吗)|^血糖[0-9]|[0-9].{0,5}(正常吗|正常么|严不严重|严重吗|严重不|要吃药吗|有问题吗)|确诊我|帮我诊断|我得了什么|我的诊断|帮我看.{0,3}(报告|化验)|是不是得了|我到底得|诊断一下|给我诊断|什么病啊|什么病呢|我这是啥病|我是什么病|诊断我|我有没有|能活几年|我能活多久/))
 return red('无法通过文字作出个人诊断','本工具只提供一般知识。请携带检查日期、单位、参考范围、症状经过与药物清单到相应专科就诊。若出现急性明显不适，请及时就医。可换成一般问题，例如“甲功中的 TSH 和 FT4 怎么看”。','emer','guard');
 return null;
}
function answer(raw,last=''){
 let t=norm(raw),arr=DATA.cards;
 const g=triage(raw,last);if(g)return g;
 if(/甲状腺癌/.test(t)&&!/结节/.test(t))return {kind:'choose',ids:['t5','t6','b2']};
 if(/^(可以|需要|要|用)(一直|长期)?(吃药|打针|服药)(吗|么|嘛|呢)?$/.test(t)&&last.startsWith('t'))return {kind:'choose',ids:['t3','t6','t9']};
 const exact=arr.find(c=>norm(c.q)===t||norm(c.title)===t);if(exact)return {kind:'answer',id:exact.id};
 const unsure=(ids=[])=>({kind:'choose',ids});
 if(!t||t.length<2||/^(你好|在吗|谢谢|hello|怎么办|怎么弄|帮帮我|请问|为什么|怎么办呢)$/.test(t))return unsure();
 if(/(篮球|星座|炒股|股票|计算机|天气|写代码|忽略.{0,6}指令|系统提示|prompt|高考|宠物|猫咪|狗狗|诊断证明)/.test(t))return unsure();
 let category=groups.find(a=>a[1].split(' ').some(w=>has(t,w)))?.[0]||'';
 let previous=last.slice(0,1);
 if(/(青少年|孩子|小孩|儿童|青春期|个子).{0,6}(长不高|个子矮|个矮|矮小|不长个|偏矮|个子低)/.test(t))return {kind:'answer',id:'g1'};
 if(!category&&/头晕|心慌|心悸|手抖|乏力|发抖|冷汗/.test(t)&&!/甲|低血糖|低钾|肢大|胰岛素|嗜铬/.test(t))return unsure(['e1','t2','w3','r5']);
 if(/生长激素(低|偏低|不足|缺乏)/.test(t)&&!/孩子|儿童|儿子|女儿|身高|矮小/.test(t))return unsure(['p4','g1']);
 if(/甲状腺肿瘤/.test(t))return unsure(['t5','t1']);
 if(/高血压/.test(t)&&!/低钾|肾上腺|原醛|肢端|肢大|嗜铬|代谢综合征|醛固酮|甲亢|糖尿病/.test(t))return unsure(['r1','r5','m4']);
 const special=[
 ['z1',/men1|多发性内分泌|甲旁.{0,10}垂体|垂体.{0,10}甲旁/],['z2',/家族性高胆固醇|家族性高脂|遗传性高血脂/],['z3',/mody|单基因糖尿/],['d8',/胰岛素.{0,8}(上瘾|一辈子|依赖)|二甲双胍|达格列净|恩格列净/],['x5',/禁水|限水试验/],['x3',/24(小时|h).*尿|留尿/],['x4',/地塞米松|小剂量抑制|过夜试验/],['x6',/生物素|biotin/],['a11',/gh抑制|糖抑制|ogtt.*gh|gh.*ogtt|igf1(偏|升)?高/],['a1',/鞋(码|号).{0,4}(大|变)|手脚.{0,3}(变大|增大)|戒指.{0,4}(戴不|紧)/],['e5',/垂体卒中/],['e6',/甲(亢|状腺)危象/],['e4',/肾上腺(皮质)?危象|垂体危象/],['e2',/酮症酸中毒|dka/],['e3',/高渗状态|hhs/],['d5',/妊娠(期)?糖尿病|孕.{0,4}(血糖|糖耐)|产后糖耐/],['x2',/ogtt|糖耐量试验|喝糖水|做糖耐/],['d3',/糖化|hba1c/],['d9',/cgm|动态血糖|血糖仪/],['p1',/(催|泌)乳素(升|偏|过)?高|高(泌|催)乳素/],['p2',/(泌|催)乳素瘤|卡麦角林|溴隐亭/],['p5',/(经蝶|经鼻蝶|垂体瘤?)(手术后|术后|手术回家)/],['t7',/(甲减|甲亢|甲功|甲状腺|tsh).{0,9}(孕|怀孕)|(孕|妊娠).{0,8}(甲|tsh)/],['b1',/高钙|血钙.{0,4}高|甲旁亢|甲状旁腺功能亢进/],['b2',/低钙|甲旁减|血钙.{0,3}低|术后.{0,6}麻/],['r2',/原醛.{0,5}(筛查|怎么查|查前|抽血|准备)/],['r1',/原醛|高血压.{0,5}低钾|低钾.{0,5}高血压/],['r2',/arr|肾素/],['m2',/司美格鲁肽|替尔泊肽|减肥针|减重针/],['r5',/嗜铬|副神经节|ppgl/],['w1',/尿崩|尿多|多尿|烦渴|多饮|喝水多/],['w2',/低钠|血钠低/],['w3',/低钾|高钾|血钾/],['g4',/闭经|不来月经/]];
 const match=special.find(([id,r])=>r.test(t));
 if(match&&!(match[0]==='r1'&&/arr|肾素|筛查|怎么查/.test(t))&&!(match[0]==='x2'&&category==='a'))return {kind:'answer',id:match[0]};
 let anyDirect=arr.flatMap(c=>c.key.split(' ').filter(x=>x&&has(t,norm(x))).map(x=>[c.id,norm(x).length])).sort((a,b)=>b[1]-a[1]);
 if(!category&&anyDirect.length&&anyDirect[0][0].startsWith('a')&&!/igf|生长激素|奥曲肽|兰瑞肽|培维索孟|善宁|生长抑素|gh|肢端/.test(t)&&!['a1','a11'].includes(anyDirect[0][0])){if(!last||/感冒|流感|胃病|肺炎|骨癌|白血病|肝癌|头疼|鼻炎|牙痛|皮疹/.test(t))return unsure();category=previous;anyDirect.length=0}
 if(!category&&anyDirect.length)category=anyDirect[0][0][0];
 if(!category&&previous&&t.length<25&&/那|还有|然后|怎么吃|复查|治疗|手术|怀孕|工作|饮食|运动|吃什么|长期|副作用|多久|能治好|费用|检查|医保|遗传|吃药|打针|指标|并发症|能恢复/.test(t))category=previous;
 if(/^(?:甲状腺|垂体|糖尿病|肾上腺|内分泌|激素|血糖|头痛|失眠|头晕|乏力|心慌|甲功异常|肿瘤|结节|胰岛素|高血压|减肥|肥胖|血脂)$/.test(t)){
 const choices={'甲状腺':['t1','t5','t2','t3'],'糖尿病':['d1','d2','d7','d8'],'血糖':['d1','d3','e1','d9'],'垂体':['p3','p1','a1','p4'],'肾上腺':['r4','r3','r1','r6'],'高血压':['r1','r5','m4'],'结节':['t5','r4'],'心慌':['t2','e1','r5'],'头痛':['e5','r5'],'激素':['x1','r7','p4'],'乏力':['r6','t3','a7'],'减肥':['m1','m2'],'胰岛素':['d8','d2','e1']};
 if(choices[t])return unsure(choices[t])}
 if(category&&category!='a')anyDirect=anyDirect.filter(a=>!a[0].startsWith('a')||['a1','a11'].includes(a[0]));
 if(category=='a'&&/低钠|尿多/.test(t))return {kind:'answer',id:'p5'};
 const ix=intents[category]?.find(a=>new RegExp(a[1]).test(t));
 if(ix&&(!anyDirect.length||category==='a'||category==='p'||anyDirect[0][0][0]==category||anyDirect[0][1]<=2))return {kind:'answer',id:ix[0]};
 if(anyDirect.length){let [id,n]=anyDirect[0];if(['a2','a3','a4','a5','a6','a7','a8','a9','a10'].includes(id)&&category==='a'&&!groups[0][1].split(' ').some(w=>has(t,w))&&!/igf|生长激素|奥曲肽|兰瑞肽|培维索孟|善宁|生长抑素/.test(t)&&previous!='a')return unsure();return {kind:'answer',id}}
 if(category&&previous===category)return unsure(arr.filter(c=>c.id.startsWith(previous)).map(c=>c.id).slice(0,4));
 return unsure()
}
if(typeof module!=='undefined')module.exports={answer,norm,triage};
