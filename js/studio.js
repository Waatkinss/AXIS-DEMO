/* AXIS Studio · apariencia del Habit Tracker.
   Los ajustes viven en SOP.d.studio, separados de hábitos, registros, objetivos y estados.
     base   : color predeterminado por ID de categoría (null = color propio de la categoría)
     global : {cat:{}, hab:{}}            ajustes para todas las categorías / todos los hábitos
     cats   : {idCategoria:{cat:{}, hab:{}}}  cabecera / hábitos de una categoría
     habits : {idHabito:{}}               un hábito concreto
     table  : {catW, habW, dayW, spacing}  geometría común de la tabla
   {base,global,cats,habits,table} es JSON puro: es lo que guardan los temas, la importación/exportación y el historial de deshacer.
   Los temas viven aparte, en SOP.d.themes. Ni el menú, ni la edición rápida, ni la avanzada, ni los temas tocan hábitos, registros, metas o estados. */
(()=>{
const S=window.SOP,D=()=>S.d,ST=window.AXISStudio={};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const DARK=ST.DARK='#1C232E',GAP_MON=ST.GAP_MON=5;

/* ---------- valores predeterminados y validación ---------- */
const COMMON={border:'none',bw:2,radius:5,opacity:100,neon:false,italic:false,underline:false,strike:false,grad:false,gradDir:'h',mx:0,my:0,hover:15,height:null,color:null,color2:null,borderColor:null,textColor:null,font:null};
const DEF=ST.DEF={cat:{...COMMON,fill:'solid',size:12,weight:800,align:'auto',pad:6,gap:6,layout:'col'},hab:{...COMMON,fill:'dark',size:13,weight:700,align:'left',pad:4}};
/* contornos: cuatro estilos + «Sin contorno». Los estilos retirados se convierten al más parecido (LEGACY_BORDER) al leer, importar o migrar */
const BORDERS=ST.BORDERS=[['solid','Continuo'],['side','Barra lateral'],['underline','Subrayado'],['diag','Esquinas diagonales'],['none','Sin contorno']];
const LEGACY_BORDER={grid:'solid',dashed:'solid',dotted:'solid',double:'solid',corners:'diag'};
const NUM={bw:[1,5],radius:[0,12],opacity:[0,100],size:[10,18],weight:[400,900],mx:[0,12],my:[0,5],pad:[0,20],gap:[0,20],hover:[0,40],height:[18,48]};
/* Catálogo único de tipografías (edición rápida y avanzada). Las cinco del sistema son accesos rápidos; las demás son de código abierto (SIL OFL),
   empaquetadas en assets/fonts y declaradas en css/fonts.css: el navegador solo descarga las que realmente se usan. */
const FQ=[['serif','Clásica',"Georgia,'Times New Roman',serif"],['mono','Monoespaciada',"ui-monospace,SFMono-Regular,Consolas,'Liberation Mono',monospace"],['round','Redondeada',"ui-rounded,'Trebuchet MS','Segoe UI',sans-serif"],['cond','Condensada',"'Arial Narrow','Roboto Condensed','Franklin Gothic Medium',Arial,sans-serif"],['impact','Impacto',"Impact,'Arial Black',sans-serif"]];
const FO=[['inter','Inter','sans-serif','Sans-serif'],['roboto','Roboto','sans-serif','Sans-serif'],['opensans','Open Sans','sans-serif','Sans-serif'],['montserrat','Montserrat','sans-serif','Sans-serif'],['poppins','Poppins','sans-serif','Sans-serif'],['nunito','Nunito','sans-serif','Sans-serif'],['lato','Lato','sans-serif','Sans-serif'],['raleway','Raleway','sans-serif','Sans-serif'],['worksans','Work Sans','sans-serif','Sans-serif'],['dmsans','DM Sans','sans-serif','Sans-serif'],['manrope','Manrope','sans-serif','Sans-serif'],['outfit','Outfit','sans-serif','Sans-serif'],['rubik','Rubik','sans-serif','Sans-serif'],['quicksand','Quicksand','sans-serif','Sans-serif'],['barlow','Barlow','sans-serif','Sans-serif'],['barlowc','Barlow Condensed','sans-serif','Titulares'],['oswald','Oswald','sans-serif','Titulares'],['bebas','Bebas Neue','sans-serif','Titulares'],['anton','Anton','sans-serif','Titulares'],['teko','Teko','sans-serif','Titulares'],['chakra','Chakra Petch','sans-serif','Titulares'],['exo2','Exo 2','sans-serif','Titulares'],['orbitron','Orbitron','sans-serif','Titulares'],['audiowide','Audiowide','sans-serif','Titulares'],['abril','Abril Fatface','serif','Titulares'],['merriweather','Merriweather','serif','Serif'],['playfair','Playfair Display','serif','Serif'],['lora','Lora','serif','Serif'],['baskerville','Libre Baskerville','serif','Serif'],['garamond','EB Garamond','serif','Serif'],['cormorant','Cormorant Garamond','serif','Serif'],['robotoslab','Roboto Slab','serif','Serif'],['bitter','Bitter','serif','Serif'],['jetbrains','JetBrains Mono','monospace','Monoespaciadas'],['firacode','Fira Code','monospace','Monoespaciadas'],['plexmono','IBM Plex Mono','monospace','Monoespaciadas'],['spacemono','Space Mono','monospace','Monoespaciadas'],['caveat','Caveat','cursive','Manuscritas'],['pacifico','Pacifico','cursive','Manuscritas'],['marker','Permanent Marker','cursive','Manuscritas']].map(([k,n,g,grp])=>[k,n,"'"+n+"',"+g,grp]);
const FONTS=ST.FONTS=[['','Por defecto',''],...FQ,...FO];
ST.FONT_QUICK=FQ.map(f=>f[0]);
const FGROUPS=ST.FONT_GROUPS=[['Del sistema',FQ.map(f=>[f[0],f[1],f[2]])],...["Sans-serif","Titulares","Serif","Monoespaciadas","Manuscritas"].map(g=>[g,FO.filter(f=>f[3]===g).map(f=>[f[0],f[1],f[2]])])];
const FCSS=Object.fromEntries(FONTS.filter(f=>f[0]).map(f=>[f[0],f[2]]));
const ENUM={font:FONTS.filter(f=>f[0]).map(f=>f[0]),fill:['solid','dark'],border:BORDERS.map(b=>b[0]),gradDir:['h','v','d'],align:['auto','left','center','right'],layout:['col','bar']};
const TNUM={catW:[60,300],habW:[100,420],dayW:[40,175],spacing:[0,4]};
const hexOk=ST.hex=v=>{let s=String(v??'').trim().replace(/^#/,'');if(/^[0-9a-f]{3}$/i.test(s))s=[...s].map(c=>c+c).join('');return/^[0-9a-f]{6}$/i.test(s)?'#'+s.toUpperCase():null};
const clean=o=>{const r={};for(const[k0,v0]of Object.entries(o||{})){const k=k0,v=k==='border'&&LEGACY_BORDER[v0]?LEGACY_BORDER[v0]:v0;
 if(NUM[k]){if(typeof v==='number'&&isFinite(v))r[k]=Math.max(NUM[k][0],Math.min(NUM[k][1],v))}
 else if(ENUM[k]){if(ENUM[k].includes(v))r[k]=v}
 else if(k==='neon'||k==='grad'||k==='italic'||k==='underline'||k==='strike')r[k]=!!v;
 else if(/color/i.test(k)){const h=hexOk(v);if(h)r[k]=h}}return r};
const tbl=cfg=>{const r={};for(const[k,[a,b]]of Object.entries(TNUM)){const v=cfg.table?.[k];if(typeof v==='number'&&isFinite(v))r[k]=Math.max(a,Math.min(b,v))}return r};

/* ---------- jerarquía: predeterminado → global → categoría → hábito ---------- */
const catStyle=ST.catStyle=(cfg,b)=>{const o={...DEF.cat,...clean(cfg.global?.cat),...clean(cfg.cats?.[b.id]?.cat)};
 o.color=o.color||hexOk(cfg.base?.[b.id])||hexOk(b.color)||'#94A3B8';return o};
const habStyle=ST.habStyle=(cfg,h,b)=>{const o={...DEF.hab,...clean(cfg.global?.hab),...clean(cfg.cats?.[b.id]?.hab),...clean(cfg.habits?.[h.id])};
 o.color=o.color||catStyle(cfg,b).color;return o};
/* altura de fila: hábito individual > ajuste manual con el ratón > categoría/global */
ST.rowH=(cfg,h,b,manual)=>clean(cfg.habits?.[h.id]).height??(manual?.[h.id]||null)??habStyle(cfg,h,b).height??null;

/* ---------- superficies del Habit Tracker: exterior · cuadrícula · casillas (independientes del modo global de AXIS) ---------- */
/* surface = {mode?, sets:{dark|light|outer:{out?,grid?,cell?}}}: cada apariencia conserva sus propios colores personalizados.
   Compatibilidad: el formato plano anterior {mode,out,grid,cell} se traslada a sets[mode]. */
const SMODES=['dark','light','outer','graphite','silver'];
const cleanSet=o=>{const r={};if(o&&typeof o==='object')for(const k of['out','grid','cell']){const h=hexOk(o[k]);if(h)r[k]=h}return r};
const cleanSurf=o=>{const r={};if(!o||typeof o!=='object')return r;if(SMODES.includes(o.mode)&&o.mode!=='dark')r.mode=o.mode;
 const sets={};for(const m of SMODES){const c=cleanSet(o.sets&&o.sets[m]);if(Object.keys(c).length)sets[m]=c}
 const flat=cleanSet(o);if(Object.keys(flat).length){const m=r.mode||'dark';sets[m]={...flat,...(sets[m]||{})}}
 if(Object.keys(sets).length)r.sets=sets;return r};
const SBASE={dark:{out:null,grid:'#000000',cell:'#1C232E',cell2:'#1D2430'},light:{out:'#FFFFFF',grid:'#FFFFFF',cell:'#E5E7EB',cell2:'#E5E7EB'},outer:{out:'#FFFFFF',grid:'#0B0F14',cell:'#1C232E',cell2:'#1D2430'},graphite:{out:'#303030',grid:'#181818',cell:'#454545',cell2:'#454545'},silver:{out:'#D1D5DB',grid:'#9CA3AF',cell:'#E5E7EB',cell2:'#E5E7EB'}};
ST.SURF_MODES=[['dark','Oscuro completo'],['light','Claro completo'],['outer','Claro exterior'],['graphite','Gris grafito'],['silver','Gris plata']];
ST.surface=cfg=>{const S0=cleanSurf(cfg&&cfg.surface),m=S0.mode||'dark',b=SBASE[m],s=(S0.sets&&S0.sets[m])||{},o={mode:m,out:s.out||b.out,grid:s.grid||b.grid,cell:s.cell||b.cell,cell2:s.cell||b.cell2};
 o.custom=m!=='dark'||!!(s.out||s.grid||s.cell);const th=m==='dark'&&!s.grid?null:o.grid,inkOn=h=>ST.ink(h)==='#000000';
 o.vars=!o.custom?'':[o.out?`--hx-out:${o.out}`:'',`--hx-grid:${o.grid}`,`--hx-cell:${o.cell}`,`--hx-cell2:${o.cell2}`,th?`--hx-th:${th}`:'',
  `--hx-ink:${ST.ink(o.cell2)}`,th?`--hx-mu:${m==='silver'?'#1F2937':inkOn(th)?'#4B5563':'#9CA3AF'}`:'',o.out?`--hx-hi:${ST.ink(o.out)}`:''].filter(Boolean).join(';');
 return o};
let SURF=ST.surface(null);
ST.useSurface=cfg=>{SURF=ST.surface(cfg);return SURF};
ST.withSurface=(cfg,f)=>{const keep=SURF;SURF=ST.surface(cfg);try{return f()}finally{SURF=keep}};

/* ---------- pintura ---------- */
const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]};
const toHex=a=>'#'+a.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('').toUpperCase();
const mix=(a,b,t)=>{const x=rgb(a),y=rgb(b);return toHex(x.map((v,i)=>v+(y[i]-v)*t))};
const rgba=(h,a)=>a>=1?h:`rgba(${rgb(h).join(',')},${+a.toFixed(2)})`;
const lum=h=>{const[r,g,b]=rgb(h).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
/* contraste automático: negro o blanco, el que más contraste (WCAG) */
const ink=ST.ink=h=>(lum(h)+.05)/.05>=1.05/(lum(h)+.05)?'#000000':'#FFFFFF';

const paint=ST.paint=o=>{const solid=o.fill==='solid',a=o.opacity/100,DK=SURF.cell,c1=solid?o.color:DK,c2=o.color2||(solid?mix(o.color,'#000000',.45):mix(DK,o.color,.4));
 const bg=o.grad?`linear-gradient(${{h:90,v:180,d:135}[o.gradDir]}deg,${rgba(c1,a)},${rgba(c2,a)})`:rgba(c1,a);
 const seen=mix(SURF.mode==='dark'||SURF.mode==='graphite'?'#000000':'#FFFFFF',o.grad?mix(c1,c2,.5):c1,a),fg=o.textColor||ink(seen),bc=o.borderColor||(solid?mix(o.color,'#FFFFFF',.55):o.color),w=o.bw;
 const sh=[];
 if(o.neon)sh.push(`0 0 6px 1px ${rgba(bc,.6)}`,`inset 0 0 7px ${rgba(bc,.45)}`);
 let bo='',clip='',glow='',cut=0;
 if(o.border==='solid')bo=`border:${w}px solid ${bc}`;
 else if(o.border==='side')bo=`box-shadow:inset ${w}px 0 0 ${bc}`;
 else if(o.border==='underline')bo=`box-shadow:inset 0 -${w}px 0 ${bc}`;
 else if(o.border==='diag'){
  /* esquinas cortadas en diagonal: la casilla se recorta y el contorno sigue el mismo perfil (marco con regla evenodd) */
  const c=Math.min(9,4+Math.round(o.radius*.5)),k=+(c+w*.4142).toFixed(2),P=(a,b)=>`${a} ${b}`,N=v=>`calc(100% - ${v}px)`;
  const out=[P(c+'px',0),P(N(c),0),P('100%',c+'px'),P('100%',N(c)),P(N(c),'100%'),P(c+'px','100%'),P(0,N(c)),P(0,c+'px')],
   inn=[P(k+'px',w+'px'),P(N(k),w+'px'),P(N(w),k+'px'),P(N(w),N(k)),P(N(k),N(w)),P(k+'px',N(w)),P(w+'px',N(k)),P(w+'px',k+'px')];
  clip=`polygon(${out.join(',')})`;cut=c;
  bo=`background:${bc};clip-path:polygon(evenodd,${[...out,out[0],...inn,inn[0]].join(',')})`;
  if(o.neon){sh.length=0;glow=`filter:drop-shadow(0 0 3px ${rgba(bc,.75)})`}}
 return{fg,bg,bo,clip,glow,cut,shadow:sh.join(',')}};

/* Capa visual de una celda. Es absoluta: nunca modifica las dimensiones de la celda. */
ST.skin=(o,content,{right=0,align,padL}={})=>{const p=paint(o),al=o.align==='auto'?(align||'center'):o.align;
 /* el texto no pisa la barra lateral ni las esquinas cortadas */
 const edge=o.border==='side'?o.bw+5:p.cut?p.cut+2:0;padL=Math.max(padL??o.pad,edge);
 const deco=[o.underline&&'underline',o.strike&&'line-through'].filter(Boolean).join(' ');
 const st=`top:${o.my}px;bottom:${o.my}px;left:${o.mx}px;right:${o.mx+right}px;border-radius:${p.clip?0:o.radius}px;background:${p.bg};font-size:${o.size}px;font-weight:${o.weight};${FCSS[o.font]?'font-family:'+FCSS[o.font]+';':''}${o.italic?'font-style:italic;':''}${deco?'text-decoration:'+deco+';':''}justify-content:${{left:'flex-start',center:'center',right:'flex-end'}[al]};padding:0 ${Math.max(o.pad,p.cut?p.cut+2:0)}px 0 ${padL}px${p.clip?';clip-path:'+p.clip:''}${p.shadow?';box-shadow:'+p.shadow:''}`;
 return{td:`color:${p.fg};--hv:${1+o.hover/100}${p.glow?';'+p.glow:''}`,html:`<div class=sk style="${st}">${content}${p.bo?`<i class=bo style="${p.bo}"></i>`:''}</div>`}};

/* Anchuras finales: automáticas o manuales (12 columnas) con los ajustes de Studio por encima */
ST.geometry=(cfg,base)=>{const t=tbl(cfg),w=base.slice(),sp=t.spacing??1;
 if(t.catW)w[0]=t.catW;if(t.habW)w[1]=t.habW;if(t.dayW)for(let i=2;i<9;i++)w[i]=t.dayW;
 const gp=GAP_MON-sp,cols=w.slice();cols[1]+=gp;
 return{w,cols,sp,gp,total:cols.reduce((a,b)=>a+b,0)+sp*(cols.length+1)}};

/* ---------- paleta de 80 colores (10 × 8) ---------- */
const hsl=(h,s,l)=>{s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>255*(l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1)));return toHex([f(0),f(8),f(4)])};
const HUES=[0,28,48,90,140,182,212,250,272,320];
const PALETTE=ST.PALETTE=[
 '#FFFFFF','#E2E8F0','#D4C3A3','#94A3B8','#64748B','#475569','#334155','#1C232E','#0F172A','#000000',
 '#E53935','#FF8A00','#FACC15','#7CE000','#45D779','#00CFD5','#38BDF8','#3B4BFF','#A78BFA','#FF10C8',
 ...[[82,84],[76,73],[72,59],[68,43],[74,28],[72,19]].flatMap(([s,l])=>HUES.map(h=>hsl(h,s,l)))];

/* ============ almacén compartido: configuración, historial y temas ============ */
const clone=o=>JSON.parse(JSON.stringify(o));
const FIELDS=['base','global','cats','habits','table','surface'];
const stable=o=>JSON.stringify(o,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.keys(v).sort().reduce((a,x)=>(a[x]=v[x],a),{}):v);
const shape=a=>{a.base=a.base||{};a.global=a.global||{};a.global.cat=a.global.cat||{};a.global.hab=a.global.hab||{};a.cats=a.cats||{};a.habits=a.habits||{};a.table=a.table||{};a.surface=a.surface&&typeof a.surface==='object'?a.surface:{};return a};
const prune=c=>{const e=o=>!o||!Object.keys(o).length;
 for(const[id,x]of Object.entries(c.cats)){for(const k of['cat','hab'])if(e(x[k]))delete x[k];if(e(x))delete c.cats[id]}
 for(const[id,x]of Object.entries(c.habits))if(e(x))delete c.habits[id];return c};
const snapshot=()=>{S.ensureStudio();const s=D().studio,o={};for(const k of FIELDS)o[k]=clone(s[k]||{});return shape(o)};
const applyCfg=cfg=>{S.ensureStudio();const s=D().studio;for(const k of FIELDS)if(k in cfg)s[k]=clone(cfg[k]);shape(s);S.ensureStudio()};
const BAD=new Set(['__proto__','constructor','prototype']);
/* valida y limpia una apariencia (también la de un tema importado): solo propiedades y valores conocidos */
const sane=cfg=>{cfg=cfg&&typeof cfg==='object'?cfg:{};const o={base:{},global:{cat:{},hab:{}},cats:{},habits:{},table:{}},ids=m=>Object.entries(m&&typeof m==='object'?m:{}).filter(([k])=>!BAD.has(k)&&String(k).length<=80);
 for(const[id,v]of ids(cfg.base)){const h=hexOk(v);o.base[id]=h||null}
 o.global.cat=clean(cfg.global?.cat);o.global.hab=clean(cfg.global?.hab);
 for(const[id,x]of ids(cfg.cats))o.cats[id]={cat:clean(x?.cat),hab:clean(x?.hab)};
 for(const[id,x]of ids(cfg.habits))o.habits[id]=clean(x);
 o.table=tbl({table:cfg.table});if('surface'in cfg)o.surface=cleanSurf(cfg.surface);return o};
const cfgKey=(cfg,withBase,withSurf)=>{const c=prune(sane(cfg)),o={global:c.global,cats:c.cats,habits:c.habits,table:c.table};if(withBase)o.base=c.base;if(withSurf)o.surface=cleanSurf(cfg.surface);return stable(o)};
const sameCfg=(a,b)=>cfgKey(a,true,true)===cfgKey(b,true,true);

/* historial de cambios estéticos confirmados (compartido por ambos editores y los temas) */
const H={past:[],fut:[]};
let notify=null; /* repinta la pantalla de fondo cuando cambia la apariencia */
ST.commit=cfg=>{const before=snapshot();applyCfg(cfg);const after=snapshot();S.save();if(sameCfg(before,after))return false;
 H.past.push(before);if(H.past.length>50)H.past.shift();H.fut=[];return true};
ST.undo=()=>{if(!H.past.length)return false;const cur=snapshot();applyCfg(H.past.pop());H.fut.push(cur);S.save();return true};
ST.redo=()=>{if(!H.fut.length)return false;const cur=snapshot();applyCfg(H.fut.pop());H.past.push(cur);S.save();return true};
ST.canUndo=()=>H.past.length>0;ST.canRedo=()=>H.fut.length>0;
/* apariencia efectiva: el borrador de la edición rápida mientras dura; si no, la guardada */
let Q=null;
ST.cfg=()=>Q?Q.d:D().studio;
ST.qeOn=()=>!!Q;

/* ---------- temas ---------- */
const TS=()=>{const d=D();if(!d.themes||typeof d.themes!=='object'||Array.isArray(d.themes))d.themes={};const t=d.themes;t.v=1;if(!Array.isArray(t.list))t.list=[];return t};
/* Paleta de un tema (pal): se reparte entre las categorías del usuario por orden y se guarda como «base» (el mecanismo de colores por categoría de Studio) */
const palBase=pal=>Object.fromEntries(blocks().map((b,i)=>[b.id,pal[i%pal.length]]));
const dk=(grid,cell,out)=>({mode:'dark',sets:{dark:{...(out?{out}:{}),grid,cell}}});
const PRE=ST.PRESETS=[
 {id:'classic',name:'Classic',desc:'La apariencia original de AXIS',cfg:{global:{cat:{},hab:{}},cats:{},habits:{},table:{}}},
 {id:'minimal',name:'Minimal',desc:'Superficies oscuras y barras discretas',cfg:{global:{cat:{fill:'dark',border:'side',bw:3,radius:3,weight:700,hover:8},hab:{fill:'dark',border:'none',radius:3,weight:600,hover:8}},cats:{},habits:{},table:{spacing:2}}},
 {id:'tactical',name:'Tactical',desc:'Esquinas diagonales, ángulos rectos y tipografía técnica',cfg:{global:{cat:{fill:'solid',border:'diag',bw:2,radius:6,weight:900,size:11,font:'mono',hover:20},hab:{fill:'dark',border:'side',bw:3,radius:0,weight:700,size:12,font:'mono',hover:20}},cats:{},habits:{},table:{}}},
 {id:'neon',name:'Neon',desc:'Contornos luminosos sobre fondo oscuro',cfg:{global:{cat:{fill:'dark',border:'solid',bw:2,radius:8,neon:true,weight:800,hover:25},hab:{fill:'dark',border:'solid',bw:1,radius:6,neon:true,weight:700,hover:25}},cats:{},habits:{},table:{}}},
 {id:'excel',name:'Excel Mode',desc:'Cuadrícula continua, bordes negros y estética clásica de hoja de cálculo',cfg:{global:{cat:{fill:'solid',border:'solid',bw:1,borderColor:'#000000',radius:0,gap:0,weight:800,hover:10,align:'center'},hab:{fill:'solid',border:'solid',bw:1,borderColor:'#000000',radius:0,weight:700,hover:10}},cats:{},habits:{},table:{spacing:0}}},
 {id:'mono',name:'Monochrome',desc:'Escala de grises',cfg:{global:{cat:{fill:'solid',color:'#E2E8F0',border:'none',radius:4,weight:800},hab:{fill:'dark',color:'#64748B',border:'solid',bw:1,radius:4,weight:600}},cats:{},habits:{},table:{}}},
 {id:'midnight',name:'Midnight',desc:'Azul noche y acentos fríos.',pal:['#38BDF8','#60A5FA','#818CF8','#22D3EE','#2DD4BF','#A5B4FC','#7DD3FC'],
  cfg:{global:{cat:{fill:'solid',border:'none',radius:6,weight:800,font:'inter',hover:18},hab:{fill:'dark',border:'side',bw:3,radius:6,weight:600,font:'inter',hover:18}},cats:{},habits:{},table:{spacing:2},surface:dk('#050A16','#111D38')}},
 {id:'graphite',name:'Graphite',desc:'Gris grafito, sobrio y profesional.',pal:['#B4B4B4','#8C8C8C','#D6D6D6','#9A9A9A','#C6C6C6','#7A7A7A'],
  cfg:{global:{cat:{fill:'solid',border:'none',radius:2,weight:700,font:'plexmono',size:11,hover:12},hab:{fill:'dark',border:'none',radius:2,weight:500,font:'plexmono',size:12,hover:12}},cats:{},habits:{},table:{spacing:2},surface:{mode:'graphite'}}},
 {id:'paper',name:'Paper',desc:'Claro, limpio y cálido.',pal:['#B59F7B','#8DA891','#8FA2B8','#C69C92','#B9B48C','#A598BE'],
  cfg:{global:{cat:{fill:'solid',border:'none',radius:6,weight:700,font:'lora',hover:10},hab:{fill:'dark',border:'none',radius:6,weight:500,font:'lora',hover:10}},cats:{},habits:{},table:{spacing:2},surface:{mode:'light',sets:{light:{out:'#F5F0E6',grid:'#F5F0E6',cell:'#E7E0D0'}}}}},
 {id:'pastel',name:'Pastel',desc:'Colores suaves y categorías diferenciadas.',pal:['#C4B5FD','#86D9BC','#F9B8B8','#FDE68A','#A5D8F3','#F5C6E7'],
  cfg:{global:{cat:{fill:'solid',border:'none',radius:8,weight:800,font:'nunito',hover:15},hab:{fill:'dark',border:'none',radius:8,weight:700,font:'nunito',hover:15}},cats:{},habits:{},table:{spacing:3},surface:dk('#1B1E2C','#2A2F44')}},
 {id:'crimson',name:'Crimson',desc:'Negro profundo y acentos rojos.',pal:['#EF4444','#B91C1C','#FB7185','#DC2626','#F43F5E','#9F1239'],
  cfg:{global:{cat:{fill:'solid',border:'none',radius:2,weight:800,size:13,font:'barlowc',hover:20},hab:{fill:'dark',border:'side',bw:3,radius:2,weight:700,size:14,font:'barlowc',hover:20}},cats:{},habits:{},table:{spacing:1},surface:dk('#000000','#17090C')}},
 {id:'nordic',name:'Nordic',desc:'Tonos azulados y verdes desaturados.',pal:['#88C0D0','#A3BE8C','#B48EAD','#81A1C1','#EBCB8B','#8FBCBB'],
  cfg:{global:{cat:{fill:'solid',border:'none',radius:4,weight:700,font:'worksans',hover:12},hab:{fill:'dark',border:'none',radius:4,weight:500,font:'worksans',hover:12}},cats:{},habits:{},table:{spacing:2},surface:dk('#242933','#3B4252','#2E3440')}}];
const allThemes=()=>[...PRE.map(t=>({...t,cfg:t.pal?{...t.cfg,base:palBase(t.pal)}:t.cfg,pre:true})),...TS().list.map(t=>({...t,pre:false}))];
const themeMatches=t=>{const wb=!!(t.cfg&&t.cfg.base),ws=!!(t.cfg&&t.cfg.surface);return cfgKey(snapshot(),wb,ws)===cfgKey(t.cfg,wb,ws)};
const activeTheme=()=>{const l=allThemes();return l.filter(t=>!t.pre).find(themeMatches)||l.find(themeMatches)||null};
const uniqName=(n,skipId)=>{n=String(n||'').trim().replace(/\s+/g,' ').slice(0,40)||'Mi tema';const used=new Set(allThemes().filter(t=>t.id!==skipId).map(t=>t.name.toLowerCase()));let m=n,i=2;while(used.has(m.toLowerCase()))m=`${n} (${i++})`;return m};
const newTheme=(name,cfg)=>{const t={id:'th-'+S.uid(),name:uniqName(name),created:new Date().toISOString(),cfg:prune(sane(cfg))};TS().list.push(t);S.save();return t};
ST.saveTheme=name=>newTheme(name,snapshot());
ST.applyTheme=(id,surf)=>{const t=allThemes().find(x=>x.id===id);if(!t)return false;const c=prune(sane(t.cfg));if(!t.cfg.base)delete c.base;if(surf)c.surface=cleanSurf(surf);else if(!t.cfg.surface)delete c.surface;ST.commit(c);return true};
ST.themeCfg=id=>{const t=allThemes().find(x=>x.id===id);if(!t)return null;const c=prune(sane(t.cfg));if(!t.cfg.base)c.base=clone(snapshot().base);c.surface=t.cfg.surface?cleanSurf(t.cfg.surface):clone(snapshot().surface);return c};
ST.themeName=id=>allThemes().find(x=>x.id===id)?.name||'';
ST.renameTheme=(id,name)=>{const t=TS().list.find(x=>x.id===id);if(!t)return false;t.name=uniqName(name,id);S.save();return true};
ST.duplicateTheme=id=>{const t=allThemes().find(x=>x.id===id);if(!t)return null;const c=sane(t.cfg);if(!t.cfg.base)delete c.base;return newTheme(t.name+' copia',c)};
ST.deleteTheme=id=>{const T=TS();const n=T.list.length;T.list=T.list.filter(x=>x.id!==id);S.save();return T.list.length<n};
ST.exportTheme=id=>{const t=allThemes().find(x=>x.id===id);return t?{axisTheme:1,name:t.name,cfg:t.cfg}:null};
ST.exportAll=()=>({axisThemes:1,themes:TS().list.map(t=>({name:t.name,cfg:t.cfg}))});
ST.importThemes=txt=>{let o;try{o=JSON.parse(txt)}catch(e){throw new Error('El archivo no es un JSON válido')}
 const items=o&&o.axisTheme===1?[o]:o&&o.axisThemes===1&&Array.isArray(o.themes)?o.themes:null;if(!items)throw new Error('No es un archivo de temas de AXIS');
 const out=items.filter(x=>x&&typeof x==='object'&&x.cfg&&typeof x.cfg==='object').slice(0,50).map(x=>{const c=sane(x.cfg);if(!x.cfg.base)delete c.base;return newTheme(String(x.name||'Tema importado'),c)});
 if(!out.length)throw new Error('El archivo no contiene ningún tema');return out};
ST.resetOriginal=()=>{const s=snapshot();return ST.commit({...s,global:{cat:{},hab:{}},cats:{},habits:{},table:{},surface:{}})};
/* ---------- migración V17: contornos retirados → equivalente más cercano; se elimina la sombra. Idempotente; conserva el resto de preferencias ---------- */
const migLayer=o=>{let ch=false;if(o&&typeof o==='object'){if(typeof o.border==='string'&&LEGACY_BORDER[o.border]){o.border=LEGACY_BORDER[o.border];ch=true}if('shadow'in o){delete o.shadow;ch=true}}return ch};
const migCfg=c=>{let ch=false;if(!c||typeof c!=='object')return false;const L=x=>{if(migLayer(x))ch=true};L(c.global?.cat);L(c.global?.hab);for(const x of Object.values(c.cats||{})){L(x?.cat);L(x?.hab)}for(const x of Object.values(c.habits||{}))L(x);return ch};
const migrate17=()=>{const d=S.d;if(!d||!Array.isArray(d.migrations)||d.migrations.includes('studio-v17'))return false;
 const bk=JSON.stringify({studio:d.studio,themes:d.themes});let ch=migCfg(d.studio);for(const t of(d.themes&&d.themes.list)||[])if(migCfg(t.cfg))ch=true;
 if(ch)try{localStorage.setItem('axis.studio.pre-v17.'+(window.AXIS_PERSONAL?'p':window.AXIS_DEMO?'d':'b'),bk)}catch(e){}
 d.migrations.push('studio-v17');return true};
{const norm0=S.norm;S.norm=()=>{norm0();if(migrate17())S.save()};if(migrate17())S.save()}
ST.migrate17=migrate17;
/* apariencia del Habit Tracker (exterior · cuadrícula · casillas) */
ST.getSurface=()=>cleanSurf(snapshot().surface);
ST.setSurface=o=>{const s=snapshot();s.surface=cleanSurf(o);return ST.commit(s)};
/* Apariencias personalizadas (solo colores de superficie; independientes de los temas): SOP.d.appearances={v:1,list:[{id,name,created,mode,out,grid,cell}]} */
const AP=()=>{const d=D();if(!d.appearances||typeof d.appearances!=='object'||Array.isArray(d.appearances))d.appearances={};const a=d.appearances;a.v=1;if(!Array.isArray(a.list))a.list=[];return a};
const apNow=()=>{const f=ST.surface(snapshot());return{mode:f.mode,out:f.out||null,grid:f.grid,cell:f.cell}};
const apName=(n,skip)=>{n=String(n||'').trim().replace(/\s+/g,' ').slice(0,40)||'Mi apariencia';const used=new Set(AP().list.filter(x=>x.id!==skip).map(x=>x.name.toLowerCase()));let m=n,i=2;while(used.has(m.toLowerCase()))m=`${n} (${i++})`;return m};
ST.apList=()=>AP().list;
ST.apSave=name=>{const a={id:'ap-'+S.uid(),name:apName(name),created:new Date().toISOString(),...apNow()};AP().list.push(a);S.save();return a};
ST.apRename=(id,name)=>{const a=AP().list.find(x=>x.id===id);if(!a)return false;a.name=apName(name,id);S.save();return true};
ST.apUpdate=id=>{const a=AP().list.find(x=>x.id===id);if(!a)return false;Object.assign(a,apNow());S.save();return true};
ST.apDelete=id=>{const A=AP(),n=A.list.length;A.list=A.list.filter(x=>x.id!==id);S.save();return A.list.length<n};
ST.apActive=a=>{const n=apNow();return a.mode===n.mode&&(a.out||null)===n.out&&a.grid===n.grid&&a.cell===n.cell};
ST.apApply=id=>{const a=AP().list.find(x=>x.id===id);if(!a)return false;const cur=ST.getSurface();if(a.mode==='dark')delete cur.mode;else cur.mode=a.mode;
 cur.sets=cur.sets||{};const t={};for(const k of['out','grid','cell']){const h=hexOk(a[k]);if(h)t[k]=h}cur.sets[a.mode]=t;ST.setSurface(cur);return true};

/* ============ componentes de interfaz ============ */
const I={
 cur:'<svg viewBox="0 0 24 24" width=19 height=19 fill=none stroke="#38bdf8" stroke-width=2 stroke-linejoin=round><path d="M5 3l14 7.5-6 1.8-2.2 6z"/></svg>',
 save:'<svg viewBox="0 0 24 24" width=15 height=15 fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round><path d="M5 3h11l4 4v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/></svg>',
 sun:'<svg viewBox="0 0 24 24" width=19 height=19 fill=none stroke="#facc15" stroke-width=2 stroke-linecap=round stroke-linejoin=round><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/><path d="M18 2v2M17 3h2"/></svg>',
 palette:'<svg viewBox="0 0 24 24" width=19 height=19 fill=none stroke="#dc2626" stroke-width=2 stroke-linecap=round stroke-linejoin=round><path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.5-.5-2.5S16 15 18 15s3-1 3-3c0-5-4-9-9-9z"/><circle cx="7.5" cy="11" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="16.5" cy="10" r="1"/></svg>',
 brush:c=>`<svg viewBox="0 0 24 24" width=18 height=18 fill=none stroke="${c||'#a78bfa'}" stroke-width=1.9 stroke-linecap=round stroke-linejoin=round><path d="M18.4 2.6 21.4 5.6 12 15l-3-3z"/><path d="M9 12c-2.5 0-4 1.5-4 4 0 1.5-1 2.5-2 3 3 1 7 .5 8-2.5.5-1.5 0-3-2-4.5"/></svg>`,
 sliders:c=>`<svg viewBox="0 0 24 24" width=18 height=18 fill=none stroke="${c||'currentColor'}" stroke-width=1.8 stroke-linecap=round><path d="M3 7h9M16 7h5M3 12h3M10 12h11M3 17h11M18 17h3"/><circle cx="14" cy="7" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="16" cy="17" r="2"/></svg>`,
 chev:'<svg class=chv viewBox="0 0 24 24" width=14 height=14 fill=none stroke=currentColor stroke-width=2.2 stroke-linecap=round stroke-linejoin=round><path d="m6 9 6 6 6-6"/></svg>',
 right:'<svg viewBox="0 0 24 24" width=16 height=16 fill=none stroke=currentColor stroke-width=2.2 stroke-linecap=round stroke-linejoin=round><path d="m9 6 6 6-6 6"/></svg>',
 left:'<svg viewBox="0 0 24 24" width=16 height=16 fill=none stroke=currentColor stroke-width=2.2 stroke-linecap=round stroke-linejoin=round><path d="m15 6-6 6 6 6"/></svg>',
 x:'<svg viewBox="0 0 24 24" width=16 height=16 fill=none stroke=currentColor stroke-width=2.2 stroke-linecap=round><path d="M6 6l12 12M18 6 6 18"/></svg>',
 undo:'<svg viewBox="0 0 24 24" width=16 height=16 fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
 redo:'<svg viewBox="0 0 24 24" width=16 height=16 fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round><path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/></svg>',
 check:'<svg viewBox="0 0 24 24" width=14 height=14 fill=none stroke=currentColor stroke-width=2.6 stroke-linecap=round stroke-linejoin=round><path d="m5 12 5 5 9-10"/></svg>',
 reset:'<svg viewBox="0 0 24 24" width=14 height=14 fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>',
 eraser:'<svg viewBox="0 0 24 24" width=15 height=15 fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round><path d="M3 3v5h5"/><path d="M3.5 8A9 9 0 1 1 3 12"/></svg>',
 plus:'<svg viewBox="0 0 24 24" width=14 height=14 fill=none stroke=currentColor stroke-width=2.4 stroke-linecap=round><path d="M12 5v14M5 12h14"/></svg>'};
const SI={design:'<svg viewBox="0 0 24 24" width=15 height=15 fill=none stroke=currentColor stroke-width=1.9 stroke-linecap=round stroke-linejoin=round><rect x=3 y=4 width=18 height=6 rx=1.5 /><rect x=3 y=14 width=11 height=6 rx=1.5 /></svg>',
 borders:'<svg viewBox="0 0 24 24" width=15 height=15 fill=none stroke=currentColor stroke-width=1.9 stroke-linecap=round stroke-linejoin=round><path d="M4 9V6a2 2 0 0 1 2-2h3M15 4h3a2 2 0 0 1 2 2v3M20 15v3a2 2 0 0 1-2 2h-3M9 20H6a2 2 0 0 1-2-2v-3"/></svg>',
 dims:'<svg viewBox="0 0 24 24" width=15 height=15 fill=none stroke=currentColor stroke-width=1.9 stroke-linecap=round stroke-linejoin=round><path d="M4 8V4h4M20 8V4h-4M4 16v4h4M20 16v4h-4"/><path d="M9 12h6"/></svg>',
 fx:'<svg viewBox="0 0 24 24" width=15 height=15 fill=none stroke=currentColor stroke-width=1.9 stroke-linecap=round stroke-linejoin=round><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 17v4M17 19h4"/></svg>',
 look:'<svg viewBox="0 0 24 24" width=15 height=15 fill=none stroke=currentColor stroke-width=1.9 stroke-linecap=round stroke-linejoin=round><path d="M4 20 11 4l7 16M7 14h8"/></svg>'};
const pctOf=(v,min,max)=>Math.max(0,Math.min(100,(v-min)/((max-min)||1)*100));
const paintRanges=root=>root.querySelectorAll('input[type=range]').forEach(r=>r.style.setProperty('--p',pctOf(+r.value,+r.min,+r.max)+'%'));
const WEIGHTS=[[400,'Normal'],[500,'Medio'],[600,'Seminegrita'],[700,'Negrita'],[800,'Extranegrita'],[900,'Máximo']];
const QSW=['#94A3B8','#FACC15','#45D779','#E53935','#38BDF8','#A78BFA','#D4C3A3','#1C232E','#FFFFFF','#000000'];

/* ---------- desplegable personalizado (host = diálogo o página) ---------- */
let DDM=null;
const closeDD=()=>{if(DDM){DDM.el.remove();DDM.btn?.setAttribute('aria-expanded','false');DDM=null}};
const ddButton=(name,opts,val)=>{const cur=opts.find(o=>o[0]!=='__g'&&String(o[0])===String(val));return`<span class=dd><button type=button class=ddb data-s=dd data-n="${name}" aria-haspopup=listbox aria-expanded=false><span${name==='sel.font'&&cur&&cur[2]?` style="font-family:${cur[2].replace(/"/g,'&quot;')}"`:''}>${esc(cur?cur[1]:'—')}</span>${I.chev}</button></span>`};
const openDD=(btn,opts,val,host,pick,fontPreview)=>{closeDD();const el=document.createElement('div');el.className='ddm';el.setAttribute('role','listbox');
 el.innerHTML=opts.map(([v,l,x])=>v==='__g'?`<div class=ddg>${esc(l)}</div>`:`<button type=button role=option class="ddo${String(v)===String(val)?' sel':''}" data-v="${esc(v)}" aria-selected=${String(v)===String(val)}${fontPreview&&x?` style="font-family:${x}"`:''}><span>${esc(l)}</span>${String(v)===String(val)?I.check:''}</button>`).join('');
 host.append(el);btn.setAttribute('aria-expanded','true');
 const r=btn.getBoundingClientRect();el.style.minWidth=Math.max(r.width,170)+'px';const w=el.offsetWidth,h=el.offsetHeight;
 let x=Math.min(r.left,innerWidth-w-8),y=r.bottom+4;if(y+h>innerHeight-8)y=Math.max(8,r.top-h-4);
 el.style.left=Math.max(8,x)+'px';el.style.top=y+'px';el.style.maxHeight=Math.max(120,innerHeight-16)+'px';
 DDM={el,btn};
 el.onclick=e=>{const b=e.target.closest('.ddo');if(!b)return;const v=b.dataset.v;closeDD();pick(v)};
 el.onkeydown=e=>{const o=[...el.querySelectorAll('.ddo')],i=o.indexOf(document.activeElement);
  if(e.key==='ArrowDown'){e.preventDefault();o[Math.min(o.length-1,i+1)]?.focus()}else if(e.key==='ArrowUp'){e.preventDefault();o[Math.max(0,i-1)]?.focus()}
  else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeDD();btn.focus()}};
 (el.querySelector('.sel')||el.querySelector('.ddo'))?.focus()};

