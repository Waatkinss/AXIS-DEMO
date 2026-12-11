/* AXIS · interfaz: vistas, acciones y formularios. Usa SOP (core.js) para datos y lógica. */
(()=>{
const S=window.SOP,D=()=>S.d,$=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const NAV0=[['inicio','Inicio'],['habitos','Habit Tracker'],['core4','CORE 4'],['universidad','Universidad'],['poker','Póker'],['ahora','¿Qué hago ahora?'],['urgente','Recordatorios'],['memoria','Memoria externa'],['cuentas','Balance de cuentas']];
/* Pestañas retiradas de la versión personal (Plan diario, Objetivos, Ideas). Se conservan solo para que el perfil de DEMOSTRACIÓN, que define su propia lista, siga encontrándolas. Sus vistas y datos siguen en el código. */
const NAVX=[['plan','Plan diario'],['objetivos','Objetivos'],['ideas','Ideas']];
/* navegación: la versión personal usa la lista original; la demo define su propia lista en js/demo.js (prof.nav) */
const NAV=S.prof.nav?S.prof.nav.map(k=>[...NAV0,...NAVX].find(n=>n[0]===k)).filter(Boolean):NAV0;
const UR={u:'Urgente (hoy)',a:'Alta (esta semana)',m:'Media (próximamente)',n:'Sin urgencia'},PR={n:'Normal',a:'Alta',k:'KEY'};
const KN={uni:'Universidad',play:'Juego',study:'Estudio póker'},DN=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
let route=location.hash.slice(1)||'inicio',week=S.wk(S.today()),ui={avail:null,i:0,many:false,rest:false};
const bar=(p,c)=>`<div class=bar><i style="width:${Math.max(0,Math.min(100,p*100))}%${c?';background:'+c:''}"></i></div>`;
const toast=m=>{const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(toast.h);toast.h=setTimeout(()=>t.hidden=true,2200)};
const sel=(o,v)=>o.map(([a,b])=>`<option value="${esc(a)}"${String(v)===String(a)?' selected':''}>${esc(b)}</option>`).join('');
const O=obj=>Object.entries(obj);

/* ---------- formulario modal genérico ---------- */
function form(title,fields,vals,save,del,delMsg){
 const d=document.createElement('dialog');
 const fld=f=>f.t==='checks'?`<div class=chks><span>${f.l}</span>${f.o.map(([v,l])=>`<label class=ck2><input type=checkbox name=${f.k} value="${esc(v)}"${(vals[f.k]||[]).includes(v)?' checked':''}> ${esc(l)}</label>`).join('')||'<small>Sin etiquetas creadas</small>'}</div>`:`<label>${f.l}${f.t==='select'?`<select name=${f.k}>${sel(f.o,vals[f.k]??'')}</select>`:f.t==='area'?`<textarea name=${f.k} rows=3>${esc(vals[f.k])}</textarea>`:`<input name=${f.k} type=${f.t||'text'} value="${esc(vals[f.k])}" ${f.t==='number'?'step=any':''} ${f.r?'required':''}>`}</label>`;
 d.innerHTML=`<form method=dialog><h3>${esc(title)}</h3>${fields.map(fld).join('')}<div class=row><button class=pri value=ok>Guardar</button><button value=no formnovalidate>Cancelar</button>${del?`<button type=button class=danger id=del>${delMsg?'Archivar':'Eliminar'}</button>`:''}</div></form>`;
 document.body.append(d);d.showModal();
 d.querySelector('form').onsubmit=e=>{if(e.submitter?.value!=='ok')return;const o={};
  fields.forEach(f=>{if(f.t==='checks'){o[f.k]=[...d.querySelectorAll(`[name=${f.k}]:checked`)].map(x=>x.value);return}let v=d.querySelector(`[name=${f.k}]`).value;if(f.t==='number')v=v===''?null:+v;o[f.k]=v});if(save(o)===false){e.preventDefault();return}S.save();render()};
 if(del)d.querySelector('#del').onclick=()=>{if(confirm(delMsg||'¿Eliminar de forma definitiva?')){if(del()===false)return;S.save();d.close();render()}};
 d.onclose=()=>d.remove()}
const ST=window.AXISStudio,look=()=>ST.cfg(),R=window.AXISReminders;
const hform=h=>{const n=!h.id,B=D().blocks,b0=h.box||B[0]?.id,bk0=B.find(b=>b.id===b0)||{},cl0=(h.id?ST.habStyle(look(),h,bk0).color:ST.catStyle(look(),bk0).color).toLowerCase(),lbn=id=>D().labels.find(z=>z.id===id)?.name||'';
 hdlg(n?'Nuevo hábito':'Editar hábito',
  {...h,box:b0,target:h.target??0,prio:h.prio||'n',labs:h.labels||[],cl:cl0,lk:h.link?.kind||'',lm:h.link?.min||30,ar:h.archived?'1':''},B,D().labels,
  o=>{const x=n?{id:S.uid()}:h,old=n?null:{box:h.box,prio:h.prio},bl=B.find(b=>b.id===o.box)||B[0];
   Object.assign(x,{name:o.name,target:o.target??0,prio:o.prio,labels:o.labs,link:o.lk?{kind:o.lk,min:o.lm||30}:null,archived:!!o.ar,box:bl.id,cat:bl.name});
   const recolored=o.cl.toLowerCase()!==cl0;
   if(recolored){x.color=o.cl;look().habits[x.id]={...look().habits[x.id],color:o.cl.toUpperCase(),fill:'solid'}}else if(n||old.box!==bl.id)x.color=bl.color;
   if((!n&&o.prio!==old.prio)||(n&&o.prio!=='n')){x.labels=x.labels.filter(id=>!/^(key|alta)$/i.test(lbn(id)));if(o.prio==='k')x.labels.push(S.label('KEY'));if(o.prio==='a')x.labels.push(S.label('Alta'))}
   if(n){const a=D().habits,last=[...a].reverse().find(z=>z.box===x.box);a.splice(last?a.indexOf(last)+1:a.length,0,x)}
   const w=S.wk(S.today());if(D().snaps[w])D().snaps[w][x.id]=x.target},
  n?null:()=>{h.archived=true;toast('Archivado: su historial se conserva')},'Se archivará el hábito. Su historial y registros se conservan (puedes verlo en «Ver archivados»). ¿Continuar?')};
const PEN='<svg viewBox="0 0 24 24" width=12 height=12 fill=none stroke=currentColor stroke-width=2.2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>';
const TRASH='<svg viewBox="0 0 24 24" width=14 height=14 fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5"/></svg>';
/* diálogo de bloque: mismos colores y selector que AXIS Studio (paleta de 80, HEX y selector libre) */
const bkform=b=>{const n=!b.id,cl0=(n?'#6d9eeb':ST.catStyle(look(),b).color).toUpperCase();let col=cl0;
 const d=document.createElement('dialog');d.className='rdlg bkd';
 d.innerHTML=`<form method=dialog class=rmd><div class=rhd><span class="rbell sq">${PEN.replace(/width=12 height=12/,'width=18 height=18')}</span><h3>${n?'Nuevo bloque':'Editar bloque'}</h3><button type=button class=rclose data-k=close aria-label="Cerrar">✕</button></div>
 <label class=rf1>Nombre del bloque<input name=name maxlength=60 value="${esc(b.name||'')}" autocomplete=off placeholder="Nombre"></label>
 <div class=rf1><span>Color del bloque</span><div class=bsw id=bsw></div>
 <div class=bhx><i class=bsq id=bsq></i><input id=bhx maxlength=7 spellcheck=false autocomplete=off aria-label="Código HEX"></div></div>
 <div class=rf1><span>Vista previa</span><div class=bprev id=bpv></div></div>
 <div class=rbtns><button class=rsave value=ok>Guardar</button><button type=button class=rcancel data-k=close>Cancelar</button>${n?'':`<button type=button class=rdel data-k=del>${TRASH} Eliminar</button>`}</div></form>`;
 document.body.append(d);d.showModal();
 const q=s=>d.querySelector(s),CHK='<svg viewBox="0 0 24 24" width=14 height=14 fill=none stroke=currentColor stroke-width=3.2 stroke-linecap=round stroke-linejoin=round><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
 const draw=skip=>{const list=[...new Set([...ST.QSW.map(x=>x.toUpperCase()),col])],inQ=ST.QSW.some(x=>x.toUpperCase()===col);
  q('#bsw').innerHTML=list.map(c=>`<button type=button class="bs1${c===col?' sel':''}" data-c="${c}" style="background:${c};color:${ST.ink(c)}" title="${c}" aria-label="${c}" aria-pressed=${c===col}>${c===col?CHK:''}</button>`).join('')+`<button type=button class="bs1 bcus" data-k=pal title="Más colores" aria-label="Más colores"><svg viewBox="0 0 24 24" width=15 height=15 fill=none stroke=#fff stroke-width=2 stroke-linecap=round stroke-linejoin=round><path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.5-.5-2.5S16 15 18 15s3-1 3-3c0-5-4-9-9-9z"/></svg></button>`;
  q('#bsq').style.background=col;if(!skip)q('#bhx').value=col;q('#bhx').classList.remove('bad');
  const nm=q('[name=name]').value.trim()||'Nombre del bloque',pv=q('#bpv');pv.style.background=col;pv.style.color=ST.ink(col);pv.textContent=nm};
 q('#bsw').onclick=e=>{const x=e.target.closest('.bs1');if(!x)return;if(x.dataset.k==='pal'){ST.colorPop({anchor:d,host:d,label:'Color del bloque',get:()=>col,set:v=>{if(v)col=v.toUpperCase()},sample:null,onDone:()=>draw()});return}col=x.dataset.c;draw()};
 q('#bhx').oninput=e=>{const v=e.target.value.trim();if(/^#?[0-9a-f]{6}$/i.test(v)){col=ST.hex(v);draw(true)}else e.target.classList.toggle('bad',!/^#?[0-9a-f]{0,6}$/i.test(v))};
 q('#bhx').onchange=e=>{const v=ST.hex(e.target.value);if(v){col=v;draw()}else e.target.classList.add('bad')};
 q('[name=name]').oninput=()=>draw(true);
 const close=()=>{ST.closePop();d.close()};
 d.addEventListener('click',e=>{const k=e.target.closest('[data-k]');if(!k||['pal'].includes(k.dataset.k))return;if(k.dataset.k==='close')return close();if(k.dataset.k==='del'){
  if(D().habits.some(h=>h.box===b.id&&!h.archived)){toast('Mueve o archiva primero los hábitos del bloque');return}if(!confirm('¿Eliminar de forma definitiva?'))return;
  D().blocks=D().blocks.filter(x=>x!==b);delete look().cats[b.id];delete look().base[b.id];S.save();close();render()}});
 q('form').onsubmit=e=>{if(e.submitter?.value!=='ok')return;const y=n?{id:'bk'+S.uid()}:b,changed=!n&&col!==cl0,recol=changed&&D().habits.some(h=>h.box===b.id)&&confirm('¿Rellenar también todos los hábitos del bloque con este color?\n(Cancelar = cambiar solo la cabecera)');
  y.name=q('[name=name]').value.trim();if(n){y.color=col;D().blocks.push(y);look().base[y.id]=null}else{
   const C=look().cats,c=C[y.id]=C[y.id]||{};if(changed)c.cat={...c.cat,color:col};
   if(recol)c.hab={...c.hab,color:col,fill:'solid'};
   for(const h of D().habits)if(h.box===y.id){h.cat=y.name;if(recol){h.color=col;const own=look().habits[h.id];if(own){delete own.color;delete own.fill}}}}
  S.save();ST.closePop();render()};
 d.onclose=()=>{ST.closePop();d.remove()};draw()};
/* ---------- componentes de interfaz compartidos (lenguaje visual de AXIS Studio) ---------- */
const CHEV='<svg class=chv viewBox="0 0 24 24" width=14 height=14 fill=none stroke=currentColor stroke-width=2.2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="m6 9 6 6 6-6"/></svg>';
const TICK='<svg viewBox="0 0 24 24" width=14 height=14 fill=none stroke=currentColor stroke-width=2.4 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
let DDM=null;
const ddClose=()=>{if(DDM){DDM.el.remove();DDM.btn?.setAttribute('aria-expanded','false');DDM=null}};
/* menú desplegable genérico (también para «Posponer») · opts = [[valor, texto]] */
/* opts = [[valor, texto, {bg,fg,t}?]] · keep={sel,cur,checked?}: el menú NO se cierra al elegir (sigue anclado a su botón tras render()) */
const ddOpt=([v,l,sw],val)=>{const on=String(v)===String(val);return`<button type=button role=option class="ddo${on?' sel':''}" data-v="${esc(v)}" aria-selected=${on}>${sw?`<i class=ddsw style="background:${sw.bg};color:${sw.fg}">${esc(sw.t)}</i>`:''}<span>${esc(l)}</span>${on?TICK:''}</button>`};
const ddPlace=()=>{if(!DDM)return;const{el,btn}=DDM,r=btn.getBoundingClientRect(),w=el.offsetWidth,h=el.offsetHeight;let x,y;
 if(DDM.side){/* menú lateral (casillas): a la derecha; si no cabe, a la izquierda; alineado con la casilla */x=r.right+4;if(x+w>innerWidth-8)x=r.left-w-4;y=Math.min(r.top,innerHeight-8-h)}
 else{x=Math.min(r.left,innerWidth-w-8);y=r.bottom+4;if(y+h>innerHeight-8)y=Math.max(8,r.top-h-4)}el.style.left=Math.max(8,x)+'px';el.style.top=y+'px'};
const ddSync=()=>{if(!DDM||!DDM.keep)return;const k=DDM.keep,nb=document.querySelector(k.sel);if(!nb){ddClose();return}
 DDM.btn=nb;nb.setAttribute('aria-expanded','true');const val=k.cur();
 DDM.el.querySelectorAll('.ddo').forEach(o=>{const on=o.dataset.v===String(val);o.classList.toggle('sel',on);o.setAttribute('aria-selected',on);o.querySelector('svg')?.remove();if(on)o.insertAdjacentHTML('beforeend',TICK)});
 const c=DDM.el.querySelector('.ddchk input');if(c&&k.checked)c.checked=k.checked();ddPlace()};
/* modo de interacción (settings.hi) e historial de estados del tracker (solo en memoria) */
const hiMode=()=>D().settings.hi==='drop'?'drop':'quick';
const hist={u:[],r:[]};
const hpush=ch=>{if(!ch.length)return;hist.u.push(ch);if(hist.u.length>200)hist.u.shift();hist.r=[]};
const hap=(ch,redo)=>{for(const c of redo?ch:[...ch].reverse())if(D().habits.some(x=>x.id===c.h))S.setLog(c.h,c.d,redo?c.b:c.a)};
const ddOpen=(btn,opts,val,pick,extra,keep,side)=>{const was=DDM&&DDM.btn===btn;ddClose();if(was)return;const host=btn.closest('dialog')||document.body,el=document.createElement('div');el.className='ddm';el.setAttribute('role','listbox');
 el.innerHTML=opts.map(o=>ddOpt(o,val)).join('')+(extra?`<label class=ddchk><input type=checkbox${extra.checked?' checked':''}><span>${esc(extra.label)}</span></label>`:'');
 host.append(el);btn.setAttribute('aria-expanded','true');const r=btn.getBoundingClientRect();el.style.minWidth=Math.max(r.width,150)+'px';el.style.maxHeight=Math.max(120,innerHeight-16)+'px';
 DDM={el,btn,keep:keep||null,side:!!side};ddPlace();
 if(extra)el.querySelector('.ddchk input').onchange=e=>{extra.on(e.target.checked);ddSync()};
 el.onclick=e=>{const b=e.target.closest('.ddo');if(!b)return;const v=b.dataset.v;if(keep){pick(v);ddSync();b.focus();return}ddClose();btn.focus?.();pick(v)};
 el.onkeydown=e=>{const o=[...el.querySelectorAll('.ddo')],i=o.indexOf(document.activeElement);
  if(e.key==='ArrowDown'){e.preventDefault();o[Math.min(o.length-1,i+1)]?.focus()}else if(e.key==='ArrowUp'){e.preventDefault();o[Math.max(0,i-1)]?.focus()}
  else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();const b=DDM.btn;ddClose();b.focus?.()}};
 (el.querySelector('.sel')||el.querySelector('.ddo'))?.focus()};
document.addEventListener('pointerdown',e=>{if(DDM&&!DDM.el.contains(e.target)&&!DDM.btn.contains(e.target))ddClose()},true);
let tipEl=null;document.addEventListener('mouseover',e=>{const t=e.target.closest&&e.target.closest('[data-tip]');if(!t){if(tipEl){tipEl.remove();tipEl=null}return}if(!tipEl){tipEl=document.createElement('div');tipEl.className='antip';document.body.appendChild(tipEl)}tipEl.textContent=t.getAttribute('data-tip').replace(/&amp;/g,'&');const r=t.getBoundingClientRect(),w=tipEl.offsetWidth;tipEl.style.left=Math.max(6,Math.min(innerWidth-w-6,r.left+r.width/2-w/2))+'px';tipEl.style.top=Math.max(6,r.top-tipEl.offsetHeight-8)+'px'});document.addEventListener('scroll',()=>{if(tipEl){tipEl.remove();tipEl=null}},true);
addEventListener('hashchange',ddClose);addEventListener('resize',ddClose);
/* sustituye todos los <select> nativos por el desplegable de AXIS; el <select> original sigue existiendo (oculto) y emite «change» */
const upgradeSel=sel=>{if(sel.dataset.dd||sel.multiple||sel.classList.contains('nodd'))return;sel.dataset.dd=1;
 const w=document.createElement('span');w.className='dd sd';w.innerHTML=`<button type=button class=ddb aria-haspopup=listbox aria-expanded=false><span></span>${CHEV}</button>`;sel.after(w);sel.style.display='none';const b=w.firstChild,lab=()=>{b.firstChild.textContent=sel.options[sel.selectedIndex]?.text||'—'};lab();
 if(sel.getAttribute('aria-label')||sel.title)b.setAttribute('aria-label',sel.getAttribute('aria-label')||sel.title);
 sel.addEventListener('change',lab);new MutationObserver(lab).observe(sel,{childList:true,subtree:true,attributes:true});
 b.onclick=()=>ddOpen(b,[...sel.options].map(o=>[o.value,o.text]),sel.value,v=>{sel.value=v;lab();sel.dispatchEvent(new Event('input',{bubbles:true}));sel.dispatchEvent(new Event('change',{bubbles:true}))})};
const upgradeAll=r=>{if(r.nodeType!==1)return;if(r.tagName==='SELECT')upgradeSel(r);r.querySelectorAll?.('select').forEach(upgradeSel)};
new MutationObserver(ms=>{for(const m of ms)m.addedNodes.forEach(upgradeAll)}).observe(document.body,{childList:true,subtree:true});upgradeAll(document.body);
const swRow=(q,{get,set,change})=>{const CHK='<svg viewBox="0 0 24 24" width=13 height=13 fill=none stroke=currentColor stroke-width=3.2 stroke-linecap=round stroke-linejoin=round><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
 const draw=()=>{const col=get(),list=[...new Set([...ST.QSW.map(x=>x.toUpperCase()),col])];q.innerHTML=list.map(c=>`<button type=button class="bs1${c===col?' sel':''}" data-c="${c}" style="background:${c};color:${ST.ink(c)}" title="${c}" aria-label="${c}" aria-pressed=${c===col}>${c===col?CHK:''}</button>`).join('')+`<button type=button class="bs1 bcus" data-k=pal title="Más colores" aria-label="Más colores"><svg viewBox="0 0 24 24" width=14 height=14 fill=none stroke=#fff stroke-width=2.2 stroke-linecap=round><path d="M12 5v14M5 12h14"/></svg></button>`;change?.()};
 q.onclick=e=>{const x=e.target.closest('.bs1');if(!x)return;if(x.dataset.k==='pal'){ST.colorPop({anchor:q.closest('dialog'),host:q.closest('dialog'),label:'Color',get,set:v=>{if(v)set(v.toUpperCase())},sample:null,onDone:draw});return}set(x.dataset.c.toUpperCase());draw()};draw();return draw};
const hdlg=(title,v,B,labels,save,del,delMsg)=>{const n=!v.id,st={col:String(v.cl||'#94A3B8').toUpperCase(),labs:[...(v.labs||[])],ar:!!v.ar};
 const d=document.createElement('dialog');d.className='rdlg hdl';
 const prio=O(PR),link=[['','Manual'],['uni','Universidad'],['play','Póker: juego'],['study','Póker: estudio']];
 d.innerHTML=`<form method=dialog class="rmd cp"><div class=rhd><span class="rbell sq">${PEN.replace(/width=12 height=12/,'width=17 height=17')}</span><h3>${esc(title)}</h3><button type=button class=rclose data-k=close aria-label="Cerrar">✕</button></div>
 <div class=rbody><label class=rf1>Nombre<input name=name required maxlength=120 value="${esc(v.name||'')}" autocomplete=off></label>
 <div class=rtwo><label class=rf1>Bloque (categoría)<select name=box>${sel(B.map(b=>[b.id,b.name||'(sin nombre)']),v.box)}</select></label><label class=rf1>Prioridad<select name=prio>${sel(prio,v.prio)}</select></label></div>
 <div class=rtwo><label class=rf1>Objetivo semanal (días)<input name=target type=number min=0 max=7 step=1 title="0 = sin meta" value="${v.target??0}"></label><label class=rf1 title="Se marca solo con tiempo registrado en…">Marcado automático<select name=lk>${sel(link,v.lk||'')}</select></label></div>
 <label class=rf1 id=hlm hidden>Se marca a partir de (minutos en el día)<input name=lm type=number min=1 step=1 value="${v.lm??30}"></label>
 ${labels.length?`<div class=rf1><span>Etiquetas de prioridad</span><div class=ropts id=hlb>${labels.map(l=>`<button type=button class="ropt${st.labs.includes(l.id)?' on':''}" data-l="${l.id}"><i></i>${esc(l.name)}</button>`).join('')}</div></div>`:''}
 <div class=rf1><span>Color del hábito <small>(si lo cambias, la celda se rellena)</small></span><div class=bsw id=hsw></div></div>
 <div class=rline><span>Archivado</span><button type=button role=switch id=har class="tg${st.ar?' on':''}" aria-checked=${st.ar} aria-label="Archivado"><i></i></button></div></div>
 <div class=rfoot2>${del?`<button type=button class=rdel data-k=del title="${delMsg?'Archivar':'Eliminar'}" aria-label="${delMsg?'Archivar':'Eliminar'}">${TRASH}</button>`:''}<span class=g></span><button type=button class=rcancel data-k=close>Cancelar</button><button class=rsave value=ok>${n?'Crear hábito':'Guardar cambios'}</button></div></form>`;
 document.body.append(d);d.showModal();const q=s=>d.querySelector(s);
 swRow(q('#hsw'),{get:()=>st.col,set:c=>{st.col=c}});
 const lm=()=>{q('#hlm').hidden=!q('[name=lk]').value};lm();q('[name=lk]').addEventListener('change',lm);
 d.addEventListener('click',e=>{const l=e.target.closest('[data-l]'),k=e.target.closest('[data-k]');
  if(l){const id=l.dataset.l;st.labs=st.labs.includes(id)?st.labs.filter(z=>z!==id):[...st.labs,id];l.classList.toggle('on')}
  else if(e.target.closest('#har')){st.ar=!st.ar;const b=q('#har');b.classList.toggle('on',st.ar);b.setAttribute('aria-checked',st.ar)}
  else if(k&&k.dataset.k==='close'){ST.closePop();d.close()}
  else if(k&&k.dataset.k==='del'){if(confirm(delMsg||'¿Eliminar de forma definitiva?')){if(del()===false)return;S.save();ST.closePop();d.close();render()}}});
 q('form').onsubmit=e=>{if(e.submitter?.value!=='ok')return;const t=q('[name=target]').value,o={name:q('[name=name]').value,box:q('[name=box]').value,target:t===''?null:+t,prio:q('[name=prio]').value,labs:st.labs,cl:st.col,lk:q('[name=lk]').value,lm:+q('[name=lm]').value||30,ar:st.ar?'1':''};
  if(save(o)===false){e.preventDefault();return}S.save();ST.closePop();render()};
 d.onclose=()=>{ST.closePop();d.remove()};q('[name=name]').focus()};
const lbman=()=>{const d=document.createElement('dialog'),row=l=>`<div class=lbrow data-id="${l.id}"><input class=ln value="${esc(l.name)}" placeholder="Nombre"><input type=color class=lb value="${l.bg}" title="Fondo"><input type=color class=lf value="${l.fg}" title="Texto"><button type=button class=danger data-x=1 title="Eliminar">✕</button></div>`;
 d.innerHTML=`<form method=dialog><h3>Etiquetas de prioridad</h3><div id=lbl>${D().labels.map(row).join('')}</div><div class=row style="margin:8px 0"><button type=button id=lbadd>+ Nueva etiqueta</button></div><div class=row><button class=pri value=ok>Guardar</button><button value=no formnovalidate>Cancelar</button></div></form>`;
 document.body.append(d);d.showModal();const box=d.querySelector('#lbl');
 d.querySelector('#lbadd').onclick=()=>box.insertAdjacentHTML('beforeend',row({id:'new'+S.uid(),name:'',bg:'#ff8800',fg:'#111111'}));
 box.onclick=e=>{const x=e.target.closest('[data-x]');if(x&&confirm('¿Eliminar esta etiqueta? Se quitará de los hábitos que la tengan.'))x.closest('.lbrow').remove()};
 d.querySelector('form').onsubmit=e=>{if(e.submitter?.value!=='ok')return;const rows=[...box.querySelectorAll('.lbrow')],keep=new Set(),out=[];
  rows.forEach(r=>{const nm=r.querySelector('.ln').value.trim();if(!nm)return;const id=r.dataset.id,old=D().labels.find(l=>l.id===id),l=old||{id:'lb-'+S.uid()};Object.assign(l,{name:nm,bg:r.querySelector('.lb').value,fg:r.querySelector('.lf').value});keep.add(l.id);out.push(l)});
  D().labels=out;for(const h of D().habits)h.labels=(h.labels||[]).filter(id=>keep.has(id));S.save();render()};
 d.onclose=()=>d.remove()};
/* Editor de estados: trabaja sobre el estado REAL (antes se editaba una copia y no se guardaba) y conserva «cómo cuenta» tal cual */
const stform=x=>{const n=!x.id,s=n?null:byId('statuses',x.id);if(!n&&!s)return;
 const cnt=v=>v==null?'':String(v),opts=[['1','Cumple el objetivo (como la X)'],['0.5','Cumple a medias'],['0','No cumple (falta)'],['','No cuenta en el cumplimiento']];
 const cur=n?'1':cnt(s.v);if(!opts.some(o=>o[0]===cur))opts.push([cur,'Valor actual ('+cur+')']);
 const st={col:String(n?'#2D5BE3':s.color).toUpperCase()};
 const d=document.createElement('dialog');d.className='rdlg';
 d.innerHTML=`<form method=dialog class="rmd cp"><div class=rhd><span class="rbell sq">${PEN.replace(/width=12 height=12/,'width=17 height=17')}</span><h3>${n?'Nuevo estado':'Editar estado'}</h3><button type=button class=rclose data-k=close aria-label="Cerrar">✕</button></div>
 <div class=rbody><label class=rf1>Nombre<input name=name required maxlength=60 value="${esc(n?'':s.name)}" autocomplete=off></label>
 <label class=rf1>Texto en la casilla <small>(hasta 12 caracteres)</small><input name=s required maxlength=12 value="${esc(n?'':s.s)}" autocomplete=off></label>
 <div class=rf1><span>Color</span><div class=bsw id=ssw></div></div>
 <label class=rf1>Cómo cuenta en el cumplimiento<select name=v>${sel(opts,cur)}</select></label>
 <div class=rf1><span>Vista previa</span><div class=bprev id=spv style="text-align:center"></div></div></div>
 <div class=rfoot2>${n?'':`<button type=button class=rdel data-k=del title="Eliminar" aria-label="Eliminar">${TRASH}</button>`}<span class=g></span><button type=button class=rcancel data-k=close>Cancelar</button><button class=rsave value=ok>Guardar</button></div></form>`;
 document.body.append(d);d.showModal();const q=k=>d.querySelector(k);
 const pv=()=>{const e=q('#spv');e.style.background=st.col;e.style.color=S.ink(st.col);e.textContent=q('[name=s]').value||'—'};
 swRow(q('#ssw'),{get:()=>st.col,set:c=>{st.col=c},change:pv});q('[name=s]').addEventListener('input',pv);
 d.addEventListener('click',e=>{const k=e.target.closest('[data-k]');if(!k)return;
  if(k.dataset.k==='close'){ST.closePop();d.close()}
  else if(k.dataset.k==='del'&&confirm('¿Eliminar este estado? Las casillas que lo usan quedarán vacías.')){D().statuses=D().statuses.filter(y=>y.id!==s.id);S.save();ST.closePop();d.close();render()}});
 q('form').onsubmit=e=>{if(e.submitter?.value!=='ok')return;const name=q('[name=name]').value.trim(),txt=q('[name=s]').value;if(!name||!txt.trim()){e.preventDefault();toast('Nombre y texto son obligatorios');return}
  const vv=q('[name=v]').value,v=vv===''?null:+vv,o={name,s:txt.trim(),color:st.col,v};
  if(n){D().statuses.push({id:S.uid(),...o})}else Object.assign(s,o);S.save();ST.closePop();render()};
 d.onclose=()=>{ST.closePop();d.remove()};q('[name=name]').focus();pv()};
const gform=g=>{const n=!g.id;form(n?'Nuevo objetivo':'Editar objetivo',[{k:'name',l:'Nombre',r:1},{k:'cat',l:'Categoría'},{k:'imp',l:'Importancia',t:'select',o:O(PR)},
  {k:'src',l:'Se mide con',t:'select',o:[['uni','Horas de universidad'],['poker','Horas de póker (juego + estudio)'],['play','Horas de juego'],['study','Horas de estudio de póker'],['manual','Manual'],...((D().core4&&D().core4.areas)||[]).map(a=>['a:'+a.id,'Horas de '+a.name]),...D().habits.map(h=>['h:'+h.id,'Hábito: '+h.name])]},
  {k:'target',l:'Cantidad objetivo',t:'number'},{k:'period',l:'Periodo',t:'select',o:[['week','Semana'],['month','Mes']]},{k:'unit',l:'Unidad (solo manual)'},{k:'progress',l:'Progreso actual (solo manual)',t:'number'},
  {k:'status',l:'Estado',t:'select',o:[['activo','Activo'],['pausado','Pausado'],['completado','Completado']]}],{imp:'n',src:'uni',period:'week',unit:'h',progress:0,status:'activo',...g},
  o=>{const x=n?{id:S.uid()}:g;Object.assign(x,{...o,target:o.target||1,progress:o.progress||0});if(n)D().goals.push(x)},n?null:()=>{D().goals=D().goals.filter(y=>y!==g)})};
const iform=i=>{const n=!i.id;form(n?'Nueva idea':'Editar idea',[{k:'text',l:'Texto',r:1},{k:'cat',l:'Categoría (compras, ideas, proyectos…)'},{k:'ur',l:'Urgencia',t:'select',o:O(UR)},{k:'imp',l:'Importancia',t:'select',o:O(PR)},{k:'due',l:'Fecha límite',t:'date'},{k:'notes',l:'Notas',t:'area'}],
  {ur:'n',imp:'n',...i},o=>{const x=n?{id:S.uid(),st:'open',created:S.today()}:i;Object.assign(x,o);if(n)D().ideas.push(x)},n?null:()=>{D().ideas=D().ideas.filter(y=>y!==i)})};
const sbform=s=>{const n=!s.id;form(n?'Nueva asignatura':'Editar asignatura',[{k:'name',l:'Nombre',r:1},{k:'ar',l:'Archivada',t:'select',o:[['','No'],['1','Sí']]}],{...s,ar:s.archived?'1':''},
  o=>{const x=n?{id:S.uid()}:s;Object.assign(x,{name:o.name,archived:!!o.ar});if(n)D().subjects.push(x)},n?null:()=>{D().subjects=D().subjects.filter(y=>y!==s)})};

/* ---------- vistas ---------- */
const review=()=>{const i=S.stale()[0];if(!i)return'';
 return`<div class=card><b>${esc(i.text)}</b><p class=mu>Hace ${S.daysSince(i.rev||i.created)} días que no revisas esta idea. ¿Sigue interesándote?</p>
 <div class=row><button class=pri data-a=rnow data-id=${i.id}>Retomar ahora</button><button data-a=rlater data-id=${i.id}>Recordar más adelante</button><button data-a=rdate data-id=${i.id}>Programar fecha</button><button data-a=idone data-id=${i.id}>Realizada</button><button data-a=iarch data-id=${i.id}>Archivar</button></div></div>`};
const ideaRow=i=>`<div class=card><div class=row><b class=g>${esc(i.text)}</b><span class=tag>${UR[i.ur]}</span>${i.imp!=='n'?`<span class=tag>Importancia ${PR[i.imp]}</span>`:''}${i.cat?`<span class=tag>${esc(i.cat)}</span>`:''}${i.due?`<span class=tag>Límite ${i.due}</span>`:''}</div>
 ${i.notes?`<small>${esc(i.notes)}</small>`:''}<div class=row><button data-a=idone data-id=${i.id}>Hecha</button><button data-a=iarch data-id=${i.id}>Archivar</button><button data-a=iedit data-id=${i.id}>Editar</button></div></div>`;
const IC={chart:'<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-8"/><path d="M22 20H2"/>',home:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',now:'<circle cx="12" cy="12" r="9"/><path d="m15.500 8.500-2 5-5 2 2-5z"/>',phone:'<rect x="6.500" y="2.500" width="11" height="19" rx="3"/><path d="M10.500 18.500h3"/>',star:'<path d="m12 3 2.700 5.600 6.100.8-4.500 4.200 1.100 6-5.400-3-5.400 3 1.100-6L3.200 9.400l6.100-.8z"/>',layers:'<path d="M12 3 3 8l9 5 9-5z"/><path d="m3 12.500 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',arrow:'<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',palette:'<circle cx="13.500" cy="6.500" r=".8"/><circle cx="17.500" cy="10.500" r=".8"/><circle cx="8.500" cy="7.500" r=".8"/><circle cx="6.500" cy="12.500" r=".8"/><path d="M12 2a10 10 0 1 0 0 20c1.100 0 2-.9 2-2 0-.5-.2-1-.5-1.300-.3-.3-.5-.8-.5-1.300 0-1.100.9-2 2-2h2.300a4 4 0 0 0 4-4C21 6 17 2 12 2z"/>',lab:'<path d="M9 3h6"/><path d="M10 3v6.2L4.6 18.600A1.800 1.800 0 0 0 6.200 21.300h11.600a1.800 1.800 0 0 0 1.600-2.700L14 9.200V3"/><path d="M7.600 15h8.800"/>',act:'<path d="M3 12h4l3-8 4 16 3-8h4"/>',cap:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5"/>',spade:'<path d="M12 3c4 4 8 6.5 8 10a4 4 0 0 1-7 2.5c0 2 .5 4 2 5.5H9c1.5-1.5 2-3.5 2-5.5A4 4 0 0 1 4 13c0-3.5 4-6 8-10z"/>',bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',route:'<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h8"/>',grow:'<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',bulb:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>',wallet:'<path d="M3 7a2 2 0 0 1 2-2h13v4"/><path d="M3 7v10a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1H5a2 2 0 0 1-2-1z"/><circle cx="16" cy="13.5" r="1"/>',book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M8 7h7"/>',cal:'<rect x="3" y="4.5" width="18" height="16" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/><path d="m9 15 2 2 4-4"/>',core:'<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>'};
const ico=(k,c)=>`<svg viewBox="0 0 24 24" width=24 height=24 fill=none stroke="${c}" stroke-width=2 stroke-linecap=round stroke-linejoin=round>${IC[k]}</svg>`;
/* Bloqueo «Acceso restringido» (solo versión de demostración: prof.locked / prof.lockedAreas en js/demo.js) */
const LOCKSVG='<svg class=lksvg viewBox="0 0 24 24" aria-hidden=true><rect x=4.5 y=10.5 width=15 height=10 rx=2.5 /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>';
const LK=S.prof.lock||{title:'Acceso restringido',sub:'En desarrollo...'},LOCKOV=`<div class=lockov role=status><svg viewBox="0 0 24 24" aria-hidden=true><rect x=4.5 y=10.5 width=15 height=10 rx=2.5 /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg><b>${esc(LK.title)}</b><small>${esc(LK.sub)}</small></div>`;
const areaLocked=id=>!!(S.prof.lockedAreas||[]).includes(id),isLocked=r=>(S.prof.locked||[]).includes(r.split('/')[0])||(r.startsWith('area/')&&areaLocked(r.slice(5)));
/* Áreas prioritarias de CORE 4: máximo 4 activas, sin obligación de ocuparlas todas. Cada una abre su módulo existente. */
const CORE4=[{id:'universidad',name:'Universidad',icon:'cap'},{id:'poker',name:'Póker',icon:'spade'}],CORE4_MAX=4;
const c4areas=()=>((D().core4&&D().core4.areas)||CORE4).slice(0,CORE4_MAX);
/* Apariencias de Inicio (solo cambian el aspecto de esta pantalla; los accesos y datos son los mismos). Para añadir una nueva:
   1) una entrada aquí · 2) un bloque CSS `.hm-<id>` / `main.hlk-<id>` en css/app.css. La elegida se guarda en settings.homeLook. */
const HOME_LOOKS=[['original','Original'],['bento','Bento Grid']]; /* Cinematic e Immersive se retiraron del selector (su CSS sigue en app.css por si se retoman); una elección guardada de ellas cae a la predeterminada */
const homeDefault=()=>{const v=(D().settings||{}).homeDefault;return HOME_LOOKS.some(l=>l[0]===v)?v:'original'};
const homeLook=()=>{const v=(D().settings||{}).homeLook;return HOME_LOOKS.some(l=>l[0]===v)?v:homeDefault()};
/* Barra superior (cabecera + navegación): independiente de la apariencia de Inicio. Cada diseño es solo CSS (+ pequeños efectos en navFx); los accesos y datos son los mismos.
   Para añadir uno: una entrada aquí y un bloque `html[data-nav=<id>]` en css/app.css. Se guarda en settings.navLook; la predeterminada, en settings.navDefault. */
const NAV_LOOKS=[['original','Original'],['lin','Línea'],['isl','Isla flotante'],['cap','Cápsulas expansivas'],['edi','Editorial'],['cin','Cinemático'],['dock','Dock con lupa'],['seg','Segmentado + atajos'],['bnt','Cabecera Bento']];
const NAV_ALIGN=[['left','Izquierda'],['center','Centro'],['right','Derecha']];
const navAlign=()=>{const v=(D().settings||{}).navAlign;return NAV_ALIGN.some(a=>a[0]===v)?v:''}; /* '' = la alineación propia de cada diseño */
/* Marco exterior (capa 2 · fábrica; la preferencia vive en settings.frame={s,r,w,m}). Independiente de Inicio y de la barra de navegación. */
const FRAMES={none:['Sin marco',{r:0,w:0,m:0}],original:['Diseño actual',{r:20,w:1,m:16}],sharp:['Esquinas rectas',{r:0,w:1,m:16}],soft:['Ligeramente redondeadas',{r:8,w:1,m:16}],round:['Ampliamente redondeadas',{r:32,w:1,m:16}],diag:['Esquinas diagonales',{r:22,w:1,m:16}],open:['Marco abierto con esquinas',{r:14,w:2,m:16}]};
const FRANGE={r:[0,48,'Radio de las esquinas'],w:[0,8,'Grosor del borde'],m:[0,40,'Margen exterior']};
const frameCur=()=>{const f=(D().settings||{}).frame||{},s=FRAMES[f.s]?f.s:'original',d=FRAMES[s][1],o={s};['r','w','m'].forEach(k=>{const v=Number(f[k]);o[k]=Number.isFinite(f[k])&&f[k]!==null?Math.min(FRANGE[k][1],Math.max(FRANGE[k][0],v)):d[k]});return o};
const frameApply=()=>{const f=frameCur(),h=document.documentElement,st=h.style;h.dataset.frame=f.s;st.setProperty('--fr',f.r+'px');st.setProperty('--fw',f.w+'px');st.setProperty('--fm',f.m+'px');st.setProperty('--fsp',Math.max(0,f.w-1)+'px');st.setProperty('--fbc',f.w>0?'var(--b1,#333e4f)':'transparent')};
const frameIco=k=>{const P={none:'<path d="M5 6h14M5 12h14M5 18h14" stroke-dasharray="2 3"/>',original:'<rect x="3.5" y="4.500" width="17" height="15" rx="4"/>',sharp:'<rect x="3.500" y="4.500" width="17" height="15" rx="0"/>',soft:'<rect x="3.500" y="4.500" width="17" height="15" rx="2"/>',round:'<rect x="3.500" y="4.500" width="17" height="15" rx="7"/>',diag:'<path d="M8 4.500h8l4.500 4.500v6L16 19.500H8L3.500 15V9z"/>',open:'<path d="M3.500 9V6.500a2 2 0 0 1 2-2H9M15 4.500h3.500a2 2 0 0 1 2 2V9M20.500 15v2.500a2 2 0 0 1-2 2H15M9 19.500H5.500a2 2 0 0 1-2-2V15"/>'};return`<svg viewBox="0 0 24 24" width=16 height=16 fill=none stroke=currentColor stroke-width=1.7 stroke-linecap=round stroke-linejoin=round aria-hidden=true>${P[k]}</svg>`};
const frameSec=()=>{const f=frameCur(),mod=f.s!=='original'||['r','w','m'].some(k=>f[k]!==FRAMES.original[1][k]);return`<div class=hmsec><div class=hmsh><b>Marco exterior</b>${mod?'<button type=button class=hmrs data-a=framereset>Restablecer</button>':''}</div>${Object.entries(FRAMES).map(([k,[l]])=>`<div class="hmrow${k===f.s?' on':''}" role=option aria-selected=${k===f.s}><button type=button class=hmsel data-a=framestyle data-v=${k}><i>${k===f.s?'✓':''}</i>${l}<span class=hfi>${frameIco(k)}</span></button></div>`).join('')}</div>`};
/* Apariencia global (capa 2 · fábrica; preferencia en settings.skin). Independiente de Inicio, barra y marco. Solo en modo oscuro. */
const SKINS=[['','Original'],['obsidiana','Obsidiana'],['cristal','Cristal'],['carmesi','Carmesí profundo']];
const SKIN_D={'':'La apariencia actual de AXIS',obsidiana:'Negro mate, plano y compacto',cristal:'Vidrio esmerilado sobre luz roja y azul',carmesi:'Capas elevadas con brillo rojo de marca'};
const skinCur=()=>{const v=(D().settings||{}).skin;return SKINS.some(k=>k[0]===v)?v:''};
const skinApply=()=>{const v=skinCur(),h=document.documentElement;if(v)h.dataset.sk=v;else h.removeAttribute('data-sk')};
const skinSec=()=>{const c=skinCur();return`<div class=hmsec><div class=hmsh><b>Apariencia global</b>${c?'<button type=button class=hmrs data-a=skinreset>Restablecer</button>':''}</div>${SKINS.map(([k,l])=>`<div class="hmrow${k===c?' on':''}" role=option aria-selected=${k===c}><button type=button class=hmsel data-a=skinset data-v="${k}" title="${SKIN_D[k]}"><i>${k===c?'✓':''}</i>${l}</button></div>`).join('')}<small class=hmnote style="padding-top:2px">Se aplica en modo oscuro.</small></div>`};
const navDefault=()=>{const v=(D().settings||{}).navDefault;return NAV_LOOKS.some(l=>l[0]===v)?v:'original'};
const navLook=()=>{const v=(D().settings||{}).navLook;return NAV_LOOKS.some(l=>l[0]===v)?v:navDefault()};
const NAVIC={inicio:'home',habitos:'cal',core4:'core',universidad:'cap',poker:'spade',ahora:'now',urgente:'bell',memoria:'layers',cuentas:'wallet',plan:'cal',objetivos:'core',ideas:'bulb'};
const EMB=/[?&]m=1\b/.test(location.search); /* vista previa móvil: la propia AXIS cargada en un marco de móvil */
/* ---------- Bento Grid (apariencia de Inicio): mismos datos y accesos; solo cambia la composición ---------- */
const BX={W:1000,H:800,F:[773,283],N:9};
/* Líneas del Habit Tracker: haz de curvas que converge en un punto focal. Con cursor (m=[x,y], a=0..1) se atraen suavemente hacia él. */
const bxLines=(m,a)=>{const {F,N}=BX,out=[];
 for(let i=0;i<N;i++){const t=i/(N-1),y0=560+330*t,c1=[300,40+260*t],c2=[600,170+130*t],yR=150+190*(1-t),r1=[F[0]+(F[0]-c2[0])*.55,F[1]+(F[1]-c2[1])*.55],r2=[900,yR+50];
  const seg=(p0,p1,p2,p3,n)=>{const o=[];for(let k=0;k<=n;k++){const u=k/n,v=1-u,x=v*v*v*p0[0]+3*v*v*u*p1[0]+3*v*u*u*p2[0]+u*u*u*p3[0],y=v*v*v*p0[1]+3*v*v*u*p1[1]+3*v*u*u*p2[1]+u*u*u*p3[1];o.push([x,y])}return o};
  const pts=seg([-30,y0],c1,c2,F,34).concat(seg(F,r1,r2,[1030,yR],26).slice(1));
  let d='';pts.forEach(([x,y],k)=>{if(m&&a>.002){const dx=m[0]-x,dy=m[1]-y,w=Math.exp(-(dx*dx+dy*dy)/(2*170*170))*.3*a;x+=dx*w;y+=dy*w}d+=(k?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)});
  out.push(d)}return out};
const bxRing=(p,n,l)=>{const C=2*Math.PI*30;return`<span class=bxr title="${esc(n)}${p==null?'':' · '+Math.round(p*100)+' %'}"><svg viewBox="0 0 72 72" aria-hidden=true><circle class=tk cx=36 cy=36 r=30 /><circle class=ar cx=36 cy=36 r=30 style="stroke-dasharray:${p?(C*p).toFixed(1):0} ${C.toFixed(1)};${p?'':'stroke-opacity:0'}" /></svg><small>${esc(n)}</small></span>`};
/* progreso real de un área CORE 4: objetivos activos del área; si no hay, hábitos asociados; si no hay nada, sin arco */
const c4prog=a=>{const rx=a.match?new RegExp(a.match,'i'):null,K=C4KIND[a.id]||{kinds:[],goal:()=>false},[w]=S.range('week'),
 gs=(rx?D().goals.filter(g=>g.status==='activo'&&g.cat===a.name):D().goals.filter(g=>g.status==='activo'&&g.src!=='manual'&&!g.src.startsWith('h:')&&K.goal(g.src))).filter(g=>g.target>0);
 if(gs.length)return gs.reduce((n,g)=>n+Math.min(1,S.goalProg(g)/g.target),0)/gs.length;
 if(rx){const hs=S.habits().filter(h=>rx.test(h.name)),tg=hs.reduce((n,h)=>n+S.target(h,w),0);if(tg>0)return Math.min(1,hs.reduce((n,h)=>n+S.weekCount(h,w),0)/tg)}
 return null};
const bxWeekPct=()=>{const w=S.wk(S.today()),hs=D().habits.filter(h=>!h.archived&&S.target(h,w)>0);return hs.length?hs.reduce((n,h)=>n+Math.min(1,S.weekCount(h,w)/S.target(h,w)),0)/hs.length:null};
/* Habit Analytics (tarjeta): mapa anual SIN fechas, números ni leyenda. Cada celda es un día: intensidad = hábitos realizados ÷ hábitos con historial ese día
   (solo registros reales; sin registro = celda neutra; los días futuros quedan vacíos). El % global usa el mismo criterio que Habit Analytics (1 año). */
const bxYear=()=>{const AN=window.AXISAnalytics;if(!AN)return null;const ix=AN.index(),t=ix.today,start=S.addD(t,-364),g0=S.wk(start),hs=S.habits().filter(h=>Number(h.target)>0);
 let pl=0,cp=0;hs.forEach(h=>{const st=AN.stats(h,365,ix);pl+=st.planned;cp+=st.capped});
 const begs=hs.map(h=>AN.begin(h,ix)),cs=[];
 for(let c=0;c<53;c++)for(let r=0;r<7;r++){const d=S.addD(g0,c*7+r);if(d<start||d>t){cs.push('<i class=e></i>');continue}
  let act=0,done=0,rec=0;hs.forEach((h,i)=>{const b=begs[i];if(!b||d<b)return;act++;const k=AN.kind(S.log(h.id,d));if(k==='x')done++;if(k!=='n')rec++});
  const p=S.parse(d),lb=String(p.getDate()).padStart(2,'0')+'/'+String(p.getMonth()+1).padStart(2,'0'),v=!rec?0:done===0?1:done/act<.34?2:done/act<.67?3:4;
  cs.push(`<i class="v${v}" data-tip="${lb}"></i>`)}
 return{pc:pl?cp/pl:null,grid:cs.join('')}};
const bento=pick=>{const pc=bxWeekPct(),YR=bxYear(),A=c4areas(),rem=R.pending().filter(r=>r.due===S.today()).length,nn=MEM.data().notes.filter(n=>!n.done).length,now=new Date(),h=now.getHours(),
 gr=h<6||h>=20?'Buenas noches':h<13?'Buenos días':'Buenas tardes',dt=now.toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'}).replace(/\./g,'').replace(',',''),
 tile=(r,cls,inner,ic)=>isLocked(r)?`<div class="bx ${cls} locked" inert aria-disabled=true>${inner}<span class=lockov role=status aria-label="${esc(LK.title)}"><svg viewBox="0 0 24 24" aria-hidden=true><rect x=4.5 y=10.5 width=15 height=10 rx=2.5 /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg></span></div>`:`<a class="bx ${cls}" href="#${r}">${inner}</a>`,
 ln=bxLines(null,0).map(d=>`<path d="${d}" />`).join('');
 return`<div class="hmain hm-bento"><div class=bxh><small>${gr} · ${dt}</small></div><div class=bxg>
 ${tile('habitos','bx-hab',`<svg class=bxl viewBox="0 0 1000 800" preserveAspectRatio="xMidYMid slice" aria-hidden=true>${ln}</svg><span class=bxarr>${ico('arrow','currentColor')}</span><span class=bxn>01</span><b class=bxt>Habit Tracker</b><span class=bxp>${pc==null?'<span>–</span>':'<span>'+Math.round(pc*100)+'<i>%</i></span>'}<small>semana</small></span>`)}
 ${tile('core4','bx-c4',`<span class=bxn>02</span><b class=bxt>CORE 4</b><span class=bxrs>${A.map(a=>bxRing(c4prog(a),a.name)).join('')}</span>`)}
 ${tile('urgente','bx-rem',`<span class=bxi>${ico('bell','currentColor')}</span><b>Recordatorios</b><small>${rem} hoy</small>`)}
 ${tile('memoria','bx-mem',`<span class=bxi>${ico('layers','currentColor')}</span><b>Memoria externa</b><small>${nn} ${nn===1?'nota':'notas'}</small>`)}
 ${tile('habitos/analytics','bx-an',`<span class=bxah><span class=bxai>${ico('chart','currentColor')}<b>Habit Analytics</b></span><span class=bxap>${YR&&YR.pc!=null?Math.round(YR.pc*100)+'<i>%</i>':'–'}</span></span><span class=bxhm role=img aria-label="Mapa de actividad del último año">${YR?YR.grid:''}</span>`)}
 ${tile('habitlab','bx-lab',`<span class=bxi>${ico('lab','currentColor')}</span><b>HABIT LAB</b><small>Análisis de hábitos</small>`)}
 </div>${pick()}</div>`};
/* interacción de las líneas: el cursor las atrae con suavidad; solo se anima mientras hay movimiento */
{let card=null,cur=[0,0],tg=[0,0],a=0,ta=0,raf=0,paths=null;
 const map=e=>{const r=card.getBoundingClientRect(),s=Math.max(r.width/BX.W,r.height/BX.H),ox=(r.width-BX.W*s)/2,oy=(r.height-BX.H*s)/2;return[(e.clientX-r.left-ox)/s,(e.clientY-r.top-oy)/s]};
 const step=()=>{raf=0;if(!card||!card.isConnected){card=null;return}cur[0]+=(tg[0]-cur[0])*.14;cur[1]+=(tg[1]-cur[1])*.14;a+=(ta-a)*.1;
  const d=bxLines(cur,a);paths.forEach((p,i)=>p.setAttribute('d',d[i]));
  if(Math.abs(tg[0]-cur[0])>.4||Math.abs(tg[1]-cur[1])>.4||Math.abs(ta-a)>.004)raf=requestAnimationFrame(step);else if(ta===0){const z=bxLines(null,0);paths.forEach((p,i)=>p.setAttribute('d',z[i]))}};
 const go=()=>{if(!raf)raf=requestAnimationFrame(step)};
 document.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const c=e.target.closest&&e.target.closest('.bx-hab');
  if(!c){if(card&&ta){ta=0;go()}return}
  if(c!==card){card=c;paths=[...c.querySelectorAll('.bxl path')];const m=map(e);cur=m.slice();a=0}
  tg=map(e);ta=1;go()});
 document.addEventListener('pointerout',e=>{if(card&&e.target.closest&&e.target.closest('.bx-hab')&&!(e.relatedTarget&&card.contains(e.relatedTarget))){ta=0;go()}})}
const home=()=>{S.ensureWeek(S.wk(S.today()));const IM=window.AXIS_IMAGES||{},CI=IM.cards||{},LK2=homeLook(),OR=LK2==='original';
 const arr=`<i class=barr aria-hidden=true>${ico('arrow','currentColor')}</i>`;
 const big=(r,t,i,sub,im)=>`<a class=bcard href="#${r}"><span class=bph${im&&im.src?` style="background-image:url('${im.src}');background-position:${im.pos||'50% 50%'}"`:''}></span><span class=btx><span class=bt>${ico(i,'#DC2626')}<b>${t}</b></span><small>${sub}</small></span>${arr}</a>`;
 const small=(r,t,i,c0,sub)=>{const c=S.prof.iconColor||c0;return isLocked(r)?`<div class="scard locked" inert aria-disabled=true>${ico(i,c)}<b>${t}</b><span class=lockov role=status aria-label="${esc(LK.title)}"><svg viewBox="0 0 24 24" aria-hidden=true><rect x=4.5 y=10.5 width=15 height=10 rx=2.5 /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg></span></div>`:`<a class=scard href="#${r}">${ico(i,c)}<span class=stx><b>${t}</b>${sub?`<small class=ssub>${sub}</small>`:''}</span>${arr}</a>`};
 const hero=`<div class=hh><svg class=axm viewBox="0 0 100 100" width="50" height="50" aria-hidden="true"><mask id="axm2" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><rect width="100" height="100" fill="#fff"/><line x1="-18.84" y1="91" x2="113.81" y2="1.53" stroke="#000" stroke-width="7"/></mask><rect x="6" y="6" width="88" height="88" rx="24" fill="currentColor" mask="url(#axm2)"/><circle cx="72.35" cy="29.49" r="6.6" fill="#dc2626"/></svg><h1>AXIS</h1><div class=hsub><p class="sl${S.prof.blurSlogan?' blur':''}">${OR?'RECLAIM YOUR TIME, RECLAIM YOUR FOCUS.':'RECLAIM YOUR TIME. RECLAIM YOUR FOCUS.'}</p><hr><p class="pl${S.prof.blurTagline?' blur':''}">${S.prof.tagline||'Awareness · Intelligence · Solution · Action'}</p></div></div>`;
 const lookRows=(list,cur,def,act,dact)=>list.map(([k,l])=>`<div class="hmrow${k===cur?' on':''}" role=option aria-selected=${k===cur}><button type=button class=hmsel data-a=${act} data-v=${k}><i>${k===cur?'✓':''}</i>${l}</button><button type=button class="hmdf${k===def?' on':''}" data-a=${dact} data-v=${k} title="${k===def?'Apariencia predeterminada':'Establecer como predeterminada'}" aria-label="${k===def?'Predeterminada':'Establecer como predeterminada'}: ${l}" aria-pressed=${k===def}>${ico('star','currentColor')}</button></div>`).join('');
 const hsec=(t,cur,def,list,act,dact,rst)=>`<div class=hmsec><div class=hmsh><b>${t}</b>${cur!==def?`<button type=button class=hmrs data-a=${rst}>Restablecer</button>`:''}</div>${lookRows(list,cur,def,act,dact)}</div>`;
 const pick=()=>`<div class=hmlook>${EMB?'':`${S.prof.lockMobile?`<button type=button class="hmlb hmmob lk" aria-disabled=true tabindex=-1 title="${esc(LK.title)}">${ico('phone','currentColor')}<span>Vista móvil</span>${LOCKSVG}</button>`:`<button type=button class="hmlb hmmob" data-a=mobopen title="Simular la pantalla de un móvil (390 × 844)">${ico('phone','currentColor')}<span>Vista móvil</span></button>`}`}<button type=button class=hmlb data-a=hmlkopen aria-haspopup=listbox aria-expanded=${!!ui.hmlk}>${ico('palette','currentColor')}<span>Elegir apariencia</span></button>${ui.hmlk?`<div class=hmpop role=listbox aria-label="Elegir apariencia"><div class=hmph>${ico('palette','currentColor')}<b>Elegir apariencia</b></div>${hsec('Barra de navegación',navLook(),navDefault(),NAV_LOOKS,'navlook','navdef','navreset').replace(/<\/div>$/,`<div class=hmal><span>Alineación de los botones</span><div class=hmseg role=group aria-label="Alineación de los botones de navegación">${NAV_ALIGN.map(([k,l])=>`<button type=button class="${navAlign()===k?'on':''}" data-a=navalign data-v=${k} aria-pressed=${navAlign()===k}>${l}</button>`).join('')}</div></div></div>`)}${hsec('Apariencia de Inicio',LK2,homeDefault(),HOME_LOOKS,'hmlook','hmdef','hmreset')}${frameSec()}${skinSec()}<small class=hmnote>Las elecciones son independientes y se combinan. ${ico('star','currentColor')} marca la predeterminada.</small></div>`:''}</div>`;
 if(LK2==='bento')return bento(pick);
 return`<div class="hmain hm-${LK2}">${hero}
 <section class=hsec><h3>CORE</h3><div class=bgrid>${big('habitos','Habit Tracker','cal','Ejecución diaria',CI.habitos)}${big('core4','CORE 4','core',esc(c4areas().map(a=>a.name).join(' · ')),CI.core4)}</div></section>
 <section class=hsec><div class="sgrid s22">${[small('urgente','Recordatorios','bell','#FFB000','Compromisos y fechas límite'),small('memoria','Memoria externa',OR?'bulb':'layers','#3D7BFF','Capturar y organizar'),small('cuentas','Balance de cuentas','wallet','#3D7BFF','Control financiero'),small('habitlab','HABIT LAB','lab','#dc2626','Análisis y mejora de hábitos')].join('')}</div></section>${pick()}</div>`};
/* CORE 4: visión general con la información que ya existe (horas, objetivos y recomendaciones del motor actual) */
const C4KIND={universidad:{kinds:['uni'],goal:k=>k==='uni'},poker:{kinds:['play','study'],goal:k=>['poker','play','study'].includes(k)}};
const core4=()=>{const[w,we]=S.range('week'),sug=S.suggest(120).filter(x=>x.act.t==='timer'),A=c4areas(),DA=!!(D().core4&&D().core4.areas);
 /* áreas definidas como datos (versión de demostración): objetivos por categoría = nombre del área; hábitos asociados por patrón */
 const card=a=>{const rx=a.match?new RegExp(a.match,'i'):null,K=C4KIND[a.id]||{kinds:[],goal:()=>false},hs=rx?S.habits().filter(h=>rx.test(h.name)):[],
  hrs=rx?[...(a.activities?[['Horas',S.fmt(S.mins('a:'+a.id,w,we))]]:[]),['Hábitos',`${hs.reduce((n,h)=>n+S.weekCount(h,w),0)}/${hs.reduce((n,h)=>n+S.target(h,w),0)}`]]:a.id==='universidad'?[['Estudio',S.mins('uni',w,we)]]:[['Juego',S.mins('play',w,we)],['Estudio',S.mins('study',w,we)]],
  gs=rx?D().goals.filter(g=>g.status==='activo'&&g.cat===a.name):D().goals.filter(g=>g.status==='activo'&&g.src!=='manual'&&!g.src.startsWith('h:')&&K.goal(g.src)),
  pend=rx?S.suggest(1440).filter(x=>x.src==='habit'&&rx.test(x.title)).slice(0,3):sug.filter(x=>K.kinds.includes(x.act.kind)).slice(0,3);
  const lk=areaLocked(a.id);
  return`<${lk?'div class="c4card locked" inert aria-disabled=true':`a class=c4card href="#${a.activities?'area/'+a.id:rx?'habitos':a.id}"`}><span class=c4h><span class=c4i>${ico(a.icon,'#DC2626')}</span><span class=c4t><b>${esc(a.name)}</b><small>Área prioritaria</small></span></span>
  <span class=c4b><span class=c4k>Esta semana</span><span class=c4hrs>${hrs.map(([l,m])=>`<span><b>${typeof m==='string'?m:S.fmt(m)}</b><small>${l}</small></span>`).join('')}</span>
  <span class=c4k>Objetivos</span>${gs.map(g=>{const p=S.goalProg(g);return`<span class=c4g><span class=row><span class=g>${esc(g.name)}</span><small>${+p.toFixed(1)} / ${g.target} ${S.gunit(g)} · ${g.period==='week'?'semana':'mes'}</small></span>${bar(p/g.target)}</span>`}).join('')||'<small class=mu>Sin objetivos activos</small>'}
  <span class=c4k>Acciones pendientes</span>${pend.map(x=>`<span class=c4p><b>${esc(x.title)}</b><small>${esc(x.why)}</small></span>`).join('')||'<small class=mu>Sin acciones pendientes</small>'}</span>${lk?LOCKOV:''}</${lk?'div':'a'}>`};
 return`<div class=hmain><div class=hb><h2>CORE 4</h2><span class=mu>Dirección y objetivos fundamentales · ${A.length} de ${CORE4_MAX} áreas activas</span>${DA?'<span class=g></span><button class=ghost data-a=c4edit>Editar áreas</button>':''}</div><div class=c4grid>${A.map(card).join('')}</div></div>`};
const sh=d=>S.parse(d).toLocaleDateString('es-ES',{day:'numeric',month:'short'}),eur=n=>(+n).toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
const parseHM=s=>{s=s.trim();if(!s)return 0;const m=s.match(/^(\d{1,3}):(\d{1,2})$/);if(m)return+m[2]<60?m[1]*60+ +m[2]:null;return/^\d{1,2}$/.test(s)?s*60:null};
const wkbar=(title,extra,after)=>`<div class=hb><h2>${title}</h2><button data-a=wk data-n=-1>‹</button><b>${sh(week)} – ${sh(S.addD(week,6))}</b><button data-a=wk data-n=1>›</button>${week===S.wk(S.today())?'':'<button data-a=wkcur>Hoy</button>'}${after||''}<span class=g></span>${extra||''}</div>`;
const tin=(k,r,d,m)=>`<td><input class=tc data-k=${k} data-r="${r||''}" data-d=${d} value="${m?S.hm(m):''}" placeholder="–" autocomplete=off></td>`;
const tdays=()=>DN.map((n,i)=>`<th${S.addD(week,i)===S.today()?' style="color:var(--ac)"':''}>${n} ${+S.addD(week,i).slice(8)}</th>`).join('');
let _cv;const tw=(t,f)=>{_cv=_cv||document.createElement('canvas').getContext('2d');_cv.font=f;return Math.ceil(_cv.measureText(t).width)};
const FONT=(w,s)=>`${w} ${s}px ${getComputedStyle(document.body).fontFamily}`;
const CW=k=>k==='hab'?((D().settings.hab||{}).cols||[]):((D().settings.tcols||{})[k]||[]);
const tcols=(k,auto)=>{const cu=CW(k);return auto.map((a,i)=>cu[i]>0?cu[i]:a)};
const ttable=(key,auto,heads,body)=>{const w=tcols(key,auto);return`<div class=scroll><table class="ht tt${key==='pok'?' pk':''}" data-t=${key} data-sp=6 style="width:${w.reduce((a,b)=>a+b,0)+6*(w.length+1)}px"><colgroup>${w.map(x=>`<col style="width:${x}px">`).join('')}</colgroup><tr>${heads.map((t,i)=>`<th>${t}<i class=rzc data-c=${i}></i></th>`).join('')}</tr>${body}</table></div>`};
const dheads=()=>DN.map((n,i)=>S.addD(week,i)===S.today()?`<span style="color:var(--ac)">${n} ${+S.addD(week,i).slice(8)}</span>`:`${n} ${+S.addD(week,i).slice(8)}`);
const fdate=d=>d.split('-').reverse().join('/');
/* Espacio de trabajo común: lo usan Universidad (configuración UNI) y las áreas de CORE 4. c = configuración del espacio. */
const wspace=c=>{const w=week,e=S.addD(w,6),subs=c.rows(w,e),arA=c.ar?` data-ar=${c.ar}`:'',[m0,m1]=S.range('month'),[y0,y1]=S.range('year');
 const auto=[Math.max(110,...subs.map(s=>tw(s.name,FONT(700,14))+30),tw('TOTAL DÍA',FONT(700,14))+30),120,120,120,120,120,120,120,100];
 const body=subs.map(s=>`<tr><td class=hn style="background:${c.color};color:#111"><a href=# data-a=${c.edit} data-id=${s.id}${arA}>${esc(s.name)}</a></td>${DN.map((_,i)=>tin(c.kind,s.id,S.addD(w,i),S.mins(c.kind,S.addD(w,i),S.addD(w,i),s.id))).join('')}<td class=tot>${S.hm(S.mins(c.kind,w,e,s.id))}</td></tr>`).join('')+
  `<tr class=sum><td class=hn>TOTAL DÍA</td>${DN.map((_,i)=>`<td class=tot>${S.hm(S.mins(c.kind,S.addD(w,i),S.addD(w,i)))}</td>`).join('')}<td class=tot style="color:var(--ac)">${S.hm(S.mins(c.kind,w,e))}</td></tr>`;
 const ur=R.pending().filter(r=>r.area===c.remArea).sort((a,b)=>(a.due||'9').localeCompare(b.due||'9')||(a.time||'').localeCompare(b.time||''));
 return`<div class=cwrap><div class=cin>`+wkbar(c.title,`<button class=pri data-a=${c.add}${arA}>${c.addLabel}</button>${c.hextra||''}<button class=ghost data-a=treset data-t=${c.key} title="Restablecer tamaños">⟲ Tamaños</button>`)+ttable(c.key,auto,[c.head,...dheads(),'Total'],body)+
 `<div class="row cnts"><span class=card>Semana <b>${S.hm(S.mins(c.kind,w,e))}</b></span><span class=card>Mes <b>${S.hm(S.mins(c.kind,m0,m1))}</b></span><span class=card>Año <b>${S.hm(S.mins(c.kind,y0,y1))}</b></span><small>Escribe las horas como HH:MM (ej. 1:30) y pulsa Enter.</small></div>${c.extra||''}
 <div class=urem><div class=row><b class=g>${c.remTitle}</b><button class=pri data-a=urnew${arA}>+ Recordatorio</button></div><table class=ct><tr><th>Fecha</th><th>Recordatorio</th><th>Quedan</th></tr>${ur.map(r=>{const l=R.left(r.due,r.time);return`<tr class=urr data-a=uredit data-id=${r.id}><td>${r.due?fdate(r.due)+(r.time?' '+r.time:''):'—'}</td><td>${esc(r.title)}</td><td><span class=rnc data-cd data-due="${r.due}" data-time="${r.time}" data-u="${l.u}">${l.text}</span></td></tr>`}).join('')||'<tr><td colspan=3 class=mu>Sin recordatorios.</td></tr>'}</table></div></div></div>`};
const uni=()=>wspace({title:'Universidad',key:'uni',kind:'uni',head:'Asignatura',color:'#ff6b6b',rows:(w,e)=>D().subjects.filter(s=>!s.archived||S.mins('uni',w,e,s.id)),add:'sbnew',addLabel:'+ Asignatura',edit:'sbedit',remTitle:'Recordatorio UNI',remArea:'uni'});
/* ---------- Espacios de trabajo de las áreas de CORE 4 (versión de demostración; datos en d.core4.areas, registros en d.sessions con kind 'a:<id>') ---------- */
const areaById=id=>((D().core4&&D().core4.areas)||[]).find(a=>a.id===id);
const areaWs=id=>{const a=areaById(id);if(!a)return'<div class=hb><h2>Área no encontrada</h2></div><p class=mu>Vuelve a <a href="#core4">CORE 4</a>.</p>';
 const k='a:'+a.id,w=week,e=S.addD(w,6),lab=a.rowLabel||'Categoría',acts=(a.activities||[]).filter(x=>!x.archived||S.mins(k,w,e,x.id));
 return wspace({title:a.name,key:'a-'+a.id,kind:k,head:lab,color:a.color||'#60a5fa',rows:()=>acts,add:'wsadd',addLabel:'+ '+lab,edit:'wsedit',ar:a.id,
  extra:acts.length?'':`<p class=mu>Aún no hay ${lab.toLowerCase()}s. Pulsa «+ ${lab}» para añadir la primera.</p>`,remTitle:'Recordatorios de '+esc(a.name),remArea:k})};
const wsform=(ar,x)=>{const a=areaById(ar);if(!a)return;const n=!x.id,lab=a.rowLabel||'Actividad';
 form(n?'Nueva '+lab.toLowerCase():'Editar '+lab.toLowerCase(),[{k:'name',l:'Nombre',r:1},{k:'ar',l:'Archivada',t:'select',o:[['','No'],['1','Sí']]}],{...x,ar:x.archived?'1':''},
  o=>{const y=n?{id:S.uid()}:x;Object.assign(y,{name:o.name,archived:!!o.ar});if(n)(a.activities=a.activities||[]).push(y)},
  n?null:()=>{a.activities=a.activities.filter(y=>y!==x);D().sessions=D().sessions.filter(s=>!(s.kind==='a:'+a.id&&s.ref===x.id))})};
/* ---------- AXIS Reminders · interfaz (almacenamiento y programación viven en reminders.js) ---------- */
const BELL='<svg viewBox="0 0 24 24" width=20 height=20 fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>';
const URGL={ovr:'Vencido',u1:'Menos de 1 h',u2:'Hoy',u3:'Próximos días',u4:'Con margen',none:'Sin fecha'};
const atag=a=>a==='uni'?'<span class=rtag>Universidad</span>':a&&a.startsWith('a:')?`<span class=rtag>${esc((areaById(a.slice(2))||{}).name||'Área')}</span>`:'',
 AREAOPTS=()=>D().core4&&D().core4.areas?[['general','General'],...D().core4.areas.map(a=>['a:'+a.id,a.name])]:[['general','General'],['uni','Universidad']];
const rdate=(due,time)=>{if(!due)return'';const d=S.parse(due),sy=d.getFullYear()===new Date().getFullYear();return d.toLocaleDateString('es-ES',sy?{day:'numeric',month:'long'}:{day:'numeric',month:'long',year:'numeric'})+' · '+(time||'todo el día')};
const rlinkHtml=a=>a.map(l=>{let h=l.url;try{h=new URL(l.url).hostname.replace(/^www\./,'')}catch(e){}return`<a class=rlink href="${esc(l.url)}" target=_blank rel="noopener noreferrer" title="${esc(l.url)}"><svg viewBox="0 0 24 24" width=13 height=13 fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/></svg><span>${esc(h)}</span></a>`}).join('');
const remCard=r=>{const l=R.left(r.due,r.time),rep=r.repeat&&r.repeat.unit!=='none',al=(r.alerts||[]).length,u=r.done?'':l.u,lk=R.linksOf(r),ex=ui.rexp===r.id,hl=ui.rhl===r.id,more=!!r.notes||lk.length;
 const RN={day:'cada día',week:'cada semana',month:'cada mes',year:'cada año',wdays:'días concretos'};
 return`<article class="rcard${r.done?' dn':''}${r.urgent?' urg':''}${hl?' hl':''}${ex?' ex':''}" data-rid="${r.id}" data-u="${u}">
 <div class=rch>${r.done?`<button class=rck data-a=rreopen data-id="${r.id}" title="Reabrir" aria-label="Reabrir">✓</button>`:''}<b class=rct title="${esc(r.title)}">${esc(r.title)}</b>${r.urgent&&!r.done?'<span class=rbadge title="Urgente">Urgente</span>':''}</div>
 ${r.done?'<div class="rcc nd">Completado</div>':!r.due?'<div class="rcc nd">Sin fecha límite</div>':`<div class=rcc>${esc(rdate(r.due,r.time))}</div><div class=rcd><span class=rnc data-cd data-long data-due="${r.due}" data-time="${r.time}" data-u="${l.u}">${R.leftLong(r.due,r.time).text}</span></div>`}
 ${r.notes?`<div class=rcn data-a=rexp data-id="${r.id}" title="${ex?'Contraer':'Ver completa'}">${esc(r.notes)}</div>`:''}
 ${lk.length?`<div class=rlinks>${rlinkHtml(lk)}</div>`:''}
 <div class=rcm>${u&&u!=='none'?`<span class=rui data-u="${u}"><i></i>${URGL[u]}</span>`:''}${atag(r.area)}${rep?`<span class=rtag>↻ ${RN[r.repeat.unit]||''}${r.repeat.every>1?' ×'+r.repeat.every:''}</span>`:''}${al?`<span class=rtag>${al} ${al===1?'aviso previo':'avisos previos'}</span>`:''}${r.snoozeAt?`<span class=rtag title="Próximo aviso">pospuesto · ${new Date(r.snoozeAt).toLocaleString('es-ES',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</span>`:''}${r.mem?'<span class=rtag>Memoria externa</span>':''}</div>
 <div class=rcf>${r.done?'':`<button type=button class=rok data-a=rdone data-id="${r.id}" title="Confirmar que está realizado (cancela los avisos pendientes)">✓ Realizado</button><button type=button class=rsn data-a=rsnmenu data-id="${r.id}" aria-haspopup=listbox aria-expanded=false>Posponer ${CHEV}</button>`}<span class=g></span><button class=rib data-a=redit data-id="${r.id}" title="Editar" aria-label="Editar">${PEN}</button><button class=rib data-a=rdel data-id="${r.id}" title="Eliminar" aria-label="Eliminar">${TRASH}</button></div></article>`};
const rgroups=(L,V,dated)=>{const cmp=dated?(a,b)=>(R.dueAt(a)||8e15)-(R.dueAt(b)||8e15):(a,b)=>String(a.created).localeCompare(String(b.created)),
 U=L.filter(x=>x.urgent).sort(cmp),N=L.filter(x=>!x.urgent).sort(cmp),g=(k,t,A)=>A.length?`<section class="rgrp" data-g=${k}><h3 class=rgh>${t} · ${A.length}</h3><div class=rgrid data-v=${V} style="--c:${V}">${A.map(remCard).join('')}</div></section>`:'';
 return g('urg','URGENTES',U)+g('nor','NORMALES',N)};
const remView=()=>{const t=ui.rtab||'p',P=R.pending(),dated=P.filter(x=>x.due),undated=P.filter(x=>!x.due),H=R.history(),V=R.view(),so=R.soundOn();
 const tabs=[['p','Pendientes',dated.length],['n','Sin fecha límite',undated.length],['h','Historial',H.length]];
 let body;if(t==='h')body='<div class=rlist>'+(H.map(h=>`<div class="rrow dn"><span class=rck>✓</span><div class=rmain><b>${esc(h.title)}</b><small class=rmeta>${atag(h.area)}${h.due?esc(R.when(h.due,h.time)):'Sin fecha límite'} · completado ${new Date(h.doneAt).toLocaleString('es-ES',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</small></div><span class=racts>${h.kind==='item'?`<button data-a=rreopen data-id="${h.id}">Reabrir</button><button class=rib data-a=rdel data-id="${h.id}" title="Eliminar" aria-label="Eliminar">${TRASH}</button>`:`<button class=rib data-a=rlogdel data-id="${h.id}" title="Quitar del historial" aria-label="Quitar">${TRASH}</button>`}</span></div>`).join('')||'<p class=mu>Aún no has completado ningún recordatorio.</p>')+'</div>';
 else{const L=t==='n'?undated:dated;body=L.length?rgroups(L,V,t!=='n'):`<p class=mu>${t==='n'?'No hay tareas sin fecha límite.':'No hay recordatorios pendientes.'}</p>`}
 return`<div class=hb>${ico('bell','#fbbf24')}<h2 style="color:#fbbf24">Recordatorios</h2><span class=mu>${P.length} pendientes</span><span class=g></span><button class=pri data-a=rnew>+ Nuevo recordatorio</button></div>
 <div class=rtop><div class=rtabs>${tabs.map(([k,l,n])=>`<button class="${t===k?'on':''}" data-a=rtab data-t=${k}>${l}<i>${n}</i></button>`).join('')}</div>
 <div class=rsnd role=group aria-label="Sonido de aviso"><span>Sonido</span><button type=button role=switch class="tg${so?' on':''}" aria-checked=${so} data-a=rsound aria-label="Sonido de notificación"><i></i></button><button type=button class=rtest data-a=rsndtest>Probar</button></div>
 ${t==='h'?'':`<div class=rview role=group aria-label="Densidad de tarjetas"><span>Vista</span>${[2,3,4].map(n=>`<button class="${V===n?'on':''}" data-a=rview data-v=${n} aria-pressed=${V===n} title="${n} tarjetas por fila">${n}</button>`).join('')}</div>`}</div>${body}
 <p class="mu rfoot">Avisos internos mientras AXIS está abierto · Los avisos no atendidos se recuperan al volver · Notificaciones externas desactivadas</p>`};
const WD=[['L',1,'Lunes'],['M',2,'Martes'],['X',3,'Miércoles'],['J',4,'Jueves'],['V',5,'Viernes'],['S',6,'Sábado'],['D',0,'Domingo']];
function rform(x){const n=!x.id,rp=x.repeat||{unit:'none',every:1},mode0=rp.unit==='none'?'none':rp.unit==='wdays'?'wdays':rp.unit==='year'?'year':(rp.every>1?'custom':rp.unit);
 const st={alerts:[...(x.alerts||[])].map(Number),urgent:!!x.urgent,links:R.linksOf(x).map(l=>l.url),days:[...(rp.days||[])],mode:mode0,cu:['day','week','month'].includes(rp.unit)?rp.unit:'day',ce:rp.every||2};
 const d=document.createElement('dialog');d.className='rdlg rdl2';
 d.innerHTML=`<form method=dialog class="rmd cp"><div class=rhd><span class=rbell>${BELL}</span><h3>${n?'Nuevo recordatorio':'Editar recordatorio'}</h3><button type=button class=rclose data-k=close aria-label="Cerrar">✕</button></div>
 <div class=rbody><input name=title maxlength=200 placeholder="Nombre de la tarea" aria-label="Tarea" value="${esc(x.title||'')}" autocomplete=off>
 <textarea name=notes rows=4 maxlength=5000 placeholder="Descripción e instrucciones (opcional). Puedes usar varias líneas." aria-label="Descripción e instrucciones">${esc(x.notes||'')}</textarea>
 <div class=rf1><span>Enlaces <small>· se abren en otra pestaña (solo http/https)</small></span><div id=rlk class=rlkl></div><button type=button class=rlkadd data-k=lkadd>+ Añadir enlace</button></div>
 <div class=rtwo><label class=rf1>Fecha límite<input name=due type=date value="${esc(x.due||'')}"></label><label class=rf1>Hora<input name=time type=time value="${esc(x.time||'')}"></label></div>
 <div class=rf1><span>Avisos previos <small id=rhint>· opcionales · sin fecha no hay avisos</small></span><div class=ropts id=ral></div><p class=rmain2 id=rmain></p><div class=rcus id=rcw hidden><input id=rcn type=number min=1 max=999 value=2 aria-label="Cantidad"><select id=rcu><option value=1>minutos</option><option value=60>horas</option><option value=1440>días</option><option value=10080>semanas</option></select><button type=button id=rca>Añadir</button></div></div>
 <div class=rtwo><label class=rf1>Repetir<select name=mode>${[['none','No repetir'],['day','Diariamente'],['week','Semanalmente'],['month','Mensualmente'],['wdays','Días concretos de la semana'],['custom','Personalizada…'],...(mode0==='year'?[['year','Cada año (anterior)']]:[])].map(([v,l])=>`<option value=${v}${v===mode0?' selected':''}>${l}</option>`).join('')}</select></label><label class=rf1>Área<select name=area>${sel(AREAOPTS(),AREAOPTS().some(o=>o[0]===x.area)?x.area:'general')}</select></label></div>
 <div class="rtwo rcust" id=rcust hidden><label class=rf1>Repetir cada<input name=every type=number min=1 max=99 value="${st.ce}"></label><label class=rf1>Unidad<select name=cu><option value=day>días</option><option value=week>semanas</option><option value=month>meses</option></select></label></div>
 <div class=rwd id=rwd hidden>${WD.map(([a,v,t])=>`<button type=button class=rwb data-wd=${v} title="${t}" aria-label="${t}">${a}</button>`).join('')}</div>
 <div class=rline><span>Marcar como urgente</span><button type=button role=switch id=rur class="tg${st.urgent?' on':''}" aria-checked=${st.urgent} aria-label="Urgente"><i></i></button></div>
 <div class="rn rpv" id=rpv></div></div>
 <div class=rfoot2>${n?'':`<button type=button class=rdel data-k=del title="Eliminar" aria-label="Eliminar">${TRASH}</button>`}<span class=g></span><button type=button class=rcancel data-k=close>Cancelar</button><button class=rsave value=ok>Guardar recordatorio</button></div>
 <p class=rproto>Avisos internos mientras AXIS está abierto · Notificaciones externas desactivadas</p></form>`;
 document.body.append(d);d.showModal();
 const q=s=>d.querySelector(s),opt=(on,l,a)=>`<button type=button class="ropt${on?' on':''}" ${a}><i></i>${l}</button>`;
 q('[name=cu]').value=st.cu;
 const lkDraw=()=>{q('#rlk').innerHTML=st.links.map((u,i)=>`<div class=rlkr><input data-li=${i} type=text inputmode=url placeholder="https://…" aria-label="Enlace ${i+1}" value="${esc(u)}" autocomplete=off><button type=button class=rib data-k=lkdel data-i=${i} aria-label="Quitar enlace" title="Quitar">✕</button></div>`).join('')};
 const draw=()=>{const all=[...new Set([...R.PRESETS.map(p=>p[0]),...st.alerts])].sort((a,b)=>b-a),dis=!q('[name=due]').value;
  q('#ral').innerHTML=all.map(m=>opt(st.alerts.includes(m),R.label(m).replace(/^(\d+ \S+)$/,'$1 antes'),`data-m=${m}`)).join('')+`<button type=button class="ropt add" data-k=cus>+ Personalizado</button>`;
  q('#ral').classList.toggle('off',dis);q('#rhint').hidden=!dis;q('#rmain').textContent=dis?'':'Siempre recibirás un aviso a la hora límite'+(q('[name=time]').value?'':' (sin hora: al final del día, 23:59)')+'.';
  const mo=q('[name=mode]').value;q('#rcust').hidden=mo!=='custom';q('#rwd').hidden=mo!=='wdays';q('#rwd').querySelectorAll('.rwb').forEach(b=>b.classList.toggle('on',st.days.includes(+b.dataset.wd)));preview()};
 const cur=()=>{const mo=q('[name=mode]').value;let repeat={unit:'none',every:1};if(['day','week','month'].includes(mo))repeat={unit:mo,every:1};else if(mo==='wdays')repeat={unit:'wdays',every:1,days:st.days};else if(mo==='custom')repeat={unit:q('[name=cu]').value,every:+q('[name=every]').value||1};else if(mo==='year')repeat={unit:'year',every:rp.every||1};
  return{title:q('[name=title]').value.trim(),notes:q('[name=notes]').value,links:st.links.filter(u=>u.trim()),due:q('[name=due]').value,time:q('[name=time]').value,alerts:st.alerts,area:q('[name=area]').value,urgent:st.urgent,repeat,mem:x.mem}};
 const preview=()=>{const c=cur();q('#rpv').innerHTML=R.cardHtml({title:c.title,due:c.due,time:c.time})+`<small class=rpvn>${c.due?(c.alerts.length?'Avisos: '+[...c.alerts].sort((p,z)=>z-p).map(m=>R.label(m)+' antes').join(' · ')+' · y a la hora límite':'Solo avisará a la hora límite'):'Sin fecha límite: no genera avisos'}</small>`;R.updateCountdowns()};
 d.addEventListener('click',e=>{const m=e.target.closest('[data-m]'),k=e.target.closest('[data-k]'),w=e.target.closest('[data-wd]');
  if(m){const v=+m.dataset.m;st.alerts=st.alerts.includes(v)?st.alerts.filter(z=>z!==v):[...st.alerts,v];draw()}
  else if(w){const v=+w.dataset.wd;st.days=st.days.includes(v)?st.days.filter(z=>z!==v):[...st.days,v];draw()}
  else if(e.target.closest('#rur')){st.urgent=!st.urgent;const b=q('#rur');b.classList.toggle('on',st.urgent);b.setAttribute('aria-checked',st.urgent)}
  else if(e.target.id==='rca'){const v=Math.round(+q('#rcn').value*+q('#rcu').value);if(!(v>=1&&v<=525600))return toast('Intervalo no válido');if(!st.alerts.includes(v))st.alerts.push(v);q('#rcw').hidden=true;draw()}
  else if(k&&k.dataset.k==='cus'){q('#rcw').hidden=!q('#rcw').hidden}
  else if(k&&k.dataset.k==='lkadd'){if(st.links.length>=10)return toast('Máximo 10 enlaces');st.links.push('');lkDraw();q('#rlk .rlkr:last-child input')?.focus()}
  else if(k&&k.dataset.k==='lkdel'){st.links.splice(+k.dataset.i,1);lkDraw()}
  else if(k&&k.dataset.k==='close')d.close();
  else if(k&&k.dataset.k==='del'){if(confirm('¿Eliminar este recordatorio?')){R.remove(x.id);d.close();render()}}});
 d.addEventListener('input',e=>{if(e.target.dataset&&e.target.dataset.li!==undefined)st.links[+e.target.dataset.li]=e.target.value;draw()});d.addEventListener('change',()=>draw());
 q('form').onsubmit=e=>{if(e.submitter?.value!=='ok')return;e.preventDefault();const c=cur();if(!c.title){toast('Escribe el nombre de la tarea');q('[name=title]').focus();return}
  const bad=c.links.filter(u=>!R.safeUrl(u));if(bad.length)return toast('Enlace no válido (solo http o https): '+bad[0].slice(0,40));
  if(!c.due&&c.alerts.length)toast('Sin fecha límite no hay avisos: se guardó como tarea sin fecha');
  let it;try{it=n?R.add(c):R.update(x.id,c)}catch(err){return toast(err.message)}if(n&&c.mem&&it)window.AXISMemoria.link(c.mem,it.id);d.close();render()};
 d.onclose=()=>{ddClose();d.remove()};lkDraw();draw();q('[name=title]').focus()}
const snzTxt=id=>{const it=R.get(id);return it&&it.snoozeAt?new Date(it.snoozeAt).toLocaleString('es-ES',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):''};
/* posponer a una fecha y hora concretas (mismo selector desde la tarjeta y desde el aviso emergente) */
const rcustom=id=>{const it=R.get(id);if(!it)return;const d=new Date(Date.now()+3600e3);form('Posponer hasta…',[{k:'d',l:'Fecha',t:'date',r:1},{k:'t',l:'Hora',t:'time',r:1}],{d:S.ymd(d),t:String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')},
 o=>{const at=new Date(o.d+'T'+o.t);if(isNaN(at)||at<=new Date()){toast('Elige un momento futuro');return false}R.snoozeUntil(id,at,'hasta '+o.d+' '+o.t);toast('Pospuesto · próximo aviso: '+snzTxt(id))})};
document.addEventListener('axis:rcustom',e=>rcustom(e.detail.id));
/* «Ir a completar»: lleva al recordatorio original, lo destaca y lo despliega; NO lo marca como realizado */
document.addEventListener('axis:rgo',e=>{const it=R.get(e.detail.id);if(!it)return;ui.rtab=it.due?'p':'n';ui.rhl=it.id;ui.rexp=it.id;
 if(location.hash!=='#urgente')location.hash='#urgente';else render();
 setTimeout(()=>{const el=document.querySelector(`.rcard[data-rid="${it.id}"]`);if(el)el.scrollIntoView({block:'center',behavior:'smooth'})},180)});
/* ---------- HABIT ANALYTICS · vistas (cálculo y plantillas en analytics.js; solo lee los datos del Habit Tracker) ---------- */
const AN=window.AXISAnalytics;
/* Hábitos vinculados a las áreas ACTIVAS de CORE 4 (sin crear relaciones nuevas), en el orden de las áreas:
   · áreas definidas como datos (demostración): hábitos cuyo nombre cumple el patrón `match` del área (igual que la tarjeta de CORE 4);
   · áreas por defecto (Universidad, Póker): hábitos con «Marcado automático» hacia el módulo de esa área (h.link.kind ∈ C4KIND[área].kinds).
   Las áreas con acceso restringido (demostración) no cuentan. */
const c4habits=()=>{const out=[],seen=new Set();
 for(const a of c4areas()){if(areaLocked(a.id))continue;let rx=null;try{rx=a.match?new RegExp(a.match,'i'):null}catch(e){}const K=C4KIND[a.id]||{kinds:[]};
  for(const h of D().habits){if(seen.has(h.id))continue;if(rx?rx.test(h.name):!!(h.link&&K.kinds.includes(h.link.kind))){seen.add(h.id);out.push(h.id)}}}
 return out};
const anPage=()=>{const c={ui,core4:c4habits,color:(h,b)=>ST.habStyle(look(),h,b).color||S.habitColor(h),catColor:b=>ST.catStyle(look(),b).color||b.color||'#94a3b8'},id=route.split('/')[2];return id?AN.detail(c,id):AN.overview(c)};
/* ---------- HABIT LAB · navegación (contenido y plantilla de tarjeta en habitlab.js) ---------- */
const HL=window.AXISHabitLab;
const hlBack=(to,l)=>`<a class=hlback href="#${to}">← ${l}</a>`;
const hlPage=()=>{const p=route.split('/'),sec=p[1],id=p[2];
 const head=`<div class=hb>${ico('lab','#dc2626')}<h2>HABIT LAB</h2></div>`;
 if(sec==='principles'&&id){const e=HL.entry(id);return e?`${hlBack('habitlab/principles','PRINCIPLES')}<div class=pwrap>${HL.card(e)}</div>`:`${hlBack('habitlab/principles','PRINCIPLES')}<p class=mu>Principio no encontrado.</p>`}
 if(sec==='principles'){const f=ui.hlf||'all',q=ui.hlq||'',L=HL.list();
  return`${hlBack('habitlab','HABIT LAB')}<div class=hb><h2 class=plt>PRINCIPLES</h2></div><p class=plsub>Ideas que transforman la manera de actuar.</p>
  <div class=plbar><div class=plf role=group aria-label="Filtros">${HL.TYPES.map(([k,l])=>`<button type=button class="${f===k?'on':''}" data-a=hlfil data-f=${k} aria-pressed=${f===k}>${l}</button>`).join('')}</div>
  <input id=hlq type=search placeholder="Buscar por nombre o contenido…" aria-label="Buscar en PRINCIPLES" value="${esc(q)}" autocomplete=off></div>
  <div class=lgrid id=lgrid>${L.map(HL.libCard).join('')}</div><p class="mu plempty" id=plempty hidden></p>`}
 return`${head}<div class=hlhub><a class=hlsec href="#habitlab/principles"><b>PRINCIPLES</b><span>Ideas que transforman la manera de actuar.</span><i aria-hidden=true>→</i></a></div>`};
/* filtros y búsqueda sin volver a pintar la página (así no se pierde el foco ni se pliegan desplegables) */
const hlApply=()=>{const g=$('#lgrid');if(!g)return;const f=ui.hlf||'all',q=HL.fold((ui.hlq||'').trim());let n=0;
 g.querySelectorAll('.lcard').forEach(c=>{const ok=(f==='all'||(f==='fav'?HL.isFav(c.dataset.id):c.dataset.type===f))&&(!q||c.dataset.q.includes(q));c.hidden=!ok;if(ok)n++});
 const m=$('#plempty');m.hidden=n>0;m.textContent=n>0?'':q?'Sin resultados para «'+(ui.hlq||'').trim()+'».':f==='fav'?'Aún no has marcado ningún favorito. Usa el marcador de una tarjeta.':'Aún no hay contenido de este tipo.'};
document.addEventListener('input',e=>{if(e.target.id==='hlq'){ui.hlq=e.target.value;hlApply()}});
/* ---------- Memoria externa · interfaz (datos y lógica en memoria.js) ---------- */
const MEM=window.AXISMemoria;
const mink=c=>{const n=parseInt(c.slice(1),16),r=n>>16&255,g=n>>8&255,b=n&255;return(.299*r+.587*g+.114*b)>150?'#111827':'#fff'};
const MBELL='<svg viewBox="0 0 24 24" width=13 height=13 fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>';
const mnote=n=>{const r=MEM.reminder(n),ed=ui.mid===n.id;
 if(ed)return`<div class="mn ed" data-id="${n.id}"><input class=mne data-ent=msave data-id="${n.id}" maxlength=1000 value="${esc(n.text)}" aria-label="Editar anotación" autocomplete=off></div>`;
 return`<div class="mn${n.done?' dn':''}" data-id="${n.id}" draggable=true><span class=mnt data-id="${n.id}" title="Doble clic para editar">${esc(n.text)}</span>${r?`<button type=button class=mnb data-a=mgo data-rid="${r.id}" title="Recordatorio: ${esc(R.whenShort(r.due,r.time))}" aria-label="Ver recordatorio">${MBELL}</button>`:''}<button type=button class=mnm data-a=mmenu data-id="${n.id}" aria-haspopup=listbox aria-expanded=false aria-label="Opciones de la anotación" title="Opciones">⋯</button></div>`};
const mblock=(c,E,first,last)=>{const L=MEM.notes(c.id),Dn=MEM.notes(c.id,true),k=mink(c.color);
 return`<section class="mblk${c.wide?' wide':''}" data-cat="${c.id}" style="--mcol:${c.color}">
 <header class=mbh${E?' draggable=true':''} style="background:${c.color};color:${k}">${E?'<span class=mgrip aria-hidden=true>⠿</span>':''}<b>${esc(c.name)}</b><span class=mcount>${L.length}</span><span class=g></span>${E?`<span class=mbt><button type=button data-a=mcstep data-id="${c.id}" data-d=-1 ${first?'disabled':''} title="Subir" aria-label="Subir">↑</button><button type=button data-a=mcstep data-id="${c.id}" data-d=1 ${last?'disabled':''} title="Bajar" aria-label="Bajar">↓</button><button type=button data-a=mcwide data-id="${c.id}" title="${c.wide?'Ancho normal':'Ancho completo'}" aria-pressed=${!!c.wide} aria-label="Ancho completo">↔</button><button type=button data-a=mcedit data-id="${c.id}" title="Nombre y color" aria-label="Editar categoría">${PEN}</button></span>`:''}</header>
 <div class=mbody data-drop="${c.id}">${L.map(mnote).join('')||'<p class=mempty>Vacío. Escribe abajo o arrastra aquí una anotación.</p>'}</div>
 <div class=mnew><input data-ent=maddc data-c="${c.id}" placeholder="+ Añadir a ${esc(c.name)}…" maxlength=1000 aria-label="Añadir anotación a ${esc(c.name)}" autocomplete=off></div>
 ${Dn.length?`<details class=mres><summary>Resueltas (${Dn.length})</summary>${Dn.map(mnote).join('')}</details>`:''}</section>`};
const memView=()=>{const m=MEM.data(),E=!!ui.med,C=m.cols,cs=m.cats;
 return`<div class=hb>${ico('bulb','#a78bfa')}<h2 style="color:#a78bfa">Memoria externa</h2><span class=mu>${m.notes.filter(n=>!n.done).length} anotaciones</span><span class=g></span>
 <div class=rview role=group aria-label="Columnas"><span>Columnas</span>${[1,2,3].map(n=>`<button class="${C===n?'on':''}" data-a=mcols data-v=${n} aria-pressed=${C===n} title="${n} ${n===1?'columna':'columnas'}">${n}</button>`).join('')}</div>
 <button class="${E?'pri':'ghost'}" data-a=mview aria-pressed=${E}>${E?'Terminar edición':'Editar vista'}</button></div>
 <div class=mcap><input id=mcap data-ent=madd placeholder="Escribe una idea, pensamiento o acción y pulsa Enter…" maxlength=1000 aria-label="Captura rápida" autocomplete=off><button class=pri data-a=madd>Guardar</button></div>
 <div class="mgrid${E?' edit':''}" style="--mc:${C}">${cs.map((c,i)=>mblock(c,E,i===0,i===cs.length-1)).join('')}</div>
 ${E?'<div class=mfoot><button data-a=mcnew>+ Nueva categoría</button><span class=mu>Arrastra los encabezados para reordenar los bloques. La captura rápida guarda en la categoría de entrada (<b>'+esc((MEM.cat(m.inbox)||{}).name||'')+'</b>).</span></div>':''}
 <p class="mu rfoot">Anotaciones sin fecha ni prioridad. Menú ⋯ (o clic derecho): editar, mover, añadir recordatorio, resolver o eliminar.</p>`};
const mfocus=s=>setTimeout(()=>{const e=document.querySelector(s);if(e){e.focus();e.setSelectionRange?.(e.value.length,e.value.length)}},0);
const mcatForm=id=>{const c=id&&MEM.cat(id),n=!c;form(n?'Nueva categoría':'Editar categoría',[{k:'name',l:'Nombre',r:1},{k:'color',l:'Color del encabezado',t:'color'}],{name:c?c.name:'',color:c?c.color:'#64748b'},
 o=>{if(n)MEM.addCat(o.name,o.color);else MEM.editCat(id,o.name,o.color)},
 n?null:()=>{if(MEM.cats().length<2){toast('Debe quedar al menos una categoría');return false}MEM.delCat(id);toast('Categoría eliminada · sus anotaciones pasaron a «'+MEM.cat(MEM.data().inbox).name+'»')},
 n?null:'')};
const urform=x=>rform({...x,area:'uni'});
const pok=()=>{const w=week,e=S.addD(w,6),th=S.addD(w,3),m0=th.slice(0,7)+'-01',m1=S.ymd(new Date(+th.slice(0,4),+th.slice(5,7),0)),mn=S.parse(th).toLocaleDateString('es-ES',{month:'long',year:'numeric'}).replace(/^./,c=>c.toUpperCase());
 const cnt=(a,b)=>{const p=S.mins('play',a,b),s=S.mins('study',a,b);return`<tr><th>Horas de juego</th><td class=tot>${S.hm(p)}</td></tr><tr><th>Horas de estudio</th><td class=tot>${S.hm(s)}</td></tr><tr class=sum><th>Total</th><td class=tot style="color:var(--ac)">${S.hm(p+s)}</td></tr>`};
 const row=(k,l,c)=>`<tr><td class=hn style="background:${c};color:#111">${l}</td>${DN.map((_,i)=>tin(k,'',S.addD(w,i),S.mins(k,S.addD(w,i),S.addD(w,i)))).join('')}<td class=tot>${S.hm(S.mins(k,w,e))}</td></tr>`;
 const auto=[Math.max(...['Registro diario','Horas de juego','Horas de estudio','TOTAL DÍA'].map(t=>tw(t,FONT(700,14))))+30,134,134,134,134,134,134,134,112];
 const body=row('play','Horas de juego','#e879f9')+row('study','Horas de estudio','#22d3ee')+`<tr class=sum><td class=hn>TOTAL DÍA</td>${DN.map((_,i)=>`<td class=tot>${S.hm(S.mins('poker',S.addD(w,i),S.addD(w,i)))}</td>`).join('')}<td class=tot style="color:var(--ac)">${S.hm(S.mins('poker',w,e))}</td></tr>`;
 return`<div class=cwrap><div class=cin>`+wkbar('Póker',`<button class=ghost data-a=treset data-t=pok title="Restablecer tamaños">⟲ Tamaños</button>`)+ttable('pok',auto,['Registro diario',...dheads(),'Total'],body)+`
 <div class=pk-bot><div class=pk-l><div class=card><b>Contador semanal</b> <small>${sh(w)} – ${sh(e)}</small><table class=ct>${cnt(w,e)}</table></div>
 <div class=card><b>Contador mensual</b> <small>${mn}</small><table class=ct>${cnt(m0,m1)}</table>${D().hist.pk.length?`<div class=mu style="margin-top:8px;font-size:12px">Histórico Excel: ${D().hist.pk.map(p=>`${p.m} · J ${S.hm(p.play)} · E ${S.hm(p.study)}`).join(' | ')}</div>`:''}</div></div>
 <div class="card pn"><b>Notas de póker</b><div class=row style="margin:6px 0"><input id=in-pn data-ent=pnadd placeholder="Añadir nota…" class=g><button data-a=pnadd>+</button></div><div class=body>${D().pnotes.map(n=>`<div class=li><button class=tk data-a=pntog data-id=${n.id}>${n.done?'☑':'☐'}</button><span class=g style="${n.done?'text-decoration:line-through;opacity:.55':''}">${esc(n.text)}</span><button data-a=pnmv data-id=${n.id} data-n=-1>↑</button><button data-a=pnmv data-id=${n.id} data-n=1>↓</button><button data-a=pnedit data-id=${n.id}>✎</button></div>`).join('')||'<small class=mu>Sin notas.</small>'}</div></div></div></div></div>`};
const CATN=[['uni','Universidad'],['poker','Póker'],['deporte','Deporte'],['desarrollo','Desarrollo personal'],['urgente','Urgente'],['otro','Otro']];
const pget=d=>D().plan[d]||{prios:[],blocks:[],mins:[],rd:{},refl:''},pmod=d=>D().plan[d]=D().plan[d]||{prios:[],blocks:[],mins:[],rd:{},refl:''};
const prow=(k,x,d,rec)=>{const dn=rec?pget(d).rd[x.id]:x.done;return`<div class=li><button class=tk data-a=ptog data-k=${k} data-id=${x.id}>${dn?'☑':'☐'}</button><span class=g style="${dn?'text-decoration:line-through;opacity:.55;':''}${x.star?'font-weight:700;color:#fff':''}">${rec?'<small>↻</small> ':''}${esc(x.text)}</span>${k==='prios'?`<button data-a=pstar data-id=${x.id} style="color:${x.star?'#facc15':'var(--mu)'}">★</button>`:''}${rec?'':`<button data-a=pmv data-k=${k} data-id=${x.id} data-n=-1>↑</button><button data-a=pmv data-k=${k} data-id=${x.id} data-n=1>↓</button>`}<button data-a=pedit data-k=${k} data-id=${x.id}>✎</button></div>`};
const addrow=(k,ph,extra='')=>`<div class=row style="margin:6px 0"><input id=in-${k} data-ent=padd data-k=${k} placeholder="${ph}" class=g>${extra}<button data-a=padd data-k=${k}>+</button></div>`;
const bform=x=>{const n=!x.id,p=pmod(ui.pd);form(n?'Nuevo bloque':'Editar bloque',[{k:'start',l:'Inicio',t:'time',r:1},{k:'end',l:'Fin',t:'time',r:1},{k:'text',l:'Actividad',r:1},{k:'cat',l:'Categoría (color)',t:'select',o:CATN}],x,o=>{const y=n?{id:S.uid()}:x;if(o.end<o.start)[o.start,o.end]=[o.end,o.start];Object.assign(y,o);if(n)p.blocks.push(y)},n?null:()=>{p.blocks=p.blocks.filter(y=>y!==x)})};
const planView=()=>{const d=ui.pd||(ui.pd=S.today()),p=pget(d),rec=D().planRec.filter(x=>x.since<=d),bl=[...p.blocks].sort((a,b)=>a.start.localeCompare(b.start)),title=S.parse(d).toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).replace(/^./,c=>c.toUpperCase());
 const prev=Object.keys(D().plan).filter(k=>k!==d&&(D().plan[k].refl||'').trim()).sort().reverse().slice(0,15);
 return`<div class=hb><h2>Plan diario</h2><button data-a=pdate data-n=-1>‹</button><b>${title}</b><button data-a=pdate data-n=1>›</button>${d===S.today()?'':'<button data-a=pnow>Hoy</button>'}<input type=date id=pdsel value=${d}></div>
 <div class=pgrid>
 <div class=card><b>Prioridades del día</b>${addrow('prios','Añadir prioridad…')}<div class=body>${p.prios.map(x=>prow('prios',x,d)).join('')||'<small class=mu>Sin prioridades.</small>'}</div></div>
 <div class=card><div class=row><b class=g>Planificación horaria</b><button data-a=bnew>+ Bloque</button></div><div class=body style="margin-top:6px">${bl.map(b=>`<div class=blk style="--c:${S.CATS[b.cat]||S.CATS.otro}"><b>${b.start}–${b.end}</b><span class=g>${esc(b.text)}</span><button data-a=bedit data-id=${b.id}>✎</button></div>`).join('')||'<small class=mu>Sin bloques.</small>'}</div></div>
 <div class=card><b>Mínimos viables del día</b>${addrow('mins','Añadir mínimo…','<label class=rep><input type=checkbox id=in-rec> ↻ cada día</label>')}<div class=body>${rec.map(x=>prow('rec',x,d,1)).join('')}${p.mins.map(x=>prow('mins',x,d)).join('')||(rec.length?'':'<small class=mu>Sin mínimos.</small>')}</div></div>
 <div class="card rf"><div class=row><b class=g>Reflexión diaria</b><button data-a=prefl>${ui.prefl?'Ocultar anteriores':'Ver anteriores'}</button></div><small class=mu>¿Qué he hecho hoy para progresar?</small><textarea id=refl placeholder="Reflexiones, aprendizajes, errores, qué mejorar…">${esc(p.refl)}</textarea>${ui.prefl?`<div class="body prv">${prev.map(k=>`<a href=# data-a=pgo data-d=${k}><b>${k}</b> ${esc(D().plan[k].refl.slice(0,100))}</a>`).join('')||'<small class=mu>Sin reflexiones anteriores.</small>'}</div>`:''}</div></div>`};
const LM={urgente:['Recordatorio urgente','bell','#fbbf24'],camino:['Camino diario','route','#2dd4bf'],desarrollo:['Desarrollo personal','grow','#c084fc'],herramientas:['Herramientas y aprendizajes','book','#818cf8']};
const stc=s=>{s=s.toLowerCase();return/pendiente|posible|resumir|revisar/.test(s)?'#fbbf24':/falta/.test(s)?'#ef4444':/aplicado|le[ií]do|resumido|hecho/.test(s)?'#22c55e':/pausa|leyendo/.test(s)?'#fb923c':'#8995a6'};
const lview=k=>{const[t,i,c]=LM[k],L=D().lists[k]||[],secs=[...new Set(L.map(x=>x.sec||''))];
 return`<div class=hb>${ico(i,c)}<h2 style="color:${c}">${t}</h2><span class=mu>${L.length} elementos</span><span class=g></span><button class=pri data-a=lnew data-k=${k}>+ Añadir</button></div>${L.length?'':'<p class=mu>Sin datos. Importa la migración del Excel desde Datos o añade elementos.</p>'}
 <div class=lcols>${secs.map(s=>`<div class=lsec style="--c:${c}">${s?`<h3>${esc(s)}</h3>`:''}${L.filter(x=>(x.sec||'')===s).map(x=>{const d=x.st==='Hecho';return`<div class=li style="${x.color?`border-left:5px solid ${x.color};padding-left:6px;background:color-mix(in srgb,${x.color} 14%,transparent)`:''}"><button class=tk data-a=ltog data-k=${k} data-id=${x.id} title="Marcar hecho / pendiente">${d?'☑':'☐'}</button><span class=g${d?' style="text-decoration:line-through;opacity:.55"':''}>${/^https?:/.test(x.link||'')?`<a href="${esc(x.link)}" target=_blank rel=noopener>${esc(x.text)} ↗</a>`:esc(x.text)}${x.note?` <small>· ${esc(x.note)}</small>`:''}</span>${x.st?`<span class=st style="--s:${stc(x.st)}">${esc(x.st)}</span>`:''}<button data-a=lmv data-k=${k} data-id=${x.id} data-n=-1>↑</button><button data-a=lmv data-k=${k} data-id=${x.id} data-n=1>↓</button><button data-a=ledit data-k=${k} data-id=${x.id}>✎</button></div>`}).join('')}</div>`).join('')}</div>`};
const CL=[['','Sin color'],['#ef4444','Rojo'],['#fb923c','Naranja'],['#facc15','Amarillo'],['#4ade80','Verde'],['#2dd4bf','Turquesa'],['#60a5fa','Azul'],['#a78bfa','Violeta'],['#f472b6','Rosa']];
const lform=(k,x)=>{const n=!x.id,cl=x.color&&!CL.some(c=>c[0]===x.color)?[...CL,[x.color,'Color original']]:CL;
 form(n?'Añadir':'Editar',[{k:'text',l:'Texto',t:'area'},{k:'sec',l:'Sección'},{k:'st',l:'Estado (Pendiente, Hecho…)'},{k:'note',l:'Nota'},{k:'link',l:'Enlace (opcional)'},{k:'color',l:'Color',t:'select',o:cl}],{st:'Pendiente',sec:'',note:'',link:'',color:'',...x},
 o=>{const y=n?{id:S.uid()}:x;Object.assign(y,o);if(!y.color)delete y.color;if(!y.link)delete y.link;if(n)(D().lists[k]=D().lists[k]||[]).push(y)},n?null:()=>{D().lists[k]=D().lists[k].filter(y=>y!==x)})};
const c100=v=>Math.round((Number(v)||0)*100),e2=c=>eur(c/100),cc=c=>`style="color:${c>0?'#16e06a':c<0?'#ff3b3b':'var(--hi,#fff)'}"`,mf=v=>String(v??0).replace('.',',');
const chk=list=>{for(const p of D().debts){const b=S.dbal(p,list);if(b.o<0||b.i<0)return p.name}return null};
const mvform=m=>{const n=!m.id,P=D().debts.map(p=>[p.id,p.name]);
 form(n?'Nuevo movimiento':'Editar movimiento',[{k:'pid',l:'Persona',t:'select',o:P},{k:'part',l:'Partida',t:'select',o:[['owes','Me debe'],['iowe','Debo']]},{k:'dir',l:'Movimiento',t:'select',o:[['inc','Aumentar la partida'],['dec','Reducir la partida']]},{k:'amt',l:'Importe (€)',r:1},{k:'concept',l:'Concepto'},{k:'date',l:'Fecha',t:'date',r:1}],{...m,amt:n?'':mf(m.amt)},
 o=>{const amt=S.money(o.amt);if(!amt||amt<=0){toast('Importe no válido');return false}const y={pid:o.pid,part:o.part,dir:o.dir,amt,concept:o.concept,date:o.date},old=D().moves,list=n?[...old,{id:S.uid(),...y}]:old.map(x=>x.id===m.id?{...x,...y}:x),bad=chk(list);if(bad){toast(`El saldo de ${bad} quedaría negativo`);return false}D().moves=list},
 n?null:()=>{const list=D().moves.filter(x=>x.id!==m.id),bad=chk(list);if(bad){toast(`No se puede eliminar: el saldo de ${bad} quedaría negativo`);return false}D().moves=list})};
const eff=m=>(m.part==='owes'?1:-1)*(m.dir==='inc'?1:-1)*c100(m.amt);
const cuentas=()=>{const HC=true;const dl=D().debts,tr=D().trip,ah=D().ahorros,B=dl.map(p=>({p,b:S.dbal(p)})),oc=B.reduce((n,x)=>n+x.b.o,0),ic=B.reduce((n,x)=>n+x.b.i,0),at=ah.reduce((n,x)=>n+c100(x.amt),0),half=tr.filter(x=>x.half).reduce((n,x)=>n+c100(x.amt)/2,0);
 const mvs=D().moves.filter(m=>!ui.df||m.pid===ui.df).map((m,i)=>({m,i})).sort((a,b)=>b.m.date.localeCompare(a.m.date)||b.i-a.i).map(x=>x.m),pn=id=>D().debts.find(p=>p.id===id)?.name||'—';
 const ed=(p,part,v)=>`<td class=ed data-a=mvnew data-p=${p.id} data-part=${part} title="Registrar movimiento">${e2(v)}</td>`;
 return`<div class=hb>${ico('wallet','#dc2626')}<h2 class=cth>Balance de cuentas</h2></div>${S.prof.cuentasNotice?(()=>{const N=S.prof.cuentasNotice,off=!!D().settings.cwarn;return`<div class="cwarn${off?' off':''}" role=note><svg viewBox="0 0 24 24" width=18 height=18 fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M12 3l8 3v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z"/><path d="M12 8v4M12 15.5v.01"/></svg><b>${esc(N.title)}</b>${off?'':`<span>${esc(N.text)}</span><small>${esc(N.by)}</small>`}<button type=button class=cwx data-a=cwtog aria-expanded=${!off} title="${off?'Mostrar aviso':'Plegar aviso'}"><i class=chv></i></button></div>`})():''}<div class="cols acc">
 <div class="card acd"><button type=button class=ahd data-a=cacc data-k=debts aria-expanded=${!!(ui.cacc||{}).debts}><span class=g>Deudas</span><b ${cc(oc-ic)}>${e2(oc-ic)}</b><i class=chv></i></button><div class=acb${(ui.cacc||{}).debts?'':' hidden'}><div class=row><span class=g></span><button data-a=dnew>+ Persona</button></div><table class="ct debt"><tr><th>Persona</th><th>Me debe</th><th>Debo</th><th>Total</th></tr>${B.map(({p,b})=>`<tr><td><a href=# data-a=dedit data-id=${p.id}>${esc(p.name)}</a></td>${ed(p,'owes',b.o)}${ed(p,'iowe',b.i)}<td class=tot ${cc(b.o-b.i)}>${e2(b.o-b.i)}</td></tr>`).join('')}<tr class=sum><td>TOTAL</td><td>${e2(oc)}</td><td>${e2(ic)}</td><td class=tot ${cc(oc-ic)}>${e2(oc-ic)}</td></tr></table></div></div>
 <div class="card acd"><button type=button class=ahd data-a=cacc data-k=sav aria-expanded=${!!(ui.cacc||{}).sav}><span class=g>Balance de ahorros</span><b style="color:#16e06a">${e2(at)}</b><i class=chv></i></button><div class=acb${(ui.cacc||{}).sav?'':' hidden'}><div class=row><span class=g></span><button data-a=anew>+ Fuente</button></div><table class="ct debt"><tr><th>Fuente</th><th>Importe</th><th></th></tr>${ah.map(x=>`<tr><td><a href=# data-a=aedit data-id=${x.id}>${esc(x.name)}</a></td><td>${e2(c100(x.amt))}</td><td class=mvs><button data-a=amv data-id=${x.id} data-n=-1>↑</button><button data-a=amv data-id=${x.id} data-n=1>↓</button></td></tr>`).join('')}<tr class=sum><td>TOTAL</td><td class=tot style="color:#16e06a;font-weight:800">${e2(at)}</td><td></td></tr></table></div></div>
 <div class="card acd"><button type=button class=ahd data-a=cacc data-k=trip aria-expanded=${!!(ui.cacc||{}).trip}><span class=g>${esc(S.tripLabel)}</span><b>${e2(half)}</b><i class=chv></i></button><div class=acb${(ui.cacc||{}).trip?'':' hidden'}><div class=row><span class=g></span><button data-a=tnew>+ Concepto</button></div><table class="ct debt"><tr><th>Concepto</th><th>Importe</th><th>Mitad</th></tr>${tr.map(x=>`<tr><td><a href=# data-a=tedit data-id=${x.id}>${esc(x.text)}</a></td><td>${e2(c100(x.amt))}</td><td>${x.half?e2(c100(x.amt)/2):''}</td></tr>`).join('')}<tr class=sum><td>SUMA DE MITADES</td><td></td><td class=tot>${e2(half)}</td></tr></table></div></div>
 <div class="card calc" id=calc><div class=cdisp><small id=cexp></small><b id=cres>0</b></div><div class=cgrid>${[['C'],['B','⌫'],['%'],['/','÷'],['7'],['8'],['9'],['*','×'],['4'],['5'],['6'],['-','−'],['1'],['2'],['3'],['+'],['0'],[','],['=']].map(([v,l])=>`<button class="ck${v==='='?' eq':''}" data-a=ck data-v="${v}">${l||v}</button>`).join('')}</div><button class=ghost data-a=ccopy>Copiar resultado</button></div>
 <div class="card hist${HC?' acd':''}">${HC?`<button type=button class=ahd data-a=cacc data-k=hist aria-expanded=${!!(ui.cacc||{}).hist}><span class=g>Historial de movimientos</span><i class=chv></i></button><div class=acb${(ui.cacc||{}).hist?'':' hidden'}>`:''}<div class=row>${HC?'<span class=g></span>':'<b class=g>Historial de movimientos</b>'}<select id=dfil><option value="">Todas las personas</option>${sel(D().debts.map(p=>[p.id,p.name]),ui.df||'').replace('<option value=""','<option value=""')}</select><button data-a=mvnew2>+ Movimiento</button></div><div class=hbody><table class="ct debt"><tr><th>Fecha</th><th>Persona</th><th>Partida</th><th>Concepto</th><th>Importe</th><th>Efecto neto</th><th></th></tr>${mvs.map(m=>{const e=eff(m);return`<tr><td>${m.date.split('-').reverse().join('/')}</td><td>${esc(pn(m.pid))}</td><td>${m.part==='owes'?'Me debe':'Debo'}</td><td>${esc(m.concept||'')}</td><td>${m.dir==='inc'?'+':'−'}${e2(c100(m.amt))}</td><td class=tot ${cc(e)}>${e>0?'+':e<0?'−':''}${e2(Math.abs(e))}</td><td class=mvs><button data-a=mvedit data-id=${m.id}>✎</button><button data-a=mvdel data-id=${m.id}>✕</button></td></tr>`}).join('')||'<tr><td colspan=7 class=mu style="text-align:center">Sin movimientos. Pulsa una cantidad de «Me debe» o «Debo».</td></tr>'}</table></div>${HC?'</div>':''}</div></div>`};
const cs=()=>ui.calc||(ui.calc={e:'',r:'0',done:false});
const cev=s=>{const t=s.match(/\d*\.?\d+|\d+\.|[+\-*\/%]/g);if(!t||t.join('')!==s)return null;let i=0;
 const num=()=>{let g=1;if(t[i]==='-'){g=-1;i++}const v=parseFloat(t[i]);if(isNaN(v))throw 0;i++;let p=false,x=g*v;if(t[i]==='%'){x/=100;p=true;i++}return{x,p}};
 const term=()=>{let a=num();while(t[i]==='*'||t[i]==='/'){const o=t[i++],b=num();if(o==='/'&&b.x===0)throw 1;a={x:o==='*'?a.x*b.x:a.x/b.x,p:false}}return a};
 try{let a=term().x;while(t[i]==='+'||t[i]==='-'){const o=t[i++],b=term(),v=b.p?a*b.x:b.x;a=o==='+'?a+v:a-v}return i<t.length?null:Math.round(a*1e10)/1e10}catch(e){return e===1?'Error':null}};
const cupd=()=>{const c=cs(),x=$('#cexp'),y=$('#cres');if(!x)return;const r=c.e?cev(c.e):null;x.textContent=c.e.replace(/\*/g,'×').replace(/\//g,'÷').replace(/\./g,',');y.textContent=String(r!==null?r:c.e||c.r).replace('.',',')};
const cin=v=>{const c=cs(),op='+-*/%'.includes(v);
 if(v==='C'){c.e='';c.r='0';c.done=false}
 else if(v==='B'){c.e=c.e.slice(0,-1);c.done=false}
 else if(v==='='){const r=cev(c.e);if(r!==null){c.r=String(r);c.e=r==='Error'?'':String(r);c.done=true}}
 else{if(c.done&&!op)c.e='';c.done=false;
  if(v===','||v==='.'){const m=c.e.match(/[\d.]*$/)[0];if(m.includes('.'))return;c.e+=m===''?'0.':'.'}
  else if(op){if(!c.e&&v!=='-')return;const l=c.e.slice(-1);if(v==='%'){if(l==='%'||'+-*/'.includes(l))return;c.e+=v}else if('+-*/'.includes(l))c.e=c.e.slice(0,-1)+v;else c.e+=v}
  else c.e+=v}
 cupd()};
const dform=x=>{const n=!x.id;form(n?'Nueva persona':'Editar persona',[{k:'name',l:'Persona',r:1},{k:'o0',l:'Saldo inicial · Me debe (€)'},{k:'i0',l:'Saldo inicial · Debo (€)'}],{...x,o0:mf(x.o0??x.owes??0),i0:mf(x.i0??x.iowe??0)},o=>{const y=n?{id:S.uid()}:x,o0=S.money(o.o0)??0,i0=S.money(o.i0)??0;if(o0<0||i0<0){toast('Los saldos no pueden ser negativos');return false}Object.assign(y,{name:o.name,o0,i0,owes:o0,iowe:i0});if(n)D().debts.push(y)},n?null:()=>{D().debts=D().debts.filter(y=>y!==x);D().moves=D().moves.filter(m=>m.pid!==x.id)})};
const tform=x=>{const n=!x.id;form(n?'Nuevo concepto':'Editar concepto',[{k:'text',l:'Concepto',r:1},{k:'amt',l:'Importe (€)'},{k:'half',l:'Calcular mitad',t:'select',o:[['','No'],['1','Sí']]}],{...x,amt:mf(x.amt),half:x.half?'1':''},o=>{const y=n?{id:S.uid()}:x;Object.assign(y,{text:o.text,amt:S.money(o.amt)??y.amt??0,half:!!o.half});if(n)D().trip.push(y)},n?null:()=>{D().trip=D().trip.filter(y=>y!==x)})};
const aform=x=>{const n=!x.id;form(n?'Nueva fuente de ahorro':'Editar fuente',[{k:'name',l:'Fuente',r:1},{k:'amt',l:'Importe (€)'}],{...x,amt:mf(x.amt)},o=>{const y=n?{id:S.uid()}:x;Object.assign(y,{name:o.name,amt:S.money(o.amt)??y.amt??0});if(n)D().ahorros.push(y)},n?null:()=>{D().ahorros=D().ahorros.filter(y=>y!==x)})};
/* anchuras automáticas (o ajustadas a mano) de las 12 columnas del Habit Tracker.
   Se calculan con la tipografía base: cambiar la tipografía en Studio no altera la geometría. */
function habWidths(hs,gr){const LB=D().labels,lbl=h=>(h.labels||[]).map(id=>LB.find(l=>l.id===id)).filter(Boolean),lname=l=>l.name.toLowerCase()==='key'?'KEY':l.name;
 const auto=[Math.max(60,...gr.map(g=>tw(g.b.name||'',FONT(800,12))+18)),Math.max(100,...hs.map(h=>tw(h.name,FONT(700,13))+36)),100,100,100,100,100,100,100,Math.max(40,...hs.flatMap(lbl).map(l=>tw(lname(l),FONT(800,18.7))+28)),54,54];
 return tcols('hab',auto)}
const openStudio=()=>{ui.hhelp=false;ui.sted=false;render();const hs=S.habits();ST.menu({toast,widths:habWidths(hs,D().blocks.map(b=>({b,l:hs.filter(h=>h.box===b.id)})).filter(g=>g.l.length)),done:render,preview:cfg=>V.habitos({cfg})})};
const V={
inicio:home,core4,plan:planView,hoy:planView,urgente:remView,memoria:memView,camino:()=>lview('camino'),desarrollo:()=>lview('desarrollo'),herramientas:()=>lview('herramientas'),cuentas,universidad:uni,poker:pok,
habitos(pv){S.ensureWeek(week);S.ensureBlocks();const Qe=!pv&&ST.qeOn(),E=!pv&&!!ui.hedit&&!Qe,hs=D().habits.filter(h=>!h.archived||(E&&ui.arch)),HL=D().settings.hab||{},rh=HL.rows||{},LB=D().labels;if(!ui.brush)ui.brush='x';
 const cfg=pv?pv.cfg:look(),SF=ST.useSurface(cfg);
 const lbl=h=>(h.labels||[]).map(id=>LB.find(l=>l.id===id)).filter(Boolean),lname=l=>l.name.toLowerCase()==='key'?'KEY':l.name;
 const gr=D().blocks.map(b=>({b,l:hs.filter(h=>h.box===b.id)})).filter(g=>E||g.l.length);
 const TD=!pv&&hmNow()==='today',tdy=S.today(),tdw=S.wk(tdy),tdi=(S.parse(tdy).getDay()+6)%7,nr=TD?2:10;
 if(TD)S.ensureWeek(tdw);
 const geo0=ST.geometry(cfg,habWidths(hs,gr)),KEEP=[0,1,2+tdi,9],geo=TD?(()=>{const cols=geo0.cols.map((w,i)=>i===2+tdi?Math.round(w*1.2):w).filter((_,i)=>KEEP.includes(i));return{...geo0,cols,total:cols.reduce((a,b)=>a+b,0)+geo0.sp*(cols.length+1)}})():geo0;
 const xs=!pv&&ui.tool==='cursor'&&hiMode()==='quick'?ui.sel:null;
 const cell=(h,d)=>{const s=D().statuses.find(x=>x.id===S.log(h.id,d));return`<td><button class="c${xs&&xs.k===h.id+'|'+d?' xsel':''}" data-h=${h.id} data-d=${d}${s?` style="background:${s.color};color:${S.ink(s.color)}"`:''}>${s?esc(s.s):''}</button></td>`};
 const pcell=h=>{const L=lbl(h),n=L.length;if(!n)return'';return`<div class="pl${n>1?' m':''}" style="font-size:${[0,15.9,15.9,14,12.5][n]||11}px" title="${esc(L.map(lname).join(' · '))}">${L.map(l=>`<span class=bd style="background:${l.bg};color:${l.fg}">${esc(n===1?lname(l):[...lname(l).trim()][0].toUpperCase())}</span>`).join('')}</div>`};
 const tools=b=>E?`<button class=bmv data-a=bkedit data-b="${esc(b.id)}" title="Editar bloque" aria-label="Editar bloque">${PEN}</button>`:'';
 const bname=b=>`<span class=bn data-b="${esc(b.id)}">${esc(b.name||(E?'(sin nombre)':''))}</span>`;
 const catl=(b,c,span)=>{const k=ST.skin(c,bname(b));return`<td class=catl rowspan=${span} style="${k.td}">${k.html}${tools(b)}</td>`};
 const rows=gr.map(({b,l:L})=>{const c=ST.catStyle(cfg,b),bar=c.layout==='bar',span=Math.max(1,L.length+(E?1:0)),gap=`--gap:${c.gap}px`;
  let head='';if(bar){const k=ST.skin(c,bname(b),{right:geo.gp,align:'left',padL:E?Math.max(c.pad,20):undefined});head=`<tr class="bs barrow" data-b="${esc(b.id)}" data-head=1 style="${gap}${c.height?`;--rh:${c.height}px`:''}"><td class="catl bar" colspan=2 style="${k.td}">${k.html}${tools(b)}</td><td class=rest colspan=${nr}></td></tr>`}
  return head+L.map((h,k)=>{const n=S.weekCount(h,week),t=S.target(h,week),first=!bar&&!k,H=ST.rowH(cfg,h,b,rh);
   const sk=ST.skin(ST.habStyle(cfg,h,b),`<span class=nm data-id=${h.id}>${esc(h.name)}</span>`,{right:geo.gp});
   return`<tr data-hid=${h.id} data-b="${esc(b.id)}" class="${first?'bs':''}" style="${gap}${H?`;--rh:${H}px`:''}">${first?catl(b,c,span):''}<td class=hn${bar?' colspan=2':''} style="${sk.td}${h.archived?';opacity:.5':''}">${sk.html}${E||pv?'':`<a class=han href="${AN.href(h.id)}" title="Estadísticas de este hábito" aria-label="Estadísticas de ${esc(h.name)}">${AN.icon('currentColor',13)}</a>`}${E?`<button class=mv data-a=hedit data-id=${h.id} title="Editar hábito" aria-label="Editar hábito">${PEN}</button><i class=rzr data-r=${h.id}></i>`:''}</td>${TD?cell(h,tdy):DN.map((_,i)=>cell(h,S.addD(week,i))).join('')}<td class=pc data-h=${h.id}>${pcell(h)}</td>${TD?'':`<td class=mt data-h=${h.id}><span class=mtv>${t?t+'/7':'–'}</span></td><td class="sm${t>0&&n>=t?' ok':''}">${n}/7</td>`}</tr>`}).join('')+(E?`<tr data-addb="${esc(b.id)}" data-b="${esc(b.id)}" class="${!bar&&!L.length?'bs':''}" style="${gap}">${!bar&&!L.length?catl(b,c,span):''}<td class="hn add"${bar?' colspan=2':''}><button class=addh data-a=hadd data-b="${esc(b.id)}">+ hábito</button></td><td colspan=${nr}></td></tr>`:'')}).join('');
 const th=(TD?['','',`<span style="color:var(--ac)">${DN[tdi]} ${+tdy.slice(8)}</span>`,'']:['','',...DN.map((n,i)=>S.addD(week,i)===S.today()?`<span style="color:var(--ac)">${n} ${+S.addD(week,i).slice(8)}</span>`:`${n} ${+S.addD(week,i).slice(8)}`),'','META','Sem.']).map((t,i)=>`<th>${t}<i class=rzc data-c=${i}></i></th>`).join('');
 const ico2='<svg viewBox="0 0 24 24" width=14 height=14 fill=none stroke=currentColor stroke-width=2 stroke-linejoin=round><path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.5-.5-2.5S16 15 18 15s3-1 3-3c0-5-4-9-9-9z"/></svg>';
 const vb2=`<button type=button class=vwbtn data-a=himode title="Modo de interacción" aria-haspopup=listbox aria-expanded=false>${hiMode()==='drop'?'Desplegable':'Marcado rápido'}${CHEV}</button>`;
 const vm=`<button type=button class=vwbtn data-a=hmsel title="Modo semanal o Modo Hoy" aria-haspopup=listbox aria-expanded=false>${HML[hmNow()]}${CHEV}</button>`;
 const vb=`<button type=button class=vwbtn data-a=hview title="Vista normal o ampliada" aria-haspopup=listbox aria-expanded=false>${HVL[hvNow()]}${CHEV}</button>`;
 const ex=Qe?'':E?`${vm}${vb}<button class=pri data-a=hadd data-b="">+ Hábito</button><button data-a=bknew>+ Bloque</button><button data-a=lbman>Etiquetas</button><button data-a=arch>${ui.arch?'Ocultar':'Ver'} archivados</button><button class=ghost data-a=hreset title="Restablecer tamaños de filas y columnas">⟲ Tamaños</button>`:`${vm}${vb}${vb2}`;
 const help=`<span id=hhelp><button class="chip hq" data-a=hhelp title="Ayuda">?</button>${ui.hhelp?`<div class=hpop><b>Cómo registrar</b><ol><li>Selecciona un estado.</li><li>Pulsa o arrastra sobre las casillas.</li><li>Aplicar el mismo estado nuevamente lo elimina.</li></ol></div>`:''}</span>`;
 const tbl=`<div class=scroll><table class="ht hab${E?' edit':''}${Qe?' qedit':''}${geo.sp===0?' sp0':''}" data-t=hab data-sp=${geo.sp} data-gp=${geo.gp} style="width:${geo.total}px;border-spacing:${geo.sp}px;--gp:${geo.gp}px"><colgroup>${geo.cols.map(x=>`<col style="width:${x}px">`).join('')}</colgroup><tr class=hdr>${th}</tr>${rows}</table></div>`;
 if(pv)return tbl;
 const ICO={cur:'<svg viewBox="0 0 24 24" width=14 height=14 fill=currentColor stroke=currentColor stroke-width=1.4 stroke-linejoin=round aria-hidden=true><path d="M5 3l14 7.5-6 1.8-2.2 6z"/></svg>',era:'<svg viewBox="0 0 24 24" width=15 height=15 fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M20 20H9L3.6 14.6a1.6 1.6 0 0 1 0-2.3l8.7-8.7a1.6 1.6 0 0 1 2.3 0l5.8 5.8a1.6 1.6 0 0 1 0 2.3L13 19"/><path d="M8 8.6 15.4 16"/></svg>',und:'<svg viewBox="0 0 24 24" width=15 height=15 fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>',red:'<svg viewBox="0 0 24 24" width=15 height=15 fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/></svg>'};
 const qk=hiMode()==='quick',tl=ui.tool||'paint',tb=(t,ic,l)=>`<button type=button class="chip tool${tl===t?' sel':''}" data-a=tool data-t=${t} title="${l}" aria-label="${l}" aria-pressed=${tl===t}>${ic}</button>`;
 const ur=`<button type=button class=tbtn data-a=hundo title="Deshacer (Ctrl+Z)" aria-label="Deshacer" ${hist.u.length?'':'disabled'}>${ICO.und}</button><button type=button class=tbtn data-a=hredo title="Rehacer (Ctrl+Y)" aria-label="Rehacer" ${hist.r.length?'':'disabled'}>${ICO.red}</button>`;
 const stb=s=>`<button type=button class="chip sc${qk&&tl==='paint'&&ui.brush===s.id&&!ui.sted?' sel':''}" data-a=${ui.sted?'stedit':'brush'} data-id=${s.id} title="${esc(s.name||s.s)}" aria-label="${esc(s.name||s.s)}" style="background:${s.color};color:${S.ink(s.color)}">${esc(s.s)}</button>`;
 /* zona central de la cabecera: cursor · estados · goma (Marcado rápido); solo los estados mientras se editan */
 const center=Qe?'':ui.sted?D().statuses.map(stb).join('')+'<button type=button class="chip sc" data-a=stnew>+ Estado</button>':qk?tb('cursor',ICO.cur,'Cursor neutro')+D().statuses.map(stb).join('')+tb('erase',ICO.era,'Goma de borrar'):'';
 const nav=TD?`<span class="hb wkn tdn"><b>${DN[tdi]} ${sh(tdy)}</b></span>`:`<span class="hb wkn"><button data-a=wk data-n=-1>‹</button><b>${sh(week)} – ${sh(S.addD(week,6))}</b><button data-a=wk data-n=1>›</button>${week===S.wk(S.today())?'':'<button data-a=wkcur>Hoy</button>'}</span>`;
 const head=`<div class="hb hth${E?' ed':''}"><div class=hl><h2>Habit Tracker</h2>${Qe?'':ur}${Qe?'':`<a class=anlink href="#habitos/analytics" title="Estadísticas de todos los hábitos">${AN.icon('#dc2626',14)}Habit Analytics</a>`}</div><div class=hc>${center}</div><div class=hr>${ex}</div>${E?'<button class=fin data-a=hmode data-on=0>✓ Finalizar edición</button>':''}</div>`;
 const bot=`<div class="row hbot hb3"><span class=bl>${!Qe&&qk?help:''}</span>${nav}<span class=br>${Qe||E?'':`<button class=stubtn data-a=studio title="Personalizar la apariencia">${ico2}AXIS Studio</button><button class=edtk data-a=hmode data-on=1 title="Editar categorías, hábitos, metas, prioridades y estados">Editar Tracker</button>`}</span></div>`;
 return`<div class=cwrap><div class="cin hxc${SF.out?' hxs':''}${SF.vars?' hxk':''}${TD?' tday':''}" style="${SF.vars}">`+head+ST.qeBar()+tbl+bot+`</div></div>`},


objetivos(){return`<div class=row><h2 class=g>Objetivos</h2><button class=pri data-a=gnew>+ Objetivo</button></div>`+D().goals.map(g=>{const p=S.goalProg(g);
 return`<div class=card><div class=row><b class=g>${esc(g.name)}</b><span class=tag>${g.period==='week'?'Semana':'Mes'}</span><span class=tag>${PR[g.imp]}</span><span class=tag>${g.status}</span><button data-a=gedit data-id=${g.id}>Editar</button></div>${bar(p/g.target)}<small>${+p.toFixed(1)} / ${g.target} ${S.gunit(g)}${g.src==='manual'?' (manual)':' (automático)'}</small></div>`}).join('')||'<p class=mu>Crea tu primer objetivo.</p>'},


ahora(){const a=ui.avail,L=a?S.recommend(a):[],n=ui.one?1:5,std=[5,15,30,60,120],IC2={uni:'cap',poker:'spade',deporte:'act',desarrollo:'grow',urgente:'bell',otro:'bulb'};
 const btn=std.map(m=>`<button data-a=avail data-m=${m} class="${a===m?'on':''}">${m<60?m+' min':m/60+' h'}</button>`).join('')+`<button data-a=avail data-m=0 class="${a&&!std.includes(a)?'on':''}">${a&&!std.includes(a)?a+' min':'Otro'}</button>`;
 const card=(x,i)=>{const c=S.CATS[x.cat];return`<div class="rc${i?'':' first'}" style="--c:${c}"><div class=row><span class=ic>${ico(IC2[x.cat],c)}</span><b class=g>${i?'':'<small class=rec>RECOMENDADO · </small>'}${esc(x.title)}</b>${x.min?`<span class=tag>~${S.fmt(x.min)}</span>`:''}</div><div class=why>${esc(x.why)}</div>${x.pg!=null?bar(x.pg,c):''}<button class=go data-a=go data-i=${i} style="background:${c};color:${S.ink(c)}">${x.act.t==='timer'?(x.act.kind==='uni'?'Ir a Universidad':'Ir a Póker'):x.act.t==='habit'?'✓ Marcar hecho':'Abrir'}</button></div>`};
 let body='';
 if(ui.rest)body='<div class=card><b>Descansar también cuenta.</b><p class=mu>Disfruta el rato sin culpa. Vuelve cuando quieras.</p></div>';
 else if(a&&!L.length)body='<div class=card><b>No hay nada pendiente que encaje.</b><p class=mu>Tus objetivos y hábitos de hoy están cubiertos. Descansa o revisa Recordatorio urgente.</p></div>';
 else if(a)body=`<div class=rgrid>${L.slice(0,n).map(card).join('')}</div><div class=row style="margin-top:8px">${ui.one?'<button data-a=five>Ver 5 recomendaciones</button>':'<button data-a=one>Solo una recomendación</button>'}<button data-a=rest>Prefiero descansar</button></div>`;
 return`<div class=hb><h2>¿Qué hago ahora?</h2><span class=mu>¿Cuánto tiempo tienes?</span>${btn}</div>${body}`},


ideas(){const o=['u','a','m','n'],l=D().ideas.filter(i=>i.st==='open').sort((a,b)=>o.indexOf(a.ur)-o.indexOf(b.ur)||a.created.localeCompare(b.created));
 return`<div class=row><h2 class=g>Ideas y tareas pendientes</h2><button class=pri data-a=inew>+ Nueva</button></div>${review()}${l.map(ideaRow).join('')||'<p class=mu>Sin ideas pendientes. Usa la captura rápida de arriba.</p>'}
 <details><summary>Cerradas (${D().ideas.filter(i=>i.st!=='open').length})</summary>${D().ideas.filter(i=>i.st!=='open').slice(-20).map(i=>`<div class=row><span class=g>${esc(i.text)} <small>(${i.st==='done'?'hecha':'archivada'})</small></span><button data-a=ireopen data-id=${i.id}>Reabrir</button></div>`).join('')}</details>`},

historial(){const cur=S.wk(S.today()),rows=[];
 for(let i=0;i<8;i++){const w=S.addD(cur,-7*i);let any=false;const hs=D().habits.filter(h=>S.target(h,w)>0);
  for(let k=0;k<7;k++)if(D().logs[S.addD(w,k)])any=true;
  const p=hs.length?hs.reduce((n,h)=>n+Math.min(1,S.weekCount(h,w)/S.target(h,w)),0)/hs.length:0,e=S.addD(w,6);
  rows.push(`<tr><td>${w}</td><td>${any?Math.round(p*100)+'%':'–'}</td><td>${S.fmt(S.mins('uni',w,e))}</td><td>${S.fmt(S.mins('play',w,e))}</td><td>${S.fmt(S.mins('study',w,e))}</td></tr>`)}
 return`<h2>Historial</h2><div class="card scroll"><table><tr><th>Semana</th><th>Hábitos</th><th>Universidad</th><th>Juego</th><th>Estudio póker</th></tr>${rows.join('')}</table></div><small>Últimas 8 semanas. Los totales por día, semana, mes y año están en Universidad y Póker; edita semanas anteriores desde Hábitos.</small>`},

datos(){const r=D().settings.rd;return`<h2>Datos y ajustes</h2>
 <div class=card><b>Copia de seguridad</b><p class=mu>Todo se guarda automáticamente en este navegador (localStorage). Exporta una copia con frecuencia: si borras los datos del navegador, se pierden.</p>
 <div class=row><button class=pri data-a=export>Exportar JSON</button><button data-a=impbtn>Importar JSON</button><input id=imp type=file accept=".json" hidden><button data-a=migbtn>Importar migración del Excel</button><input id=mig type=file accept=".json" hidden></div></div>
 <div class=card><b>Revisión de ideas</b><p class=mu>Días sin revisar antes de preguntarte: urgente ${r.u} · alta ${r.a} · media ${r.m} · sin urgencia ${r.n}</p><button data-a=rcfg>Cambiar</button></div>
 <div class=card><b>Datos de ejemplo</b><p class=mu>Los hábitos, asignaturas y objetivos iniciales son ejemplos editables.</p><div class=row><button data-a=rmsample>Eliminar ejemplos</button><button class=danger data-a=wipe>Restaurar valores iniciales</button></div></div>
 <div class=card><b>Aún no implementado</b><p class=mu>Asistente conductual, estadísticas con gráficos, notificaciones fuera de la app y cuentas/sincronización.</p></div>`}
};
/* ---------- acciones ---------- */
const byId=(k,id)=>D()[k].find(x=>x.id===id);
const A={
skinset:({v})=>{if(SKINS.some(k=>k[0]===v)){D().settings.skin=v;S.save()}keepPop()},skinreset:()=>{delete D().settings.skin;S.save();keepPop()},framestyle:({v})=>{if(FRAMES[v]){D().settings.frame={s:v,...FRAMES[v][1]};S.save()}keepPop()},framereset:()=>{delete D().settings.frame;S.save();keepPop()},hmlkopen:()=>{ui.hmlk=!ui.hmlk;render()},navlook:({v})=>{if(NAV_LOOKS.some(l=>l[0]===v)){D().settings.navLook=v;S.save()}render()},navdef:({v})=>{if(NAV_LOOKS.some(l=>l[0]===v)){D().settings.navDefault=v;S.save()}render()},navalign:({v})=>{const s=D().settings;s.navAlign=s.navAlign===v?'':v;S.save();render()},navreset:()=>{D().settings.navLook=navDefault();S.save();render()},hmdef:({v})=>{if(HOME_LOOKS.some(l=>l[0]===v)){D().settings.homeDefault=v;S.save()}render()},hmreset:()=>{D().settings.homeLook=homeDefault();S.save();render()},mobopen:()=>{if(S.prof.lockMobile)return;mobOpen()},hmlook:({v})=>{if(HOME_LOOKS.some(l=>l[0]===v)){D().settings.homeLook=v;S.save()}render()},
anp:({p})=>{ui.anp=+p;render()},ancols:({v})=>{ui.ancols=+v;render()},ancolsdef:({v})=>{AN.opts().cols=+v;S.save();render()},anguide:()=>{const o=AN.opts();o.guide=!o.guide;S.save();render()},anset:()=>{ui.anset=!ui.anset;render()},anopt:({k,v})=>{const o=AN.opts();if(k==='arch')o.arch=v==='1';else if(k==='p'){o.p=+v;ui.anp=null}else{o.m=v;ui.anm=null}S.save();render()},
studio:()=>openStudio(),cacc:({k})=>{ui.cacc=ui.cacc||{};ui.cacc[k]=!ui.cacc[k];render()},
hmode:({on})=>{ui.hedit=on==='1';ui.sted=ui.hedit; /* «Editar Tracker» incluye la edición de estados */ if(!ui.hedit)ui.arch=false;render()},hhelp:()=>{ui.hhelp=!ui.hhelp;render()},
hadd:({b})=>{const B=D().blocks;if(!B.length)return toast('Crea primero un bloque');hform({box:b||B[0].id,target:0,prio:'n'})},
bknew:()=>bkform({}),bkedit:({b})=>bkform(D().blocks.find(x=>x.id===b)),lbman:()=>lbman(),
cwtog:()=>{const st=D().settings;st.cwarn=!st.cwarn;S.save();render()},urnew:({ar})=>ar?rform({area:'a:'+ar}):urform({}),wsadd:({ar})=>wsform(ar,{}),wsedit:({id,ar})=>{const a=areaById(ar),x=a&&(a.activities||[]).find(y=>y.id===id);if(x)wsform(ar,x)},uredit:({id})=>{const x=R.get(id);if(x)rform(x)},rnew:()=>rform({}),redit:({id})=>{const x=R.get(id);if(x)rform(x)},rdone:({id})=>{if(ui.rhl===id)ui.rhl=null;if(ui.rexp===id)ui.rexp=null;const r=R.complete(id);toast(r&&r.next?'Completado · próxima: '+fdate(r.next):'Recordatorio completado');render()},rreopen:({id})=>{R.reopen(id);render()},rsnz:({id,m})=>{m==='tom'?R.snoozeTomorrow(id):R.snooze(id,+m);toast('Pospuesto');render()},rdel:({id})=>{if(confirm('¿Eliminar este recordatorio?')){R.remove(id);render()}},rtab:({t})=>{ui.rtab=t;ui.rhl=null;render()},rview:({v})=>{R.setView(+v);render()},rsnmenu:({id})=>{const b=document.querySelector(`[data-a=rsnmenu][data-id="${id}"]`);if(b)ddOpen(b,R.SNOOZE.map(([v,t])=>[String(v),t]),'',v=>{if(v==='custom')return rcustom(id);v==='tom'?R.snoozeTomorrow(id):R.snooze(id,+v);toast('Pospuesto · próximo aviso: '+snzTxt(id));render()})},madd:()=>{const i=$('#mcap'),n=MEM.add(i.value);if(!n)return;i.value='';render();mfocus('#mcap')},
maddc:({c},el)=>{const n=MEM.add(el.value,c);if(!n)return;render();mfocus(`.mnew input[data-c="${c}"]`)},
medit:({id})=>{ui.mid=id;render();mfocus('.mne')},
msave:({id},el)=>{const v=el.value;ui.mid=null;if(!v.trim()||!MEM.edit(id,v))toast(v.trim()?'No se pudo guardar':'La anotación no puede quedar vacía');render()},
mmenu:({id})=>{const b=document.querySelector(`.mn[data-id="${id}"] .mnm`),n=MEM.note(id);if(!b||!n)return;const r=MEM.reminder(n);
 ddOpen(b,[['edit','Editar'],['move','Mover…'],['rem',r?'Editar recordatorio':'Añadir recordatorio'],['res',n.done?'Reabrir':'Marcar como resuelto'],['del','Eliminar']],'',v=>{
  if(v==='edit')A.medit({id});
  else if(v==='move')ddOpen(b,MEM.cats().filter(c=>c.id!==n.cat).map(c=>[c.id,c.name]),'',cid=>{MEM.move(id,cid);render()});
  else if(v==='rem'){if(r)rform(r);else rform({title:n.text.slice(0,200),mem:n.id})}
  else if(v==='res'){MEM.resolve(id,!n.done);render()}
  else if(v==='del'){if(confirm('¿Eliminar esta anotación?'+(r?' Su recordatorio se conservará sin vínculo.':''))){MEM.remove(id);render()}}})},
mgo:({rid})=>document.dispatchEvent(new CustomEvent('axis:rgo',{detail:{id:rid}})),
mcols:({v})=>{MEM.setCols(+v);render()},mview:()=>{ui.med=!ui.med;render()},
mcnew:()=>mcatForm(),mcedit:({id})=>mcatForm(id),mcstep:({id,d})=>{MEM.stepCat(id,+d);render()},mcwide:({id})=>{MEM.wideCat(id);render()},
hlfav:({id})=>{const on=HL.toggleFav(id);document.querySelectorAll(`.pfav[data-id="${id}"]`).forEach(b=>{b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);const t=on?'Quitar de favoritos':'Añadir a favoritos';b.setAttribute('aria-label',t);b.title=t});hlApply()},hlfil:({f})=>{ui.hlf=f;document.querySelectorAll('.plf button').forEach(b=>{const o=b.dataset.f===f;b.classList.toggle('on',o);b.setAttribute('aria-pressed',o)});hlApply()},
rexp:({id})=>{ui.rexp=ui.rexp===id?null:id;render()},rsound:()=>{R.setSound(!R.soundOn());render()},rsndtest:()=>{const ok=R.testSound();toast(ok?'Sonido de aviso':R.soundOn()?'El navegador aún no permite el audio: pulsa «Probar» otra vez':'Sonido desactivado (la prueba suena igualmente al pulsar de nuevo)')},rlogdel:({id})=>{R.removeLog(id);render()},
hreset:()=>{delete D().settings.hab;const L=look(),drop=o=>{if(o)delete o.height};drop(L.global.cat);drop(L.global.hab);Object.values(L.cats).forEach(c=>{drop(c.cat);drop(c.hab)});Object.values(L.habits).forEach(drop);for(const k of['catW','habW','dayW'])delete L.table[k];S.save();render()},treset:({t})=>{if(D().settings.tcols)delete D().settings.tcols[t];S.save();render()},
mvnew:({p,part})=>mvform({pid:p,part,dir:'inc',date:S.today()}),mvnew2:()=>D().debts.length?mvform({pid:ui.df||D().debts[0].id,part:'owes',dir:'inc',date:S.today()}):toast('Añade una persona primero'),
mvedit:({id})=>mvform(D().moves.find(m=>m.id===id)),
mvdel:({id})=>{if(!confirm('¿Eliminar este movimiento?'))return;const list=D().moves.filter(m=>m.id!==id),bad=chk(list);if(bad)return toast(`No se puede eliminar: el saldo de ${bad} quedaría negativo`);D().moves=list;S.save();render()},

lmv:({k,id,n})=>{const a=D().lists[k],i=a.findIndex(y=>y.id===id);let j=i+ +n;while(a[j]&&(a[j].sec||'')!==(a[i].sec||''))j+=+n;if(!a[j])return;[a[i],a[j]]=[a[j],a[i]];S.save();render()},
pnadd:()=>{const v=$('#in-pn').value.trim();if(!v)return;D().pnotes.push({id:S.uid(),text:v,done:false});S.save();render()},
pntog:({id})=>{const x=byId('pnotes',id);x.done=!x.done;S.save();render()},
pnmv:({id,n})=>{const a=D().pnotes,i=a.findIndex(y=>y.id===id),j=i+ +n;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];S.save();render()},
pnedit:({id})=>{const x=byId('pnotes',id);form('Editar nota',[{k:'text',l:'Nota',t:'area'}],x,o=>{x.text=o.text},()=>{D().pnotes=D().pnotes.filter(y=>y!==x)})},
pdate:({n})=>{ui.pd=S.addD(ui.pd||S.today(),+n);render()},pnow:()=>{ui.pd=S.today();render()},pgo:({d})=>{ui.pd=d;render()},prefl:()=>{ui.prefl=!ui.prefl;render()},
padd:({k})=>{const v=$('#in-'+k).value.trim();if(!v)return;if(k==='mins'&&$('#in-rec').checked)D().planRec.push({id:S.uid(),text:v,since:ui.pd});else pmod(ui.pd)[k].push({id:S.uid(),text:v,done:false});S.save();render()},
ptog:({k,id})=>{const p=pmod(ui.pd);if(k==='rec')p.rd[id]=!p.rd[id];else{const x=p[k].find(y=>y.id===id);x.done=!x.done}S.save();render()},
pstar:({id})=>{const x=pmod(ui.pd).prios.find(y=>y.id===id);x.star=!x.star;S.save();render()},
pmv:({k,id,n})=>{const a=pmod(ui.pd)[k],i=a.findIndex(y=>y.id===id),j=i+ +n;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];S.save();render()},
pedit:({k,id})=>{const p=pmod(ui.pd),a=k==='rec'?D().planRec:p[k],x=a.find(y=>y.id===id);form(k==='rec'?'Editar mínimo recurrente':'Editar',[{k:'text',l:'Texto',r:1}],x,o=>{x.text=o.text},()=>{if(k==='rec')D().planRec=D().planRec.filter(y=>y!==x);else p[k]=p[k].filter(y=>y!==x)})},
bnew:()=>{pmod(ui.pd);bform({start:'09:00',end:'10:00',cat:'otro'})},bedit:({id})=>bform(pmod(ui.pd).blocks.find(y=>y.id===id)),
anew:()=>aform({amt:0}),aedit:({id})=>aform(byId('ahorros',id)),amv:({id,n})=>{const a=D().ahorros,i=a.findIndex(y=>y.id===id),j=i+ +n;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];S.save();render()},
ck:({v})=>cin(v),ccopy:()=>{const t=$('#cres').textContent;navigator.clipboard?.writeText(t).then(()=>toast('Copiado: '+t),()=>toast('No se pudo copiar'))},
brush:({id})=>{ui.brush=id;ui.tool='paint';ui.sel=null;render()},sted:()=>{ui.sted=!ui.sted;render()},one:()=>{ui.one=true;render()},five:()=>{ui.one=false;render()},
lnew:({k})=>lform(k,{}),ledit:({k,id})=>lform(k,D().lists[k].find(x=>x.id===id)),ltog:({k,id})=>{const x=D().lists[k].find(y=>y.id===id);x.st=x.st==='Hecho'?'Pendiente':'Hecho';S.save();render()},
dnew:()=>dform({owes:0,iowe:0}),dedit:({id})=>dform(byId('debts',id)),tnew:()=>tform({amt:0}),tedit:({id})=>tform(byId('trip',id)),
mark:({h,d,s})=>{S.setLog(h,d,s);S.save();render()},
wk:({n})=>{week=S.addD(week,7*n);render()},wkcur:()=>{week=S.wk(S.today());render()},arch:()=>{ui.arch=!ui.arch;render()},
hnew:()=>hform({cat:'',target:7,prio:'n'}),hedit:({id})=>hform(byId('habits',id)),
hmv:({id,n})=>{const a=D().habits,i=a.findIndex(h=>h.id===id);let j=i+ +n;while(a[j]&&(a[j].box||a[j].cat)!==(a[i].box||a[i].cat))j+=+n;if(!a[j])return;[a[i],a[j]]=[a[j],a[i]];S.save();render()},
uimode:({v})=>{(D().settings.ui=D().settings.ui||{}).mode=v==='light'?'light':'dark';S.save();render()},hundo:()=>{const ch=hist.u.pop();if(!ch)return;hap(ch,false);hist.r.push(ch);S.save();render()},hredo:()=>{const ch=hist.r.pop();if(!ch)return;hap(ch,true);hist.u.push(ch);S.save();render()},tool:({t})=>{ui.tool=(ui.tool||'paint')===t?'paint':t;ui.sel=null;render()},himode:()=>{const b=document.querySelector('[data-a=himode]');if(!b)return;ddOpen(b,[['quick','Marcado rápido'],['drop','Desplegable']],hiMode(),v=>{D().settings.hi=v;S.save();render()},null,{sel:'[data-a=himode]',cur:hiMode})},hmsel:()=>{const b=document.querySelector('[data-a=hmsel]');if(!b)return;const hm=()=>D().settings.hm=D().settings.hm||{};
  ddOpen(b,[['week','Modo semanal'],['today','Modo Hoy']],hmNow(),v=>{ui.hm=v;render()},{label:'Establecer como modo predeterminado',checked:hmDef()===hmNow(),on:c=>{const cur=hmNow();if(c)hm().def=cur;else delete hm().def;S.save()}},{sel:'[data-a=hmsel]',cur:hmNow,checked:()=>hmDef()===hmNow()})},
hview:()=>{const b=document.querySelector('[data-a=hview]');if(!b)return;const hv=()=>D().settings.hv=D().settings.hv||{};
  ddOpen(b,[['normal','Vista normal'],['wide','Vista ampliada']],hvNow(),v=>{ui.hv=v;render()},{label:'Establecer como vista predeterminada',checked:hv().def===hvNow(),on:c=>{const cur=hvNow();if(c)hv().def=cur;else delete hv().def;S.save()}},{sel:'[data-a=hview]',cur:hvNow,checked:()=>hv().def===hvNow()})},stnew:()=>stform({}),stedit:({id})=>stform({id}),
gnew:()=>gform({}),gedit:({id})=>gform(byId('goals',id)),sbnew:()=>sbform({}),sbedit:({id})=>sbform(byId('subjects',id)),
inew:()=>iform({}),iedit:({id})=>iform(byId('ideas',id)),
idone:({id})=>{byId('ideas',id).st='done';S.save();render()},iarch:({id})=>{byId('ideas',id).st='archived';S.save();render()},ireopen:({id})=>{const i=byId('ideas',id);i.st='open';i.rev=S.today();S.save();render()},
rnow:({id})=>{const i=byId('ideas',id);i.rev=S.today();S.save();iform(i)},
rlater:({id})=>{byId('ideas',id).snooze=S.addD(S.today(),14);S.save();toast('Te lo recordaré en 14 días');render()},
rdate:({id})=>{const i=byId('ideas',id);form('Programar para…',[{k:'due',l:'Fecha',t:'date',r:1}],{due:''},o=>{i.due=o.due;i.rev=S.today();i.snooze=o.due})},
sdel:({id})=>{if(!confirm('¿Eliminar sesión?'))return;const s=byId('sessions',id);D().sessions=D().sessions.filter(x=>x!==s);S.save();render()},
avail:({m})=>{let a=+m;if(!a){a=+prompt('Minutos disponibles','45');if(!a)return}ui.avail=a;ui.i=0;ui.rest=false;ui.many=false;render()},
other:()=>{ui.i++;render()},many:()=>{ui.many=true;render()},few:()=>{ui.many=false;render()},rest:()=>{ui.rest=true;render()},
go:({i})=>{const x=S.recommend(ui.avail)[+i];if(!x)return;const a=x.act;
 if(a.t==='timer')location.hash=a.kind==='uni'?'universidad':'poker';
 else if(a.t==='habit'){S.setLog(a.id,S.today(),'x');S.save();toast('Marcado como realizado');render()}
 else iform(byId('ideas',a.id))},
export:()=>{const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([JSON.stringify(D(),null,1)],{type:'application/json'}));l.download=`axis-backup-${S.today()}.json`;l.click()},
impbtn:()=>$('#imp').click(),migbtn:()=>$('#mig').click(),
rcfg:()=>{const r=D().settings.rd;form('Días sin revisar',[['u','Urgente'],['a','Alta'],['m','Media'],['n','Sin urgencia']].map(([k,l])=>({k,l,t:'number'})),r,o=>{for(const k in o)r[k]=o[k]||1})},
rmsample:()=>{if(!confirm('¿Eliminar todos los datos de ejemplo (hábitos, asignaturas, objetivos, cuentas, ideas y recordatorios marcados como ejemplo)? Tus propios datos no se tocan.'))return;const d=D(),dead=new Set();
 for(const k of['habits','subjects','goals','debts','trip','ahorros','ideas','sessions'])d[k]=d[k].filter(x=>{if(x.sample){dead.add(x.id);return false}return true});
 d.moves=d.moves.filter(m=>!dead.has(m.pid)&&!m.sample);if(d.core4)for(const a of d.core4.areas){a.activities=(a.activities||[]).filter(x=>{if(x.sample){dead.add(x.id);return false}return true})}
 d.sessions=d.sessions.filter(x=>!(String(x.kind).startsWith('a:')&&dead.has(x.ref)));if(d.reminders&&d.reminders.items)d.reminders.items=d.reminders.items.filter(x=>!x.sample);
 if(d.demo)for(const day of Object.keys(d.logs)){for(const id of Object.keys(d.logs[day]))if(dead.has(id))delete d.logs[day][id];if(!Object.keys(d.logs[day]).length)delete d.logs[day]}
 S.save();render()},
c4edit:()=>{const A=D().core4.areas,f=A.map((a,i)=>({k:'n'+i,l:'Área '+(i+1),r:1})),v={};A.forEach((a,i)=>v['n'+i]=a.name);
 form('Editar áreas de CORE 4',f,v,o=>{A.forEach((a,i)=>{const nn=(o['n'+i]||'').trim();if(nn&&nn!==a.name){D().goals.forEach(g=>{if(g.cat===a.name)g.cat=nn});a.name=nn}})})},
wipe:()=>{if(confirm('Se borrará TODO y se restaurarán los datos de ejemplo. ¿Exportaste una copia?')){S.reset();render()}}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b){e.preventDefault();A[b.dataset.a]?.(b.dataset)}});
document.addEventListener('change',e=>{const t=e.target;
 if(t.id==='dfil'){ui.df=t.value;return render()}if(t.id==='pdsel'&&t.value){ui.pd=t.value;return render()}if(t.id==='refl'){pmod(ui.pd).refl=t.value;S.save();return}
 if(t.classList.contains('tc')){const m=parseHM(t.value);if(m===null){toast('Formato HH:MM (ej. 1:30)');return render()}S.setCell(t.dataset.k,t.dataset.r||null,t.dataset.d,m);return render()}
 if(!['imp','mig'].includes(t.id)||!t.files[0])return;const r=new FileReader();r.onload=()=>{try{const o=JSON.parse(r.result);
  if(t.id==='mig'){if(confirm('Se fusionará la migración con tus datos actuales sin borrar lo tuyo. ¿Continuar?')){const n=S.merge(o);toast(`Migrados: ${n.h} hábitos, ${n.l} registros, ${n.s} sesiones, ${n.i} elementos`)}}
  else if(confirm('Esto reemplazará los datos actuales. ¿Continuar?')){S.import(r.result);toast('Datos importados')}render()}catch(x){alert(x.message)}t.value=''};r.readAsText(t.files[0])});

const uiMode=()=>((D().settings||{}).ui||{}).mode==='light'?'light':'dark';
const applyUi=()=>{const m=uiMode();document.documentElement.dataset.ui=m;document.querySelectorAll('#uim [data-a=uimode]').forEach(b=>{const on=b.dataset.v===m;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})};
const hvDef=()=>((D().settings||{}).hv||{}).def==='wide'?'wide':'normal';
const HVL={normal:'Vista normal',wide:'Vista ampliada'};
/* Modo semanal / Modo Hoy: selector independiente del de vista (normal/ampliada) y del de interacción; preferencia propia en settings.hm */
const hmDef=()=>((D().settings||{}).hm||{}).def==='today'?'today':'week';
const hmNow=()=>ui.hm||hmDef();
const HML={week:'Modo semanal',today:'Modo Hoy'};
const hvNow=()=>ui.hv||hvDef();

/* ---------- Barra superior: diseño elegido, efectos y atajos ---------- */
const navApply=()=>{const L=navLook(),h=document.documentElement,nav=$('#nav'),AL=navAlign();if(AL)h.dataset.nalign=AL;else h.removeAttribute('data-nalign');if(L==='original')h.removeAttribute('data-nav');else h.dataset.nav=L;
 const ins=c=>nav.insertAdjacentHTML('beforeend',c);
 if(L==='lin')ins('<i class=ngh></i><i class=nind></i>');else if(L==='isl')ins('<i class=nind></i>');else if(L==='seg')ins('<i class=nind></i>');
 navPlace()};
const navPlace=()=>{const nav=$('#nav'),on=nav&&nav.querySelector('a.on'),ind=nav&&nav.querySelector('.nind');if(!ind)return;
 if(!on){ind.style.opacity=0;return}ind.style.opacity=1;ind.style.left=on.offsetLeft+'px';ind.style.width=on.offsetWidth+'px'};
addEventListener('resize',navPlace);document.fonts&&document.fonts.ready.then(navPlace);
document.addEventListener('pointerover',e=>{const a=e.target.closest&&e.target.closest('#nav a');const g=$('#nav .ngh');if(!g)return;if(a&&!a.classList.contains('locked')){g.style.left=a.offsetLeft+'px';g.style.width=a.offsetWidth+'px';g.style.opacity=.55}else g.style.opacity=0});
document.addEventListener('pointerleave',e=>{const g=$('#nav .ngh');if(g&&e.target===$('#nav'))g.style.opacity=0},true);
document.addEventListener('pointermove',e=>{const L=document.documentElement.dataset.nav;if(L==='dock'){const nav=$('#nav');if(!nav)return;if(e.pointerType==='touch')return;if(!nav.contains(e.target)&&e.target!==nav){nav.querySelectorAll('a').forEach(a=>{a.style.transform='';a.style.zIndex=''});return}
  nav.querySelectorAll('a').forEach(a=>{const r=a.getBoundingClientRect(),d=Math.abs(e.clientX-(r.left+r.width/2)),k=1+.55*Math.max(0,1-d/110);a.style.transform=`scale(${k.toFixed(3)})`;a.style.zIndex=Math.round(k*10)})}
 else if(L==='cin'){const hd=document.querySelector('header');if(hd&&hd.contains(e.target)){hd.style.setProperty('--mx',(e.clientX-hd.getBoundingClientRect().left)+'px')}}});
document.addEventListener('pointerleave',e=>{const hd=document.querySelector('header');if(hd&&e.target===hd){hd.style.setProperty('--mx','50%');if(document.documentElement.dataset.nav==='dock')document.querySelectorAll('#nav a').forEach(a=>{a.style.transform='';a.style.zIndex=''})}},true);
/* paleta «Ir a…» y atajos (diseño Segmentado): Ctrl/⌘ K abre la paleta; Alt + 1…8 salta a la sección */
let palSel=0;
const navItems=()=>NAV.filter(([k])=>!isLocked(k));
const palClose=()=>{const o=$('#npalov');if(o)o.remove()};
const palFill=q=>{const o=$('#npalov');if(!o)return;const L=navItems().map(([k,l],i)=>[k,l,i]).filter(x=>x[1].toLowerCase().includes((q||'').toLowerCase()));palSel=Math.min(palSel,Math.max(0,L.length-1));
 o.querySelector('ul').innerHTML=L.map((x,j)=>`<li data-k="${x[0]}" class="${j===palSel?'sel':''}"><svg viewBox="0 0 24 24" width=16 height=16 fill=none stroke=currentColor stroke-width=1.9 stroke-linecap=round stroke-linejoin=round aria-hidden=true>${IC[NAVIC[x[0]]||'home']}</svg>${esc(x[1])}<kbd>Alt ${NAV.findIndex(n=>n[0]===x[0])+1}</kbd></li>`).join('')||'<li class=mu>Sin resultados</li>'};
const palOpen=()=>{if($('#npalov'))return;document.body.insertAdjacentHTML('beforeend','<div id=npalov role=dialog aria-label="Ir a…"><div><input placeholder="Ir a… (escribe para filtrar)" autocomplete=off><ul></ul></div></div>');const o=$('#npalov'),inp=o.querySelector('input');palSel=0;palFill('');inp.focus();
 inp.oninput=()=>{palSel=0;palFill(inp.value)};
 inp.onkeydown=e=>{const n=o.querySelectorAll('li[data-k]').length;if(e.key==='ArrowDown'){palSel=(palSel+1)%n;palFill(inp.value);e.preventDefault()}else if(e.key==='ArrowUp'){palSel=(palSel-1+n)%n;palFill(inp.value);e.preventDefault()}else if(e.key==='Enter'){const li=o.querySelector('li.sel[data-k]');if(li){location.hash='#'+li.dataset.k;palClose()}}else if(e.key==='Escape')palClose()};
 o.onclick=e=>{const li=e.target.closest('li[data-k]');if(li){location.hash='#'+li.dataset.k;palClose()}else if(e.target===o)palClose()}};
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#npal'))palOpen()});
document.addEventListener('keydown',e=>{if(document.documentElement.dataset.nav!=='seg')return;
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();palOpen();return}
 if(e.key==='Alt')document.documentElement.classList.add('alt');
 if(e.altKey&&!e.ctrlKey&&!e.metaKey&&/^[1-9]$/.test(e.key)){const it=NAV[+e.key-1];if(it&&!isLocked(it[0])){e.preventDefault();location.hash='#'+it[0]}}});
document.addEventListener('keyup',e=>{if(e.key==='Alt')document.documentElement.classList.remove('alt')});
addEventListener('blur',()=>document.documentElement.classList.remove('alt'));
/* ---------- Vista previa móvil: la propia AXIS (mismo código, mismos datos) cargada en un marco de ~390 × 844.
   El marco hace que las reglas @media reales se apliquen; al cerrar se recarga para que el escritorio lea lo elegido dentro del marco. ---------- */
const MOB_SIZES=[[390,844,'Móvil estándar · 390 × 844'],[360,780,'Compacto · 360 × 780'],[430,932,'Grande · 430 × 932']];
let mobSz=0;
const mobFit=()=>{const o=$('#mobov');if(!o)return;const [w,h]=MOB_SIZES[mobSz],d=o.querySelector('.mobdev'),k=Math.min(1,(innerHeight-86)/(h+22),(innerWidth-24)/(w+22));d.style.width=w+'px';d.style.height=h+'px';d.style.transform=`scale(${k})`;o.querySelector('.mobslot').style.cssText=`width:${(w+22)*k}px;height:${(h+22)*k}px`};
const mobOpen=()=>{if(S.prof.lockMobile||$('#mobov'))return;S.save();const url=location.href.split('#')[0].split('?')[0]+'?m=1#inicio';
 document.body.insertAdjacentHTML('beforeend',`<div id=mobov role=dialog aria-label="Vista móvil"><div class=mobtb><b>Vista móvil</b><span class=mu>Es la propia AXIS en una pantalla de móvil: usa tus datos y la apariencia y barra elegidas.</span><select aria-label="Tamaño">${MOB_SIZES.map((m,i)=>`<option value=${i}${i===mobSz?' selected':''}>${m[2]}</option>`).join('')}</select><button type=button class=mobx>Volver a escritorio</button></div><div class=mobslot><div class=mobdev><i class=mobn></i><iframe title="AXIS móvil" src="${url}"></iframe></div></div></div>`);
 const o=$('#mobov');o.querySelector('select').onchange=e=>{mobSz=+e.target.value;mobFit()};o.querySelector('.mobx').onclick=mobClose;mobFit()};
const mobClose=()=>{const o=$('#mobov');if(!o)return;o.remove();location.reload()};
addEventListener('resize',mobFit);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#mobov')&&!e.defaultPrevented)mobClose()});
if(EMB)document.documentElement.classList.add('emb');
const layout=()=>{const on=route==='habitos'&&hvNow()==='wide'&&innerWidth>=1100,nav=$('#nav'),hd=document.querySelector('header'),one=navLook()!=='original';document.body.classList.toggle('hwide',on);
 if(on||one){if(nav.parentNode!==hd)hd.insertBefore(nav,hd.querySelector('.hut'))}else if(nav.parentNode===hd)hd.after(nav)};
/* Vista ampliada: amplía de forma proporcional la representación (zoom CSS) para aprovechar el espacio liberado.
   No toca medidas guardadas; solo en vista ampliada y fuera del modo Editar (el arrastre de medidas trabaja a escala 1). */
const HZ_MAX=1.2;
const fitHz=()=>{const c=document.querySelector('#main .cin.hxc');if(!c)return;c.style.zoom='';
 if(!document.body.classList.contains('hwide')||ui.hedit||ST.qeOn())return;
 const wrap=c.parentNode,t=c.querySelector('table.hab');if(!t)return;
 const cs=getComputedStyle(c),W=t.offsetWidth+parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight)+parseFloat(cs.borderLeftWidth)+parseFloat(cs.borderRightWidth),H=c.offsetHeight,
  AW=wrap.clientWidth,AH=innerHeight-(c.getBoundingClientRect().top+scrollY)-16;
 let z=Math.min(AW/W,AH/H,HZ_MAX);z=Math.floor(z*100)/100;if(z>=1.02)c.style.zoom=z};
/* Altura de la pila fija (cabecera + barra si va aparte): la usan la barra suelta y las cabeceras internas sticky */
const stickyMeasure=()=>{const h=document.querySelector('header'),n=$('#nav');if(!h)return;const st=document.documentElement.style,hh=h.offsetHeight,tp=parseFloat(getComputedStyle(h).top)||0,sep=n&&n.parentNode!==h;st.setProperty('--hh',hh+'px');st.setProperty('--hd',(tp+hh+(sep?n.offsetHeight:0))+'px')};
{let ro;const watch=()=>{if(!window.ResizeObserver)return;ro=ro||new ResizeObserver(stickyMeasure);ro.disconnect();const h=document.querySelector('header'),n=$('#nav');h&&ro.observe(h);n&&ro.observe(n)};window.axisStickyWatch=watch}
addEventListener('resize',()=>{layout();stickyMeasure();fitHz()});
function render(){S.ensureBlocks();applyUi();$('#nav').innerHTML=NAV.map(([k,l])=>isLocked(k)?`<a class="locked${k===route?' on':''}" inert aria-disabled=true aria-label="${esc(l)} · ${esc(LK.title)}"><svg class=ni viewBox="0 0 24 24" width=17 height=17 fill=none stroke=currentColor stroke-width=1.9 stroke-linecap=round stroke-linejoin=round aria-hidden=true>${IC[NAVIC[k]||'home']}</svg><i class=nn>${String(NAV.findIndex(n=>n[0]===k)+1).padStart(2,'0')}</i><span>${l}</span><b class=nk>${NAV.findIndex(n=>n[0]===k)+1}</b><em class=nt>${l}</em>${LOCKSVG}</a>`:`<a href="#${k}" class="${k===route||(k==='core4'&&route.startsWith('area/'))||(k==='habitos'&&route.startsWith('habitos/'))?'on':''}"><svg class=ni viewBox="0 0 24 24" width=17 height=17 fill=none stroke=currentColor stroke-width=1.9 stroke-linecap=round stroke-linejoin=round aria-hidden=true>${IC[NAVIC[k]||'home']}</svg><i class=nn>${String(NAV.findIndex(n=>n[0]===k)+1).padStart(2,'0')}</i><span>${l}</span><b class=nk>${NAV.findIndex(n=>n[0]===k)+1}</b><em class=nt>${l}</em></a>`).join('');frameApply();skinApply();navApply();$('#gbtn').classList.toggle('on',['historial','datos'].includes(route));
 $('#main').className=['inicio','habitos','core4','universidad','poker'].includes(route)?'wide '+route:route==='memoria'?'wide memoria':route.startsWith('area/')?'wide area':route.startsWith('habitlab')?'wide habitlab':route.startsWith('habitos/analytics')?'wide analytics':route;if(route==='inicio'&&homeLook()!=='original'){$('#main').classList.add('hlk-'+homeLook());$('#main').style.setProperty('--hm-hero',`url('${(u=>u?new URL(u,document.baseURI).href:'')(((window.AXIS_IMAGES||{}).cards||{}).habitos?.src)}')`)}document.title='AXIS';layout();stickyMeasure();window.axisStickyWatch&&window.axisStickyWatch();navPlace();{const html=route.startsWith('area/')?areaWs(route.slice(5)):route.startsWith('habitlab')?hlPage():route.startsWith('habitos/analytics')?anPage():(V[route]||V.inicio)();$('#main').innerHTML=isLocked(route)?`<div class=lockwrap><div class=lockbody inert aria-hidden=true>${html}</div>${LOCKOV}</div>`:html}fitHz();ddSync();if(route==='cuentas')cupd();if(route==='habitlab/principles')hlApply()}
$('#qrem').onclick=()=>{if(S.prof.lockNewRem)return;rform({})};
if(S.prof.lockNewRem){const q=$('#qrem');q.classList.add('lk');q.setAttribute('aria-disabled','true');q.title=LK.title;q.insertAdjacentHTML('beforeend',LOCKSVG)}
$('#gbtn').onclick=e=>{e.stopPropagation();$('#gmenu').hidden=!$('#gmenu').hidden};
document.addEventListener('click',e=>{if(!e.target.closest('#gear')||e.target.closest('#gmenu a,#gmenu button'))$('#gmenu').hidden=true;if(ui.hhelp&&!e.target.closest('#hhelp')){ui.hhelp=false;render()}});
let pt=null,rz=null;
const cellBtn=e=>{const el=document.elementFromPoint(e.clientX,e.clientY);return el&&el.closest&&el.closest('button.c')};
const paintOne=b=>{const h=b.dataset.h,d=b.dataset.d,k=h+d;if(pt.seen.has(k))return;pt.seen.add(k);const cur=S.log(h,d)||'',s=D().statuses.find(x=>x.id===ui.brush),rec=(a,n)=>pt.ch.push({h,d,a,b:n});
 const clr=()=>{S.setLog(h,d,'');b.style.background='';b.style.color='';b.textContent=''};
 if(pt.mode==='all'){if(cur){rec(cur,'');clr()}}
 else if(pt.mode==='erase'){if(cur===ui.brush){rec(cur,'');clr()}}
 else if(cur!==ui.brush&&s){rec(cur,ui.brush);S.setLog(h,d,ui.brush);b.style.background=s.color;b.style.color=S.ink(s.color);b.textContent=s.s}};
const saveCW=(k,arr)=>{if(k==='hab')(D().settings.hab=D().settings.hab||{rows:{}}).cols=arr;else(D().settings.tcols=D().settings.tcols||{})[k]=arr;S.save()};
/* al arrastrar una columna, el tamaño manual sustituye al fijado en Studio */
const studioWidthToManual=(i,arr)=>{const t=look().table;if(i===0)delete t.catW;else if(i===1)delete t.habW;else if(i<9&&t.dayW){for(let k=2;k<9;k++)arr[k]=t.dayW;delete t.dayW}};
const moveHabit=(id,tid,after,addb)=>{const a=D().habits,h=a.find(x=>x.id===id);if(!h)return;let dest,j;
 if(addb){dest=addb;const last=[...a].reverse().find(x=>x.box===addb&&x!==h);j=last?a.indexOf(last)+1:a.length}
 else{const t=a.find(x=>x.id===tid);if(!t||t===h)return;dest=t.box;j=a.indexOf(t)+(after?1:0)}
 const blk=D().blocks.find(b=>b.id===dest);if(h.box!==dest){h.box=dest;if(blk){h.cat=blk.name;h.color=blk.color}}
 const from=a.indexOf(h);a.splice(from,1);if(from<j)j--;a.splice(j,0,h);S.save()};
const moveBlock=(id,tid,after)=>{const a=D().blocks,b=a.find(x=>x.id===id);if(!b||id===tid)return;a.splice(a.indexOf(b),1);const j=a.findIndex(x=>x.id===tid);a.splice(after?j+1:j,0,b);S.save()};
document.addEventListener('pointerdown',e=>{if(e.button!==0)return;const g=e.target.closest&&e.target.closest('.rzc,.rzr');
 if(g){e.preventDefault();
  if(g.classList.contains('rzc')){const tb=g.closest('table'),ws=[...tb.rows[0].cells].map(c=>c.offsetWidth),sp=+tb.dataset.sp||0,cols=tb.querySelectorAll('col'),i=+g.dataset.c;rz={t:'c',key:tb.dataset.t,i,x:e.clientX,w:ws[i],w0:ws[i],ws,sp,gp:+tb.dataset.gp||0,tb,cols}}
  else{const tr=g.closest('tr'),h=g.closest('td').offsetHeight-(tr.classList.contains('bs')?parseFloat(getComputedStyle(g.closest('td')).borderTopWidth):0);rz={t:'r',id:g.dataset.r,y:e.clientY,h,h0:Math.round(parseFloat(tr.style.getPropertyValue('--rh'))||22),tr}}return}
 const b=e.target.closest&&e.target.closest('button.c');if(!b||ui.sted||ST.qeOn()||hiMode()!=='quick')return;const tl=ui.tool||'paint';if(tl==='cursor')return;b.releasePointerCapture?.(e.pointerId);
 if(tl==='erase'){pt={mode:'all',seen:new Set(),ch:[]};paintOne(b);return}
 if(!ui.brush)return;pt={mode:S.log(b.dataset.h,b.dataset.d)===ui.brush?'erase':'paint',seen:new Set(),ch:[]};paintOne(b)});
/* modo Desplegable: un clic abre el menú de estados de la casilla */
const sdw=x=>({bg:x.color,fg:S.ink(x.color),t:x.s});
const setSt=(h,d,cur,nv)=>{if(nv===cur)return;hpush([{h,d,a:cur,b:nv}]);S.setLog(h,d,nv);S.save();render()};
const curOn=()=>ui.tool==='cursor'&&hiMode()==='quick';
const selCell=b=>{document.querySelectorAll('button.c.xsel').forEach(x=>x.classList.remove('xsel'));b.classList.add('xsel');ui.sel={k:b.dataset.h+'|'+b.dataset.d,h:b.dataset.h,d:b.dataset.d}};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button.c');if(!b||ui.sted||ST.qeOn())return;const h=b.dataset.h,d=b.dataset.d;
 if(hiMode()==='drop'){const cur=S.log(h,d)||'';ddOpen(b,[...D().statuses.map(x=>[x.id,x.name||x.s,sdw(x)]),['__del','Borrar estado']],cur||null,v=>setSt(h,d,cur,v==='__del'?'':v),null,null,true);return}
 if(curOn()){selCell(b);lcp=lcc;lcc={k:h+'|'+d,t:e.timeStamp}}});
/* cursor neutro (tipo Excel): clic = seleccionar · doble clic nativo sobre la misma casilla = menú (cambiar / borrar / copiar estado) */
let lcp=null,lcc=null;
document.addEventListener('dblclick',e=>{const b=e.target.closest&&e.target.closest('button.c');if(!b||!curOn()||ui.sted||ST.qeOn())return;
 const h=b.dataset.h,d=b.dataset.d,k=h+'|'+d;if(!lcp||!lcc||lcp.k!==k||lcc.k!==k||lcc.t-lcp.t>600)return;
 const st=S.log(h,d)||'';
 ddOpen(b,[...D().statuses.map(x=>[x.id,x.name||x.s,sdw(x)]),...(st?[['__del','Borrar estado'],['__copy','Copiar estado']]:[])],st||null,v=>{
  if(v==='__copy'){ui.clip=st;ui.brush=st;ui.tool='paint';ui.sel=null;render();return}
  setSt(h,d,st,v==='__del'?'':v)},null,null,true)});
/* atajos: Ctrl+Z deshacer · Ctrl+Y / Ctrl+Mayús+Z rehacer · (cursor neutro) Ctrl+C / Ctrl+V sobre la casilla seleccionada */
document.addEventListener('keydown',e=>{if(route!=='habitos'||e.defaultPrevented||e.altKey||!(e.ctrlKey||e.metaKey))return;
 const t=e.target,tag=t&&t.tagName;if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||(t&&t.isContentEditable)||document.querySelector('dialog[open]')||ST.qeOn()||pt)return;
 const k=e.key.toLowerCase();
 if(k==='z'&&!e.shiftKey){e.preventDefault();A.hundo()}
 else if(k==='y'||(k==='z'&&e.shiftKey)){e.preventDefault();A.hredo()}
 else if(curOn()&&ui.sel&&!ui.sted){const{h,d}=ui.sel,cur=S.log(h,d)||'';
  if(k==='c'&&cur){e.preventDefault();ui.clip=cur;const s=D().statuses.find(x=>x.id===cur);toast('Estado copiado'+(s?': '+s.s:''))}
  else if(k==='v'){const s=ui.clip&&D().statuses.find(x=>x.id===ui.clip);if(!s)return;e.preventDefault();setSt(h,d,cur,s.id)}}});
/* al pulsar fuera de la cuadrícula se deja de seleccionar casilla */
document.addEventListener('pointerdown',e=>{if(ui.sel&&!(e.target.closest&&e.target.closest('table.hab,.ddm'))){ui.sel=null;document.querySelectorAll('button.c.xsel').forEach(x=>x.classList.remove('xsel'))}},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&DDM&&!e.defaultPrevented){const b=DDM.btn;ddClose();b.focus?.()}});
document.addEventListener('pointermove',e=>{
 if(rz){if(rz.t==='c'){const min=rz.key==='hab'&&rz.i===1?100+rz.gp:30,w=Math.max(min,rz.w+e.clientX-rz.x);rz.ws[rz.i]=w;rz.cols[rz.i].style.width=w+'px';rz.tb.style.width=rz.ws.reduce((a,b)=>a+b,0)+rz.sp*(rz.ws.length+1)+'px'}else rz.tr.style.setProperty('--rh',Math.max(18,rz.h+e.clientY-rz.y)+'px');return}
 if(pt){const b=cellBtn(e);b&&paintOne(b)}});
/* ---------- Reordenación dinámica (modo Editar): mantener pulsado, levantar, arrastrar y soltar ----------
   Hábitos: se pueden mover dentro de su bloque o a otro bloque. Bloques: se reordenan completos.
   Los demás elementos se desplazan con animación (transform) y solo al soltar se guarda la posición. */
const MOVE=5;let dn=null;
const dnTds=tr=>[...tr.children].filter(td=>!td.classList.contains('catl'));
const dnShift=(rows,dy)=>rows.forEach(tr=>dnTds(tr).forEach(td=>{td.style.transition='transform .18s ease';td.style.transform=dy?`translateY(${dy}px)`:''}));
const dnClear=()=>{document.querySelectorAll('.hab td').forEach(td=>{td.style.transform='';td.style.transition=''});document.querySelectorAll('.hab tr.dnh,.hab tr.dnb').forEach(t=>t.classList.remove('dnh','dnb'))};
const dnStart=()=>{const o=dn,tb=o.tb;o.on=true;navigator.vibrate?.(8);document.body.classList.add('dragging');getSelection()?.removeAllRanges();
 const sy=scrollY,R0=tr=>{const r=tr.getBoundingClientRect();return{top:r.top+sy,bot:r.bottom+sy,mid:(r.top+r.bottom)/2+sy}};
 const sp=+tb.dataset.sp||0;let ghost=document.createElement('div');ghost.className='dnghost';
 if(o.kind==='h'){const tr=o.tr,r=tr.getBoundingClientRect(),g=document.createElement('table');g.className=tb.className;g.style.cssText=`width:${tb.offsetWidth}px;border-spacing:${sp}px;--gp:${tb.style.getPropertyValue('--gp')}`;
  g.append(tb.querySelector('colgroup').cloneNode(true));const c=tr.cloneNode(true);c.querySelectorAll('.rzr,.mv').forEach(x=>x.remove());const cl=c.querySelector('td.catl');
  if(cl)cl.style.visibility='hidden';else if(!c.children[0].hasAttribute('colspan')){const ph=document.createElement('td');ph.className='catl';ph.style.visibility='hidden';c.prepend(ph)}
  g.append(c);ghost.append(g);ghost.style.cssText=`left:${r.left-tb.getBoundingClientRect().left+tb.getBoundingClientRect().left}px;top:${r.top}px;width:${tb.offsetWidth}px`;o.gx=r.left;o.gy=r.top;o.h=r.height+sp;
  o.rows=[...tb.querySelectorAll('tr[data-hid],tr[data-addb],tr[data-head]')];o.from=o.rows.indexOf(tr);tr.classList.add('dnh');o.pos=o.rows.map(R0);
  o.anchors=o.rows.map((t,i)=>({t,i})).filter(a=>a.t!==tr&&(a.t.dataset.hid||a.t.dataset.addb))}
 else{const cell=o.cell,r=cell.getBoundingClientRect(),cs=getComputedStyle(cell),nm=cell.querySelector('.bn');
  ghost.classList.add('blk');ghost.style.cssText=`left:${r.left}px;top:${r.top}px;width:${Math.min(r.width,260)}px;height:${Math.min(r.height,44)}px;background:${cs.backgroundColor};background-image:${cs.backgroundImage};color:${cs.color};font-weight:${cs.fontWeight}`;ghost.textContent=nm?nm.textContent:'';
  o.gx=r.left;o.gy=r.top;const ids=[...new Set([...tb.querySelectorAll('tr[data-b]')].map(t=>t.dataset.b))];
  o.groups=ids.map(id=>{const rows=[...tb.querySelectorAll(`tr[data-b="${CSS.escape(id)}"]`)],a=R0(rows[0]),z=R0(rows[rows.length-1]);return{id,rows,top:a.top,bot:z.bot,mid:(a.top+z.bot)/2}});
  o.gi=o.groups.findIndex(g=>g.id===o.id);const G=o.groups[o.gi];o.h=G.bot-G.top+sp;G.rows.forEach(t=>t.classList.add('dnb'))}
 document.body.append(ghost);o.ghost=ghost;dnMove()};
/* calcula el destino según la posición del puntero y desplaza el resto con animación */
const dnMove=()=>{const o=dn;if(!o||!o.on)return;const y=o.cy+scrollY;o.ghost.style.top=(o.gy+(o.cy-o.y0))+'px';o.ghost.style.transform='scale(1.02)';
 if(o.kind==='h'){let a=o.anchors.find(a=>o.pos[a.i].mid>y);if(!a)a=o.anchors[o.anchors.length-1];const to=a?a.i:o.from;
  const before=a&&o.pos[a.i].mid>y;let tgt;if(!a)tgt={};else tgt=before?{i:a.i}:{i:a.i+1,end:true};
  /* tgt.i = índice de fila ANTES de la cual se inserta (a.i+1 si el puntero está debajo de la última ancla) */
  const ins=a?(before?a.i:a.i+1):o.from;o.ins=ins;o.anchor=a;o.before=before;
  o.rows.forEach((t,i)=>{if(t===o.tr)return;let d=0;if(ins>o.from&&i>o.from&&i<ins)d=-o.h;else if(ins<o.from&&i>=ins&&i<o.from)d=o.h;dnTds(t).forEach(td=>{td.style.transition='transform .18s ease';td.style.transform=d?`translateY(${d}px)`:''})})}
 else{const gs=o.groups;let ins=gs.findIndex((g,i)=>i!==o.gi&&g.mid>y);if(ins<0)ins=gs.length;o.ins=ins;
  gs.forEach((g,i)=>{if(i===o.gi)return;let d=0;if(ins>o.gi&&i>o.gi&&i<ins)d=-o.h;else if(ins<o.gi&&i>=ins&&i<o.gi)d=o.h;dnShift(g.rows,d)})}
 /* desplazamiento automático cerca de los bordes */
 const ey=o.cy,vh=innerHeight,sp=ey<70?-14:ey>vh-70?14:0;if(sp){scrollBy(0,sp);o.raf=o.raf||requestAnimationFrame(()=>{o.raf=0;dnMove()})}};
const dnEnd=ok=>{const o=dn;dn=null;if(!o)return;if(!o.on)return;document.body.classList.remove('dragging');o.ghost?.remove();cancelAnimationFrame(o.raf);
 let moved=false;
 if(ok){if(o.kind==='h'){const a=o.anchor;if(a){const t=a.t,tid=t.dataset.hid,addb=t.dataset.addb;
    /* insertar antes de la ancla (o después si el puntero estaba por debajo de la última) */
    if(o.before){if(tid&&tid!==o.id){const prev=D().habits.findIndex(h=>h.id===o.id),tg=D().habits.findIndex(h=>h.id===tid);if(tg!==prev+1){moveHabit(o.id,tid,false);moved=true}}else if(addb){moveHabit(o.id,null,false,addb);moved=true}}
    else{if(tid){moveHabit(o.id,tid,true);moved=true}else if(addb){moveHabit(o.id,null,false,addb);moved=true}}}}
  else if(o.ins!==o.gi&&o.ins!==o.gi+1){const gs=o.groups.filter((g,i)=>i!==o.gi),before=o.ins>=o.gi?o.ins-1:o.ins;if(before>=gs.length){moveBlock(o.id,gs[gs.length-1].id,true)}else moveBlock(o.id,gs[before].id,false);moved=true}}
 dnClear();if(moved)render()};
document.addEventListener('pointerdown',e=>{if(e.button||!ui.hedit||ST.qeOn()||route!=='habitos')return;const t=e.target;if(!t.closest)return;
 if(t.closest('button,input,select,textarea,a,.rzr,.rzc,.mt,.pc')||dn)return;
 const hn=t.closest('.hab.edit td.hn:not(.add)'),cat=t.closest('.hab.edit td.catl');if(!hn&&!cat)return;
 const tb=t.closest('table'),tr=t.closest('tr');
 dn={kind:hn?'h':'b',tb,tr,cell:hn||cat,id:hn?tr.dataset.hid:tr.dataset.b,x0:e.clientX,y0:e.clientY,cy:e.clientY,pid:e.pointerId,on:false};
 },true);
document.addEventListener('pointermove',e=>{if(!dn)return;dn.cy=e.clientY;if(!dn.on){if(!(e.buttons&1)){dn=null;return}if(Math.hypot(e.clientX-dn.x0,e.clientY-dn.y0)>MOVE){e.preventDefault();dnStart()}return}dnMove()},true);
document.addEventListener('pointerup',()=>dnEnd(true),true);document.addEventListener('pointercancel',()=>dnEnd(false),true);
document.addEventListener('touchmove',e=>{if(dn&&dn.on)e.preventDefault()},{passive:false});
document.addEventListener('contextmenu',e=>{if(dn)e.preventDefault()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dn)dnEnd(false)},true);
const endDrag=()=>{if(rz){let redraw=false;if(rz.t==='c'){if(rz.key!=='hab'||Math.round(rz.ws[rz.i])!==Math.round(rz.w0)){redraw=rz.key==='hab';const arr=CW(rz.key).slice();if(rz.key==='hab')studioWidthToManual(rz.i,arr);arr[rz.i]=Math.round(rz.ws[rz.i]-(rz.key==='hab'&&rz.i===1?rz.gp:0));saveCW(rz.key,arr)}}else{const px=Math.round(parseFloat(rz.tr.style.getPropertyValue('--rh')));if(px&&px!==rz.h0){const H=D().settings.hab=D().settings.hab||{rows:{}};H.rows=H.rows||{};H.rows[rz.id]=Math.max(18,px);const own=look().habits[rz.id];if(own)delete own.height;S.save();redraw=true}}rz=null;if(redraw)render()}
 if(pt){const ch=pt.ch;pt=null;hpush(ch);S.save();render()}};
document.addEventListener('pointerup',endDrag);document.addEventListener('pointercancel',endDrag);
const inl=(el,val,type,w,save)=>{const inp=document.createElement('input');inp.type=type||'text';inp.value=val;inp.className='nmi';inp.style.width=Math.max(w||60,el.offsetWidth+(w?0:24))+'px';el.replaceWith(inp);inp.focus();inp.select();let done=false;
 const end=ok=>{if(done)return;done=true;if(ok)save(inp.value.trim());render()};inp.onkeydown=ev=>{ev.stopPropagation();if(ev.key==='Enter')end(true);else if(ev.key==='Escape')end(false)};inp.onblur=()=>end(true)};
/* Edición rápida (DEMO): doble clic sobre el nombre de un hábito o de un bloque abre su ventana de edición existente, sin activar «Editar Tracker». */
document.addEventListener('dblclick',e=>{if(route!=='habitos'||ui.hedit||ui.sted||ST.qeOn()||document.querySelector('dialog[open]'))return;const t=e.target.closest&&e.target.closest('#main td.hn,#main td.catl');if(!t||e.target.closest('button,a,input,select,textarea,.rzr,.rzc'))return;const tr=t.closest('tr');if(!tr)return;
 if(t.classList.contains('hn')){if(!tr.dataset.hid||t.classList.contains('add'))return;e.preventDefault();getSelection()?.removeAllRanges();A.hedit({id:tr.dataset.hid})}
 else if(tr.dataset.b){e.preventDefault();getSelection()?.removeAllRanges();A.bkedit({b:tr.dataset.b})}});
document.addEventListener('dblclick',e=>{const g=e.target.closest&&e.target.closest('.rzc');
 if(g){const tb=g.closest('table'),k=tb.dataset.t,arr=CW(k).slice();if(k==='hab')studioWidthToManual(+g.dataset.c,arr);arr[+g.dataset.c]=null;saveCW(k,arr);return render()}
 if(!(e.target.closest&&e.target.closest('.hab.edit')))return;
 const n=e.target.closest('.nm');if(n){const h=byId('habits',n.dataset.id);return inl(n,h.name,'text',0,v=>{if(v&&v!==h.name){h.name=v;S.save()}})}
 const bn=e.target.closest('.bn');if(bn){const b=D().blocks.find(x=>x.id===bn.dataset.b);return inl(bn,b.name,'text',0,v=>{b.name=v;for(const h of D().habits)if(h.box===b.id)h.cat=v;S.save()})}
 const mt=e.target.closest('td.mt');if(mt){const h=byId('habits',mt.dataset.h),sp=mt.querySelector('.mtv');return inl(sp,S.target(h,week)||'','number',44,v=>{let x=parseInt(v);if(isNaN(x)||x<0)x=0;if(x>7)x=7;(D().snaps[week]=D().snaps[week]||{})[h.id]=x;if(week===S.wk(S.today()))h.target=x;S.save()})}
 const pc=e.target.closest('td.pc');if(pc){const h=byId('habits',pc.dataset.h);form('Etiquetas · '+h.name,[{k:'labs',l:'Etiquetas de prioridad',t:'checks',o:D().labels.map(l=>[l.id,l.name])}],{labs:h.labels||[]},o=>{h.labels=o.labs})}});
let rt;document.addEventListener('input',e=>{if(e.target.id==='refl'){const d=ui.pd,v=e.target.value;clearTimeout(rt);rt=setTimeout(()=>{pmod(d).refl=v;S.save()},300)}});
document.addEventListener('keydown',e=>{const b=e.target.closest&&e.target.closest('[data-ent]');if(b&&e.key==='Enter'){e.preventDefault();A[b.dataset.ent]?.(b.dataset,b);return}
 if(e.key==='Escape'&&ui.sted&&!document.querySelector('dialog[open]')&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)){ui.sted=false;ui.hedit=false;ui.arch=false;render();return}
 if(route!=='cuentas'||e.ctrlKey||e.metaKey||e.altKey||['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)||document.querySelector('dialog[open]'))return;
 const k=e.key,m={Enter:'=','=':'=',Backspace:'B',Escape:'C',Delete:'C'};if(/^[0-9.,]$/.test(k)||'+-*/%'.includes(k)||m[k]){e.preventDefault();cin(m[k]||(k===','?'.':k))}});
/* Modo Hoy: si cambia la fecha con AXIS abierto, se actualiza el día mostrado */
let lastDay=S.today();setInterval(()=>{const t=S.today();if(t===lastDay)return;lastDay=t;if(route==='habitos'&&hmNow()==='today'&&!document.querySelector('dialog[open]'))render()},30000);
const keepPop=()=>{const t=(document.querySelector('.hmpop')||{}).scrollTop||0;render();const p=document.querySelector('.hmpop');if(p)p.scrollTop=t};
document.addEventListener('click',e=>{if(ui.hmlk&&!e.target.closest('.hmlook')){ui.hmlk=false;if(route==='inicio')render()}});
addEventListener('hashchange',()=>{ST.close();ui.hmlk=false;{const was=route;route=location.hash.slice(1)||'inicio';if(route==='habitos/analytics'&&!was.startsWith('habitos/analytics'))ui.ancols=null}ui.hv=null;ui.hm=null;ui.anset=false;ui.hedit=false;ui.sted=false;ui.hhelp=false;ui.arch=false;render()});
/* Memoria externa: arrastrar anotaciones (entre y dentro de categorías) y encabezados (reordenar bloques), clic derecho, Esc y salir del campo al editar */
{let DR=null;const clr=()=>document.querySelectorAll('.drop-b,.drop-a,.drop-in,.dragging,.drop-cb,.drop-ca').forEach(e=>e.classList.remove('drop-b','drop-a','drop-in','dragging','drop-cb','drop-ca'));
 document.addEventListener('dragstart',e=>{const t=e.target;if(!t.closest)return;const h=t.closest('.mbh[draggable=true]'),n=t.closest('.mn[draggable=true]');
  if(n){DR={t:'n',id:n.dataset.id};n.classList.add('dragging')}else if(h){const b=h.closest('.mblk');DR={t:'c',id:b.dataset.cat};b.classList.add('dragging')}else return;
  e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',DR.id)});
 document.addEventListener('dragover',e=>{if(!DR||!e.target.closest)return;
  if(DR.t==='n'){const row=e.target.closest('.mn'),body=e.target.closest('.mbody');if(!body)return;e.preventDefault();document.querySelectorAll('.drop-b,.drop-a,.drop-in').forEach(x=>x.classList.remove('drop-b','drop-a','drop-in'));
   if(row&&row.dataset.id!==DR.id){const r=row.getBoundingClientRect();row.classList.add(e.clientY<r.top+r.height/2?'drop-b':'drop-a')}else if(!row)body.classList.add('drop-in')}
  else{const b=e.target.closest('.mblk');if(!b||b.dataset.cat===DR.id)return;e.preventDefault();document.querySelectorAll('.drop-cb,.drop-ca').forEach(x=>x.classList.remove('drop-cb','drop-ca'));const r=b.getBoundingClientRect(),cols=MEM.data().cols,before=cols>1&&!b.classList.contains('wide')?e.clientX<r.left+r.width/2:e.clientY<r.top+r.height/2;b.classList.add(before?'drop-cb':'drop-ca')}});
 document.addEventListener('drop',e=>{if(!DR||!e.target.closest)return;
  if(DR.t==='n'){const body=e.target.closest('.mbody');if(!body)return;e.preventDefault();const cat=body.dataset.drop,row=e.target.closest('.mn');let before=null;
   if(row&&row.dataset.id!==DR.id){const r=row.getBoundingClientRect();before=e.clientY<r.top+r.height/2?row.dataset.id:(row.nextElementSibling&&row.nextElementSibling.classList.contains('mn')?row.nextElementSibling.dataset.id:null)}
   MEM.move(DR.id,cat,before)}
  else{const b=e.target.closest('.mblk');if(!b||b.dataset.cat===DR.id)return;e.preventDefault();const r=b.getBoundingClientRect(),cols=MEM.data().cols,bf=cols>1&&!b.classList.contains('wide')?e.clientX<r.left+r.width/2:e.clientY<r.top+r.height/2;
   const cs=MEM.cats(),i=cs.findIndex(c=>c.id===b.dataset.cat),nx=cs.slice(i+1).find(c=>c.id!==DR.id);MEM.moveCat(DR.id,bf?b.dataset.cat:(nx?nx.id:null))}
  DR=null;clr();render()});
 document.addEventListener('dragend',()=>{DR=null;clr()});
 document.addEventListener('contextmenu',e=>{const n=e.target.closest&&e.target.closest('.mn:not(.ed)');if(!n)return;e.preventDefault();n.querySelector('.mnm')?.click()});
 document.addEventListener('dblclick',e=>{const t=e.target.closest&&e.target.closest('.mnt');if(t)A.medit({id:t.dataset.id})});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&e.target.classList&&e.target.classList.contains('mne')){ui.mid=null;render()}});
 document.addEventListener('focusout',e=>{const t=e.target;if(t.classList&&t.classList.contains('mne')&&ui.mid===t.dataset.id){const v=t.value;ui.mid=null;if(v.trim())MEM.edit(t.dataset.id,v);render()}})}
render();
R.start();let rrt;document.addEventListener('axis:reminders',()=>{clearTimeout(rrt);rrt=setTimeout(()=>{if((['urgente','universidad'].includes(route)||route.startsWith('area/'))&&!document.querySelector('dialog[open]')&&!document.activeElement?.closest?.('#main input,#main textarea'))render()},120)});
})();
