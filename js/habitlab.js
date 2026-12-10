/* AXIS · HABIT LAB — biblioteca visual de conocimiento (V1). Capa de CONTENIDO y plantilla de tarjeta; la navegación vive en app.js.
   Es solo lectura: sin IA, recomendaciones ni análisis. Lo único del usuario son los favoritos: SOP.d.habitlab = {fav:[ids]} (capa 3, sobrevive a recargas y a las copias).
   ── Añadir un principio nuevo = añadir un objeto a ENTRIES (no hay que tocar nada más). Campos:
      id · num (número, p. ej. 5 → «PRINCIPLE / 005») · type: 'principle' | 'quote' | 'science' · category · title · subtitle
      cover (imagen de la biblioteca, en assets/habitlab/) · visual (ver abajo) · examples:{bad,ok} · explain:{paras:[…],key} · closing · source (opcional)
      visual.type 'image'  → {src, alt}
      visual.type 'bars'   → {note, cols:[{label, ok, link?, items:[{name, days, pct, thumb, tone?}]}]}      (tone:'good' = barra verde)
      visual.type 'checks' → {note, cols:[{label, ok, items:[texto…], summary:{pct, text}, photo}]}
   El 001 (Get the ball rolling) está aplazado y no aparece. Las ilustraciones son estáticas y NO cambian con el tema (solo cambia la interfaz que las rodea). */