/* ---------- selector de tipografías: desplegable con buscador (compartido por la edición rápida y la avanzada) ----------
   Cada nombre se muestra con su propia tipografía, pero la fuente solo se aplica (y por tanto se descarga) cuando la fila entra en pantalla. */
const plain=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const openFontDD=(btn,val,host,pick)=>{closeDD();const el=document.createElement('div');el.className='ddm fdd';el.setAttribute('role','dialog');el.setAttribute('aria-label','Tipografías');
 const opt=(k,l,c)=>`<button type=button role=option class="ddo${k===val?' sel':''}" data-v="${esc(k)}" data-n="${esc(plain(l))}" data-ff="${esc(c)}" aria-selected=${k===val}><span>${esc(l)}</span>${k===val?I.check:''}</button>`;
 el.innerHTML=`<div class=fds><input type=text placeholder="Buscar tipografía…" aria-label="Buscar tipografía" autocomplete=off spellcheck=false></div><div class=fdl role=listbox>${opt('','Por defecto','')}${FGROUPS.map(([g,l])=>`<div class=ddg>${esc(g)}</div>`+l.map(([k,n,c])=>opt(k,n,c)).join('')).join('')}<p class=fde hidden>Sin resultados</p></div>`;
 host.append(el);btn.setAttribute('aria-expanded','true');
 const list=el.querySelector('.fdl'),inp=el.querySelector('input'),r=btn.getBoundingClientRect();
 el.style.width=Math.max(r.width,250)+'px';list.style.maxHeight=Math.max(120,Math.min(340,innerHeight-90))+'px';
 const h=el.offsetHeight,w=el.offsetWidth;let x=Math.min(r.left,innerWidth-w-8),y=r.bottom+4;if(y+h>innerHeight-8)y=Math.max(8,r.top-h-4);
 el.style.left=Math.max(8,x)+'px';el.style.top=y+'px';DDM={el,btn};
 const io='IntersectionObserver'in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.style.fontFamily=e.target.dataset.ff;io.unobserve(e.target)}}),{root:list,rootMargin:'80px'}):null;
 list.querySelectorAll('.ddo[data-ff]').forEach(o=>{if(!o.dataset.ff)return;io?io.observe(o):o.style.fontFamily=o.dataset.ff});
 const vis=()=>[...list.querySelectorAll('.ddo:not([hidden])')];
 const filter=()=>{const q=plain(inp.value.trim());let n=0;list.querySelectorAll('.ddo').forEach(o=>{const ok=!q||o.dataset.n.includes(q);o.hidden=!ok;if(ok)n++});
  list.querySelectorAll('.ddg').forEach(g=>{let s=g.nextElementSibling,any=false;while(s&&s.classList.contains('ddo')){if(!s.hidden)any=true;s=s.nextElementSibling}g.hidden=!any});list.querySelector('.fde').hidden=n>0};
 inp.oninput=filter;
 el.onclick=e=>{const b=e.target.closest('.ddo');if(!b)return;const v=b.dataset.v;closeDD();pick(v)};
 el.onkeydown=e=>{const o=vis(),i=o.indexOf(document.activeElement);
  if(e.key==='ArrowDown'){e.preventDefault();o[Math.min(o.length-1,i+1)]?.focus()}else if(e.key==='ArrowUp'){e.preventDefault();if(i<=0)inp.focus();else o[i-1].focus()}
  else if(e.key==='Enter'&&document.activeElement===inp){e.preventDefault();const f=o.find(x=>x.dataset.v)||o[0];if(f){const v=f.dataset.v;closeDD();pick(v)}}
  else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeDD();btn.focus()}};
 inp.focus();(list.querySelector('.sel')||list.querySelector('.ddo'))?.scrollIntoView({block:'nearest'})};

