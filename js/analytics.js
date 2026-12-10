/* AXIS · HABIT ANALYTICS — capa 1 (estructura). Solo LEE los datos del Habit Tracker (S.d.habits, logs, snaps, statuses, blocks).
   No crea ni duplica históricos. Todo el cálculo está aquí (stats, rachas, series) y lo comparten la vista general y la individual.
   Reglas: solo registros reales · ausencia de registro ≠ incumplimiento · la semana en curso no cuenta ni rompe rachas · sin datos → estado vacío. */
(()=>{
const S=window.SOP,X=window.AXISAnalytics={};
const MON=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'],WD=['dom','lun','mar','mié','jue','vie','sáb'],DN=['L','M','X','J','V','S','D'];
X.PERIODS=[[30,'30 días'],[90,'90 días'],[180,'180 días'],[365,'1 año']];
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const dl=d=>{const p=S.parse(d);return`${WD[p.getDay()]} ${p.getDate()} ${MON[p.getMonth()]} ${p.getFullYear()}`};
const ddmm=d=>{const p=S.parse(d);return String(p.getDate()).padStart(2,'0')+'/'+String(p.getMonth()+1).padStart(2,'0')};
const ds=d=>{const p=S.parse(d);return`${p.getDate()} ${MON[p.getMonth()]}`};

/* ---------- preferencias (solo apariencia de la pantalla; no son datos de hábitos) ---------- */
X.opts=()=>{const s=S.d.settings=S.d.settings||{},o=s.analytics=s.analytics||{};
 if(![30,90,180,365].includes(o.p))o.p=90;if(![1,2,3,4].includes(o.cols))o.cols=2;o.m='c';o.arch=!!o.arch;o.guide=o.guide!==false;return o};

/* ---------- índice de lectura (una pasada por los registros) ---------- */
X.index=()=>{const d=S.d,first={},weeks=new Set(),snapFirst={};
 for(const[date,o]of Object.entries(d.logs)){let any=false;for(const id in o)if(o[id]){any=true;if(!first[id]||date<first[id])first[id]=date}if(any)weeks.add(S.wk(date))}
 for(const[w,o]of Object.entries(d.snaps||{}))for(const id in o)if(!snapFirst[id]||w<snapFirst[id])snapFirst[id]=w;
 return{first,weeks,snapFirst,snaps:d.snaps||{},today:S.today()}};
/* primer día en que el hábito existe con datos: antes no se penaliza nada */
X.begin=(h,ix)=>{const a=ix.first[h.id],b=ix.snapFirst[h.id];return a?(b&&b<a?b:a):null}; /* sin ningún registro real no hay historial que medir */
/* categoría de un valor de estado */
X.kind=id=>{if(!id)return'n';const v=S.val(id);return v===1||v>1?'x':v===0?'f':v>0&&v<1?'l':'u'};
const isDaily=h=>Number(h.target)>=7;

/* ---------- semanas ---------- */
/* días de la semana w que ya han transcurrido y existen para el hábito (desde su primer registro hasta hoy): nunca cuenta el futuro ni lo anterior al hábito */
const wDays=(w,beg,today)=>{const s0=beg&&beg>w?beg:w,e=S.addD(w,6)<today?S.addD(w,6):today;return e<s0?0:Math.round((S.parse(e)-S.parse(s0))/864e5)+1};
/* realizaciones esperadas en esa semana: el objetivo completo si la semana está entera; si solo ha transcurrido parte, el objetivo proporcional (redondeado hacia arriba, y nunca menos de lo ya hecho), de modo que una semana incompleta no se penaliza antes de tiempo. Diario (7/semana) = un día programado por día transcurrido. */
X.week=(h,w,ix)=>{const cw=S.wk(ix.today),beg=X.begin(h,ix),bw=beg?S.wk(beg):null,t=S.target(h,w),n=S.weekCount(h,w),est=!ix.snaps[w];
 if(!bw||w<bw)return{w,s:'pre',t,n,pl:0};
 const d=wDays(w,beg,ix.today),pl=d>=7?t:Math.max(Math.ceil(t*d/7-1e-9),Math.min(n,t));
 if(w!==cw&&!ix.weeks.has(w))return{w,s:'norec',t,n,pl,est};
 if(t<=0)return{w,s:'off',t,n,pl,est};
 if(w===cw)return{w,s:'run',t,n,pl,est,met:n>=t};
 return{w,s:n>=pl?'ok':'miss',t,n,pl,est}};
X.weeksFrom=(h,days,ix)=>{const start=S.addD(ix.today,-(days-1)),cw=S.wk(ix.today);let w=S.wk(start);if(w<start)w=S.addD(w,7);const out=[];for(;w<=cw;w=S.addD(w,7))out.push(X.week(h,w,ix));return out};

/* ---------- estadísticas del período ---------- */
X.stats=(h,days,ix)=>{ix=ix||X.index();const rows=X.weeksFrom(h,days,ix),ev=rows.filter(r=>r.s==='ok'||r.s==='miss');
 /* la semana en curso también cuenta (con lo registrado hasta hoy) si el hábito tiene algún registro en ella; las rachas siguen sin romperse por una semana incompleta */
 const cw=rows.find(r=>r.s==='run'),cur=cw&&cw.t>0&&Array.from({length:7},(_,i)=>S.log(h.id,S.addD(cw.w,i))).some(Boolean)?cw:null,inc=cur?[...ev,cur]:ev;
 const planned=inc.reduce((a,r)=>a+r.pl,0),done=inc.reduce((a,r)=>a+r.n,0),capped=inc.reduce((a,r)=>a+Math.min(r.n,r.pl),0);
 const start=S.addD(ix.today,-(days-1)),has=Object.entries(S.d.logs).some(([d,o])=>d>=start&&d<=ix.today&&o[h.id]);
 return{rows,ev,inc,cur,planned,done,capped,pct:planned?capped/planned:null,has,est:ev.filter(r=>r.est).length,
  run:rows.find(r=>r.s==='run')||null,daily:isDaily(h),
  points:ev.map(r=>({w:r.w,p:r.pl?Math.min(r.n,r.pl)/r.pl:0}))}};
/* rachas sobre TODO el histórico (no dependen del período elegido) */
X.streak=(h,ix)=>{ix=ix||X.index();const beg=X.begin(h,ix);if(!beg)return{cur:0,best:0,unit:isDaily(h)?'d':'w',any:false};
 let cur=0,best=0;
 if(isDaily(h)){const t=ix.today;for(let d=beg;d<=t;d=S.addD(d,1)){const id=S.log(h.id,d),k=X.kind(id);if(k==='x'){cur++;best=Math.max(best,cur)}else if(d===t&&!id){}else cur=0}return{cur,best,unit:'d',any:true}}
 for(let w=S.wk(beg),cw=S.wk(ix.today);w<=cw;w=S.addD(w,7)){const r=X.week(h,w,ix);
  if(r.s==='ok'){cur++;best=Math.max(best,cur)}else if(r.s==='miss'||r.s==='norec')cur=0;else if(r.s==='run'&&r.met){cur++;best=Math.max(best,cur)}}
 return{cur,best,unit:'w',any:true}};
X.goalText=h=>{const t=Number(h.target)||0;return t>=7?'Objetivo: a diario':t<=0?'Sin objetivo semanal':t===1?`Objetivo: 1 ${SES(h)?'sesión':'vez'} semanal`:`Objetivo: ${t} ${SES(h)?'sesiones':'veces'} semanales`};
const SES=h=>/f[ií]sico|deporte|gym|gimnas|entren|cardio/i.test(h.cat+' '+h.name);
const unitS=h=>SES(h)?'sesiones':'veces';

/* ---------- mapa de calor ---------- */
const TH={'x':'Realizado','f':'Incumplido','l':'Incumplimiento leve','u':'Sin valorar (NF)','n':'Sin registro'};
/* estado de un día para un hábito: {c:clase, tip:texto} · null = fuera del período (compartido por la vista individual y la global) */
const cellOf=(h,d,start,t,beg)=>{
 if(d<start||d>t||!beg)return null;
 if(d<beg)return{c:'p',tip:'Anterior al primer registro del hábito'};
 const id=S.log(h.id,d),k=X.kind(id),st=id&&S.d.statuses.find(s=>s.id===id),tg=S.target(h,S.wk(d));
 if(k==='n'&&tg<=0)return{c:'p',tip:'No programado'};
 return{c:k,tip:k==='n'?'Sin registro':esc(st?.name||TH[k])}};
/* ---------- vista global: mapas que se adaptan al ancho de la tarjeta ----------
   30 días → calendario mensual (7 columnas lun–dom, tantas filas como semanas toque el período).
   90 / 180 / 365 días → semanas en horizontal (estilo contribuciones) con los meses sobre su columna real. */
const MS=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
X.heatG=(h,days,ix,o={})=>{const t=ix.today,start=S.addD(t,-(days-1)),g0=S.wk(start),beg=X.begin(h,ix),
 weeks=Math.round((S.parse(S.wk(t))-S.parse(g0))/6048e5)+1,cell=(d,num)=>{const x=cellOf(h,d,start,t,beg);return x?`<i class="${x.c}" data-d="${d}" data-tip="${ddmm(d)}">${num?`<s>${S.parse(d).getDate()}</s>`:''}</i>`:'<i class=e></i>'};
 if(days<=30){const cs=[];for(let w=0;w<weeks;w++)for(let r=0;r<7;r++)cs.push(cell(S.addD(g0,w*7+r),true));
  return`<div class="hg cal d${days}"><div class=hgw>${DN.map(x=>`<span>${x}</span>`).join('')}</div><div class=hgg>${cs.join('')}</div><div class=hgr>${ds(start)} – ${ds(t)}</div></div>`}
 const cs=[];for(let c=0;c<weeks;c++)for(let r=0;r<7;r++){const d=S.addD(g0,c*7+r);cs.push(cell(d,S.parse(d).getDate()===1))};
 /* meses: un rótulo por cada día 1 dentro del período, en la columna (semana) donde cae; el mes inicial parcial solo si hay sitio */
 let labs=[[0,S.parse(start).getMonth(),S.parse(start).getFullYear(),false]];
 for(let c=0;c<weeks;c++)for(let r=0;r<7;r++){const d=S.addD(g0,c*7+r);if(d>start&&d<=t&&S.parse(d).getDate()===1)labs.push([c,S.parse(d).getMonth(),S.parse(d).getFullYear(),true])}
 if(labs.length>1&&labs[1][0]-labs[0][0]<4)labs.shift();
 const yr=days>=180&&(o.cols||2)<=2,mon=labs.map(([c,m,y])=>`<span style="grid-column:${c+1}/span 4">${MS[m]}${yr&&m===0?' '+String(y).slice(2):''}</span>`).join('');
 return`<div class="hg d${days}" style="--n:${weeks}"><div class=hgm>${mon}</div><div class=hgb><div class=hgl aria-hidden=true>${DN.map(x=>`<span>${x}</span>`).join('')}</div><div class=hgg>${cs.join('')}</div></div></div>`};
/* recuento de días del período por estado (mismos criterios que el mapa) */
X.counts=(h,days,ix)=>{const t=ix.today,start=S.addD(t,-(days-1)),beg=X.begin(h,ix),r={x:0,f:0,l:0,u:0,n:0};if(!beg)return r;
 for(let d=start;d<=t;d=S.addD(d,1)){const x=cellOf(h,d,start,t,beg);if(x&&x.c!=='p'&&x.c!=='e')r[x.c]++}return r};

/* ---------- gráficos SVG ---------- */
const AX='class=ax',W=600;
X.barChart=(rows,color,unit)=>{const H=190,L=30,R=8,T=14,B=24,pw=W-L-R,ph=H-T-B,n=rows.length,mx=Math.max(1,...rows.map(r=>Math.max(r.n,r.t||0))),slot=pw/Math.max(n,1),bw=Math.min(34,slot*.62);
 const ys=v=>T+ph*(1-v/mx),xc=i=>L+slot*i+slot/2;
 const step=mx<=8?1:Math.ceil(mx/4),ticks=[];for(let v=0;v<=mx;v+=step)ticks.push(v);
 const grid=ticks.map(v=>`<line x1=${L} x2=${W-R} y1=${ys(v)} y2=${ys(v)} class=gl /><text x=${L-6} y=${ys(v)+3.5} text-anchor=end ${AX}>${v}</text>`).join('');
 const bars=rows.map((r,i)=>{const run=r.s==='run',met=r.n>=r.t,h=Math.max(r.n?2:0,ph*r.n/mx),tip=`Semana del ${ds(r.w)} · ${r.n} de ${r.t} ${unit}${run?' · semana en curso (incompleta)':met?' · objetivo cumplido':''}`;
  return`<rect x=${(xc(i)-bw/2).toFixed(1)} y=${(ys(0)-h).toFixed(1)} width=${bw.toFixed(1)} height=${h.toFixed(1)} rx=3 fill="${color}" ${run?`fill-opacity=.28 stroke="${color}" stroke-dasharray="3 2"`:met?'':'fill-opacity=.45'} data-w="${r.w}" data-tip="${tip}"/><rect x=${(xc(i)-slot/2).toFixed(1)} y=${T} width=${slot.toFixed(1)} height=${ph} fill=transparent data-w="${r.w}" data-tip="${tip}"/>`}).join('');
 const tl=rows.map((r,i)=>r.t>0?`<line x1=${(xc(i)-slot/2).toFixed(1)} x2=${(xc(i)+slot/2).toFixed(1)} y1=${ys(r.t)} y2=${ys(r.t)} class=tg />`:'').join('');
 const every=Math.max(1,Math.ceil(n/7)),xl=rows.map((r,i)=>i%every===0?`<text x=${xc(i).toFixed(1)} y=${H-6} text-anchor=middle ${AX}>${ds(r.w)}</text>`:'').join('');
 return`<svg class="ch" viewBox="0 0 ${W} ${H}" role=img aria-label="Cumplimiento semanal">${grid}${bars}${tl}${xl}</svg>`};

/* ---------- plantillas ---------- */
const CHART='<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-8"/><path d="M22 20H2"/>';
X.icon=(c,sz)=>`<svg viewBox="0 0 24 24" width=${sz||22} height=${sz||22} fill=none stroke="${c}" stroke-width=2.2 stroke-linecap=round stroke-linejoin=round aria-hidden=true>${CHART}</svg>`;
const GEAR='<svg viewBox="0 0 24 24" width=16 height=16 fill=none stroke=currentColor stroke-width=2 stroke-linecap=round aria-hidden=true><path d="M4 7h10"/><path d="M18 7h2"/><circle cx=16 cy=7 r=2 /><path d="M4 17h2"/><path d="M10 17h10"/><circle cx=8 cy=17 r=2 /></svg>';
const CHEV='<svg viewBox="0 0 24 24" width=14 height=14 fill=none stroke=currentColor stroke-width=2.4 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="m9 6 6 6-6 6"/></svg>';
const pct=v=>v==null?'–':Math.round(v*100)+' %';
const tabs=(list,cur,act,key,cls)=>`<div class="${cls}" role=group>${list.map(([v,l])=>`<button type=button class="${String(cur)===String(v)?'on':''}" data-a=${act} data-${key}=${v} aria-pressed=${String(cur)===String(v)}>${l}</button>`).join('')}</div>`;

const LGD=[['x','Realizado'],['f','Incumplido'],['l','Leve'],['n','Sin registro'],['p','No programado / anterior al hábito']];
X.legend=()=>`<div class="anlg anlgg">${LGD.map(([k,l])=>`<span><i class=${k}></i>${l}</span>`).join('')}</div>`;
/* c = {ui, color(h,b), catColor(b), core4():[ids de hábitos vinculados a las áreas activas de CORE 4, ya ordenados]} */
X.overview=(c)=>{const o=X.opts(),p=c.ui.anp||o.p,nc=[1,2,3,4].includes(c.ui.ancols)?c.ui.ancols:o.cols,ix=X.index(),blocks=S.d.blocks||[];
 const vis=h=>!h.archived||o.arch,bOf=h=>blocks.find(b=>b.id===h.box)||{id:h.box,name:h.cat};
 /* 1.º los hábitos vinculados a CORE 4 (cada hábito aparece una sola vez); después el resto de categorías en el orden del Habit Tracker */
 const c4ids=(c.core4?c.core4():[]),c4set=new Set(c4ids),c4=c4ids.map(id=>S.d.habits.find(h=>h.id===id)).filter(h=>h&&vis(h));
 const groups=[...(c4.length?[{id:'core4',name:'CORE 4',col:'#dc2626',l:c4}]:[]),
  ...blocks.map(b=>({id:b.id,name:b.name||'Sin categoría',col:c.catColor(b),b,l:S.d.habits.filter(h=>h.box===b.id&&vis(h)&&!c4set.has(h.id))})).filter(g=>g.l.length)];
 const per=days=>days===365?'1 año':days+' días';
 const card=h=>{const b=bOf(h),hc=c.color(h,b),st=X.stats(h,p,ix),empty=!st.has&&!st.inc.length,n=st.inc.length;
  let g;if(empty)g='<div class=anem>Sin registros en este período.</div>';
  else{const k=X.counts(h,p,ix);g=`<div class="anbody${p<=30?' cal':''}">${X.heatG(h,p,ix,{cols:nc})}<div class=anside>${[['x','Realizado'],['f','Incumplido'],['l','Leve'],['n','Sin registro']].map(([q,l])=>`<span><i class=${q}></i>${l}<b>${k[q]}</b></span>`).join('')}</div></div>`}
  const tip=st.pct==null?'Sin semanas con objetivo en este período':`Cumplimiento de ${n} ${n===1?'semana':'semanas'} del período (${st.capped} de ${st.planned})${st.cur?'. La semana en curso cuenta con lo registrado hasta hoy':''}`;
  return`<a class=ant href="#habitos/analytics/${h.id}" style="--hc:${hc}"><div class=anth><b>${esc(h.name)}${h.archived?' <small>(archivado)</small>':''}</b><span class=anp data-tip="${esc(tip)}">${pct(st.pct)}</span><span class=anchv>${CHEV}</span></div>${g}</a>`};
 const body=groups.map(g=>`<section class=anc data-bid="${esc(g.id)}" data-bname="${esc(g.name)}" data-bcol="${esc(g.col)}"><div class=anch><i style="background:${g.col}"></i><span>${esc(g.name)}</span></div><div class="angrid c${nc}">${g.l.map(card).join('')}</div></section>`).join('');
 const colsSel=`<div class="anper ancol" role=group aria-label="Columnas">${[1,2,3,4].map(n=>`<button type=button class="${nc===n?'on':''}" data-a=ancols data-v=${n} aria-pressed=${nc===n} title="${n} ${n===1?'columna':'columnas'}">${n}</button>`).join('')}</div>`;
 const isDef=nc===o.cols,defBtn=`<button type=button class=andef data-a=ancolsdef data-v=${nc} ${isDef?'disabled':''} title="Usar esta distribución cada vez que abras Habit Analytics">${isDef?'✓ Predeterminada':'Establecer como predeterminada'}</button>`;
 const goto=`<button type=button class=angoto data-an=goto aria-haspopup=listbox aria-expanded=false title="Desplazarse a un bloque">Ir a bloque${CHEV}</button>`;
 const guide=`<button type=button class="anguide${o.guide?' on':''}" data-a=anguide aria-pressed=${!!o.guide} title="Mostrar u ocultar los números de fecha dentro de las casillas">Guía</button>`;
 const set=c.ui.anset?`<div class=anset><b>Configuración</b><label>Período inicial${tabs(X.PERIODS,o.p,'anopt','v','anmini').replace(/data-a=anopt/g,'data-a=anopt data-k=p')}</label><label class=anchk><input type=checkbox data-a=anopt data-k=arch data-v=${o.arch?0:1} ${o.arch?'checked':''}> Incluir hábitos archivados</label></div>`:'';
 return`<div class="anw anov${o.guide?'':' nog'}"><div class=anhd><a class=anback href="#habitos" aria-label="Volver a Habit Tracker"><svg viewBox="0 0 24 24" width=15 height=15 fill=none stroke=currentColor stroke-width=2.4 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M19 12H5M11 6l-6 6 6 6"/></svg>Habit Tracker</a><span class=anhi>${X.icon('#dc2626',20)}</span><h2>HABIT ANALYTICS</h2><button type=button class="anbtn${c.ui.anset?' on':''}" data-a=anset title="Configuración" aria-label="Configuración" aria-expanded=${!!c.ui.anset}>${GEAR}</button></div>${set}
 <div class=anbar><div class=anbl>${tabs(X.PERIODS,p,'anp','p','anper')}</div><div class=anbc>${goto}</div><div class=anbr>${guide}${colsSel}${defBtn}</div></div>
 ${X.legend()}
 ${groups.length?body:'<p class=mu>Aún no hay hábitos en el Habit Tracker.</p>'}</div>`};

/* «Ir a bloque…»: buscador con las categorías mostradas; desplaza la pantalla hasta el bloque sin filtrar ni ocultar nada */
let GM=null;
const closeGoto=()=>{if(!GM)return;GM.el.remove();GM.btn.setAttribute('aria-expanded','false');GM=null};
const plain=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const toBlock=id=>{closeGoto();const el=[...document.querySelectorAll('.anc')].find(x=>x.dataset.bid===id);if(!el)return;
 const bar=document.querySelector('.anbar'),off=(bar?bar.getBoundingClientRect().height:0)+10;
 window.scrollTo({top:el.getBoundingClientRect().top+scrollY-off,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
 const hd=el.querySelector('.anch');hd.classList.remove('anflash');void hd.offsetWidth;hd.classList.add('anflash');setTimeout(()=>hd.classList.remove('anflash'),1600)};
const openGoto=btn=>{const items=[...document.querySelectorAll('.anc')].map(e=>({id:e.dataset.bid,name:e.dataset.bname,col:e.dataset.bcol}));if(!items.length)return;
 const el=document.createElement('div');el.className='ddm fdd angm';el.setAttribute('role','dialog');el.setAttribute('aria-label','Ir a bloque');
 el.innerHTML=`<div class=fds><input type=text placeholder="Buscar bloque…" aria-label="Buscar bloque" autocomplete=off spellcheck=false></div><div class=fdl role=listbox>${items.map(i=>`<button type=button role=option class=ddo data-id="${esc(i.id)}" data-n="${esc(plain(i.name))}"><span class=angi><i style="background:${esc(i.col)}"></i>${esc(i.name)}</span></button>`).join('')}<p class=fde hidden>Sin resultados</p></div>`;
 document.body.append(el);btn.setAttribute('aria-expanded','true');
 const list=el.querySelector('.fdl'),inp=el.querySelector('input'),r=btn.getBoundingClientRect();
 el.style.width=Math.max(r.width,260)+'px';list.style.maxHeight=Math.max(120,Math.min(360,innerHeight-120))+'px';
 const w=el.offsetWidth,h=el.offsetHeight;let x=Math.min(r.left,innerWidth-w-8),y=r.bottom+4;if(y+h>innerHeight-8)y=Math.max(8,r.top-h-4);el.style.left=Math.max(8,x)+'px';el.style.top=y+'px';
 GM={el,btn};
 const vis=()=>[...list.querySelectorAll('.ddo:not([hidden])')],filter=()=>{const q=plain(inp.value.trim());let n=0;list.querySelectorAll('.ddo').forEach(o=>{const ok=!q||o.dataset.n.includes(q);o.hidden=!ok;if(ok)n++});list.querySelector('.fde').hidden=n>0};
 inp.oninput=filter;
 el.onclick=e=>{const b=e.target.closest('.ddo');if(b)toBlock(b.dataset.id)};
 el.onkeydown=e=>{const o=vis(),i=o.indexOf(document.activeElement);
  if(e.key==='ArrowDown'){e.preventDefault();o[Math.min(o.length-1,i+1)]?.focus()}else if(e.key==='ArrowUp'){e.preventDefault();if(i<=0)inp.focus();else o[i-1].focus()}
  else if(e.key==='Enter'&&document.activeElement===inp){e.preventDefault();if(o[0])toBlock(o[0].dataset.id)}
  else if(e.key==='Escape'){e.preventDefault();closeGoto();btn.focus()}};
 inp.focus()};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-an=goto]');
 if(!b){if(GM&&!e.target.closest('.angm'))closeGoto();return}
 e.preventDefault();if(GM&&GM.btn===b)closeGoto();else openGoto(b)});
/* vincular «Cumplimiento semanal» con «Historial de actividad»: al pasar por una barra se resaltan las casillas de esa semana */
const hlWeek=w=>{document.querySelectorAll('.hg i.hl').forEach(e=>e.classList.remove('hl'));if(!w)return;const end=S.addD(w,6);document.querySelectorAll('.hg i[data-d]').forEach(e=>{if(e.dataset.d>=w&&e.dataset.d<=end)e.classList.add('hl')})};
document.addEventListener('mouseover',e=>{const b=e.target.closest&&e.target.closest('.ch [data-w]');hlWeek(b?b.dataset.w:null)});
document.addEventListener('focusin',e=>{const b=e.target.closest&&e.target.closest('.ch [data-w]');if(b)hlWeek(b.dataset.w)});
document.addEventListener('mouseout',e=>{if(!e.relatedTarget)hlWeek(null)});
addEventListener('hashchange',closeGoto);addEventListener('resize',closeGoto);

/* orden de los hábitos en la vista global (CORE 4 primero, luego las categorías): lo usa «Cambiar hábito» */
X.order=c=>{const o=X.opts(),blocks=S.d.blocks||[],vis=h=>!h.archived||o.arch,
 c4=(c.core4?c.core4():[]).map(id=>S.d.habits.find(h=>h.id===id)).filter(h=>h&&vis(h)),set=new Set(c4.map(h=>h.id));
 return[...c4,...blocks.flatMap(b=>S.d.habits.filter(h=>h.box===b.id&&vis(h)&&!set.has(h.id)))].map(h=>h.id)};
/* cumplimiento por día de la semana: de las semanas completas evaluadas del período, en qué porcentaje se realizó cada día */
const WDN=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
X.byWeekday=(h,st,ix)=>{const beg=X.begin(h,ix||X.index()),ev=st.ev,r=WDN.map(()=>0),d=WDN.map(()=>0);ev.forEach(w=>{for(let i=0;i<7;i++){const day=S.addD(w.w,i);if(beg&&day<beg)continue;d[i]++;if(X.kind(S.log(h.id,day))==='x')r[i]++}});return{weeks:ev.length,pct:r.map((n,i)=>d[i]?n/d[i]:null)}};
const guideBtn=o=>`<button type=button class="anguide${o.guide?' on':''}" data-a=anguide aria-pressed=${!!o.guide} title="Mostrar u ocultar los números de fecha dentro de las casillas">Guía</button>`;
X.detail=(c,id)=>{const h=S.d.habits.find(x=>x.id===id),o=X.opts(),p=c.ui.anp||o.p;
 const BACK=`<a class=anback href="#habitos/analytics" aria-label="Volver a Habit Analytics"><svg viewBox="0 0 24 24" width=15 height=15 fill=none stroke=currentColor stroke-width=2.4 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M19 12H5M11 6l-6 6 6 6"/></svg>Habit Analytics</a>`;
 if(!h)return`<div class="anw andet"><div class=andtop>${BACK}</div><p class=mu>Hábito no encontrado.</p></div>`;
 const b=(S.d.blocks||[]).find(x=>x.id===h.box)||{name:h.cat},ix=X.index(),hc=c.color(h,b),st=X.stats(h,p,ix),sk=X.streak(h,ix),un=unitS(h);
 const ord=X.order(c),k=ord.indexOf(id),n=ord.length,prev=k>=0&&n>1?ord[(k+n-1)%n]:null,next=k>=0&&n>1?ord[(k+1)%n]:null;
 const CH=d=>`<svg viewBox="0 0 24 24" width=14 height=14 fill=none stroke=currentColor stroke-width=2.4 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="${d}"/></svg>`;
 const nav=prev?`<div class=annav role=navigation aria-label="Cambiar hábito"><a href="${X.href(prev)}" aria-label="Hábito anterior">${CH('m15 6-6 6 6 6')}</a><span>Cambiar hábito</span><a href="${X.href(next)}" aria-label="Hábito siguiente">${CH('m9 6 6 6-6 6')}</a></div>`:'';
 const inC4=(c.core4?c.core4():[]).includes(id),sub=[b.name&&esc(b.name),inC4&&'CORE 4',X.goalText(h)+(h.archived?' · archivado':'')].filter(Boolean).join(' · ');
 const head=`<div class="anw andet${o.guide?'':' nog'}"><div class=andtop>${BACK}${nav}</div><div class=andhd><div class=andh><div><h2>${esc(h.name)}</h2><p class=mu>${sub}</p></div></div><div class=andc>${tabs(X.PERIODS,p,'anp','p','anper')}${guideBtn(o)}</div></div>`;
 const none=!ix.first[h.id];
 if(none)return`${head}<div class=ancard><p class=anem>Este hábito todavía no tiene registros. Cuando marques días en el Habit Tracker aparecerán aquí sus estadísticas.</p></div></div>`;
 const tile=(l,v,s,cl)=>`<div class=anst><small>${l}</small><b${cl?` style="color:${cl}"`:''}>${v}</b><span>${s}</span></div>`,U=sk.unit==='d'?'días':'sem.';
 const tiles=`<div class=anstg>${tile('Cumplimiento',st.pct==null?'–':pct(st.pct),st.pct==null?'Sin semanas con objetivo':'Respecto al objetivo',st.pct==null?'':'var(--okc,#4ade80)')}
  ${tile(st.daily?'Días cumplidos':SES(h)?'Sesiones realizadas':'Veces realizado',st.planned?`${st.done} / ${st.planned}`:'–',st.planned?'Período seleccionado':'Sin objetivo evaluable')}
  ${tile('Racha actual',sk.any?`${sk.cur} ${U}`:'–',sk.unit==='d'?'Días consecutivos':'Objetivo cumplido')}
  ${tile('Mejor racha',sk.any?`${sk.best} ${U}`:'–','Récord histórico')}</div>`;
 const wide=p===365,hm=`<div class="ancard anhist${wide?' anwide':''}"><h3>Historial de actividad</h3>${X.heatG(h,p,ix,{cols:2})}<div class=anlg><span><i class=x></i>Realizado</span><span><i class=f></i>Incumplido</span><span><i class=l></i>Leve</span><span><i class=n></i>Sin registro</span><span><i class=p></i>No programado / anterior al hábito</span></div></div>`;
 const rows=st.rows.filter(r=>r.s==='ok'||r.s==='miss'||r.s==='run');
 const bars=`<div class=ancard><h3>Cumplimiento semanal</h3>${rows.length?X.barChart(rows,hc,un)+`<p class=anfn>La línea discontinua marca el objetivo de cada semana.${st.run?' La última barra (punteada) es la semana en curso: cuenta en el cumplimiento con lo registrado hasta hoy, pero al estar incompleta no rompe la racha.':''}</p>`:'<p class=anem>Aún no hay semanas con objetivo en este período.</p>'}</div>`;
 const wd=X.byWeekday(h,st,ix),wdr=`<div class="ancard anwd"><h3>Cumplimiento por día de la semana</h3>${wd.weeks?WDN.map((nm,i)=>{const v=wd.pct[i],w=v==null?0:Math.round(v*100);return`<div class=anwr><span>${nm}</span><div class=anwt><i class="${v>=.5?'ok':'lo'}" style="width:${w}%"></i></div><b>${v==null?'–':w+' %'}</b></div>`}).join('')+`<p class=anfn>Porcentaje de las ${wd.weeks} ${wd.weeks===1?'semana completa':'semanas completas'} del período en que se realizó el hábito cada día. Verde: la mitad de las semanas o más.</p>`:'<p class=anem>Aún no hay semanas completas en este período.</p>'}</div>`;
 const notes=[];if(st.est)notes.push(`${st.est} ${st.est===1?'semana usa':'semanas usan'} el objetivo actual porque AXIS no guardó el objetivo de aquel momento.`);
 return`${head}${tiles}${wide?`${hm}<div class=angr2>${bars}${wdr}</div>`:`<div class=angr2>${hm}${bars}</div>${wdr}`}${notes.length?`<p class=anfn>${notes.join(' ')}</p>`:''}</div>`};

/* ---------- acceso desde el Habit Tracker: enlace ---------- */
X.href=id=>`#habitos/analytics/${id}`;
})();