(()=>{
const S=window.SOP,H=window.AXISHabitLab={};
const A='assets/habitlab/';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
H.TYPES=[['all','Todos'],['principle','Principios'],['quote','Citas'],['science','Ciencia'],['fav','Favoritos']];
H.TYPE_LABEL={principle:'Principio',quote:'Cita',science:'Ciencia'};
H.ENTRIES=[
 {id:'baby-steps',num:2,type:'principle',category:'Principio',title:'Baby Steps',subtitle:'Reduce la fricción del primer paso.',cover:A+'baby-steps.png',
  visual:{type:'image',src:A+'baby-steps.png',alt:'Dos escaleras que alcanzan la misma altura: una de grandes peldaños y otra de peldaños pequeños'},
  examples:{bad:'Leer 50 páginas.',ok:'Leer 2 páginas.'},
  explain:{paras:['Cuanto mayor es la dificultad percibida de una acción, mayor puede ser nuestra resistencia a comenzarla. Dividir un objetivo en pequeños pasos reduce esa barrera inicial y facilita la constancia.','El propósito no es conformarse con hacer poco, sino establecer una base sobre la que aumentar progresivamente la exigencia. Es preferible empezar con una acción pequeña y sostenible que con una demasiado ambiciosa que terminemos abandonando.'],key:'Primero construye la constancia. Después aumenta la intensidad.'},
  closing:'No reduzcas tu ambición. Reduce el tamaño del primer paso.'},
 {id:'habit-stacking',num:3,type:'principle',category:'Principio',title:'Habit Stacking',subtitle:'Vincula un nuevo hábito a uno que ya realizas.',cover:A+'stack-cover.png',
  visual:{type:'bars',note:'Datos ilustrativos de cumplimiento semanal',cols:[
   {label:'Por separado',ok:false,items:[{name:'Hacer la cama',days:'6/7 días',pct:86,thumb:A+'stack-bed.png'},{name:'Hacer 10 min de movilidad',days:'1/7 días',pct:14,thumb:A+'stack-roller.png'}]},
   {label:'Apilados',ok:true,link:true,items:[{name:'Hacer la cama',days:'6/7 días',pct:86,thumb:A+'stack-bed.png'},{name:'Hacer 10 min de movilidad',days:'5/7 días',pct:71,thumb:A+'stack-roller.png',tone:'good'}]}]},
  examples:{bad:'Hacer movilidad “cuando pueda”.',ok:'Hacer movilidad justo después de hacer la cama.'},
  explain:{paras:['El Habit Stacking consiste en unir un hábito nuevo que quieres adoptar a otro que ya realizas de forma automática. Así aprovechas una rutina consolidada como recordatorio natural, reduciendo el esfuerzo mental necesario para comenzar.','Para aplicarlo, identifica un hábito estable y elige una acción que puedas realizar inmediatamente después. Ambos deben ser compatibles en tiempo y contexto. De esta manera, el hábito existente facilita recordar y ejecutar el nuevo.'],key:'No construyas desde cero. Construye sobre lo que ya funciona.'},
  closing:'Aprovecha la rutina que ya tienes para construir la nueva.'},
 {id:'reducir-friccion',num:4,type:'principle',category:'Principio',title:'Reducir la fricción',subtitle:'Haz que la opción correcta sea la más fácil.',cover:A+'friction-low.png',
  visual:{type:'checks',note:'Datos ilustrativos',cols:[
   {label:'Alta fricción',ok:false,items:['Buscar las zapatillas','Preparar la mochila','Elegir la ropa'],summary:{pct:40,text:'(4/10 sesiones)'},photo:A+'friction-high.png',alt:'Ropa y zapatillas desordenadas'},
   {label:'Baja fricción',ok:true,items:['Ropa lista','Mochila preparada','Material a la vista y listo para utilizar'],summary:{pct:90,text:'(9/10 sesiones)'},photo:A+'friction-low.png',alt:'Mochila, toalla y zapatillas preparadas'}]},
  examples:{bad:'Decidir y preparar en el momento.',ok:'Dejarlo preparado con antelación.'},
  explain:{paras:['Cada obstáculo, decisión o esfuerzo adicional que aparece antes de realizar una acción aumenta su fricción. Cuantas más barreras existan, más fácil resulta posponer el comportamiento que queremos adoptar.','Reducir la fricción consiste en preparar el entorno y eliminar pasos innecesarios antes del momento de actuar. El objetivo no es reducir necesariamente la exigencia de la actividad, sino facilitar el acceso a ella.'],key:'Diseña tu entorno para depender menos de tu fuerza de voluntad.'},
  closing:'Elimina obstáculos, no fuerces la voluntad.'}
];
H.entry=id=>H.ENTRIES.find(e=>e.id===id);
H.list=()=>[...H.ENTRIES].sort((a,b)=>a.num-b.num);
H.numLabel=e=>'PRINCIPLE / '+String(e.num).padStart(3,'0');
/* texto buscable (nombre y contenido) en minúsculas y sin tildes */
const fold=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
H.fold=fold;
H.haystack=e=>{const v=e.visual||{},x=[e.title,e.subtitle,e.category,e.examples&&e.examples.bad,e.examples&&e.examples.ok,e.explain&&e.explain.paras.join(' '),e.explain&&e.explain.key,e.closing,e.source];
 (v.cols||[]).forEach(c=>{x.push(c.label,...(c.items||[]).map(i=>typeof i==='string'?i:i.name))});return fold(x.filter(Boolean).join(' '))};
/* favoritos (persisten con el resto de datos) */
const root=H.data=()=>{const d=S.d;if(!d.habitlab||typeof d.habitlab!=='object'||Array.isArray(d.habitlab))d.habitlab={};const h=d.habitlab;h.fav=Array.isArray(h.fav)?h.fav.filter(x=>typeof x==='string'):[];return h};
H.isFav=id=>root().fav.includes(id);
H.toggleFav=id=>{const h=root();h.fav=h.fav.includes(id)?h.fav.filter(x=>x!==id):[...h.fav,id];S.save();return h.fav.includes(id)};
const norm0=S.norm;S.norm=()=>{norm0();root()};

/* ---------- plantilla reutilizable ---------- */
const I={
 bm:'<svg viewBox="0 0 24 24" width=18 height=18 fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M6 3h12v18l-6-4.5L6 21z"/></svg>',
 x:'<svg viewBox="0 0 24 24" width=14 height=14 fill=none stroke=currentColor stroke-width=2.6 stroke-linecap=round aria-hidden=true><path d="M6 6l12 12M18 6L6 18"/></svg>',
 ck:'<svg viewBox="0 0 24 24" width=14 height=14 fill=none stroke=currentColor stroke-width=2.8 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
 link:'<svg viewBox="0 0 24 24" width=15 height=15 fill=none stroke=currentColor stroke-width=2.2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/></svg>',
 book:'<svg viewBox="0 0 24 24" width=17 height=17 fill=none stroke=currentColor stroke-width=1.9 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M2 5.5C4.5 4 8 4 12 6c4-2 7.5-2 10-.5V19c-2.500-1.500-6-1.500-10 .5-4-2-7.500-2-10-.5z"/><path d="M12 6v13.500"/></svg>',
 chev:'<svg class=pchv viewBox="0 0 24 24" width=16 height=16 fill=none stroke=currentColor stroke-width=2.2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M6 9l6 6 6-6"/></svg>',
 brace:'<svg class=pbrace viewBox="0 0 10 60" preserveAspectRatio="none" fill=none stroke=currentColor stroke-width=1.6 stroke-linecap=round aria-hidden=true><path d="M1.500 1.500Q6 1.500 6 9V23Q6 30 9 30Q6 30 6 37V51Q6 58.500 1.500 58.500" vector-effect="non-scaling-stroke"/></svg>'};
H.icons=I;
const pill=(label,ok)=>`<span class="ppill ${ok?'ok':'bad'}">${ok?I.ck:I.x}<b>${esc(label)}</b></span>`;
const visual={
 image:v=>`<figure class=pimg><img src="${esc(v.src)}" alt="${esc(v.alt||'')}" loading=lazy></figure>`,
 bars:v=>`<div class="pcmp bars">${v.cols.map(c=>`<div class="pcol ${c.ok?'ok':'bad'}">${pill(c.label,c.ok)}<div class=ptiles>${c.link?`<span class=pchain aria-hidden=true><i>${I.link}</i></span>`:''}${c.items.map(i=>`<div class=ptile><img class=pth src="${esc(i.thumb)}" alt="" loading=lazy><div class=ptx><span class=pnm>${esc(i.name)}</span><small>${esc(i.days)}</small></div><b class=ppct>${i.pct} %</b><div class=pbar role=img aria-label="${esc(i.name)}: ${i.pct} %"><i class="${i.tone==='good'?'good':''}" style="width:${i.pct}%"></i></div></div>`).join('')}</div></div>`).join('')}</div>${v.note?`<p class=pnote>${esc(v.note)}</p>`:''}`,
 checks:v=>`<div class="pcmp checks">${v.cols.map(c=>`<div class="pcol ${c.ok?'ok':'bad'}">${pill(c.label,c.ok)}<div class=pchk><ul>${c.items.map(t=>`<li><span class="pcb${c.ok?' on':''}">${c.ok?I.ck:''}</span><span>${esc(t)}</span></li>`).join('')}</ul><div class=psum>${I.brace}<div class=psv><small>Completado</small><b>${c.summary.pct} %</b><small>${esc(c.summary.text)}</small></div></div></div><img class=pphoto src="${esc(c.photo)}" alt="${esc(c.alt||'')}" loading=lazy></div>`).join('')}</div>${v.note?`<p class=pnote>${esc(v.note)}</p>`:''}`};
/* tarjeta individual (plantilla maestra: Baby Steps). Mismos elementos reales para todos los principios. */
H.card=e=>{const fav=H.isFav(e.id),vs=(visual[e.visual.type]||(()=>''))(e.visual);
 return`<article class="pcard" data-id="${e.id}" data-v="${e.visual.type}">
 <div class=pch><span class=pnum>${H.numLabel(e)}</span><button type=button class="pfav${fav?' on':''}" data-a=hlfav data-id="${e.id}" aria-pressed=${fav} aria-label="${fav?'Quitar de favoritos':'Añadir a favoritos'}" title="${fav?'Quitar de favoritos':'Añadir a favoritos'}">${I.bm}</button></div>
 <h2 class=ptt>${esc(e.title)}.</h2><p class=pst>${esc(e.subtitle)}</p>
 <div class=pvis>${vs}</div>
 <div class=pexs><div class="pexb bad"><span class=pxi>${I.x}</span><span>${esc(e.examples.bad)}</span></div><div class="pexb ok"><span class=pxi>${I.ck}</span><span>${esc(e.examples.ok)}</span></div></div>
 <details class=pdet><summary>${I.book}<span>Comprender el principio</span>${I.chev}</summary><div class=pexp>${e.explain.paras.map(p=>`<p>${esc(p)}</p>`).join('')}<p><b>${esc(e.explain.key)}</b></p></div></details>
 <div class=pclose><i aria-hidden=true></i><b>${esc(e.closing)}</b></div>
 ${e.source?`<p class=psrc>Fuente: ${esc(e.source)}</p>`:''}</article>`};
/* tarjeta de la biblioteca: imagen conceptual, categoría en rojo, nombre y descripción breve */
H.libCard=e=>{const fav=H.isFav(e.id);
 return`<div class=lcard data-id="${e.id}" data-type="${e.type}" data-q="${esc(H.haystack(e))}"><div class=lcov><img src="${esc(e.cover)}" alt="" loading=lazy></div>
 <div class=lbody><div class=lcat>${esc(e.category||H.TYPE_LABEL[e.type]||'')}</div><h3><a href="#habitlab/principles/${e.id}">${esc(e.title)}</a></h3><p>${esc(e.subtitle)}</p></div>
 <button type=button class="pfav sm${fav?' on':''}" data-a=hlfav data-id="${e.id}" aria-pressed=${fav} aria-label="${fav?'Quitar de favoritos':'Añadir a favoritos'}" title="${fav?'Quitar de favoritos':'Añadir a favoritos'}">${I.bm}</button></div>`};
})();