/* ---------- selector de color: paleta de 80, código HEX y selector libre ---------- */
let POP=null;
const closePop=()=>{POP?.remove();POP=null};
/* get(): color actual (null = heredado) · set(hex|undefined) · sample(): {bg,fg,text} · host: dónde se inserta */
const colorPop=({anchor,host,label,get,set,sample,placeholder,onDone})=>{closePop();
 const RAINBOW='conic-gradient(#E53935,#FACC15,#45D779,#38BDF8,#A78BFA,#E53935)';
 const pop=document.createElement('div');pop.className='cpop';pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Selector de colores');
 pop.innerHTML=`<div class=ph0><b>${esc(label)}</b><button type=button data-c=close aria-label="Cerrar">✕</button></div>
 <div class=sws>${PALETTE.map(c=>`<button type=button class=sw data-c=${c} style="background:${c}" title="${c}" aria-label="${c}"></button>`).join('')}</div>
 <div class=hx><i class=cur></i><label>Código HEX<input type=text class=hexin maxlength=7 spellcheck=false autocomplete=off></label><label class=free>Libre<input type=color class=freein></label></div>
 ${sample?'<div class=smp></div>':''}
 <button type=button class=link data-c=default>⟲ Restaurar color predeterminado</button>`;
 host.append(pop);POP=pop;
 const hx=pop.querySelector('.hexin');
 const sync=skipHex=>{const c=get(),mixed=!c;pop.querySelectorAll('.sw').forEach(s=>s.classList.toggle('sel',!mixed&&s.dataset.c===c));
  pop.querySelector('.cur').style.background=mixed?RAINBOW:c;if(!skipHex)hx.value=mixed?'':c;hx.placeholder=mixed?(placeholder||'Heredado'):'#RRGGBB';hx.classList.remove('bad');pop.querySelector('.freein').value=(c||'#94A3B8').toLowerCase();
  if(sample){const s=sample(),smp=pop.querySelector('.smp');smp.style.cssText=`background:${s.bg};color:${s.fg}`;smp.textContent=s.text}};
 const apply=(c,skipHex)=>{set(c);onDone?.();sync(skipHex)};
 pop.onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;const v=b.dataset.c;if(v==='close')return closePop();if(v==='default')return apply(undefined);apply(v)};
 hx.oninput=()=>{if(/^#?[0-9a-f]{6}$/i.test(hx.value.trim()))apply(hexOk(hx.value),true);else hx.classList.toggle('bad',!/^#?[0-9a-f]{0,6}$/i.test(hx.value.trim()))};
 const commit=()=>{if(!hx.value.trim())return;const v=hexOk(hx.value);if(v){if(v!==get())apply(v);else hx.value=v}else hx.classList.add('bad')};
 hx.onchange=commit;hx.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();commit()}};
 pop.querySelector('.freein').oninput=e=>apply(hexOk(e.target.value));
 sync();
 const r=anchor.getBoundingClientRect(),w=pop.offsetWidth,h=pop.offsetHeight;
 let x=r.right+8;if(x+w>innerWidth-8)x=Math.max(8,r.left-w-8);if(x<8)x=8;
 pop.style.left=x+'px';pop.style.top=Math.max(8,Math.min(r.top-40,innerHeight-h-8))+'px';return pop};

