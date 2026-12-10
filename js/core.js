/* AXIS · núcleo: datos, almacenamiento, lógica y motor de recomendaciones. Sin dependencias de interfaz. */
(()=>{
/* Almacenamiento independiente por versión (mismo origen file:// compartido entre HTML): personal → sop.data (como siempre), demostración → sop.demo, en blanco → sop.blank */
const S=window.SOP={},KEY=window.AXIS_PERSONAL?'sop.data':window.AXIS_DEMO?'sop.demo2':'sop.blank',VER=1,pad=n=>String(n).padStart(2,'0');
S.uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
S.ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
S.parse=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
S.addD=(s,n)=>{const d=S.parse(s);d.setDate(d.getDate()+n);return S.ymd(d)};
S.wk=s=>S.addD(s,-((S.parse(s).getDay()+6)%7));
S.today=()=>S.ymd(new Date());
S.daysSince=s=>Math.floor((S.parse(S.today())-S.parse(s))/864e5);
S.fmt=m=>{m=Math.round(m);return m<60?m+'m':Math.floor(m/60)+'h'+(m%60?' '+m%60+'m':'')};
S.range=p=>{const t=S.today();if(p==='week'){const w=S.wk(t);return[w,S.addD(w,6)]}
 if(p==='month')return[t.slice(0,7)+'-01',S.ymd(new Date(+t.slice(0,4),+t.slice(5,7),0))];
 if(p==='year')return[t.slice(0,4)+'-01-01',t.slice(0,4)+'-12-31'];return[t,t]};

/* ---------- datos iniciales (ejemplos marcados con sample:true, eliminables) ---------- */
const sp=o=>({id:S.uid(),sample:true,...o});
/* Capas: ESTRUCTURA = este archivo; FÁBRICA = FACTORY y valores por defecto de aquí; PERSONAL = js/personal.js (window.AXIS_PERSONAL, opcional).
   Sin personal.js, AXIS arranca en blanco con toda la funcionalidad y la estética de fábrica. Ver docs/ARQUITECTURA.md */
const P=S.personal=window.AXIS_PERSONAL||{},DM=S.demo=window.AXIS_DEMO||{};
/* Fuente de los datos iniciales: la capa personal manda; si no existe, se usa la de DEMOSTRACIÓN (js/demo.js, todo marcado sample:true); si no, en blanco. */
const SRC=Object.keys(P).length?P:DM,IS_DEMO=SRC===DM&&Object.keys(DM).length>0;
S.tripLabel=SRC.tripLabel||'Viaje';S.hide=IS_DEMO?(DM.hide||[]):[];S.prof=IS_DEMO?DM:{}; /* perfil de la versión de demostración (navegación, bloqueos, textos); vacío en la personal */
const FACTORY={statuses:()=>[{id:'x',name:'Realizado',s:'X',color:'#1f9d6b',v:1},{id:'f',name:'Falta',s:'F',color:'#d64545',v:0},{id:'fl',name:'Falta leve',s:'f',color:'#e0a32e',v:0.5},{id:'nf',name:'NF (por definir)',s:'NF',color:'#8a94a0',v:null}],
 settings:()=>({rd:{u:1,a:7,m:30,n:45}})};
function seed(withPersonal=true){
 const Q=withPersonal?SRC:{};
 const habits=(Q.habitGroups||[]).flatMap(([cat,l])=>l.map(([name,target,prio,lk,dur])=>sp({name,cat,target,prio:prio||'n',link:lk?{kind:lk[0],min:lk[1]}:null,archived:false,...(dur?{dur}:{})})));
 const g=(name,imp,src,target,o)=>sp({name,cat:'',imp,src,target,period:'week',unit:'h',progress:0,status:'activo',...o});
 return{v:VER,habits,
  statuses:[...FACTORY.statuses(),...(Q.extraStatuses||[])],
  logs:{},snaps:{},sessions:[],ideas:[],timer:null,
  subjects:(Q.subjects||[]).map(name=>sp({name,archived:false})),
  goals:(Q.goals||[]).map(([name,imp,src,target])=>g(name,imp,src.replace(/^h:@(.+)$/,(m,n)=>'h:'+(habits.find(h=>h.name===n)||{}).id),target)),
  settings:{...FACTORY.settings(),...(Q.settings||{})},
  ...(Q.extras?{demo:IS_DEMO,...Q.extras({sp,uid:S.uid,today:S.today(),addD:S.addD,wk:S.wk,habits})}:{})};
}

/* ---------- almacenamiento versionado ---------- */
const MIG={}; /* MIG[1]=d=>{...} migrará de v1 a v2 sin perder datos */
const migrate=d=>{while(d.v<VER){MIG[d.v]&&MIG[d.v](d);d.v++}return d};
function load(){const raw=localStorage.getItem(KEY);if(raw){try{const r=JSON.parse(raw);if(r&&r.v){if(!r.studio&&!localStorage.getItem(KEY+'.pre-studio'))try{localStorage.setItem(KEY+'.pre-studio',raw)}catch(e){}return migrate(r)}}catch(e){localStorage.setItem(KEY+'.corrupt',raw)}}return seed()}
S.d=load();
S.defaults=()=>{for(const[k,v]of Object.entries({lists:{},debts:[],trip:[],hist:{pk:[]},migrations:[],moves:[],blocks:[],labels:[],unirem:[],plan:{},planRec:[],pnotes:[],ahorros:[],settings:{},studio:{}}))S.d[k]=S.d[k]||v;S.d.timer=null};
S.defaults();
S.money=s=>{if(typeof s==='number')return isFinite(s)?Math.round(s*100)/100:null;s=String(s).trim().replace(/[\s€]/g,'');if(!s)return null;if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');const n=Number(s);return isFinite(n)?Math.round(n*100)/100:null};
S.save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S.d))}catch(e){alert('No se pudo guardar: '+e.message)}};
const KEYRE=SRC.keysPattern?new RegExp(SRC.keysPattern,'i'):/(?!)/;
const keysFix=S.keysFix=d=>{const pick=d.habits.filter(h=>!h.archived&&KEYRE.test(h.name.trim()));if(!pick.length)return;
 pick.forEach(h=>{h.cat='Keys';h.box='keys';h.color='#FFFF00'});
 const rest=d.habits.filter(h=>!pick.includes(h)),bx=x=>x.box||x.cat;let idx=rest.findIndex(h=>!h.archived&&/f[ií]sico|deporte/i.test(h.cat));
 if(idx<0){const k=rest.findIndex(h=>!h.archived);if(k<0)idx=0;else{let e=k;while(rest[e+1]&&bx(rest[e+1])===bx(rest[k]))e++;idx=e+1}}
 d.habits=[...rest.slice(0,idx),...pick,...rest.slice(idx)]};
