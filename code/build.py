"""Generate two independent static apps using Python 3.10+ (standard library)."""
from pathlib import Path
import json,random,hashlib,shutil
P=Path(__file__).resolve().parent
base=P.parent
out=base/'out';out.mkdir(exist_ok=True)
site=base/'site/dist';site.mkdir(exist_ok=True,parents=True)
def read(f):return (P/f).read_text(encoding='utf-8')
def write(f,s):f.write_text(s,encoding='utf-8')
def dump(x):return json.dumps(x,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c').replace('>',r'\u003e')
def lines(f):
 for s in read(f+'.txt').splitlines():
  if s.strip(): yield s.split('|')
public=json.loads(read('evidence.json'))
levels={'掌握':'d1 d2 d3 d4 d6 d8 e2 e3 x2 r1 r2 r3 r5 t1 t2 t3 x1 m4','基本要求':'d5 d7 d9 t4 t5 t8 t9 t6 x3 m5','较高要求':'w1 x5 x4 e6 r6 b3 b4 p1 p2 m3'}
cards=[];mods=[];quick=[];quiz=[];matrix=[]
for title,intro,*x,ev in lines('lessons'):
 assert len(x)==5
 mods.append(dict(title=title,intro=intro,sections=x,ev=ev.split()))
for arr in lines('cards'):
 if arr[0].startswith('@'):m=int(arr[0][1:]);continue
 id,title,key,q,a,nxt,pro,ev=arr
 cards.append(dict(id=id,m=m,title=title,key=key,q=q,a=a,next=nxt,pro=pro,ev=ev.split(),level=next((k for k,lst in levels.items() if id in lst.split()),'')))
by={x['id']:x for x in cards};assert len(by)==len(cards)
for id,h,first,second in lines('depth'):
 by[id].update(depth=[h,first,second])
for id,scene,title,prompt,drug,keys in lines('scenarios'):
 assert id in by and all(key in public for key in keys.split())
 item=by[id]
 quick.append(dict(id=id,scene=scene,title=title,plan=prompt,review=item['pro'],drug=drug,watch=item['next'],ev=keys.split()))
assert len(quick)==len(set(x['id']for x in quick))
rand=random.Random(1215)
for id,q,a,b,c,exp in lines('quiz'):
 assert id in by
 opts=[a,b,c];rand.shuffle(opts)
 quiz.append(dict(id=id,q=q,options=opts,correct=opts.index(a),exp=exp))
for id,s,*v in lines('matrix'):
 assert len(v)==3
 matrix.append(dict(id=id,s=s,content=v,m=by[id]['m']))
for a in cards+mods:
 assert all(t in public for t in a['ev'])
 assert a['ev']
assert len(set(v['url'] for v in public.values()))==len(public)
assert all(x['url'].startswith('https://')for x in public.values())
terms=list(lines('terms'))
print('modules, lessons, scenarios, questions, public references, aliases, training topics:',len(mods),len(cards),len(quick),len(quiz),len(public),len(terms),sum(bool(c['level'])for c in cards))
for patient in [False,True]:
 body={'patient':patient,'ev':public,'names':[m['title']for m in mods],'cards':cards}
 if patient:
  body['cards']=[{k:v for k,v in c.items() if k not in ['pro','level','depth']}for c in cards]
  keep={k for c in cards for k in c['ev']}|set('emer sq ap2 ai thyred dka sglt surg ht hypo lowca hhs dmlow gl dmt2 bp grad educ'.split())
  body['ev']={k:v for k,v in public.items() if k in keep}
 else:body.update(mods=mods,quick=quick,quiz=quiz,terms=terms,matrix=matrix)
 title='内分泌患者问答' if patient else '内分泌速查'
 slug='patient.html' if patient else 'index.html'
 shell="""<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="referrer" content="no-referrer"><meta name="theme-color" content="#ffffff"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; worker-src 'self'; manifest-src 'self'; font-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'">
<title>"""+title+""" · 本地版</title><link rel="icon" href="data:,"><style>"""+read('style.css')+"""</style></head><body><header id="header"></header><main id="app" class="wrap"><noscript>请在允许 JavaScript 的浏览器中打开此文件。问答和检索均在本机完成。</noscript></main><footer id="footer" class="wrap"></footer><dialog id="modal"></dialog><div id="toast" aria-live="polite" class="toast"></div>"""
 js='const DATA='+dump(body)+';\n'+read('engine.js')+'\n'+read('app.js')
 assert '</script' not in js
 if patient:assert not any(x in js for x in ['libfile_','chatgpt.com/library','病历知识库'])
 write(out/(title+'.html'),shell+'<script>'+js+'</script></body></html>')
 if not patient:shell=shell.replace('</head>','<link rel="manifest" href="./manifest.webmanifest"><link rel="apple-touch-icon" href="./icon-192.png"></head>')
 assert 'chatgpt.com/library' not in js and 'libfile_' not in js
 write(site/slug,shell+'<script>'+js+'</script></body></html>')

assets=['index.html','patient.html','manifest.webmanifest','icon-192.png','icon-512.png']
for name in assets[2:]:shutil.copyfile(P/name,site/name)
hashid=hashlib.sha256(read('sw.js').encode()+b''.join((site/f).read_bytes()for f in assets)).hexdigest()[:12]
write(site/'sw.js',read('sw.js').replace('CACHEID',hashid))
print('offline build',hashid)