/* el selector de color de Studio se reutiliza en el modo Editar (diálogo de bloque) */
ST.colorPop=colorPop;ST.closePop=closePop;ST.QSW=QSW;

/* ---------- descarga y lectura de archivos ---------- */
const download=(name,obj)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(obj,null,1)],{type:'application/json'}));a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},600)};
const slug=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'tema';
let toastFn=m=>{};

/* ============ edición avanzada ============ */
let U=null; /* sesión de edición: borrador independiente hasta «Guardar cambios» */
const blocks=()=>D().blocks,habitsOf=id=>D().habits.filter(h=>h.box===id&&!h.archived);
const allHabits=()=>blocks().flatMap(b=>habitsOf(b.id));
const bname=b=>b.name||'(sin nombre)';
const dirty=()=>JSON.stringify(prune(clone(U.d)))!==U.orig||U.dropRows.size>0;

/* historial interno de la sesión (deshacer / rehacer) */
const uState=()=>JSON.stringify({d:U.d,r:[...U.dropRows]});
const snap=key=>{if(U.mute)return;const now=Date.now();if(key&&key===U.lk&&now-U.lt<900){U.lt=now;return}U.lk=key;U.lt=now;const j=uState();if(U.past[U.past.length-1]!==j){U.past.push(j);if(U.past.length>80)U.past.shift()}U.fut=[]};
const batch=f=>{snap();U.lk=null;U.mute=true;try{f()}finally{U.mute=false}};
const uGo=(from,to)=>{if(!U[from].length)return;U[to].push(uState());const p=JSON.parse(U[from].pop());U.d=p.d;U.dropRows=new Set(p.r);U.lk=null;draw()};

/* capas que modifica el ámbito elegido */
const scopeLayers=()=>{const d=U.d,c=U.catId,cl=make=>{if(make&&!d.cats[c])d.cats[c]={};if(make){d.cats[c].cat=d.cats[c].cat||{};d.cats[c].hab=d.cats[c].hab||{}}return d.cats[c]||{}};
 const G=k=>({kind:k,id:'g'+k,get:()=>d.global[k]=d.global[k]||{}});
 const C=k=>({kind:k,id:'c'+k,get:make=>cl(make)[k]||{}});
 const Hh={kind:'hab',id:'h',get:make=>{if(make&&!d.habits[U.habId])d.habits[U.habId]={};return d.habits[U.habId]||{}}};
 if(U.what==='cat')return U.scope==='one'?[C('cat')]:[G('cat')];
 if(U.what==='hab')return U.scope==='one'?[Hh]:U.scope==='incat'?[C('hab')]:[G('hab')];
 return U.scope==='onecat'?[C('cat'),C('hab')]:[G('cat'),G('hab')]};
/* valor efectivo que se muestra en los controles (sin capas más específicas) */
const eff=kd=>{const L=(kd&&scopeLayers().find(l=>l.kind===kd))||scopeLayers()[0],d=U.d,h=allHabits().find(x=>x.id===U.habId);
 const one=U.scope!=='all',cid=U.what==='hab'&&U.scope==='one'?h?.box:U.catId,b=blocks().find(x=>x.id===cid)||blocks()[0];
 const layers=[DEF[L.kind],clean(d.global[L.kind])];
 if(one)layers.push(clean(d.cats[b?.id]?.[L.kind]));
 if(U.what==='hab'&&U.scope==='one')layers.push(clean(d.habits[U.habId]));
 const o=Object.assign({},...layers);
 const inherited=one&&b?catStyle(d,b).color:null;
 return{o,b,color:o.color||inherited,kind:L.kind}};
const ownKey=(k,kd)=>scopeLayers().some(l=>(!kd||l.kind===kd)&&k in l.get(false));
const applies=(k,kind)=>!((k==='layout'||k==='gap')&&kind!=='cat');
const setKey=(k,v,kd)=>{snap('k:'+k+(kd||''));for(const l of scopeLayers()){if(!applies(k,l.kind)||(kd&&l.kind!==kd))continue;const o=l.get(v!==undefined);if(v===undefined)delete o[k];else o[k]=v}};
const lowerLayers=()=>{const d=U.d,out=[],c=U.catId,hs=id=>D().habits.filter(h=>h.box===id).map(h=>h.id);
 for(const l of scopeLayers()){const src=l.get(false);
  if(l.id==='gcat')for(const x of Object.values(d.cats))out.push([src,x.cat]);
  if(l.id==='ghab'){for(const x of Object.values(d.cats))out.push([src,x.hab]);for(const x of Object.values(d.habits))out.push([src,x])}
  if(l.id==='chab')for(const id of hs(c))out.push([src,d.habits[id]])}
 return out.filter(([s,t])=>t&&Object.keys(s).some(k=>k in t))};
const overwrite=()=>{const src=Object.assign({},...scopeLayers().map(l=>l.get(false)));
 if(!Object.keys(src).length)return alert('Primero cambia algún ajuste en este ámbito: solo se sobrescriben las propiedades modificadas aquí.');
 const low=lowerLayers(),manual=D().settings.hab?.rows||{},sl=scopeLayers();
 const rowIds=!('height'in src)?[]:sl.some(l=>l.id==='ghab')?Object.keys(manual):sl.some(l=>l.id==='chab')?D().habits.filter(h=>h.box===U.catId&&manual[h.id]).map(h=>h.id):[];
 if(!low.length&&!rowIds.length)return alert('No hay personalizaciones individuales que sobrescribir.');
 if(!confirm(`Se sustituirán las personalizaciones más específicas (${low.length+rowIds.length}) en las propiedades que has cambiado en este ámbito. ¿Continuar?`))return;
 batch(()=>{for(const[s,t]of low)for(const k of Object.keys(s))delete t[k];rowIds.forEach(id=>U.dropRows.add(id))});draw()};

