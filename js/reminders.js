/* AXIS Reminders · tres capas separadas para poder ampliar a notificaciones externas en el futuro:
   1) ALMACENAMIENTO  (R.add / update / remove / complete / reopen / snooze / history · datos en SOP.d.reminders)
   2) PROGRAMACIÓN    (R.tick: decide qué avisos tocan, evita duplicados y los entrega a los canales)
   3) CANALES         (R.channels.internal: tarjetas dentro de AXIS · R.channels.external: DESACTIVADO, sin permisos ni simulación)
   Fase actual: solo avisos internos mientras AXIS está abierto. No se solicita ningún permiso del navegador ni del sistema.
   Datos: SOP.d.reminders = {v, items:[], log:[], imported:{unirem:[], urgente:[]}}
   Recordatorio: {id,title,notes,area:'general'|'uni'|'a:<id de área CORE 4>',due:'YYYY-MM-DD'|'',time:'HH:MM'|'',alerts:[minutos],repeat:{unit,every},
                  done,doneAt,created,fired:{minutos:ISO},firedFor,snoozeAt,hist:[]} */
(()=>{
const S=window.SOP,R=window.AXISReminders={},MIN=6e4,pad=n=>String(n).padStart(2,'0');
R.PRESETS=[[10080,'1 semana'],[4320,'3 días'],[1440,'1 día'],[180,'3 horas'],[60,'1 hora'],[15,'15 minutos'],[0,'En el momento']];
R.REPEAT=[['none','No'],['day','Cada día'],['week','Cada semana'],['month','Cada mes'],['year','Cada año']];
R.label=m=>{if(m===0)return'En el momento';for(const[n,a,b]of[[10080,'semana','semanas'],[1440,'día','días'],[60,'hora','horas'],[1,'minuto','minutos']])if(m%n===0){const k=m/n;return k+' '+(k===1?a:b)}return m+' minutos'};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ================= 1 · ALMACENAMIENTO ================= */
const root=R.ensure=()=>{const d=S.d;let r=d.reminders;if(!r||typeof r!=='object'||Array.isArray(r))r=d.reminders={};r.v=1;r.items=Array.isArray(r.items)?r.items:[];r.log=Array.isArray(r.log)?r.log:[];
 const im=r.imported=r.imported&&typeof r.imported==='object'?r.imported:{};im.unirem=Array.isArray(im.unirem)?im.unirem:[];im.urgente=Array.isArray(im.urgente)?im.urgente:[];return r};
R.items=()=>root().items;
/* densidad de las tarjetas (2 · 3 · 4 por fila): se guarda con los recordatorios y se recupera al abrir AXIS */
R.view=()=>{const v=root().view;return[2,3,4].includes(v)?v:3};
R.setView=v=>{if(![2,3,4].includes(v))return false;root().view=v;S.save();return true};
R.get=id=>root().items.find(x=>x.id===id);
const iso=d=>d.toISOString(),emit=()=>document.dispatchEvent(new CustomEvent('axis:reminders'));
const save=()=>S.save();
const okDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')&&!isNaN(S.parse(s)),okTime=s=>/^([01]\d|2[0-3]):[0-5]\d$/.test(s||'');
const cleanAlerts=a=>[...new Set((a||[]).map(Number).filter(n=>Number.isInteger(n)&&n>=0&&n<=525600))].sort((x,y)=>y-x);
const cleanRepeat=r=>{const u=r&&R.REPEAT.some(x=>x[0]===r.unit)?r.unit:'none',e=Math.max(1,Math.min(99,Math.round(+r?.every)||1));return{unit:u,every:e}};
const norm=(d,old)=>{const o={title:String(d.title??old?.title??'').trim().slice(0,200),notes:String(d.notes??old?.notes??'').slice(0,1000),area:/^(uni|a:[\w-]+)$/.test(d.area??old?.area)?(d.area??old.area):'general',
 due:okDate(d.due??old?.due)?(d.due??old.due):'',time:okTime(d.time??old?.time)?(d.time??old.time):'',alerts:cleanAlerts(d.alerts??old?.alerts??[]),repeat:cleanRepeat(d.repeat??old?.repeat),urgent:!!(d.urgent??old?.urgent)};
 if(!o.due){o.time='';o.alerts=[];o.repeat={unit:'none',every:1}}return o};
/* la hora límite vacía significa «fin del día» (23:59) */
R.dueAt=it=>{if(!it.due)return null;const[y,m,d]=it.due.split('-').map(Number),[h,mi]=(it.time||'23:59').split(':').map(Number);return new Date(y,m-1,d,h,mi)};
const stamp=it=>it.due+'T'+(it.time||'');
/* marca como ya vencidos (sin avisar) los avisos cuyo momento ya pasó al crear o editar: evita ráfagas */
const arm=(it,now=new Date())=>{const st=stamp(it);if(it.firedFor!==st){it.fired={};it.firedFor=st}const due=R.dueAt(it);if(!due)return;
 for(const m of it.alerts)if(due-m*MIN<=now&&!(m in it.fired))it.fired[m]=iso(now)};
R.add=data=>{const o=norm(data);if(!o.title)throw new Error('Escribe la tarea');const it={id:'rm-'+S.uid(),...o,done:false,doneAt:null,created:iso(new Date()),fired:{},firedFor:'',snoozeAt:null,hist:[{t:iso(new Date()),ev:'creado'}]};
 arm(it);root().items.push(it);save();emit();return it};
R.update=(id,data)=>{const it=R.get(id);if(!it)return null;const o=norm(data,it),moved=o.due!==it.due||o.time!==it.time;if(!o.title)throw new Error('Escribe la tarea');
 Object.assign(it,o);if(moved){it.fired={};it.firedFor='';it.snoozeAt=null}arm(it);(it.hist=it.hist||[]).push({t:iso(new Date()),ev:'editado'});save();emit();return it};
R.remove=id=>{const r=root(),n=r.items.length;r.items=r.items.filter(x=>x.id!==id);if(r.items.length===n)return false;C.dismiss(id);save();emit();return true};
const addMonths=(d,n)=>{const x=new Date(d.getFullYear(),d.getMonth()+n,1,d.getHours(),d.getMinutes());x.setDate(Math.min(d.getDate(),new Date(x.getFullYear(),x.getMonth()+1,0).getDate()));return x};
const nextOcc=(d,rp)=>{const e=rp.every;if(rp.unit==='day'){const x=new Date(d);x.setDate(x.getDate()+e);return x}if(rp.unit==='week'){const x=new Date(d);x.setDate(x.getDate()+7*e);return x}if(rp.unit==='month')return addMonths(d,e);return addMonths(d,12*e)};
/* completar cancela todos los avisos pendientes; si es recurrente, pasa a la siguiente ocurrencia */
R.complete=id=>{const it=R.get(id);if(!it||it.done)return null;const now=new Date(),r=root();C.dismiss(id);
 if(it.due&&it.repeat.unit!=='none'){r.log.push({id:'rl-'+S.uid(),rid:it.id,title:it.title,area:it.area,due:it.due,time:it.time,doneAt:iso(now)});if(r.log.length>500)r.log.shift();
  let n=nextOcc(R.dueAt(it),it.repeat),g=0;while(n<=now&&g++<5000)n=nextOcc(n,it.repeat);
  it.due=S.ymd(n);it.fired={};it.firedFor='';it.snoozeAt=null;arm(it);(it.hist=it.hist||[]).push({t:iso(now),ev:'completado (repetido)'});save();emit();return{next:it.due}}
 it.done=true;it.doneAt=iso(now);it.snoozeAt=null;(it.hist=it.hist||[]).push({t:iso(now),ev:'completado'});save();emit();return{next:null}};
R.reopen=id=>{const it=R.get(id);if(!it||!it.done)return false;it.done=false;it.doneAt=null;it.fired={};it.firedFor='';arm(it);(it.hist=it.hist||[]).push({t:iso(new Date()),ev:'reabierto'});save();emit();return true};
/* posponer = volver a avisar dentro de X minutos (no cambia la fecha límite) */
R.snooze=(id,min)=>{const it=R.get(id);if(!it||it.done)return false;it.snoozeAt=iso(new Date(Date.now()+Math.max(1,min)*MIN));(it.hist=it.hist||[]).push({t:iso(new Date()),ev:'pospuesto '+min+' min'});C.dismiss(id);save();emit();return true};
R.snoozeTomorrow=id=>{const d=new Date();d.setDate(d.getDate()+1);d.setHours(9,0,0,0);return R.snooze(id,Math.ceil((d-Date.now())/MIN))};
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
R.when=(due,time)=>{if(!due)return'';const d=S.parse(due).toLocaleDateString('es-ES',{day:'numeric',month:'short',year:'numeric'});return d+(time?' · '+time:' · todo el día')};
R.updateCountdowns=()=>{document.querySelectorAll('[data-cd]').forEach(el=>{const l=R.left(el.dataset.due,el.dataset.time);el.textContent=l.text;el.dataset.u=l.u;const row=el.closest('[data-rid]');if(row)row.dataset.u=l.u})};

/* ================= 3 · CANALES ================= */
const C=R.channels={
 /* canal interno: tarjetas dentro de AXIS (sin sonido ni permisos) */
 internal:{enabled:true,
  box(){let b=document.getElementById('rnotif');if(!b){b=document.createElement('div');b.id='rnotif';b.setAttribute('aria-live','polite');document.body.append(b);
   b.addEventListener('click',e=>{const x=e.target.closest('[data-n]');if(!x)return;const card=x.closest('.rn'),id=card.dataset.rid,a=x.dataset.n;
    if(a==='close')return C.dismiss(id);if(a==='done'){const res=R.complete(id);return res}if(a==='15'||a==='60')return R.snooze(id,+a);if(a==='tom')return R.snoozeTomorrow(id)})}return b},
  show(it,evt){const b=this.box();b.querySelector(`[data-rid="${it.id}"]`)?.remove();const el=document.createElement('div');el.className='rn';el.dataset.rid=it.id;el.setAttribute('role','alert');
   el.innerHTML=R.cardHtml(it,{actions:true,evt});b.append(el);while(b.children.length>4)b.firstChild.remove();R.updateCountdowns()}},
 /* canal externo: DESACTIVADO en esta fase. No pide permisos ni envía nada. Punto de extensión futuro. */
 external:{enabled:false,reason:'Notificaciones externas desactivadas en esta fase',send(){return false}},
 dismiss(id){document.querySelectorAll(`#rnotif [data-rid="${id}"]`).forEach(e=>e.remove())}};
const BRAND='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#dc2626" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="7"/><path d="M12 1.5v6M12 16.5v6M1.5 12h6M16.5 12h6"/><circle cx="12" cy="12" r="1.3" fill="#dc2626"/></svg>';
/* tarjeta de notificación (la misma para los avisos reales y para la vista previa del formulario) */
R.cardHtml=(it,{actions=false,evt=null}={})=>{const l=R.left(it.due,it.time);
 return`<div class=rnh>${BRAND}<b>AXIS</b><small>Recordatorio${evt&&evt.kind==='snooze'?' pospuesto':''}</small>${actions?'<button type=button class=rnx data-n=close aria-label="Cerrar">✕</button>':''}</div>
 <div class=rnt>${esc(it.title||'Nombre de la tarea')}</div>
 <div class=rnl><span class=rnc data-cd data-due="${esc(it.due||'')}" data-time="${esc(it.time||'')}" data-u="${l.u}">${l.text}</span>${it.due?`<small>${esc(R.when(it.due,it.time))}</small>`:''}</div>
 ${actions?'<div class=rna><button type=button class=rpri data-n=done>Completar</button><span>Posponer</span><button type=button data-n=15>15 min</button><button type=button data-n=60>1 h</button><button type=button data-n=tom>Mañana</button></div>':''}`};
const dispatch=(it,evt)=>{for(const ch of Object.values(C))if(ch&&typeof ch==='object'&&ch.enabled&&ch.show)ch.show(it,evt)};

/* ================= 2 · PROGRAMACIÓN ================= */
/* Cada aviso se dispara una sola vez: se anota en it.fired (persistente), así que recargar, cambiar de apartado o abrir otra vez no repite.
   Si varios avisos de una misma tarea vencieron mientras AXIS estaba cerrado, se entrega solo el más cercano al vencimiento. */
R.tick=(now=new Date())=>{const out=[];
 for(const it of root().items){if(it.done)continue;
  if(it.snoozeAt&&now>=new Date(it.snoozeAt)){it.snoozeAt=null;out.push({it,evt:{kind:'snooze'}})}
  const due=R.dueAt(it);if(!due)continue;if(it.firedFor!==stamp(it)){it.fired={};it.firedFor=stamp(it)}
  const missed=it.alerts.filter(m=>!(m in it.fired)&&now>=new Date(due-m*MIN));
  if(missed.length){missed.forEach(m=>it.fired[m]=iso(now));out.push({it,evt:{kind:'alert',minutes:Math.min(...missed)}})}}
 if(out.length){save();out.forEach(({it,evt})=>dispatch(it,evt));emit()}return out.length};
let timer=null;
R.start=()=>{if(timer)return;R.sync();R.tick();R.updateCountdowns();timer=setInterval(()=>{R.tick();R.updateCountdowns()},15000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){R.tick();R.updateCountdowns()}})};

/* se vuelve a incorporar y a normalizar tras importar copias o restaurar valores */
const norm0=S.norm;S.norm=()=>{norm0();root();R.sync()};root();R.sync();
})();