const PATCH={
 'axis-keys-1':()=>{},
 'axis-keys-2':keysFix,
 'axis-moves-1':d=>{d.moves=d.moves||[];for(const p of d.debts)if(p.o0===undefined){p.o0=Number(p.owes)||0;p.i0=Number(p.iowe)||0}},
 'axis-money-1':d=>{for(const[k,fs]of[['debts',['owes','iowe']],['trip',['amt']],['ahorros',['amt']]])for(const x of d[k])for(const f of fs)x[f]=S.money(x[f])??0},
 'axis-blocks-1':d=>{d.blocks=[];S.ensureBlocks()},
 'axis-labels-1':d=>S.labelsFix(d),
 'axis-colors-1':d=>S.colorsFix(d),
 'axis-cols-1':d=>{const h=d.settings.hab;if(h&&h.cols&&h.cols.length===11){const o=h.cols;h.cols=[...o.slice(0,9),o[10],null,null,o[9]]}},
 'axis-cols-2':d=>{const h=d.settings.hab;if(h&&h.cols&&h.cols.length===13)h.cols.splice(10,1)}};
S.import=txt=>{const r=JSON.parse(txt);if(!r.v||!r.habits||!r.statuses)throw new Error('Archivo no válido');S.d=migrate(r);S.norm()};
S.reset=()=>{S.d=seed();S.norm()};
S.resetClean=()=>{S.d=seed(false);S.norm()}; /* mecanismo interno (sin botón): AXIS en blanco con fábrica completa */
S.save();

