/* AXIS · Memoria externa — capa de DATOS y lógica (la interfaz vive en app.js).
   Es un espacio para descargar la cabeza: captura rápida, categorías editables, anotaciones. No es un gestor de tareas.
   Datos: SOP.d.memoria = {v:1, cols:1|2|3, inbox:<id categoría de entrada>, cats:[{id,name,color,wide?}], notes:[{id,cat,text,done,created,doneAt?,rid?}]}
   · El orden de cats y de notes ES el orden mostrado (reordenar = mover dentro del array).
   · rid = id estable del recordatorio asociado (SOP.d.reminders.items[].id); el recordatorio guarda a su vez mem = id de la anotación.
     No existe un segundo motor de avisos: se reutiliza AXISReminders por completo.
   · Capa de fábrica: las cuatro categorías iniciales (M.FACTORY). Son solo un punto de partida: se pueden renombrar, borrar y reordenar. */
(()=>{
const S=window.SOP,M=window.AXISMemoria={};
M.FACTORY=[{name:'Sin clasificar',color:'#64748b',inbox:true},{name:'Objetivos vitales',color:'#f59e0b'},{name:'Ideas a desarrollar',color:'#38bdf8'},{name:'Acciones pendientes',color:'#dc2626'}];
const iso=()=>new Date().toISOString(),uid=p=>p+S.uid();
const okColor=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'#64748b';
const root=M.data=()=>{const d=S.d;let m=d.memoria;if(!m||typeof m!=='object'||Array.isArray(m)){m=d.memoria={}}
 m.v=1;m.cols=[1,2,3].includes(m.cols)?m.cols:2;m.notes=Array.isArray(m.notes)?m.notes:[];
 if(!Array.isArray(m.cats)){m.cats=M.FACTORY.map(c=>({id:uid('mc-'),name:c.name,color:c.color}));m.inbox=m.cats[0].id}
 m.cats.forEach(c=>{c.color=okColor(c.color);c.name=String(c.name||'Sin nombre').slice(0,60)});
 if(!m.cats.some(c=>c.id===m.inbox))m.inbox=m.cats[0]?m.cats[0].id:'';
 const ids=new Set(m.cats.map(c=>c.id));m.notes=m.notes.filter(n=>n&&n.id&&typeof n.text==='string');
 m.notes.forEach(n=>{if(!ids.has(n.cat)&&m.inbox)n.cat=m.inbox});return m};
M.cats=()=>root().cats;M.cat=id=>root().cats.find(c=>c.id===id);
M.notes=(cat,done=false)=>root().notes.filter(n=>n.cat===cat&&!!n.done===done);
M.note=id=>root().notes.find(n=>n.id===id);
const save=()=>S.save();
const inboxId=()=>{const m=root();if(!m.cats.length){const c={id:uid('mc-'),name:'Sin clasificar',color:'#64748b'};m.cats.push(c);m.inbox=c.id}return m.inbox};
const clean=t=>String(t||'').replace(/\s+/g,' ').trim().slice(0,1000);
/* captura rápida: sin fechas, prioridades ni etiquetas; va a «Sin clasificar» (la categoría de entrada) */
M.add=(text,cat)=>{const t=clean(text);if(!t)return null;const m=root(),c=cat&&M.cat(cat)?cat:inboxId(),n={id:uid('mn-'),cat:c,text:t,done:false,created:iso()};m.notes.push(n);save();return n};
M.edit=(id,text)=>{const n=M.note(id),t=clean(text);if(!n||!t)return false;n.text=t;save();return true};
M.resolve=(id,done=true)=>{const n=M.note(id);if(!n)return false;n.done=!!done;if(done)n.doneAt=iso();else delete n.doneAt;save();return true};
/* eliminar la anotación NO borra su recordatorio: queda como recordatorio independiente (sin vínculo) */
M.remove=id=>{const m=root(),n=M.note(id);if(!n)return false;const R=window.AXISReminders,it=n.rid&&R&&R.get(n.rid);if(it&&it.mem===id){delete it.mem}m.notes=m.notes.filter(x=>x!==n);save();return true};
/* mover a una categoría y posición (antes de beforeId; sin él, al final) */
M.move=(id,cat,beforeId)=>{const m=root(),n=M.note(id);if(!n||!M.cat(cat)||id===beforeId)return false;m.notes=m.notes.filter(x=>x!==n);n.cat=cat;
 const i=beforeId?m.notes.findIndex(x=>x.id===beforeId):-1;if(i<0)m.notes.push(n);else m.notes.splice(i,0,n);save();return true};
M.addCat=(name,color)=>{const t=clean(name).slice(0,60);if(!t)return null;const m=root(),c={id:uid('mc-'),name:t,color:okColor(color||'#64748b')};m.cats.push(c);if(!m.inbox)m.inbox=c.id;save();return c};
M.editCat=(id,name,color)=>{const c=M.cat(id),t=clean(name).slice(0,60);if(!c||!t)return false;c.name=t;c.color=okColor(color);save();return true};
M.wideCat=id=>{const c=M.cat(id);if(!c)return false;c.wide=!c.wide;if(!c.wide)delete c.wide;save();return true};
/* borrar una categoría conserva sus anotaciones: pasan a la categoría de entrada (o a la primera que quede). La última no se puede borrar. */
M.delCat=id=>{const m=root();if(m.cats.length<2||!M.cat(id))return false;m.cats=m.cats.filter(c=>c.id!==id);if(m.inbox===id)m.inbox=m.cats[0].id;m.notes.forEach(n=>{if(n.cat===id)n.cat=m.inbox});save();return true};
M.setInbox=id=>{if(!M.cat(id))return false;root().inbox=id;save();return true};
/* reordenar categorías: antes de otra (beforeId) o al final; o un paso arriba/abajo */
M.moveCat=(id,beforeId)=>{const m=root(),c=M.cat(id);if(!c||id===beforeId)return false;m.cats=m.cats.filter(x=>x!==c);const i=beforeId?m.cats.findIndex(x=>x.id===beforeId):-1;if(i<0)m.cats.push(c);else m.cats.splice(i,0,c);save();return true};
M.stepCat=(id,dir)=>{const m=root(),i=m.cats.findIndex(c=>c.id===id),j=i+dir;if(i<0||j<0||j>=m.cats.length)return false;[m.cats[i],m.cats[j]]=[m.cats[j],m.cats[i]];save();return true};
M.setCols=n=>{if(![1,2,3].includes(n))return false;root().cols=n;save();return true};
/* vínculo con Recordatorios (ids estables en ambos sentidos) */
M.link=(noteId,rid)=>{const n=M.note(noteId);if(!n)return false;n.rid=rid;save();return true};
M.reminder=n=>{const R=window.AXISReminders,it=n&&n.rid&&R&&R.get(n.rid);return it&&!it.done?it:null};
document.addEventListener('axis:rgone',e=>{const id=e.detail&&e.detail.mem,n=id&&M.note(id);if(n&&n.rid){delete n.rid;save()}});
const norm0=S.norm;S.norm=()=>{norm0();root()};
})();