const restore=kind=>{const d=U.d,c=U.catId;
 if(kind==='scope'){batch(()=>{for(const l of scopeLayers()){const o=l.get(false);for(const k of Object.keys(o))delete o[k]}})}
 else if(kind==='cat'){const b=blocks().find(x=>x.id===c);if(!confirm(`¿Restaurar la categoría «${bname(b)}» completa (cabecera, hábitos y ajustes individuales)?`))return;
  batch(()=>{delete d.cats[c];for(const h of D().habits)if(h.box===c)delete d.habits[h.id]})}
 else{if(!confirm('¿Restaurar la apariencia predeterminada de todo el Habit Tracker? Se aplicará al pulsar «Guardar cambios». Los tamaños ajustados con el ratón se conservan (se restablecen con «⟲ Tamaños» en modo edición).'))return;
  batch(()=>{d.global={cat:{},hab:{}};d.cats={};d.habits={};d.table={}})}
 U.dropRows.clear();U.menu=false;draw()};

/* ---------- vista previa ---------- */
const preview=()=>ST.withSurface(U.d,()=>preview0());
const preview0=()=>{const d=U.d,g=ST.geometry(d,U.widths),manual={...(D().settings.hab?.rows||{})};U.dropRows.forEach(id=>delete manual[id]);
 const days=3,cols=g.cols.slice(0,2+days),width=cols.reduce((a,b)=>a+b,0)+g.sp*(cols.length+1),week=S.wk(S.today());
 const cells=h=>Array.from({length:days},(_,i)=>{const s=D().statuses.find(x=>x.id===S.log(h.id,S.addD(week,i)));return`<td><span class=pc0${s?` style="background:${s.color};color:${S.ink(s.color)}"`:''}>${s?esc(s.s):''}</span></td>`}).join('');
 const rows=blocks().map(b=>{const real=habitsOf(b.id),hs=real.length?real:[null];const c=catStyle(d,b),bar=c.layout==='bar',gap=`--gap:${c.gap}px`;
  const head=bar?(()=>{const k=ST.skin(c,`<span class=bn>${esc(b.name)}</span>`,{right:g.gp,align:'left'});return`<tr class="bs barrow" style="${gap}${c.height?`;--rh:${c.height}px`:''}"><td class="catl bar" data-pb="${esc(b.id)}" colspan=2 style="${k.td}">${k.html}</td><td class=rest colspan=${days}></td></tr>`})():'';
  return head+hs.map((h,i)=>{if(!h){if(bar)return'';const x=ST.skin(c,`<span class=bn>${esc(b.name)}</span>`);return`<tr class=bs style="${gap}"><td class=catl data-pb="${esc(b.id)}" style="${x.td}">${x.html}</td><td class="hn none">sin hábitos</td></tr>`}const o=habStyle(d,h,b),k=ST.skin(o,`<span class=nm>${esc(h.name)}</span>`,{right:g.gp}),rh=ST.rowH(d,h,b,manual);
   let cat='';if(!bar&&!i){const x=ST.skin(c,`<span class=bn>${esc(b.name)}</span>`);cat=`<td class=catl data-pb="${esc(b.id)}" rowspan=${hs.length} style="${x.td}">${x.html}</td>`}
   return`<tr class="${!bar&&!i?'bs':''}" style="${gap}${rh?`;--rh:${rh}px`:''}">${cat}<td class=hn data-ph="${esc(h.id)}"${bar?' colspan=2':''} style="${k.td}">${k.html}</td>${cells(h)}</tr>`}).join('')}).join('');
 return`<table class="ht hab stp" style="width:${width}px;border-spacing:${g.sp}px;--gp:${g.gp}px"><colgroup>${cols.map(x=>`<col style="width:${x}px">`).join('')}</colgroup>${rows}</table>`};

/* ---------- controles ---------- */
const reset1=(k,kd)=>ownKey(k,kd)?`<button type=button class=rs data-s=unset data-k=${k}${kd?` data-kd=${kd}`:''} title="Volver a heredar" aria-label="Volver a heredar">${I.reset}</button>`:'';
const slider=(k,label,val,min,max,unit,attr='data-r',step=1,extra)=>`<div class=ctl><span class=cl>${label}</span><b data-out=${k}>${extra??val+unit}</b>${attr==='data-r'?reset1(k):U.d.table[k]!=null?`<button type=button class=rs data-s=untable data-k=${k} title="Automático" aria-label="Automático">${I.reset}</button>`:''}<input type=range ${attr}=${k} data-u="${unit}" min=${min} max=${max} step=${step} value=${val} style="--p:${pctOf(val,min,max)}%" aria-label="${label}"></div>`;
const select=(name,label,opts,val,k)=>{U.opts[name]=opts;return`<div class="ctl row2"><span class=cl>${label}</span>${k?reset1(k):''}${ddButton(name,opts,val)}</div>`};
const toggle=(k,label,val)=>`<div class="ctl row2"><span class=cl>${label}</span>${reset1(k)}<button type=button role=switch aria-checked=${!!val} aria-label="${label}" class="tg${val?' on':''}" data-s=tg data-k=${k}><i></i></button></div>`;
const seg=(act,opts,val)=>`<div class=seg>${opts.map(([v,l])=>`<button type=button data-s=${act} data-v=${v} class="${String(v)===String(val)?'on':''}">${l}</button>`).join('')}</div>`;
const colorBtn=(k,label,shown,text,kd)=>`<div class="ctl row2"><span class=cl>${label}</span>${reset1(k,kd)}<button type=button class=cbtn data-s=pick data-k=${k}${kd?` data-kd=${kd}`:''}><i style="background:${shown||'conic-gradient(#E53935,#FACC15,#45D779,#38BDF8,#A78BFA,#E53935)'}"></i>${text}</button></div>`;
const FOPTS=FONTS.map(([v,l,c])=>[v,l,c]);
const FILLS=[['solid','Color completo'],['outline','Oscuro con contorno'],['neutral','Oscuro neutro'],['cats','Solo categorías'],['catline','Categorías subrayadas']];
const fillSeg=(opts,val)=>`<div class="seg fill">${opts.map(([v,l],i)=>`<button type=button data-s=fill data-v=${v} class="${v===val?'on':''}" aria-pressed=${v===val}>${l}</button>`).join('')}</div>`;

const sections=()=>{const{o,b,color,kind}=eff(),both=U.what==='both',isCat=U.what!=='hab',t=U.d.table,g=ST.geometry(U.d,U.widths);
 let mode=o.fill==='solid'?'solid':o.border==='none'?'neutral':'outline';
 if(both){const c=eff('cat').o,h=eff('hab').o,hn=h.fill!=='solid'&&h.border==='none'&&!h.neon&&!h.grad;
  if(c.fill==='solid'&&hn)mode='cats';else if(c.fill!=='solid'&&c.border==='underline'&&hn)mode='catline'}
 const hint=U.what==='hab'&&o.fill!=='solid'&&o.border==='none'&&!o.neon&&!o.grad?'<p class=hint>El color de los hábitos se ve al activar relleno, contorno, degradado o neón.</p>':'';
 const sample=color||'#45D779';
 /* 1 · diseño general */
 const design=(isCat?`<div class=lbl>Estilo de cabecera ${reset1('layout')}</div>${seg('layout',[['col','Columna lateral'],['bar','Barra horizontal']],o.layout)}`:'')+
  `<div class=lbl>Relleno ${reset1('fill')}</div>${fillSeg(both?FILLS:FILLS.slice(0,3),mode)}`+
  select('sel.align','Alineación',[...(isCat?[['auto','Automática']]:[]),['left','Izquierda'],['center','Centro'],['right','Derecha']],o.align,'align')+
  slider('opacity','Opacidad del relleno',o.opacity,0,100,' %');
 /* 2 · bordes y geometría */
 const tiles=`<div class=tiles>${BORDERS.map(([v,l])=>{const k=ST.skin({...DEF.hab,color:sample,border:v,bw:o.bw,radius:o.radius,size:11},'Aa');return`<button type=button data-s=border data-v=${v} class="${o.border===v?'on':''}" aria-pressed=${o.border===v}><span class=tile style="${k.td}">${k.html}</span>${l}</button>`}).join('')}</div>`;
 const borders=`<div class=lbl>Estilo de contorno ${reset1('border')}</div>${tiles}`+slider('bw','Grosor del contorno',o.bw,1,5,' px')+slider('radius','Redondez de las esquinas',o.radius,0,12,' px')+seg('radius',[[0,'Rectas'],[5,'Suaves'],[12,'Curvas']],o.radius);
 /* 3 · dimensiones y separaciones */
 const catColumn=U.what==='cat'&&o.layout==='col';
 const dims=(catColumn?'<p class=hint>En columna lateral, la altura de la cabecera es la suma de las filas de sus hábitos.</p>':slider('height',U.what==='cat'?'Altura de la cabecera':'Altura de fila',o.height??22,18,48,' px','data-r',1,o.height==null?'Actual':null))+
  slider('mx','Margen horizontal',o.mx,0,12,' px')+slider('my','Margen vertical',o.my,0,5,' px')+slider('pad','Sangría del texto',o.pad,0,20,' px')+
  (isCat?slider('gap','Separación sobre la categoría',clean(scopeLayers()[0].get(false)).gap??eff().o.gap,0,20,' px'):'')+
  `<div class="lbl tb">Tabla completa (común a todos)</div>`+
  slider('catW','Ancho columna de categoría',t.catW??Math.round(g.w[0]),60,300,' px','data-t',1,t.catW==null?'Actual':null)+
  slider('habW','Ancho columna de hábitos',t.habW??Math.round(g.w[1]),100,420,' px','data-t',1,t.habW==null?'Actual':null)+
  slider('dayW','Ancho columnas de días',t.dayW??Math.round(g.w[2]),40,175,' px','data-t',1,t.dayW==null?'Actual':null)+
  slider('spacing','Separación entre celdas',t.spacing??1,0,4,' px','data-t')+'<p class=hint>La franja anterior al lunes se mantiene siempre en 5 px.</p>';
 /* 4 · efectos visuales */
 const fx=toggle('neon','Neón suave',o.neon)+'<div class=hr></div>'+
  toggle('grad','Degradado',o.grad)+(o.grad?select('sel.gradDir','Dirección',[['h','Horizontal'],['v','Vertical'],['d','Diagonal']],o.gradDir,'gradDir'):'')+'<div class=hr></div>'+
  slider('hover','Intensidad del hover',o.hover,0,40,' %');
 /* 5 · color y tipografía (también disponibles en la edición rápida) */
 const look=colorBtn('color',U.what==='cat'?'Color de fondo':U.what==='hab'?'Color de fondo del hábito':'Color de fondo',color,color||(U.what==='hab'?'De su categoría':'Por categoría'))+
  (both?(()=>{const c=eff('cat').o.textColor,h=eff('hab').o.textColor;return colorBtn('textColor','Color del texto de categorías',c,c||'Automático','cat')+colorBtn('textColor','Color del texto de hábitos',h,h||'Automático','hab')})():colorBtn('textColor','Color del texto',o.textColor,o.textColor||'Automático'))+
  colorBtn('borderColor','Color del contorno',o.borderColor||color,o.borderColor||'Automático')+
  colorBtn('color2','Color final del degradado',o.color2,o.color2||'Automático')+hint+
  '<div class=hr></div>'+select('sel.font','Tipografía',FOPTS,o.font||'','font')+slider('size','Tamaño',o.size,10,18,' px')+select('sel.weight','Grosor de la letra',WEIGHTS,o.weight,'weight');
 return[['design','Diseño general',design],['borders','Bordes y geometría',borders],['dims','Dimensiones y separaciones',dims],['fx','Efectos visuales',fx],['look','Color y tipografía',look]]};

const panel=()=>{U.opts={};const B=blocks();
 const scopes=U.what==='cat'?[['all','Todas las categorías'],['one','Una categoría']]:U.what==='hab'?[['all','Todos los hábitos'],['incat','Todos los hábitos de una categoría'],['one','Un hábito']]:[['all','Todo el Habit Tracker'],['onecat','Una categoría con sus hábitos']];
 const needCat=['incat','onecat'].includes(U.scope)||(U.what==='cat'&&U.scope==='one'),needHab=U.what==='hab'&&U.scope==='one';
 const over=!(U.scope==='one');
 const top=(name,label,opts,val)=>{U.opts[name]=opts;return`<div class=tp><span class=cap>${label}</span>${ddButton(name,opts,val)}</div>`};
 const habOpts=B.filter(b=>habitsOf(b.id).length).flatMap(b=>[['__g',bname(b)],...habitsOf(b.id).map(h=>[h.id,h.name])]);
 const both=U.what==='both';
 return`<section class="card2 scopebox"><div class=cap>Aplicar a</div>${top('top.what','Personalizar',[['both','Categorías y hábitos'],['cat','Categorías'],['hab','Hábitos']],U.what)}${top('top.scope','Ámbito de aplicación',scopes,U.scope)}${needCat?top('top.catId','Categoría',B.map(b=>[b.id,bname(b)]),U.catId):''}${needHab?top('top.habId','Hábito',habOpts,U.habId):''}${both?'<p class=hint>Se aplica a categorías y hábitos. Los controles muestran el valor de las categorías.</p>':''}</section>
 ${sections().map(([k,l,h])=>{const on=U.open.has(k);return`<section class="card2 acc2${on?' open':''}"><button type=button class=ah data-s=acc data-k=${k} aria-expanded=${on}><span class=ti>${SI[k]}${l}</span>${I.chev}</button>${on?`<div class=ab>${h}</div>`:''}</section>`}).join('')}
 ${over?'<button type=button class=over data-s=over>Sobrescribir personalizaciones individuales…</button>':''}`};

const drawPreview=()=>{const pv=U.el.querySelector('.pv');pv.innerHTML=preview();pv.setAttribute('style',ST.surface(U.d).vars)};
const drawFoot=()=>{const cat=['incat','onecat'].includes(U.scope)||(U.what==='cat'&&U.scope==='one');
 U.el.querySelector('footer').innerHTML=`<span class=rm><button type=button class=link data-s=menu aria-expanded=${!!U.menu}>${I.reset} Restaurar apariencia ${I.chev}</button>${U.menu?`<span class=menu><button type=button data-s=restore data-v=scope>Ámbito seleccionado (volver a heredar)</button>${cat?'<button type=button data-s=restore data-v=cat>Categoría completa</button>':''}<button type=button data-s=restore data-v=all>Todo el Habit Tracker</button></span>`:''}</span>
 <span class=ibs><button type=button class=ib data-s=undo ${U.past.length?'':'disabled'} title="Deshacer (Ctrl+Z)" aria-label="Deshacer">${I.undo}</button><button type=button class=ib data-s=redo ${U.fut.length?'':'disabled'} title="Rehacer (Ctrl+Y)" aria-label="Rehacer">${I.redo}</button></span><span class=g></span><button type=button data-s=cancel>Cancelar</button><button type=button class=pri data-s=save>Guardar cambios</button>`};
