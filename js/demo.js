/* AXIS · CAPA DE DEMOSTRACIÓN (datos ficticios de ejemplo para la versión distribuible).
   No contiene información personal. Todo lo que genera lleva sample:true y se elimina con «Eliminar ejemplos» (Ajustes).
   Solo se carga en la versión de demostración (tools/build-dist.js); la versión personal carga js/personal.js en su lugar.
   Ver docs/ARQUITECTURA.md */
window.AXIS_DEMO={
 /* Navegación completa (01–09). Operativos: Inicio, Habit Tracker, CORE 4 y Balance de cuentas; el resto aparece bloqueado. */
 lockMobile:true, /* «Vista móvil» bloqueada */
 /* Configuración visual inicial (punto de partida para todos los usuarios; después es libremente personalizable) */
 settings:{homeLook:'bento',homeDefault:'bento',navLook:'edi',navDefault:'edi',navAlign:'center',skin:'obsidiana',frame:{s:'none',r:0,w:0,m:0},hv:{def:'wide'}},
 tagline:'Awareness · Execution · Intelligence · System',blurTagline:true,iconColor:'#DC2626',lockNewRem:true,blurSlogan:true, /* lema desenfocado en Inicio */
 locked:['universidad','poker','ahora','urgente','memoria','habitlab','plan','objetivos','ideas','desarrollo','herramientas','camino'], /* módulos restringidos: contenido desenfocado + candado */
 lockedAreas:['ingles','proyectos'],                    /* áreas de CORE 4 restringidas */
 lock:{title:'Acceso restringido',sub:'En desarrollo...'},
 cuentasNotice:{title:'Información sensible',text:'Seguridad en desarrollo. No introducir datos sensibles.',by:'Desarrollado por Miguel Hdez.'},
 tripLabel:'Viaje',
 catColors:{'Rutina diaria':'#e08bc0','Salud y entrenamiento':'#4ade80','Estudios y aprendizaje':'#22d3ee','Productividad':'#f87171','Bienestar':'#fb923c'},
 /* [nombre, veces por semana, prioridad (n|a|k), vínculo, duración estimada en min (para «¿Qué hago ahora?»)] */
 habitGroups:[
  ['Rutina diaria',[['Levantarse a la hora prevista',7],['Planificar el día',7],['Dormir 8 horas',7]]],
  ['Salud y entrenamiento',[['Caminar 8.000 pasos',6,'n',null,45],['Entrenamiento físico',4,'a',null,60],['Beber suficiente agua',7]]],
  ['Estudios y aprendizaje',[['Estudiar 1 hora',5,'k',null,60],['Practicar inglés',5,'a',null,30],['Leer 20 minutos',5,'n',null,20]]],
  ['Productividad',[['Deep Work',5,'a'],['Avanzar en proyecto personal',4,'a',null,90],['Limitar redes sociales',7]]],
  ['Bienestar',[['Meditar 10 minutos',7,'n',null,10],['Tiempo al aire libre',4]]]],
 extras({sp,uid,today,addD,wk,habits}){
  const by=n=>habits.find(h=>h.name===n),day=n=>addD(today,n);
  /* registros ficticios: patrón estable de las últimas 3 semanas y hoy ya hecho lo de la mañana */
  const logs={},doneToday=['Levantarse a la hora prevista','Planificar el día','Dormir 8 horas','Beber suficiente agua','Deep Work','Limitar redes sociales','Tiempo al aire libre'];
  habits.forEach((h,hi)=>{for(let k=1;k<=21;k++){const r=(hi*7+k*13+(hi*k)%5)%10,st=r<7?'x':r<8?'fl':r<9?'f':null;if(st)(logs[day(-k)]=logs[day(-k)]||{})[h.id]=st}});
  doneToday.forEach(n=>(logs[today]=logs[today]||{})[by(n).id]='x');
  const goal=(name,cat,target,src)=>sp({name,cat,imp:'a',src,target,period:'week',unit:'h',progress:0,status:'activo'});
  /* áreas de CORE 4 con sus categorías (genéricas, sin datos personales); registros ficticios de las últimas 6 semanas */
  const act=n=>sp({name:n}),AREAS=[
   {id:'estudios',name:'Estudios',icon:'cap',color:'#ff6b6b',match:'estudiar|leer',rowLabel:'Categoría',activities:['Matemáticas','Lengua y Literatura','Historia','Ciencias','Informática'].map(act),scale:30},
   {id:'ingles',name:'Inglés',icon:'book',color:'#22d3ee',match:'ingl',rowLabel:'Categoría',activities:['Gramática','Vocabulario','Listening','Speaking','Reading'].map(act),scale:25},
   {id:'entrenamiento',name:'Entrenamiento',icon:'act',color:'#4ade80',match:'entren|caminar',rowLabel:'Categoría',activities:['Fuerza','Cardio','Movilidad'].map(act),scale:45},
   {id:'proyectos',name:'Proyectos',icon:'grow',color:'#c084fc',match:'proyecto|deep work',rowLabel:'Categoría',activities:['Proyecto web personal','Aplicación móvil','Canal de contenidos'].map(act),scale:50}];
  const sessions=[];AREAS.forEach((a,ai)=>{a.activities.forEach((x,xi)=>{for(let k=0;k<=41;k++){const h=(ai*11+xi*5+k*7+(k*xi)%4)%9;if(h<2||(k===0&&xi===0)||(k===1&&xi===1))sessions.push(sp({kind:'a:'+a.id,ref:x.id,date:day(-k),min:Math.max(10,Math.round((a.scale+((h*7+k)%4)*10)/5)*5),src:'tabla'}))}})});
  AREAS.forEach(a=>delete a.scale);
  const rem=(title,o={})=>({id:'rm-'+uid(),title,notes:'',area:'general',due:'',time:'',alerts:[],repeat:{unit:'none',every:1},urgent:false,done:false,doneAt:null,created:new Date().toISOString(),fired:{},firedFor:(o.due||'')+'T'+(o.time||''),snoozeAt:null,hist:[{t:new Date().toISOString(),ev:'creado'}],sample:true,...o});
  const pA=sp({name:'Persona A',o0:30,i0:0,owes:30,iowe:0}),pB=sp({name:'Persona B',o0:0,i0:40,owes:0,iowe:40}),pC=sp({name:'Persona C',o0:100,i0:0,owes:100,iowe:0});
  const mv=(p,part,dir,amt,concept,d)=>sp({pid:p.id,part,dir,amt,concept,date:day(d)});
  return{
   logs,
   core4:{areas:AREAS},
   sessions,
   goals:[goal('Estudiar 5 horas semanales','Estudios',5,'a:estudios'),goal('Practicar inglés 3 horas','Inglés',3,'a:ingles'),goal('Entrenar 3 horas semanales','Entrenamiento',3,'a:entrenamiento'),goal('Avanzar 6 horas en proyectos','Proyectos',6,'a:proyectos')],
   ideas:[['Organizar el escritorio',10],['Repasar vocabulario',15],['Revisar objetivos de la semana',5]].map(([text,dur])=>sp({text,cat:'',ur:'a',imp:'n',st:'open',created:today,dur})),
   debts:[pA,pB,pC],
   moves:[mv(pA,'owes','inc',20,'Cena compartida',-6),mv(pB,'iowe','dec',15,'Pago parcial',-3),mv(pC,'owes','dec',20,'Devolución parcial',-9)],
   ahorros:[['Cuenta corriente',120],['Cuenta de ahorro',90],['Inversiones',45]].map(([name,amt])=>sp({name,amt})),
   trip:[['Alojamiento',240],['Transporte',120],['Comidas',80]].map(([text,amt])=>sp({text,amt,half:true})),
   reminders:{v:1,items:[
    rem('Revisar el plan de la semana',{due:day(1),time:'09:00',alerts:[60,15],repeat:{unit:'week',every:1}}),
    rem('Reservar el alojamiento del viaje',{due:day(3),time:'18:00',alerts:[1440],urgent:true,notes:'Comparar opciones antes de reservar.'}),
    rem('Pagar la suscripción mensual',{due:day(10),alerts:[4320],repeat:{unit:'month',every:1}}),
    rem('Comprar un libro para practicar inglés'),
    rem('Entregar el trabajo de la asignatura',{area:'a:estudios',due:day(5),time:'12:00',alerts:[1440,60]}),
    rem('Prueba de nivel de inglés',{area:'a:ingles',due:day(8),time:'10:00',alerts:[1440]}),
    rem('Renovar la cuota del centro deportivo',{area:'a:entrenamiento',due:day(12),alerts:[4320],repeat:{unit:'month',every:1}}),
    rem('Presentar el avance del proyecto',{area:'a:proyectos',due:day(6),time:'17:00',alerts:[180]}),
    rem('Preparar la lista de la compra',{due:day(-1),done:true,doneAt:new Date(Date.now()-864e5).toISOString()})],
   log:[],imported:{unirem:[],urgente:[]}}};
 }
};
