/* AXIS Reminders · tres capas separadas para poder ampliar a notificaciones externas en el futuro:
   1) ALMACENAMIENTO  (R.add / update / remove / complete / reopen / snooze / history · datos en SOP.d.reminders)
   2) PROGRAMACIÓN    (R.tick: decide qué avisos tocan, evita duplicados y los entrega a los canales)
   3) CANALES         (R.channels.internal: tarjetas dentro de AXIS · R.channels.external: DESACTIVADO, sin permisos ni simulación)
   Fase actual: solo avisos internos mientras AXIS está abierto. No se solicita ningún permiso del navegador ni del sistema.
   Datos: SOP.d.reminders = {v:2, items:[], log:[], imported:{unirem:[], urgente:[]}, view, sound}
   Recordatorio: {id,title,notes(descripción e instrucciones, con saltos de línea),links:[{url}],area:'general'|'uni'|'a:<id de área CORE 4>',
                  due:'YYYY-MM-DD'|'',time:'HH:MM'|'',alerts:[minutos previos; el aviso a la hora límite es siempre implícito],
                  repeat:{unit:none|day|week|month|year|wdays,every,days:[0-6],anchor:día del mes},urgent,mem:id de anotación de Memoria externa,
                  done,doneAt,created,
                  fired:{minutos:ISO}  → avisos EMITIDOS de esta ocurrencia,
                  pend:{t,m,kind}|null → aviso emitido y aún NO ATENDIDO (se recupera al reabrir AXIS),
                  snoozeAt,hist:[]} 
   Estados: emitido (fired) · atendido (pend=null: cerrado, pospuesto o «Ir a completar») · completado (done / siguiente ocurrencia). */