const draw=()=>{const side=U.el.querySelector('.side'),y=side.scrollTop;side.innerHTML=panel();side.scrollTop=y;drawPreview();drawFoot()};

/* ---------- selector de color de la edición avanzada ---------- */
const openPick=(btn,k,kd)=>{const label=btn.parentElement.querySelector('.cl').textContent;
 const cur=()=>{const{o,color}=eff(kd);return k==='color'?(color||null):(o[k]||null)};
 const shown=()=>{const{o,color}=eff(kd),p=paint({...o,color:color||'#94A3B8'});return k==='color'?(color||'#94A3B8'):o[k]||(k==='textColor'?p.fg:k==='color2'?mix(color||'#94A3B8','#000000',.45):color||'#94A3B8')};
 colorPop({anchor:btn,host:U.el,label,placeholder:'Por categoría',
  get:()=>k==='color'?cur():shown(),
  set:c=>{setKey(k,c,kd)},
  onDone:()=>{const y=U.el.querySelector('.side').scrollTop;U.el.querySelector('.side').innerHTML=panel();U.el.querySelector('.side').scrollTop=y;drawPreview();drawFoot()},
  sample:()=>{const{o,color,kind}=eff(kd),p=paint({...o,color:color||'#94A3B8'});return{bg:p.bg,fg:p.fg,text:kind==='cat'?'VISTA PREVIA DE CATEGORÍA':'Vista previa de hábito'}}})};

/* ---------- apertura, guardado y cierre ---------- */
const closeAdv=()=>{if(!U)return;const el=U.el,done=U.done;closePop();closeDD();U=null;el.close();el.remove();done?.()};
const tryClose=()=>{if(!dirty()||confirm('Hay cambios sin guardar. ¿Descartarlos?'))closeAdv()};
const saveAdv=()=>{const cfg=prune(clone(U.d)),H0=D().settings.hab;if(H0?.rows)U.dropRows.forEach(id=>delete H0.rows[id]);ST.commit(cfg);S.save();closeAdv()};
ST.isOpen=()=>!!U;

const ddPickAdv=(n,v)=>{const[g,k]=n.split('.');
 if(g==='top'){closePop();U[k]=v;if(k==='what')U.scope='all';if(k==='scope'||k==='what')U.menu=false;
  draw();const el=U.el,sel=U.what==='hab'&&U.scope==='one'?`[data-ph="${CSS.escape(U.habId)}"]`:U.scope!=='all'?`[data-pb="${CSS.escape(U.catId)}"]`:null;
  if(sel)el.querySelector('.pv '+sel)?.scrollIntoView({block:'nearest'});return}
 batch(()=>setKey(k,v===''?undefined:k==='weight'?+v:v));draw()};

ST.open=({widths,done})=>{if(U||Q)return;S.ensureStudio();
 const B=blocks().filter(b=>habitsOf(b.id).length);if(!B.length)return alert('Añade al menos un hábito antes de personalizar.');
 const el=document.createElement('dialog');el.className='stu';
 el.innerHTML=`<header><h2>${I.sliders('#dc2626')}Edición avanzada</h2><button type=button data-s=x aria-label="Cerrar">${I.x}</button></header>
 <div class=body><div class=side></div><div class=main><div class=cap>Vista previa en directo</div><div class=pv></div></div></div><footer></footer>`;
 const d=clone(D().studio);
 U={el,d,orig:JSON.stringify(prune(clone(d))),what:'both',scope:'all',catId:B[0].id,habId:habitsOf(B[0].id)[0].id,open:new Set(['borders']),widths,done,dropRows:new Set(),past:[],fut:[],opts:{}};
 document.body.append(el);draw();el.showModal();
 el.addEventListener('cancel',e=>{e.preventDefault();if(DDM)closeDD();else if(POP)closePop();else tryClose()});
 el.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(DDM)closeDD();else if(POP)closePop();else if(U.menu){U.menu=false;drawFoot()}else tryClose();return}
  if((e.ctrlKey||e.metaKey)&&!['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)){const k=e.key.toLowerCase();if(k==='z'&&!e.shiftKey){e.preventDefault();uGo('past','fut')}else if(k==='y'||(k==='z'&&e.shiftKey)){e.preventDefault();uGo('fut','past')}}});
 el.addEventListener('close',()=>{if(U&&U.el===el)closeAdv()});
 el.addEventListener('pointerdown',e=>{if(POP&&!e.target.closest('.cpop,.cbtn'))closePop();if(DDM&&!e.target.closest('.ddm,.ddb'))closeDD();if(U.menu&&!e.target.closest('.rm')){U.menu=false;drawFoot()}});
 el.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;const{s,v,k,kd}=b.dataset;
  if(s==='dd'){const wasOpen=DDM&&DDM.btn===b;closePop();closeDD();if(wasOpen)return;const n=b.dataset.n,o=U.opts[n]||[];
   const cur=n.startsWith('top.')?U[n.slice(4)]:n==='sel.font'?(eff().o.font||''):n==='sel.weight'?eff().o.weight:eff().o[n.slice(4)];
   if(n==='sel.font')return openFontDD(b,cur,U.el,v2=>ddPickAdv(n,v2));
   return openDD(b,o,cur,U.el,v2=>ddPickAdv(n,v2))}
  closeDD();
  if(s==='x')return tryClose();if(s==='cancel')return closeAdv();if(s==='save')return saveAdv();
  if(s==='undo'){closePop();return uGo('past','fut')}if(s==='redo'){closePop();return uGo('fut','past')}
  if(s==='menu'){U.menu=!U.menu;return drawFoot()}if(s==='restore'){closePop();return restore(v)}if(s==='over'){closePop();return overwrite()}
  if(s==='pick'){const kk=k+(kd||''),wasOpen=POP&&POP.dataset.k===kk;if(wasOpen)return closePop();openPick(b,k,kd);POP.dataset.k=kk;return}
  closePop();
  if(s==='acc'){U.open.has(k)?U.open.delete(k):U.open.add(k)}
  else if(s==='unset')batch(()=>setKey(k,undefined,kd));
  else if(s==='untable'){snap();U.lk=null;delete U.d.table[k]}
  else if(s==='layout')batch(()=>setKey('layout',v));
  else if(s==='radius')batch(()=>setKey('radius',+v));
  else if(s==='border')batch(()=>setKey('border',v));
  else if(s==='tg')batch(()=>setKey(k,!eff().o[k]));
  else if(s==='fill')batch(()=>{
   if(v==='cats'){setKey('fill','solid','cat');setKey('border','none','cat');setKey('fill','dark','hab');setKey('border','none','hab')}
   else if(v==='catline'){setKey('fill','dark','cat');setKey('border','underline','cat');setKey('fill','dark','hab');setKey('border','none','hab')}
   else{const cur=eff().o.border;setKey('fill',v==='solid'?'solid':'dark');setKey('border',v==='outline'?(cur==='none'?'solid':cur):'none')}});
  draw()});
 /* deslizadores: vista previa mientras se arrastra; el panel se redibuja al soltar */
 el.addEventListener('input',e=>{const t=e.target,k=t.dataset.r||t.dataset.t;if(!k||t.type!=='range')return;
  t.style.setProperty('--p',pctOf(+t.value,+t.min,+t.max)+'%');
  if(t.dataset.r)setKey(k,+t.value);else{snap('t:'+k);U.d.table[k]=+t.value}
  el.querySelector(`[data-out=${k}]`).textContent=t.value+t.dataset.u;drawPreview();drawFoot()});
 el.addEventListener('change',e=>{const t=e.target;if(t.type==='range')draw()})};

/* ============ edición visual rápida (pintura directa sobre la tabla real) ============
   Solo escribe en un borrador de apariencia (Q.d). Nunca toca estados, registros, metas, prioridades ni nombres.
   Los cambios se ven al instante; no se guardan hasta pulsar «Guardar». */
const QPROPS=[['color','Color de fondo'],['textColor','Color de texto'],['font','Tipografía'],['weight','Grosor'],['style','Estilo']];
const STY=[['underline','Subrayado','text-decoration:underline'],['italic','Cursiva','font-style:italic'],['strike','Tachado','text-decoration:line-through']],STYK=STY.map(s=>s[0]);
const qDirty=()=>cfgKey(Q.d,true)!==Q.orig;
const qJSON=()=>JSON.stringify(Q.d);
ST.qeStart=({done,toast})=>{if(Q||U)return;S.ensureStudio();if(toast)toastFn=toast;
 Q={d:snapshot(),past:[],fut:[],prop:'color',target:'all',vals:{color:'#FACC15',textColor:'#FFFFFF',font:'mono',weight:800,style:['underline']},stroke:null,done};Q.orig=cfgKey(Q.d,true);done?.()};
const qeSave=()=>{if(!Q)return;const cfg=prune(clone(Q.d)),d=Q.done;Q=null;closePop();const ch=ST.commit(cfg);d?.();toastFn(ch?'Apariencia guardada':'Sin cambios que guardar')};
const qeCancel=force=>{if(!Q)return;if(!force&&qDirty()&&!confirm('Hay cambios sin guardar. ¿Descartarlos?'))return;const d=Q.done;Q=null;closePop();d?.()};
const qeGo=(from,to)=>{if(!Q[from].length)return;Q[to].push(qJSON());Q.d=JSON.parse(Q[from].pop());Q.done?.()};
ST.qeBar=()=>{if(!Q)return'';const p=Q.prop,v=Q.vals[p],dirtyNow=qDirty();
 const inh=`<button type=button class="qchip${v==='inherit'?' sel':''}" data-q=val data-v=inherit title="Quitar la personalización de este ajuste (vuelve al valor por defecto)">${I.eraser}Por defecto</button>`;
 let vals;
 if(p==='color'||p==='textColor'){const odd=v&&v!=='inherit'&&!QSW.includes(v)?`<button type=button class="qs sel" data-q=val data-v="${v}" style="background:${v}" title="${v}" aria-label="${v}"></button>`:'';
  vals=QSW.map(c=>`<button type=button class="qs${v===c?' sel':''}" data-q=val data-v="${c}" style="background:${c}" title="${c}" aria-label="${c}" aria-pressed=${v===c}></button>`).join('')+odd+`<button type=button class="qs more" data-q=more title="Más colores, HEX y selector libre" aria-label="Más colores">${I.plus}</button>`+inh}
 else if(p==='font'){const ex=v&&v!=='inherit'&&!ST.FONT_QUICK.includes(v)?FONTS.find(f=>f[0]===v):null;
  vals=FQ.map(([k,l,c])=>`<button type=button class="qchip${v===k?' sel':''}" data-q=val data-v=${k} style="font-family:${c}">${l}</button>`).join('')+
   `<button type=button class="qchip qfont${ex?' sel':''}" data-q=fontdd aria-haspopup=dialog aria-expanded=false title="Catálogo completo de tipografías con buscador"${ex?` style="font-family:${ex[2]}"`:''}>${ex?esc(ex[1]):'Más tipografías'}${I.chev}</button>`+inh}
 else if(p==='style'){const on=Array.isArray(v)?v:[];
  vals=STY.map(([k,l,css])=>`<button type=button class="qchip${on.includes(k)?' sel':''}" data-q=sty data-v=${k} aria-pressed=${on.includes(k)} style="${css}">${l}</button>`).join('')+inh}
 else vals=WEIGHTS.map(([k,l])=>`<button type=button class="qchip${+v===k?' sel':''}" data-q=val data-v=${k} style="font-weight:${k}">${l}</button>`).join('')+inh;
 const help={color:'Selecciona un color y pulsa o arrastra sobre las categorías o hábitos. Pintar de nuevo el mismo color lo quita.',textColor:'Selecciona un color de texto y pulsa o arrastra sobre las categorías o hábitos.',font:'Elige una tipografía y aplícala pulsando o arrastrando sobre las casillas.',weight:'Elige un grosor de letra y aplícalo pulsando o arrastrando sobre las casillas.',style:'Elige uno o varios estilos (se combinan entre sí y con el resto de propiedades) y aplícalos pulsando o arrastrando sobre las casillas. Aplicar de nuevo los mismos estilos los quita.'}[p];
 return`<div class=qbar role=region aria-label="Edición visual rápida">
 <div class=qh><span class=qt0>${I.brush('#a78bfa')}<b>Edición visual rápida</b></span><span class=qst>${dirtyNow?'Cambios sin guardar':'Sin cambios'}</span><span class=g></span>
  <button type=button class=ib data-q=undo ${Q.past.length?'':'disabled'} title="Deshacer (Ctrl+Z)" aria-label="Deshacer">${I.undo}</button><button type=button class=ib data-q=redo ${Q.fut.length?'':'disabled'} title="Rehacer (Ctrl+Y)" aria-label="Rehacer">${I.redo}</button>
  <button type=button data-q=cancel>Cancelar</button><button type=button class=pri data-q=save>Guardar</button></div>
 <div class=qrow><div class=qtabs role=tablist>${QPROPS.map(([k,l])=>`<button type=button role=tab aria-selected=${p===k} class="qtab${p===k?' on':''}" data-q=prop data-v=${k}>${l}</button>`).join('')}</div>
  <div class=qseg role=group aria-label="Aplicar a"><span class=cap>Aplicar a</span>${[['all','Todo'],['cat','Categorías'],['hab','Hábitos']].map(([k,l])=>`<button type=button class="${Q.target===k?'on':''}" data-q=target data-v=${k}>${l}</button>`).join('')}</div></div>
 <div class=qvals>${vals}</div><p class=qhint>${help}</p></div>`};