/* ---------- colores (identidad visual) ---------- */
const CC=SRC.catColors||{},PAL=['#facc15','#a78bfa','#60a5fa','#34d399','#f472b6','#fdba74'];
S.catColor=c=>CC[c]||PAL[[...String(c)].reduce((n,x)=>n+x.charCodeAt(0),0)%PAL.length];
S.habitColor=h=>h.color||S.catColor(h.cat);
S.ink=c=>{const n=parseInt(c.slice(1),16);return((n>>16)*299+(n>>8&255)*587+(n&255)*114)/1000>125?'#0b1220':'#fff'};

/* ---------- apariencia (AXIS Studio): separada de los datos funcionales ---------- */
const DEFAULT_COLORS=[[/^rutina general$/,'#94A3B8'],[/^keys?$/,'#FACC15'],[/^(fisico( y deporte)?|deporte( y fisico)?)$/,'#45D779'],[/^poker$/,'#E53935'],[/^(conocimiento|knowledge)$/,'#38BDF8'],[/^desarrollo personal$/,'#A78BFA'],[/^(final|fin) del dia$/,'#D4C3A3']];
const BY_ID={xb0:'#94A3B8',keys:'#FACC15'};
S.defaultColor=b=>{const n=String(b.name||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();return DEFAULT_COLORS.find(([r])=>r.test(n))?.[1]||BY_ID[b.id]||null};
S.ensureStudio=()=>{const d=S.d,a=d.studio=d.studio&&typeof d.studio==='object'?d.studio:{};a.v=a.v||1;
 a.base=a.base||{};a.global=a.global||{};a.global.cat=a.global.cat||{};a.global.hab=a.global.hab||{};a.cats=a.cats||{};a.habits=a.habits||{};a.table=a.table||{};
 for(const b of d.blocks||[])if(!(b.id in a.base))a.base[b.id]=S.defaultColor(b)};

/* ---------- bloques y etiquetas ---------- */
S.ensureBlocks=()=>{const d=S.d;d.blocks=d.blocks||[];for(const h of d.habits){const k=h.box||h.cat||'b0';if(h.box!==k)h.box=k;if(!d.blocks.some(b=>b.id===k))d.blocks.push({id:k,name:h.cat||'',color:S.habitColor(h)})}if(d===S.d&&d.studio)S.ensureStudio()};
S.label=(n,d=S.d)=>{d.labels=d.labels||[];let l=d.labels.find(x=>x.name.toLowerCase()===n.toLowerCase());if(!l){const k=/key/i.test(n),a=/^alta/i.test(n);l={id:'lb-'+S.uid(),name:n,bg:k?'#ffff00':a?'#ff0000':'#ffd966',fg:a?'#ffffff':'#111111'};d.labels.push(l)}return l.id};
S.labelsFix=d=>{for(const h of d.habits)if(!h.labels){const n=(h.plabel||'').trim()||(h.prio==='k'?'KEY':h.prio==='a'?'Alta':'');h.labels=n?[S.label(n,d)]:[]}};
S.colorsFix=d=>{const nz=s=>(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');for(const b of d.blocks||[]){const n=nz(b.name);let k=null;if(n==='poker')k='#FF00FF';else if(n==='rutina general'||b.id==='xb0')k='#9295F5';if(k){b.color=k;for(const h of d.habits)if(h.box===b.id)h.color=k}}};

/* ---------- hábitos ---------- */
S.habits=()=>S.d.habits.filter(h=>!h.archived);
S.log=(h,d)=>S.d.logs[d]?.[h];
S.setLog=(h,d,s)=>{const L=S.d.logs;if(!s){if(L[d]){delete L[d][h];if(!Object.keys(L[d]).length)delete L[d]}}else(L[d]=L[d]||{})[h]=s};
S.val=id=>S.d.statuses.find(s=>s.id===id)?.v??null;
S.ensureWeek=w=>{if(w>S.wk(S.today())||S.d.snaps[w])return;S.d.snaps[w]=Object.fromEntries(S.d.habits.map(h=>[h.id,h.target]));S.save()};
S.target=(h,w)=>S.d.snaps[w]?.[h.id]??h.target;
S.weekCount=(h,w)=>{let n=0;for(let i=0;i<7;i++)n+=S.val(S.log(h.id,S.addD(w,i)))===1?1:0;return n};
S.hm=m=>pad(Math.floor(m/60))+':'+pad(m%60);
S.applyLinks=date=>{for(const h of S.habits())if(h.link&&!S.log(h.id,date)&&S.mins(h.link.kind,date,date)>=h.link.min)S.setLog(h.id,date,'x')};

/* ---------- tiempo ---------- */
S.mins=(kind,a,b,ref)=>S.d.sessions.filter(s=>s.date>=a&&s.date<=b&&(kind==='poker'?(s.kind!=='uni'&&!String(s.kind).startsWith('a:')):s.kind===kind)&&(!ref||s.ref===ref)).reduce((n,s)=>n+s.min,0);
S.addSession=(kind,ref,date,min,src)=>{S.d.sessions.push({id:S.uid(),kind,ref:ref||null,date,min,src});S.applyLinks(date);S.save()};

S.setCell=(kind,ref,date,min)=>{S.d.sessions=S.d.sessions.filter(s=>!(s.kind===kind&&(s.ref||null)===(ref||null)&&s.date===date));if(min>0)S.d.sessions.push({id:S.uid(),kind,ref:ref||null,date,min,src:'tabla'});S.save()};
/* Fusión idempotente de una migración (no borra datos del usuario) */
S.merge=m=>{const d=S.d;if(m.atlasMigration!==1)throw new Error('Archivo de migración no válido');if(d.migrations.includes(m.id))throw new Error('Esta migración ya está aplicada');
 for(const s of m.statuses||[]){const o=d.statuses.find(x=>x.id===s.id);o?Object.assign(o,s):d.statuses.push({...s})}
 const used=new Set(Object.values(d.logs).flatMap(o=>Object.keys(o))),map={};
 const sb=new Set(d.habits.filter(h=>h.sample).map(h=>h.box||h.cat));
 d.habits=d.habits.filter(h=>{if(!h.sample)return true;if((m.remap||{})[h.name])map[h.id]=(m.remap||{})[h.name];if(used.has(h.id)){h.archived=true;return true}return false});
 for(const g of d.goals)if(g.src.startsWith('h:')&&map[g.src.slice(2)])g.src='h:'+map[g.src.slice(2)];
 let n={h:0,l:0,s:0,i:0};
 for(const h of m.habits||[])if(!d.habits.some(x=>x.id===h.id)){d.habits.push(h);n.h++}
 for(const[dt,o]of Object.entries(m.logs||{}))for(const[h,s]of Object.entries(o))if(!S.log(h,dt)){S.setLog(h,dt,s);n.l++}
 const sid={};for(const s of (m.sessions||[]).filter(x=>x.subject)){const k=s.subject.toLowerCase();sid[k]=sid[k]||d.subjects.find(x=>x.name.toLowerCase()===k)?.id;if(!sid[k]){sid[k]='x-sb-'+d.subjects.length;d.subjects.push({id:sid[k],name:s.subject,archived:false})}}
 for(const s of m.sessions||[])if(!d.sessions.some(x=>x.id===s.id)){d.sessions.push({id:s.id,kind:s.kind,ref:s.subject?sid[s.subject.toLowerCase()]:null,date:s.date,min:s.min,src:'excel'});n.s++}
 for(const p of m.hist?.pk||[])if(!d.hist.pk.some(x=>x.m===p.m))d.hist.pk.push(p);
 const nz=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 for(const[k,l]of Object.entries(m.lists||{})){d.lists[k]=d.lists[k]||[];for(const x of l){const y=d.lists[k].find(z=>z.id===x.id)||d.lists[k].find(z=>nz(z.text)===nz(x.text));if(y){for(const f of['color','link'])if(!y[f]&&x[f])y[f]=x[f];if(!y.st&&x.st)y.st=x.st}else{d.lists[k].push(x);n.i++}}}
 for(const x of m.ideas||[])if(!d.ideas.some(y=>y.id===x.id)){d.ideas.push({...x,ur:'n',imp:'n',due:'',st:'open',created:m.date});n.i++}
 for(const[k,l]of[['debts',(m.debts||[]).map(x=>({...x,o0:x.owes,i0:x.iowe}))],['trip',m.trip||[]]])for(const x of l)if(!d[k].some(y=>y.id===x.id))d[k].push(x);
 if((m.habits||[]).length){S.labelsFix(d);S.keysFix(d);S.ensureBlocks();S.colorsFix(d);d.blocks=d.blocks.filter(b=>!sb.has(b.id)||d.habits.some(h=>h.box===b.id))}d.migrations.push(m.id);S.save();return n};

S.cents=v=>Math.round((Number(v)||0)*100);
S.dbal=(p,mv=S.d.moves)=>{let o=S.cents(p.o0??p.owes),i=S.cents(p.i0??p.iowe);for(const m of mv)if(m.pid===p.id){const x=S.cents(m.amt)*(m.dir==='inc'?1:-1);if(m.part==='owes')o+=x;else i+=x}return{o,i}};
S.dnet=()=>S.d.debts.reduce((n,p)=>{const b=S.dbal(p);return n+b.o-b.i},0);

/* ---------- objetivos ---------- */
S.goalProg=g=>{const[a,b]=S.range(g.period);if(g.src==='manual')return+g.progress||0;if(g.src.startsWith('a:'))return S.mins(g.src,a,b)/60; /* a:<área> = horas registradas en el espacio de trabajo de esa área */
 if(g.src.startsWith('h:')){const h=S.d.habits.find(x=>x.id===g.src.slice(2));if(!h)return 0;let n=0;for(let d=a;d<=b;d=S.addD(d,1))n+=S.val(S.log(h.id,d))===1?1:0;return n}
 return S.mins(g.src,a,b)/60};
S.gunit=g=>g.src==='manual'?(g.unit||'ud'):g.src.startsWith('h:')?'veces':'h';

/* ---------- ideas ---------- */
S.stale=()=>S.d.ideas.filter(i=>i.st==='open'&&(!i.snooze||i.snooze<=S.today())&&S.daysSince(i.rev||i.created)>=S.d.settings.rd[i.ur]);

/* ---------- motor de recomendaciones (reglas simples, sin IA) ---------- */
S.NAMES={uni:'Estudiar',play:'Jugar póker',study:'Estudiar póker'};
S.CATS={uni:'#ff6b6b',poker:'#22d3ee',deporte:'#4ade80',desarrollo:'#c084fc',urgente:'#fbbf24',otro:'#60a5fa'};
const hcat=h=>{const s=(h.cat+' '+h.name).toLowerCase();return/poker|póker/.test(s)?'poker':/físico|fisico|deporte|gym|gimnasio|cardio|flexib/.test(s)?'deporte':/knowledge|univ|inglés|ingles/.test(s)?'uni':/ocio|desarrollo|proyect/.test(s)?'desarrollo':'otro'};
S.suggest=(avail,opt)=>{
 const t=S.today(),[w,we]=S.range('week'),out=[],W={n:1,a:2,k:3},used=new Set();
 const left=p=>Math.max(1,(S.parse(S.range(p)[1])-S.parse(t))/864e5+1);
 const subj=()=>S.d.subjects.filter(s=>!s.archived).map(s=>[s,S.mins('uni',w,we,s.id)]).sort((a,b)=>a[1]-b[1])[0]?.[0];
 /* src = origen (goal·habit·idea); dur = duración REGISTRADA en minutos (null si no existe: nunca se inventa) */
 const timer=(kind,why,score,dur,pg,x)=>{let ref,title=S.NAMES[kind];if(kind==='uni'){const s=subj();if(!s)return;ref=s.id;title+=' '+s.name}
  used.add(kind);out.push({title,why,pg,cat:kind==='uni'?'uni':'poker',min:Math.max(5,Math.min(avail,dur)),score,act:{t:'timer',kind,ref,label:title},...x})};
 const goals=()=>{for(const g of S.d.goals){if(g.status!=='activo'||g.src==='manual'||g.src.startsWith('h:')||g.src.startsWith('a:'))continue;
  const p=S.goalProg(g),rem=g.target-p;if(rem<=0)continue;
  let k=g.src;if(k==='poker')k=S.mins('play',w,we)<=S.mins('study',w,we)?'play':'study';
  if(opt&&opt.habitsFirst&&used.has(k))continue;
  timer(k,`Te faltan ${rem.toFixed(1)} h de «${g.name}» (${g.period==='week'?'esta semana':'este mes'}).`,W[g.imp]*(1+rem/left(g.period)),Math.ceil(rem*60),p/g.target,{src:'goal',dur:null})}};
 const habs=()=>{for(const h of S.habits()){const tg=S.target(h,w),n=S.weekCount(h,w),rem=tg-n;if(tg<=0||rem<=0||S.log(h.id,t))continue;
  const sc=W[h.prio]*(rem/left('week')),why=`Te faltan ${rem} de ${tg} esta semana.`,x={src:'habit',prio:h.prio||'n'};
  if(h.link){if(!used.has(h.link.kind))timer(h.link.kind,why,sc,30,n/tg,{...x,dur:h.link.min||null})}
  else out.push({title:h.name,why,pg:n/tg,cat:hcat(h),min:5,score:sc,act:{t:'habit',id:h.id},...x,dur:h.dur||null})}};
 if(opt&&opt.habitsFirst){habs();goals()}else{goals();habs()}
 for(const i of S.d.ideas){if(i.st!=='open')continue;const due=i.due&&i.due<=S.addD(t,2);
  if(i.ur==='u'||i.ur==='a'||due)out.push({title:i.text,why:due?'Fecha límite próxima.':i.ur==='u'?'Marcada como urgente.':'Prioridad alta esta semana.',cat:'urgente',min:10,score:(i.ur==='u'?3:2)+(due?1:0),act:{t:'idea',id:i.id},src:'idea',dur:i.dur||null})}
 return out.sort((a,b)=>b.score-a.score);
};
/* ¿Qué hago ahora?: 1 Habit Tracker KEY (urgente) · 2 Alta (prioritaria) · 3 resto · 4 objetivos semanales de CORE 4 · (5 ideas urgentes, como antes).
   El tiempo disponible solo filtra por duraciones registradas; la duración elegida nunca se asigna a una actividad. */
S.recommend=avail=>{const tier=x=>x.src==='habit'?({k:1,a:2}[x.prio]||3):x.src==='goal'?4:5;
 return S.suggest(avail,{habitsFirst:true}).filter(x=>x.dur==null||x.dur<=avail).map(x=>({...x,tier:tier(x),min:x.dur})).sort((a,b)=>a.tier-b.tier||b.score-a.score)};
S.norm=()=>{S.defaults();for(const[k,f]of Object.entries(PATCH))if(!S.d.migrations.includes(k)){f(S.d);S.d.migrations.push(k)}S.ensureStudio();S.save()};
S.norm();
})();