(()=>{
const S=window.SOP,R=window.AXISReminders={},MIN=6e4,pad=n=>String(n).padStart(2,'0');
R.PRESETS=[[10080,'1 semana antes'],[4320,'3 días antes'],[1440,'1 día antes'],[180,'3 horas antes'],[120,'2 horas antes'],[60,'1 hora antes'],[30,'30 minutos antes'],[15,'15 minutos antes']];
R.SNOOZE=[[5,'5 minutos'],[10,'10 minutos'],[15,'15 minutos'],[30,'30 minutos'],[60,'1 hora'],['tom','Mañana (09:00)'],['custom','Fecha y hora personalizada…']];
R.REPEAT=[['none','No'],['day','Cada día'],['week','Cada semana'],['month','Cada mes'],['year','Cada año'],['wdays','Días concretos']];
R.label=m=>{if(m===0)return'A la hora límite';for(const[n,a,b]of[[10080,'semana','semanas'],[1440,'día','días'],[60,'hora','horas'],[1,'minuto','minutos']])if(m%n===0){const k=m/n;return k+' '+(k===1?a:b)}return m+' minutos'};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ================= 1 · ALMACENAMIENTO ================= */
const root=R.ensure=()=>{const d=S.d;let r=d.reminders;if(!r||typeof r!=='object'||Array.isArray(r))r=d.reminders={};const old=r.v!==2;r.items=Array.isArray(r.items)?r.items:[];r.log=Array.isArray(r.log)?r.log:[];if(old)migrate(r);r.v=2;
 const im=r.imported=r.imported&&typeof r.imported==='object'?r.imported:{};im.unirem=Array.isArray(im.unirem)?im.unirem:[];im.urgente=Array.isArray(im.urgente)?im.urgente:[];return r};
R.items=()=>root().items;
/* densidad de las tarjetas (2 · 3 · 4 por fila): se guarda con los recordatorios y se recupera al abrir AXIS */
R.view=()=>{const v=root().view;return[2,3,4].includes(v)?v:3};
R.setView=v=>{if(![2,3,4].includes(v))return false;root().view=v;S.save();return true};
R.get=id=>root().items.find(x=>x.id===id);
const iso=d=>d.toISOString(),emit=()=>document.dispatchEvent(new CustomEvent('axis:reminders'));
const save=()=>S.save();
const okDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')&&!isNaN(S.parse(s)),okTime=s=>/^([01]\d|2[0-3]):[0-5]\d$/.test(s||'');
const cleanAlerts=a=>[...new Set((a||[]).map(Number).filter(n=>Number.isInteger(n)&&n>=1&&n<=525600))].sort((x,y)=>y-x);
const cleanRepeat=(r,due)=>{let u=r&&R.REPEAT.some(x=>x[0]===r.unit)?r.unit:'none';const e=Math.max(1,Math.min(99,Math.round(+r?.every)||1));
 const days=[...new Set((Array.isArray(r?.days)?r.days:[]).map(Number).filter(n=>Number.isInteger(n)&&n>=0&&n<=6))].sort((a,b)=>a-b);if(u==='wdays'&&!days.length)u='none';
 const o={unit:u,every:u==='wdays'?1:e};if(u==='wdays')o.days=days;
 /* día ancla: el día del mes original, para que un mes corto (29, 30, 31) no desplace la serie para siempre */
 if(u==='month'||u==='year'){const a=Math.round(+r?.anchor);o.anchor=due?+due.slice(8,10):(a>=1&&a<=31?a:undefined);if(!o.anchor)delete o.anchor}return o};
/* enlaces: solo http(s); se guardan como texto y siempre se escapan al mostrarlos (nunca se interpreta HTML) */
R.safeUrl=u=>{u=String(u||'').trim().slice(0,2000);if(!u)return'';if(!/^[a-z][a-z0-9+.-]*:/i.test(u)&&/^[\w-]+(\.[\w-]+)+(\/|$|\?|#)/.test(u))u='https://'+u;
 try{const x=new URL(u);return/^https?:$/.test(x.protocol)?x.href:''}catch(e){return''}};
R.linksOf=it=>{const a=Array.isArray(it.links)?it.links.map(l=>R.safeUrl(l&&l.url)).filter(Boolean):[];if(!a.length&&it.link){const u=R.safeUrl(it.link);if(u)a.push(u)}return[...new Set(a)].slice(0,10).map(url=>({url}))};
const cleanLinks=a=>[...new Set((Array.isArray(a)?a:[]).map(l=>R.safeUrl(typeof l==='string'?l:l&&l.url)).filter(Boolean))].slice(0,10).map(url=>({url}));
const norm=(d,old)=>{const o={title:String(d.title??old?.title??'').trim().slice(0,200),notes:String(d.notes??old?.notes??'').replace(/\r\n?/g,'\n').slice(0,5000),links:cleanLinks(d.links??(old?R.linksOf(old):[])),area:/^(uni|a:[\w-]+)$/.test(d.area??old?.area)?(d.area??old.area):'general',
 due:okDate(d.due??old?.due)?(d.due??old.due):'',time:okTime(d.time??old?.time)?(d.time??old.time):'',alerts:cleanAlerts(d.alerts??old?.alerts??[]),repeat:{unit:'none',every:1},urgent:!!(d.urgent??old?.urgent)};
 o.repeat=cleanRepeat(d.repeat??old?.repeat,o.due);if(d.mem!==undefined||old?.mem)o.mem=String(d.mem??old?.mem??'')||undefined;if(!o.mem)delete o.mem;
 if(!o.due){o.time='';o.alerts=[];o.repeat={unit:'none',every:1}}return o};
/* la hora límite vacía significa «fin del día» (23:59) */
R.dueAt=it=>{if(!it.due)return null;const[y,m,d]=it.due.split('-').map(Number),[h,mi]=(it.time||'23:59').split(':').map(Number);return new Date(y,m-1,d,h,mi)};
const stamp=it=>it.due+'T'+(it.time||'');
/* marca como ya vencidos (sin avisar) los avisos cuyo momento ya pasó al crear o editar: evita ráfagas */
const allM=it=>[...it.alerts,0];
const arm=(it,now=new Date())=>{const st=stamp(it);if(it.firedFor!==st){it.fired={};it.firedFor=st;it.pend=null}const due=R.dueAt(it);if(!due)return;
 for(const m of allM(it))if(due-m*MIN<=now&&!(m in it.fired))it.fired[m]=iso(now)};
/* migración a v2 (una sola vez, sin cambiar fechas ni generar ráfagas): quita el «0» de los avisos (ahora implícito), pasa el enlace antiguo a links,
   y da por emitidos y atendidos todos los avisos cuyo momento ya pasó. Los avisos futuros se conservan. */
const migrate=r=>{const now=new Date();for(const it of r.items){if(!it||typeof it!=='object')continue;it.alerts=cleanAlerts(it.alerts||[]);it.repeat=it.repeat&&typeof it.repeat==='object'?it.repeat:{unit:'none',every:1};
  if(!Array.isArray(it.links)){it.links=it.link?cleanLinks([it.link]):[]}it.pend=null;it.fired=it.fired&&typeof it.fired==='object'?it.fired:{};
  if(!it.done&&it.due){if(it.repeat.unit==='month'||it.repeat.unit==='year')it.repeat.anchor=it.repeat.anchor||+it.due.slice(8,10);arm(it,now)}}};
R.add=data=>{const o=norm(data);if(!o.title)throw new Error('Escribe la tarea');const it={id:'rm-'+S.uid(),...o,done:false,doneAt:null,created:iso(new Date()),fired:{},firedFor:'',pend:null,snoozeAt:null,hist:[{t:iso(new Date()),ev:'creado'}]};
 arm(it);root().items.push(it);save();emit();return it};
R.update=(id,data)=>{const it=R.get(id);if(!it)return null;const o=norm(data,it),moved=o.due!==it.due||o.time!==it.time;if(!o.title)throw new Error('Escribe la tarea');
 Object.assign(it,o);if(!o.mem)delete it.mem;if(moved){it.fired={};it.firedFor='';it.snoozeAt=null;it.pend=null;C.dismiss(id)}arm(it);(it.hist=it.hist||[]).push({t:iso(new Date()),ev:'editado'});save();emit();return it};
R.remove=id=>{const r=root(),n=r.items.length;const gone=r.items.find(x=>x.id===id);r.items=r.items.filter(x=>x.id!==id);if(r.items.length===n)return false;C.dismiss(id);document.dispatchEvent(new CustomEvent('axis:rgone',{detail:{id,mem:gone&&gone.mem}}));save();emit();return true};
const addMonths=(d,n,day)=>{const x=new Date(d.getFullYear(),d.getMonth()+n,1,d.getHours(),d.getMinutes());x.setDate(Math.min(day||d.getDate(),new Date(x.getFullYear(),x.getMonth()+1,0).getDate()));return x};
/* siguiente ocurrencia a partir de la fecha d. Mensual y anual usan siempre el día ancla original (29, 30 o 31 no se desplazan para siempre) */
const nextOcc=R.nextOcc=(d,rp)=>{const e=rp.every||1;if(rp.unit==='day'){const x=new Date(d);x.setDate(x.getDate()+e);return x}if(rp.unit==='week'){const x=new Date(d);x.setDate(x.getDate()+7*e);return x}
 if(rp.unit==='wdays'){const ds=rp.days&&rp.days.length?rp.days:[d.getDay()];for(let i=1;i<=7;i++){const x=new Date(d);x.setDate(x.getDate()+i);if(ds.includes(x.getDay()))return x}}
 if(rp.unit==='month')return addMonths(d,e,rp.anchor);return addMonths(d,12*e,rp.anchor)};
/* completar cancela todos los avisos pendientes; si es recurrente, pasa a la siguiente ocurrencia */
R.complete=id=>{const it=R.get(id);if(!it||it.done)return null;const now=new Date(),r=root();it.pend=null;C.dismiss(id);
 if(it.due&&it.repeat.unit!=='none'){r.log.push({id:'rl-'+S.uid(),rid:it.id,title:it.title,area:it.area,due:it.due,time:it.time,doneAt:iso(now)});if(r.log.length>500)r.log.shift();
  let n=nextOcc(R.dueAt(it),it.repeat),g=0;while(n<=now&&g++<5000)n=nextOcc(n,it.repeat);
  it.due=S.ymd(n);it.fired={};it.firedFor='';it.snoozeAt=null;arm(it);(it.hist=it.hist||[]).push({t:iso(now),ev:'completado (repetido)'});save();emit();return{next:it.due}}
 it.done=true;it.doneAt=iso(now);it.snoozeAt=null;(it.hist=it.hist||[]).push({t:iso(now),ev:'completado'});save();emit();return{next:null}};
R.reopen=id=>{const it=R.get(id);if(!it||!it.done)return false;it.done=false;it.doneAt=null;it.fired={};it.firedFor='';it.pend=null;arm(it);(it.hist=it.hist||[]).push({t:iso(new Date()),ev:'reabierto'});save();emit();return true};
/* atender = cerrar el aviso emitido (no completa el recordatorio ni cambia su fecha) */
R.attend=id=>{const it=R.get(id);if(!it)return false;if(it.pend){it.pend=null;it.ack=iso(new Date());save()}C.dismiss(id);emit();return true};
R.attendAll=()=>{let n=0;for(const it of root().items)if(it.pend){it.pend=null;it.ack=iso(new Date());n++}if(n)save();C.internal.render();emit();return n};
/* posponer = volver a avisar en otro momento (no cambia la fecha límite); se guarda en snoozeAt y sobrevive a recargar */
R.snoozeUntil=(id,at,label)=>{const it=R.get(id);if(!it||it.done)return false;at=at instanceof Date?at:new Date(at);if(isNaN(at)||at<=new Date())return false;
 it.snoozeAt=iso(at);it.pend=null;(it.hist=it.hist||[]).push({t:iso(new Date()),ev:'pospuesto '+(label||'hasta '+at.toLocaleString('es-ES'))});C.dismiss(id);save();emit();return true};
R.snooze=(id,min)=>R.snoozeUntil(id,new Date(Date.now()+Math.max(1,min)*MIN),min+' min');
R.snoozeTomorrow=id=>{const d=new Date();d.setDate(d.getDate()+1);d.setHours(9,0,0,0);return R.snoozeUntil(id,d,'hasta mañana 09:00')};
R.removeLog=id=>{const r=root(),n=r.log.length;r.log=r.log.filter(x=>x.id!==id);save();emit();return r.log.length<n};
R.history=()=>{const r=root();return[...r.items.filter(x=>x.done).map(x=>({kind:'item',id:x.id,title:x.title,area:x.area,due:x.due,time:x.time,doneAt:x.doneAt})),...r.log.map(x=>({kind:'log',...x}))].sort((a,b)=>String(b.doneAt).localeCompare(String(a.doneAt)))};
R.pending=()=>root().items.filter(x=>!x.done);

/* Incorpora los recordatorios anteriores (Universidad y «Recordatorio urgente») una sola vez cada uno; no duplica ni borra los originales */
R.sync=()=>{const r=root(),d=S.d,im=r.imported;let n=0;
 for(const x of d.unirem||[])if(x&&x.id&&!im.unirem.includes(x.id)){im.unirem.push(x.id);const o=norm({title:x.text||'(sin texto)',area:'uni',due:x.date,alerts:[]});
  r.items.push({id:'rm-u-'+x.id,...o,done:false,doneAt:null,created:iso(new Date()),fired:{},firedFor:'',snoozeAt:null,hist:[{t:iso(new Date()),ev:'importado de Universidad'}],legacy:'unirem:'+x.id});n++}
 for(const x of(d.lists||{}).urgente||[])if(x&&x.id&&!im.urgente.includes(x.id)){im.urgente.push(x.id);const dn=x.st==='Hecho',o=norm({title:x.text||'(sin texto)',notes:x.note||'',area:'general'});
  r.items.push({id:'rm-g-'+x.id,...o,done:dn,doneAt:dn?iso(new Date()):null,created:iso(new Date()),fired:{},firedFor:'',snoozeAt:null,hist:[{t:iso(new Date()),ev:'importado de Recordatorio urgente'}],legacy:'urgente:'+x.id,sec:x.sec||'',link:x.link||'',color:x.color||''});n++}
 if(n)save();return n};

/* ================= tiempo restante ================= */
const fmtMs=ms=>{ms=Math.abs(ms);const m=Math.floor(ms/MIN),h=Math.floor(m/60),d=Math.floor(h/24);if(m<1)return'menos de 1 min';if(m<60)return m+' min';if(h<24)return h+' h'+(m%60?' '+m%60+' min':'');return d+' d'+(h%24?' '+h%24+' h':'')};
/* devuelve {text,u}: u = nivel de urgencia (ovr vencido · u1 < 1 h · u2 < 24 h · u3 < 3 días · u4 resto) */
R.left=(due,time,now=new Date())=>{if(!due)return{text:'Sin fecha límite',u:'none',ms:null};const t=R.dueAt({due,time}),ms=t-now;
 const u=ms<0?'ovr':ms<60*MIN?'u1':ms<1440*MIN?'u2':ms<4320*MIN?'u3':'u4';return{text:ms<0?'vencido hace '+fmtMs(ms):ms<MIN?'ahora':'en '+fmtMs(ms),u,ms}};
/* cuenta atrás larga para las tarjetas: «En 5 días y 23 horas» */
R.leftLong=(due,time,now=new Date())=>{const l=R.left(due,time,now);if(!due)return l;const ms=Math.abs(l.ms),m=Math.floor(ms/MIN),h=Math.floor(m/60),d=Math.floor(h/24),pl=(n,a,b)=>n+' '+(n===1?a:b);
 let t;if(m<1)t='ahora';else if(d>=1)t=pl(d,'día','días')+(h%24?' y '+pl(h%24,'hora','horas'):'');else if(h>=1)t=pl(h,'hora','horas')+(m%60?' y '+m%60+' min':'');else t=pl(m,'minuto','minutos');
 return{...l,text:l.ms<0?'Vencido hace '+t:m<1?'Ahora':'En '+t}};
R.when=(due,time)=>{if(!due)return'';const d=S.parse(due).toLocaleDateString('es-ES',{day:'numeric',month:'short',year:'numeric'});return d+(time?' · '+time:' · todo el día')};
R.updateCountdowns=()=>{document.querySelectorAll('[data-cd]').forEach(el=>{const l=el.hasAttribute('data-long')?R.leftLong(el.dataset.due,el.dataset.time):R.left(el.dataset.due,el.dataset.time);el.textContent=l.text;el.dataset.u=l.u;const row=el.closest('[data-rid]');if(row)row.dataset.u=l.u})};

/* ================= sonido (Web Audio, sin archivos ni dependencias) ================= */
let ac=null;
const actx=()=>{if(ac)return ac;const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;try{ac=new A()}catch(e){ac=null}return ac};
/* los navegadores solo permiten audio tras una interacción: se «desbloquea» con el primer clic o tecla; sin eso el aviso visual sigue funcionando */
const unlock=()=>{const c=actx();if(c&&c.state==='suspended')c.resume().catch(()=>{})};
['pointerdown','keydown','touchstart'].forEach(ev=>addEventListener(ev,unlock,{passive:true,capture:true}));
R.soundOn=()=>root().sound!==false;
R.setSound=b=>{root().sound=!!b;save();emit();return R.soundOn()};
const chime=c=>{const t=c.currentTime;[[880,0],[1318.5,.13]].forEach(([f,d])=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f;
 g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(.16,t+d+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d+.4);o.connect(g);g.connect(c.destination);o.start(t+d);o.stop(t+d+.42)})};
/* devuelve true si el navegador permite reproducirlo ahora; si no, no hace nada (el aviso visual no depende del sonido) */
R.playSound=(force=false)=>{if(!force&&!R.soundOn())return false;const c=actx();if(!c)return false;
 if(c.state==='running'){chime(c);return true}
 c.resume().then(()=>{if(c.state==='running')chime(c)}).catch(()=>{});return c.state==='running'};
R.testSound=()=>{const c=actx();if(!c)return false;if(c.state==='running'){chime(c);return true}c.resume().then(()=>{if(c.state==='running')chime(c)}).catch(()=>{});return false};

/* ================= 3 · CANALES ================= */
R.unattended=()=>root().items.filter(x=>!x.done&&x.pend).sort((a,b)=>(R.dueAt(a)||8e15)-(R.dueAt(b)||8e15));
/* «Hoy · 18:00» · «Mañana · 09:00» · «14 dic · 09:00» · «Hoy · todo el día» */
R.whenShort=(due,time)=>{if(!due)return'Sin fecha límite';const t0=S.today(),tm=S.addD(t0,1),d=due===t0?'Hoy':due===tm?'Mañana':S.parse(due).toLocaleDateString('es-ES',{day:'numeric',month:'short'});return d+' · '+(time||'todo el día')};
const C=R.channels={
 /* canal interno: UNA sola ventana (abajo a la derecha) con una fila por recordatorio. Se pinta siempre desde el estado guardado
    (it.pend), así que no se duplica, no se acumula y no se pierde ningún aviso por pasar de cuatro */
 internal:{enabled:true,open:new Set(),
  box(){let b=document.getElementById('rnotif');if(!b){b=document.createElement('div');b.id='rnotif';b.setAttribute('aria-live','polite');document.body.append(b);
   b.addEventListener('click',e=>{const x=e.target.closest('[data-n]');if(!x)return;const row=x.closest('[data-rid]'),id=row&&row.dataset.rid,a=x.dataset.n,I=C.internal;
    if(a==='closeall')return R.attendAll();
    if(a==='close')return R.attend(id);
    if(a==='go'){R.attend(id);document.dispatchEvent(new CustomEvent('axis:rgo',{detail:{id}}));return}
    if(a==='snz'){I.open.has(id)?I.open.delete(id):I.open.add(id);return I.render()}
    if(a==='sz'){const v=x.dataset.v;I.open.delete(id);
     if(v==='custom'){document.dispatchEvent(new CustomEvent('axis:rcustom',{detail:{id}}));return I.render()}
     if(v==='tom')R.snoozeTomorrow(id);else R.snooze(id,+v);return}})}return b},
  render(){const b=this.box(),L=R.unattended();this.open.forEach(id=>{if(!L.some(x=>x.id===id))this.open.delete(id)});
   if(!L.length){b.innerHTML='';b.hidden=true;return}b.hidden=false;const many=L.length>1;
   b.innerHTML=`<div class="rn rnw${many?' many':''}" role=alert><div class=rnh>${BRAND}<b>AXIS</b><small>${many?L.length+' recordatorios':'Recordatorio'}</small><button type=button class=rnx data-n=closeall aria-label="Cerrar">✕</button></div>
   <div class=rnrows>${L.map(it=>{const op=this.open.has(it.id),l=R.left(it.due,it.time);
    return`<div class=rnr data-rid="${it.id}"><div class=rnt>${esc(it.title)}</div>
     <div class=rnl><span class=rnw2>${esc(R.whenShort(it.due,it.time))}</span><span class=rnc data-cd data-due="${esc(it.due||'')}" data-time="${esc(it.time||'')}" data-u="${l.u}">${l.text}</span></div>
     <div class=rna><button type=button class=rpri data-n=go>Ir a completar</button><button type=button data-n=snz aria-expanded=${op}>Posponer ${CHV}</button>${many?'<button type=button class=rnx2 data-n=close aria-label="Cerrar este aviso" title="Cerrar este aviso">✕</button>':''}</div>
     ${op?`<div class=rsz>${R.SNOOZE.map(([v,t])=>`<button type=button data-n=sz data-v="${v}">${esc(v==='custom'?'Personalizar…':t)}</button>`).join('')}</div>`:''}</div>`}).join('')}</div></div>`;R.updateCountdowns()},
  show(){this.render()}},
 /* canal externo: DESACTIVADO en esta fase. No pide permisos ni envía nada. Punto de extensión futuro. */
 external:{enabled:false,reason:'Notificaciones externas desactivadas en esta fase',send(){return false}},
 dismiss(id){C.internal.open.delete(id);C.internal.render()}};
const CHV='<svg class=chv viewBox="0 0 10 6" width=9 height=6 fill=none stroke=currentColor stroke-width=1.6 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M1 1l4 4 4-4"/></svg>';
const BRAND='<svg class="axm" viewBox="0 0 100 100" width="18" height="18" aria-hidden="true" style="color:var(--hi,#fff)"><mask id="axm3" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><rect width="100" height="100" fill="#fff"/><line x1="-18.84" y1="91" x2="113.81" y2="1.53" stroke="#000" stroke-width="7"/></mask><rect x="6" y="6" width="88" height="88" rx="24" fill="currentColor" mask="url(#axm3)"/><circle cx="72.35" cy="29.49" r="6.6" fill="#dc2626"/></svg>';
/* vista previa de la notificación en el formulario (misma estética compacta que el aviso real) */
R.cardHtml=(it)=>{const l=R.left(it.due,it.time);
 return`<div class=rnh>${BRAND}<b>AXIS</b><small>Recordatorio</small></div>
 <div class=rnt>${esc(it.title||'Nombre de la tarea')}</div>
 <div class=rnl><span class=rnw2>${esc(R.whenShort(it.due,it.time))}</span>${it.due?`<span class=rnc data-cd data-due="${esc(it.due||'')}" data-time="${esc(it.time||'')}" data-u="${l.u}">${l.text}</span>`:''}</div>
 <div class=rna><button type=button class=rpri tabindex=-1>Ir a completar</button><button type=button tabindex=-1>Posponer ${CHV}</button></div>`};

/* ================= 2 · PROGRAMACIÓN ================= */
/* Cada aviso se emite una sola vez (it.fired) y queda «pendiente de atender» (it.pend) hasta que se cierra, se pospone o se va a completar:
   así recargar o cerrar AXIS no pierde avisos. El aviso a la hora límite es siempre implícito.
   Si varios avisos de una misma tarea vencieron mientras AXIS estaba cerrado, se entrega solo el más cercano al vencimiento. */
R.tick=(now=new Date())=>{let fresh=0;
 for(const it of root().items){if(it.done)continue;
  if(it.snoozeAt&&now>=new Date(it.snoozeAt)){it.snoozeAt=null;it.pend={t:iso(now),m:null,kind:'snooze'};fresh++}
  const due=R.dueAt(it);if(!due)continue;if(it.firedFor!==stamp(it)){it.fired={};it.firedFor=stamp(it)}
  const missed=allM(it).filter(m=>!(m in it.fired)&&now>=new Date(due-m*MIN));
  if(missed.length){missed.forEach(m=>it.fired[m]=iso(now));const m=Math.min(...missed);it.pend={t:iso(now),m,kind:m===0?'due':'alert'};fresh++}}
 if(fresh){save();C.internal.render();R.playSound();emit()}return fresh};
let timer=null;
R.start=()=>{if(timer)return;R.sync();const n=R.tick();if(!n&&R.unattended().length){C.internal.render();R.playSound()}R.updateCountdowns();timer=setInterval(()=>{R.tick();R.updateCountdowns()},15000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){R.tick();R.updateCountdowns()}})};

/* se vuelve a incorporar y a normalizar tras importar copias o restaurar valores */
const norm0=S.norm;S.norm=()=>{norm0();root();R.sync()};root();R.sync();
})();