const qMore=btn=>{const p=Q.prop,label=QPROPS.find(x=>x[0]===p)[1];
 colorPop({anchor:btn,host:document.body,label,placeholder:'Sin color',get:()=>{const v=Q.vals[p];return v&&v!=='inherit'?v:null},set:c=>{Q.vals[p]=c||'inherit'},onDone:()=>Q.done?.(),
  sample:()=>{const c=Q.vals[p],ok=c&&c!=='inherit';return{bg:p==='color'&&ok?c:'#1C232E',fg:p==='textColor'&&ok?c:p==='color'&&ok?ink(c):'#FFFFFF',text:p==='color'?'Color de fondo':'Color de texto'}}})};
/* qué casilla hay bajo el puntero */
const qcell=el=>{const td=el&&el.closest&&el.closest('.hab.qedit td.catl,.hab.qedit td.hn');if(!td)return null;const tr=td.parentElement;
 if(td.classList.contains('catl'))return tr.dataset.b?{kind:'cat',id:tr.dataset.b}:null;return tr.dataset.hid?{kind:'hab',id:tr.dataset.hid}:null};
const ownOf=c=>{const o=c.kind==='cat'?Q.d.cats[c.id]?.cat:Q.d.habits[c.id];return o?o[Q.prop]:undefined};
const setProp=(c,val)=>{const L=Q.d,p=Q.prop;let o;
 if(c.kind==='cat'){const x=L.cats[c.id]=L.cats[c.id]||{};o=x.cat=x.cat||{}}else o=L.habits[c.id]=L.habits[c.id]||{};
 if(val===undefined){delete o[p];if(p==='color')delete o.fill;return}
 o[p]=val;
 /* para ver el color de fondo la casilla debe tener relleno: solo es un ajuste visual */
 if(p==='color'){const h=c.kind==='hab'?D().habits.find(x=>x.id===c.id):null,b=blocks().find(x=>x.id===(c.kind==='cat'?c.id:h?.box));
  if(b){const f=c.kind==='cat'?catStyle(L,b).fill:habStyle(L,h,b).fill;if(f!=='solid')o.fill='solid'}}};
/* estilos de texto (subrayado, cursiva, tachado): se combinan; el primer gesto decide si el trazo pinta o quita */
const setSty=(c,st)=>{const val=Q.vals.style,keys=val==='inherit'?STYK:(Array.isArray(val)?val:[]);if(!keys.length)return;
 const get=()=>c.kind==='cat'?Q.d.cats[c.id]?.cat:Q.d.habits[c.id],o0=get();
 if(st.mode===null)st.mode=(val==='inherit'||keys.every(k=>o0&&o0[k]))?'erase':'paint';
 if(st.mode==='erase'){if(o0)for(const k of keys)delete o0[k];return}
 let o;if(c.kind==='cat'){const x=Q.d.cats[c.id]=Q.d.cats[c.id]||{};o=x.cat=x.cat||{}}else o=Q.d.habits[c.id]=Q.d.habits[c.id]||{};for(const k of keys)o[k]=true};
const qpaint=c=>{const st=Q.stroke;if(!st||(Q.target==='cat'&&c.kind!=='cat')||(Q.target==='hab'&&c.kind!=='hab'))return;
 const k=c.kind+c.id;if(st.seen.has(k))return;st.seen.add(k);
 const val=Q.vals[Q.prop],cur=Q.prop==='style'?undefined:ownOf(c),before=qJSON();
 if(Q.prop==='style')setSty(c,st);
 else{if(st.mode===null)st.mode=(val==='inherit'||(cur!==undefined&&String(cur).toUpperCase()===String(val).toUpperCase()))?'erase':'paint';
  setProp(c,st.mode==='erase'?undefined:Q.prop==='weight'?+val:val)}
 if(qJSON()===before)return;
 if(!st.snapped){Q.past.push(before);if(Q.past.length>80)Q.past.shift();Q.fut=[];st.snapped=true}
 Q.done?.()};
document.addEventListener('pointerdown',e=>{if(!Q||e.button!==0)return;const c=qcell(e.target);if(!c)return;e.preventDefault();e.target.releasePointerCapture?.(e.pointerId);Q.stroke={seen:new Set(),mode:null,snapped:false};qpaint(c)},true);
document.addEventListener('pointermove',e=>{if(!Q?.stroke)return;const c=qcell(document.elementFromPoint(e.clientX,e.clientY));if(c)qpaint(c)});
const qEnd=()=>{if(Q)Q.stroke=null};
document.addEventListener('pointerup',qEnd);document.addEventListener('pointercancel',qEnd);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.qbar [data-q]');if(!b||!Q)return;e.preventDefault();const a=b.dataset.q,v=b.dataset.v;
 if(a==='more')return POP&&POP.dataset.q?closePop():(qMore(b),POP.dataset.q=1);
 closePop();
 if(a==='fontdd'){const was=DDM&&DDM.btn===b;closeDD();if(was)return;return openFontDD(b,Q.vals.font==='inherit'?'':Q.vals.font,document.body,k=>{Q.vals.font=k||'inherit';Q.done?.()})}
 if(a==='sty'){const cur=Array.isArray(Q.vals.style)?[...Q.vals.style]:[],i=cur.indexOf(v);if(i<0)cur.push(v);else cur.splice(i,1);Q.vals.style=cur;return Q.done?.()}
 closeDD();
 if(a==='save')return qeSave();if(a==='cancel')return qeCancel();
 if(a==='undo')return qeGo('past','fut');if(a==='redo')return qeGo('fut','past');
 if(a==='prop')Q.prop=v;else if(a==='target')Q.target=v;else if(a==='val')Q.vals[Q.prop]=v;
 Q.done?.()});
document.addEventListener('pointerdown',e=>{if(POP&&!POP.closest('dialog')&&!e.target.closest('.cpop,.qs.more'))closePop()},true);
document.addEventListener('keydown',e=>{if(!Q||document.querySelector('dialog[open]')||['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName))return;
 if(e.key==='Escape'){e.preventDefault();if(POP)closePop();else qeCancel();return}
 if(e.ctrlKey||e.metaKey){const k=e.key.toLowerCase();if(k==='z'&&!e.shiftKey){e.preventDefault();qeGo('past','fut')}else if(k==='y'||(k==='z'&&e.shiftKey)){e.preventDefault();qeGo('fut','past')}}});

/* ============ menú de AXIS Studio y gestión de temas ============ */
let M=null;
const closeMenu=()=>{if(!M)return;const el=M.el;closeDD();M=null;el.close();el.remove()};
/* miniatura fiel: tres categorías reales del usuario pintadas con la configuración y la superficie del tema (mismo motor que la tabla) */
const thumb=cfg=>ST.withSurface(cfg,()=>thumb0(cfg));
const thumb0=cfg=>{const base={...snapshot().base,...(cfg.base||{})},c2={...cfg,base},sf=SURF,st=D().statuses.find(x=>x.id==='x')||D().statuses[0];
 let bl=blocks().filter(b=>habitsOf(b.id).length).slice(0,3);if(!bl.length)bl=[{id:'t0',color:'#45D779'},{id:'t1',color:'#38BDF8'},{id:'t2',color:'#A78BFA'}];
 const cell=c=>`<span class="tcell" style="background:${c}"></span>`;
 const rows=bl.map(b=>{const k=ST.skin({...catStyle(c2,b),size:9,height:null},'Aa',{}),h=ST.skin({...habStyle(c2,{id:'-'},b),size:9},'Hábito',{}),col=catStyle(c2,b).color;
  return`<span class=tile style="${k.td}">${k.html}</span><span class=tile style="${h.td}">${h.html}</span>${cell(st?st.color:col)}${cell(sf.cell2)}${cell(sf.cell2)}`}).join('');
 return`<span class=thumb style="background:${sf.out||sf.grid}"><span class=tgrid style="background:${sf.grid}">${rows}</span></span>`};
const hiNow=()=>D().settings.hi==='drop'?'drop':'quick';
const interHtml=()=>`<section class=tapp><div class=cap>Modo de interacción del tracker</div><div class=seg role=group aria-label="Modo de interacción">${[['quick','Marcado rápido'],['drop','Desplegable']].map(([v,l])=>`<button type=button data-m=ihi data-v=${v} aria-pressed=${hiNow()===v} class="${hiNow()===v?'on':''}">${l}</button>`).join('')}</div>
 <p class=hint><b>Marcado rápido:</b> elige un estado, la goma o el cursor neutro y marca pulsando o arrastrando. <b>Desplegable:</b> al pulsar una casilla se abre un menú con todos los estados. Ambos modos usan los mismos estados y datos; la preferencia se guarda y coincide con el selector de la barra del tracker.</p></section>`;
const homeHtml=()=>{const act=activeTheme();
 return`<button type=button class=mcard data-m=quick><span class=mh><span class=mt>${I.brush('#a78bfa')}<b>Edición visual rápida</b></span>${I.right}</span>
  <span class=md>Personaliza directamente sobre la tabla.</span>
  <span class=dots>${['#94A3B8','#FACC15','#45D779','#E53935','#38BDF8','#A78BFA','#D4C3A3'].map(c=>`<i style="background:${c}"></i>`).join('')}</span>
  <span class=leg>Color de fondo · Color de texto · Tipografía</span></button>
 <button type=button class=mcard data-m=adv><span class=mh><span class=mt>${I.sliders('#e8edf3')}<b>Edición avanzada</b></span>${I.right}</span>
  <span class=md>Configura el diseño y la estructura visual.</span>
  <span class=leg>Dimensiones · Separaciones · Bordes · Efectos</span></button>
 <button type=button class=mcard data-m=look><span class=mh><span class=mt>${I.sun}<b>Apariencia</b></span>${I.right}</span>
  <span class=md>Fondos · Modo claro y oscuro · Superficies</span></button>
 <button type=button class=mcard data-m=themes><span class=mh><span class=mt>${I.palette}<b>Temas</b></span>${I.right}</span>
  <span class=md>Classic · Midnight · Paper · Pastel · Crimson · Nordic…</span></button>
 <button type=button class=mcard data-m=inter><span class=mh><span class=mt>${I.cur}<b>Modo de interacción del tracker</b></span>${I.right}</span>
  <span class=md>Marcado rápido · Desplegable</span></button>
 <div class=mfoot><span class=g></span><span class=ibs><button type=button class=ib data-m=undo ${ST.canUndo()?'':'disabled'} title="Deshacer el último cambio estético" aria-label="Deshacer">${I.undo}</button><button type=button class=ib data-m=redo ${ST.canRedo()?'':'disabled'} title="Rehacer" aria-label="Rehacer">${I.redo}</button></span></div>`};
const themeRow=t=>{const act=activeTheme(),on=act&&act.id===t.id,ren=M.rename===t.id;
 return`<div class="trow${on?' on':''}">${thumb(t.cfg)}<span class=tn>${ren?`<form data-mf=rename data-id="${t.id}" class=nameRow><input maxlength=40 value="${esc(t.name)}" aria-label="Nuevo nombre" autocomplete=off><button class=pri>OK</button><button type=button data-m=norename>${I.x}</button></form>`:`<b>${esc(t.name)}</b>${on?'<em>Activo</em>':''}<small>${t.pre?esc(t.desc):'Tema personalizado'}</small>`}</span>
  <span class=tact><button type=button data-m=prev data-id="${t.id}">Vista previa</button>${on?'':`<button type=button data-m=apply data-id="${t.id}">Aplicar</button>`}${t.pre?'':`<button type=button class=ib data-m=rename data-id="${t.id}" title="Renombrar" aria-label="Renombrar">✎</button>`}<button type=button class=ib data-m=dup data-id="${t.id}" title="Duplicar" aria-label="Duplicar">⧉</button><button type=button class=ib data-m=exp data-id="${t.id}" title="Exportar" aria-label="Exportar">⭳</button>${t.pre?'':`<button type=button class="ib danger" data-m=del data-id="${t.id}" title="Eliminar" aria-label="Eliminar">🗑</button>`}</span></div>`};
const apHtml=()=>{const l=ST.apList();if(!l.length)return'<p class=hint>Aún no tienes apariencias propias. Ajusta los tres colores y pulsa «Guardar como apariencia».</p>';
 return l.map(a=>{const on=ST.apActive(a),ren=M.arename===a.id,sw=c=>`<i class=asw style="background:${c||'transparent'}"></i>`;
  return`<div class="trow arow${on?' on':''}"><span class=asws title="Fondo exterior · cuadrícula · casillas">${sw(a.out||SBASE[a.mode].out)}${sw(a.grid)}${sw(a.cell)}</span><span class=tn>${ren?`<form data-mf=aprename data-id="${a.id}" class=nameRow><input maxlength=40 value="${esc(a.name)}" aria-label="Nuevo nombre" autocomplete=off><button class=pri>OK</button><button type=button data-m=apnoren>${I.x}</button></form>`:`<b>${esc(a.name)}</b>${on?'<em>Activa</em>':''}`}</span>
  <span class=tact><button type=button data-m=apapply data-id="${a.id}">Aplicar</button><button type=button class=ib data-m=apupd data-id="${a.id}" title="Actualizar con los colores actuales" aria-label="Actualizar colores">${I.reset}</button><button type=button class=ib data-m=aprename data-id="${a.id}" title="Renombrar" aria-label="Renombrar">✎</button><button type=button class="ib danger" data-m=apdel data-id="${a.id}" title="Eliminar" aria-label="Eliminar">🗑</button></span></div>`}).join('')};
const surfHtml=()=>{const sf=ST.surface(snapshot()),m=sf.mode,raw=(ST.getSurface().sets||{})[m]||{},has=Object.keys(raw).length>0,row=(k,l,c)=>`<div class="ctl row2"><span class=cl>${l}</span><button type=button class=cbtn data-m=spick data-k=${k}><i style="background:${c||'conic-gradient(#E53935,#FACC15,#45D779,#38BDF8,#A78BFA,#E53935)'}"></i>${raw[k]||(c?c:'Predeterminado')}</button></div>`;
 return`<section class=tapp><div class=cap>Apariencia del Habit Tracker</div><div class="seg five" role=group aria-label="Apariencia">${ST.SURF_MODES.map(([v,l])=>`<button type=button data-m=surf data-v=${v} aria-pressed=${m===v} class="${m===v?'on':''}">${l}</button>`).join('')}</div>
 <div class=cap style="margin-top:12px">Colores de «${esc(ST.SURF_MODES.find(x=>x[0]===m)[1])}»</div>
 ${row('out','Fondo exterior del contenedor',sf.out)}${row('grid','Fondo de la cuadrícula y separaciones',sf.grid)}${row('cell','Fondo de casillas y hábitos',sf.cell)}
 <div class=row style="margin-top:10px"><button type=button data-m=srest ${has?'':'disabled'}>${I.reset} Restaurar valores originales de esta apariencia</button></div>
 ${M.anaming?`<form data-mf=apsave class=nameRow style="margin-top:10px"><input maxlength=40 placeholder="Nombre de la apariencia" aria-label="Nombre de la apariencia" autocomplete=off><button class=pri>Guardar</button><button type=button data-m=apno>${I.x}</button></form>`:`<button type=button class="pri apsave" data-m=apnew>${I.save} Guardar como apariencia</button>`}
 <div class=cap style="margin-top:14px">Mis apariencias</div>${apHtml()}
 <p class=hint>Cada apariencia conserva sus propios colores al cambiar entre ellas. Es independiente del modo claro/oscuro general de AXIS y se guarda con tus temas personalizados. Los colores de categorías, estados y prioridades no se modifican.</p></section>`};
const prevHtml=()=>{const t=allThemes().find(x=>x.id===M.prev.id),base=ST.themeCfg(M.prev.id),cfg={...base,surface:M.prev.surf?{...cleanSurf(base.surface),mode:M.prev.surf}:base.surface},sf=ST.surface(cfg);
 const inner=M.preview?ST.withSurface(cfg,()=>M.preview(cfg)):'';
 return`<section class=tpv><div class=cap>Apariencia de la vista previa</div><div class="seg five" role=group>${[['','Del tema'],...ST.SURF_MODES].map(([v,l])=>`<button type=button data-m=psurf data-v="${v}" class="${(M.prev.surf||'')===v?'on':''}">${l}</button>`).join('')}</div>
 <div class="pvbox"><div class="cin hxc${sf.out?' hxs':''}" style="${sf.vars}"><div class=hb><h2>Habit Tracker</h2></div>${inner}</div></div>
 <p class=hint>Vista previa no destructiva: no cambia tus datos ni tu apariencia hasta que pulses «Aplicar tema».</p></section>`};
const themesHtml=()=>{const act=activeTheme(),l=allThemes(),pend=M.pending&&l.find(t=>t.id===M.pending);
 return`<section class=tcur><div><span class=cap>Apariencia actual</span><b>${act?esc(act.name):'Personalizada'}</b><small>${act?'Coincide con un tema guardado.':'No está guardada como tema.'}</small></div>
  ${M.naming?`<form data-mf=save class=nameRow><input maxlength=40 placeholder="Nombre del tema" aria-label="Nombre del tema" autocomplete=off><button class=pri>Guardar</button><button type=button data-m=nonaming>${I.x}</button></form>`:`<button type=button class=pri data-m=naming>Guardar como tema</button>`}</section>
 ${pend?`<section class=tpend role=alert><b>Tu apariencia actual no está guardada como tema.</b><p>Al aplicar «${esc(pend.name)}» se sustituirá. Puedes guardarla antes, o deshacerlo después con ↶.</p><div class=row><button type=button class=pri data-m=saveapply>Guardar y aplicar</button><button type=button data-m=applynow>Aplicar sin guardar</button><button type=button data-m=nopending>Cancelar</button></div></section>`:''}
 ${M.note?`<p class=tnote role=alert>${esc(M.note)}</p>`:''}
 <div class=cap>Predefinidos</div>${l.filter(t=>t.pre).map(themeRow).join('')}
 <div class=cap>Mis temas</div>${l.filter(t=>!t.pre).map(themeRow).join('')||'<p class=hint>Aún no tienes temas propios. Guarda tu apariencia actual, duplica uno predefinido o importa un archivo.</p>'}
 <div class=tbar><button type=button data-m=imp>Importar tema…</button><button type=button data-m=expall ${TS().list.length?'':'disabled'}>Exportar mis temas</button><span class=g></span><button type=button class=danger data-m=orig>${I.reset} Restaurar apariencia original</button></div>
 <input type=file id=thimp accept=".json,application/json" hidden>`};
const mdraw=()=>{const pv=M.view==='preview',lk=M.view==='look',it=M.view==='inter',th=M.view==='themes'||pv||lk||it,y=M.el.querySelector('.mbody').scrollTop;
 M.el.querySelector('header').innerHTML=th?`<h2><button type=button class=ib data-m=${pv?'prevback':'back'} aria-label="Volver" title="Volver">${I.left}</button>${pv?'Vista previa · '+esc(ST.themeName(M.prev.id)):lk?'Apariencia':it?'Modo de interacción del tracker':'Temas'}</h2><span class=ibs><button type=button class=ib data-m=undo ${ST.canUndo()?'':'disabled'} title="Deshacer" aria-label="Deshacer">${I.undo}</button><button type=button class=ib data-m=redo ${ST.canRedo()?'':'disabled'} title="Rehacer" aria-label="Rehacer">${I.redo}</button><button type=button class=ib data-m=x aria-label="Cerrar" title="Cerrar">${I.x}</button></span>`
  :`<h2>${I.palette}AXIS STUDIO</h2><button type=button class=ib data-m=x aria-label="Cerrar" title="Cerrar">${I.x}</button>`;
 M.el.querySelector('.mbody').innerHTML=pv?prevHtml():it?interHtml():lk?surfHtml():th?themesHtml():homeHtml();M.el.querySelector('footer')?.remove();if(pv)M.el.insertAdjacentHTML('beforeend',`<footer class=pvfoot><span class=g></span><button type=button data-m=prevback>Cancelar</button><button type=button class=pri data-m=prevapply>Aplicar tema</button></footer>`);M.el.querySelector('.mbody').scrollTop=y;M.el.classList.toggle('wide',th&&!lk&&!it);M.el.classList.toggle('pw',pv)};
const refresh=()=>{M.done?.();mdraw()};
ST.menu=({widths,done,toast,preview})=>{if(M||U||Q)return;S.ensureStudio();if(toast)toastFn=toast;
 const el=document.createElement('dialog');el.className='stu stm';el.innerHTML='<header></header><div class=mbody></div>';
 M={el,widths,done,preview,view:'home',naming:false,rename:null,pending:null,note:'',prev:null,anaming:false,arename:null};document.body.append(el);mdraw();el.showModal();
 el.addEventListener('cancel',e=>{e.preventDefault();if(DDM)closeDD();else closeMenu()});
 el.addEventListener('close',()=>{if(M&&M.el===el)closeMenu()});
 el.addEventListener('mousedown',e=>{if(e.target===el)closeMenu()});
 el.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if((M.view==='themes'||M.view==='look'||M.view==='inter')&&!M.naming&&M.rename==null){M.view='home';mdraw()}else if(M.naming||M.rename!=null||M.pending){M.naming=false;M.rename=null;M.pending=null;mdraw()}else closeMenu()}});
 el.addEventListener('submit',e=>{e.preventDefault()});
 el.addEventListener('submit',e=>{const f=e.target.closest('[data-mf]');if(!f)return;const v=f.querySelector('input').value;
  if(f.dataset.mf==='save'){const t=ST.saveTheme(v);M.naming=false;M.note='';toastFn(`Tema «${t.name}» guardado`)}
  else if(f.dataset.mf==='rename'){ST.renameTheme(f.dataset.id,v);M.rename=null}
  else if(f.dataset.mf==='apsave'){const a=ST.apSave(v);M.anaming=false;toastFn(`Apariencia «${a.name}» guardada`)}
  else if(f.dataset.mf==='aprename'){ST.apRename(f.dataset.id,v);M.arename=null}
  mdraw()});
 el.addEventListener('change',e=>{const t=e.target;if(t.id!=='thimp'||!t.files[0])return;const r=new FileReader();
  r.onload=()=>{try{const n=ST.importThemes(r.result);M.note='';toastFn(`${n.length} tema${n.length>1?'s':''} importado${n.length>1?'s':''}`)}catch(x){M.note=x.message}mdraw()};r.readAsText(t.files[0])});
 el.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b||b.tagName==='FORM')return;const a=b.dataset.m,id=b.dataset.id;M.note='';
  const doApply=tid=>{const t=allThemes().find(x=>x.id===tid);ST.applyTheme(tid);M.pending=null;toastFn(`Tema «${t.name}» aplicado`);refresh()};
  if(a==='x')return closeMenu();
  if(a==='quick'){const d=M.done,t=toastFn;closeMenu();return ST.qeStart({done:d,toast:t})}
  if(a==='adv'){const w=M.widths,d=M.done;closeMenu();return ST.open({widths:w,done:d})}
  if(a==='themes'){M.view='themes';return mdraw()}
  if(a==='look'){M.view='look';return mdraw()}
  if(a==='inter'){M.view='inter';return mdraw()}
  if(a==='ihi'){D().settings.hi=b.dataset.v==='drop'?'drop':'quick';S.save();return refresh()}
  if(a==='back'){M.view='home';M.anaming=false;M.arename=null;M.naming=false;M.rename=null;M.pending=null;return mdraw()}
  if(a==='undo'){ST.undo();return refresh()}if(a==='redo'){ST.redo();return refresh()}
  if(a==='naming'){M.naming=true;mdraw();M.el.querySelector('[data-mf=save] input')?.focus();return}
  if(a==='nonaming'){M.naming=false;return mdraw()}
  if(a==='prev'){M.prev={id,surf:''};M.view='preview';return mdraw()}
  if(a==='prevback'){M.view='themes';M.prev=null;return mdraw()}
  if(a==='psurf'){M.prev.surf=b.dataset.v;return mdraw()}
  if(a==='prevapply'){const pid=M.prev.id,sv=M.prev.surf,t=allThemes().find(x=>x.id===pid);ST.applyTheme(pid,sv?{...cleanSurf(ST.themeCfg(pid).surface),mode:sv}:undefined);M.view='themes';M.prev=null;toastFn(`Tema «${t.name}» aplicado`);return refresh()}
  if(a==='surf'){const v=b.dataset.v,cur=ST.getSurface();if(v==='dark')delete cur.mode;else cur.mode=v;ST.setSurface(cur);return refresh()}
  if(a==='apnew'){M.anaming=true;mdraw();M.el.querySelector('[data-mf=apsave] input')?.focus();return}
  if(a==='apno'){M.anaming=false;return mdraw()}
  if(a==='apapply'){ST.apApply(id);toastFn('Apariencia aplicada');return refresh()}
  if(a==='apupd'){ST.apUpdate(id);toastFn('Colores actualizados');return mdraw()}
  if(a==='aprename'){M.arename=id;mdraw();M.el.querySelector('[data-mf=aprename] input')?.select();return}
  if(a==='apnoren'){M.arename=null;return mdraw()}
  if(a==='apdel'){const x=ST.apList().find(y=>y.id===id);if(x&&confirm(`¿Eliminar la apariencia «${x.name}»? Los colores actuales no cambian.`)){ST.apDelete(id);toastFn('Apariencia eliminada')}return mdraw()}
  if(a==='srest'){const cur=ST.getSurface(),m=cur.mode||'dark';if(cur.sets){delete cur.sets[m];if(!Object.keys(cur.sets).length)delete cur.sets}ST.setSurface(cur);toastFn('Valores originales restaurados');return refresh()}
  if(a==='spick'){const k=b.dataset.k,lab={out:'Fondo exterior',grid:'Fondo de la cuadrícula',cell:'Fondo de casillas'}[k];closePop();
   colorPop({anchor:b,host:M.el,label:lab,placeholder:'Transparente',get:()=>ST.surface(snapshot())[k]||null,set:c=>{const cur=ST.getSurface(),m=cur.mode||'dark';cur.sets=cur.sets||{};const t=cur.sets[m]=cur.sets[m]||{};if(c)t[k]=c;else delete t[k];ST.setSurface(cur)},onDone:()=>{refresh()}});return}
  if(a==='apply'){if(activeTheme())return doApply(id);M.pending=id;return mdraw()}
  if(a==='applynow')return doApply(M.pending);
  if(a==='saveapply'){const tid=M.pending;ST.saveTheme('Mi apariencia');return doApply(tid)}
  if(a==='nopending'){M.pending=null;return mdraw()}
  if(a==='rename'){M.rename=id;mdraw();M.el.querySelector('[data-mf=rename] input')?.select();return}
  if(a==='norename'){M.rename=null;return mdraw()}
  if(a==='dup'){const t=ST.duplicateTheme(id);if(t)toastFn(`Duplicado como «${t.name}»`);return mdraw()}
  if(a==='del'){const t=TS().list.find(x=>x.id===id);if(t&&confirm(`¿Eliminar el tema «${t.name}»? Tu apariencia actual no cambia.`)){ST.deleteTheme(id);toastFn('Tema eliminado')}return mdraw()}
  if(a==='exp'){const o=ST.exportTheme(id);if(o)download(`axis-tema-${slug(o.name)}.json`,o);return}
  if(a==='expall'){download('axis-temas.json',ST.exportAll());return}
  if(a==='imp')return M.el.querySelector('#thimp').click();
  if(a==='orig'){if(confirm('¿Restaurar la apariencia original de AXIS? Se quitan colores, estilos y tamaños de Studio (podrás deshacerlo con ↶). Tus temas guardados no se tocan.')){ST.resetOriginal();toastFn('Apariencia original restaurada');refresh()}return}})};

ST.close=()=>{closeAdv();closeMenu();qeCancel(true);closePop();closeDD()};
ST.toast=f=>{toastFn=f};
document.addEventListener('pointerdown',e=>{if(DDM&&!e.target.closest('.ddm,.ddb,.qfont'))closeDD()},true);
})();
