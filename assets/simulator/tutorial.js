(function(){
'use strict';
const invite=document.createElement('dialog');
invite.className='tutorial-invite';invite.setAttribute('aria-labelledby','tutorial-invite-title');
invite.innerHTML='<h2 id="tutorial-invite-title">¿Necesitas un tutorial?</h2><div class="tutorial-actions"><button class="quiet" id="tutorial-decline">No, empezar a jugar</button><button class="primary" id="tutorial-accept">Sí, enséñame</button></div>';
const tour=document.createElement('dialog');tour.className='tutorial-tour';tour.setAttribute('aria-labelledby','tutorial-title');
tour.innerHTML='<div class="tutorial-spotlight" aria-hidden="true"></div><section class="tutorial-panel" tabindex="-1"><span class="tutorial-progress"></span><h2 id="tutorial-title"></h2><div id="tutorial-copy"></div><div class="tutorial-actions"><button class="quiet" id="tutorial-back" aria-label="Anterior">← Anterior</button><button class="primary" id="tutorial-next">Siguiente →</button></div><button class="tutorial-exit" id="tutorial-exit">Salir del tutorial</button></section>';
document.body.append(invite,tour);
const desktopSteps=[
 [0,'El tiempo de tu partida','.timeline-panel',['Empiezas en **enero de 2027** y juegas los años elegidos.','Cada turno dura **3 meses**. El cronograma marca tu progreso.','Tus decisiones se aplican **al avanzar** y sus efectos pueden durar años.']],
 [1,'La felicidad de cada colectivo','.status',['La felicidad va **de 0 a 100**. Cuanto más larga la barra, mejor.','**Cada colectivo reacciona distinto**. Beneficiar a unos puede perjudicar a otros.']],
 [1,'La felicidad colectiva','.collective-column',['Cada colectivo residente pesa **según su población** en este resumen.','Influyen los **precios, impuestos, servicios públicos y economía**.']],
 [2,'Las cifras del país','.national-panel',['Debajo de la felicidad están el **PIB real, población, turistas internacionales y pisos turísticos**.','Los **demandantes de alquiler y compra** están en Lidealisto, junto a los anuncios.','Son **estimaciones del juego**, no predicciones del futuro.']],
 [2,'Oferta y demanda en Lidealisto','.listings-card',['Compara **anuncios y demandantes** para alquiler y venta. Los anuncios son viviendas disponibles; los demandantes son **hogares que buscan vivienda**, según la estimación del juego.','La **balanza se inclina de forma continua** hacia el lado con mayor cantidad. Cuando ambas se igualan, queda horizontal.','La proporción indica **cuántos demandantes hay por anuncio**. No cuenta todo el parque de viviendas.']],
 [2,'Precios y cambios trimestrales','.prices',['El alquiler aparece en **€/m² al mes** y la venta en **€/m²**. Debajo, el equivalente para 80 m².','La **flecha y el porcentaje** muestran el cambio desde el trimestre anterior.','La **pequeña curva** muestra la evolución del precio.']],
 [3,'Compara la evolución','.chart-card',['Abre **Variables** para elegir qué comparar. Están agrupadas por felicidad, precios y país.','Debajo del selector solo aparecen las **variables seleccionadas**. Pulsa una para quitarla de la gráfica.','Todas empiezan en **100**. Llegar a 110 significa +10 %; bajar a 90, −10 %.','Son **cambios relativos**, no euros ni cantidades de viviendas.']],
 [4,'Hasta 5 medidas por trimestre','.measures-heading',['Puedes preparar **hasta 5 medidas**. El contador muestra cuántas llevas.','Puedes combinarlas, revisarlas o retirarlas **antes de avanzar**.','También puedes aprobar menos o ninguna. **Cada trimestre** permite nuevas decisiones.']],
 [4,'Elige una medida','#detail',['Vamos a construir **vivienda pública para alquiler** como ejemplo.','Elige en el **catálogo** y consulta sus ventajas y costes en la ficha.']],
 [4,'Decide cuánto construir','.decision-config .modulation',['Ajusta **cuántas viviendas** quieres construir.','La cantidad cambia los **costes y los efectos**.','**Construir lleva tiempo**. Las viviendas no se entregan al pagar.']],
 [4,'Revisa los costes','.cost-grid',['El coste **inicial** corresponde al arranque.','El gasto de **cada trimestre** es recurrente.','El **compromiso total** cubre el programa completo.']],
 [5,'Elige cómo pagarla','.finance-section',['Puedes combinar **subidas de impuestos y recortes de gasto**.','Debes alcanzar la **cobertura del coste completo**.','La financiación también afecta a la **felicidad y la economía**.']],
 [5,'Prepara tu decisión','#confirm-policy',['Pulsa **Preparar medida** para añadirla al resumen de decisiones.','Puedes editarla o retirarla **antes de avanzar**.','Este tutorial es un ejemplo y **no guarda la medida**.']],
 [5,'Avanza y comprueba','#advance',['Al **avanzar** se aplican tus medidas y pasan 3 meses.','Revisa el **informe** para ver qué ha cambiado.','Algunos efectos tardan **varios turnos** en aparecer.']]
];
const phone=matchMedia('(max-width:720px)');
const mobileSteps=[
 ['stats','Datos','[data-page="stats"]','Aquí ves cómo está el país. Vuelve después de cada turno para comprobar qué ha cambiado.'],
 ['stats','Un turno son tres meses','.pg-time','**T1** va de enero a marzo. Cada punto es un trimestre. El blanco marca el actual y los verdes, los que ya han pasado.'],
 ['stats','¿Quién está satisfecho?','#game .status','Cada tejado marca la felicidad de un colectivo, de 0 a 100. La línea roja señala el valor de la barra superior. Toca un nombre para saber más.'],
 ['stats','El precio de una vivienda','#game .pg-portal','Compara el precio por metro cuadrado y el de un piso de **80 m²**. El alquiler se paga al mes.'],
 ['stats','¿Hay suficientes anuncios?','#game .pg-portal','Cada figura representa un hogar por anuncio, redondeando al entero más cercano. La balanza se inclina hacia el lado con más peso.'],
 ['stats','El contexto nacional','#national-grid','Toca una cifra para ver su nivel en el mapa. La marea indica el nivel y la flecha, el cambio trimestral. Toca el mapa para volver o **?** para ver la fuente.'],
 ['history','Evolución','[data-page="history"]','Aquí puedes comparar precios, felicidad y otros indicadores a lo largo de la partida.'],
 ['history','Elige qué comparar','.pg-variables','Cada cifra muestra el cambio desde el inicio. Toca una variable para añadir o quitar su línea. El color indica cuáles están activas.'],
 ['history','Cómo leer la gráfica','.pg-plot','Cada serie empieza en **100**. Llegar a 110 significa subir un 10 %. Usa **Cerca** para ver cambios pequeños.'],
 ['choose','Medidas','[data-page="choose"]','Aquí preparas hasta **cinco medidas por trimestre**. Puedes modificarlas antes de pasar de turno.'],
 ['choose','Consulta rápida','.pg-dock','Toca **Felicidad** para ver los edificios de cada colectivo. Toca los precios para consultar las balanzas de Lidealisto.'],
 ['choose','Busca por tema','.mobile-picker-filters','Filtra por categoría o escribe en el buscador. El contador indica cuántas medidas coinciden.'],
 ['choose','Prueba con vivienda pública','.mobile-policy-card.is-current','Cada ficha reúne ventajas y riesgos. Vamos a configurar esta medida de ejemplo sin guardarla en tu partida.'],
 ['choose','Los pasos de una medida','.pg-progress','Los puntos indican dónde estás. Usa **Atrás** para revisar tus elecciones sin perder los ajustes.','intro'],
 ['choose','¿Cuántas viviendas?','.decision-config .modulation','Desliza la barra para elegir la cantidad. Las viviendas tardarán en llegar al mercado.','config'],
 ['choose','Calcula el coste','.cost-grid','Distingue el pago inicial y el gasto trimestral. El **compromiso total** incluye el programa completo.','config'],
 ['choose','Anticipa los efectos','#policy-workspace .happiness-box','Compara qué colectivos ganan o pierden felicidad. En esta pantalla también puedes consultar precios, PIB y población.','impact'],
 ['choose','¿Cómo lo pagas?','.finance-heading','Elige impuestos, recortes o deuda. Puedes combinar varias fuentes hasta cubrir el **100 %** del coste.','pay'],
 ['choose','Revisa antes de preparar','#confirm-policy','Al completar la financiación podrás pulsar **Preparar medida**. Quedará pendiente hasta avanzar de trimestre.','check'],
 ['review','Turno','[data-page="review"]','Aquí revisas lo que vas a aprobar. Puedes ajustar o retirar medidas. El ejemplo del tutorial no se ha añadido.'],
 ['review','Avanza cuando quieras','#advance-bottom','Puedes avanzar incluso sin medidas. Al terminar el trimestre recibirás un informe con los cambios más importantes.']
].map(([page,title,selector,copy,phase])=>[page,title,selector,[copy],phase]);
let steps=desktopSteps,hooks,index=0,exampleOpen=false,frame,transition=false;
const panel=tour.querySelector('.tutorial-panel'),spot=tour.querySelector('.tutorial-spotlight');
function targetForStep(){
 const target=document.querySelector(steps[index][2]);
 if(target?.matches('.mobile-policy-card')){
  const space=tour.clientHeight-document.querySelector('.pg-top').offsetHeight-panel.offsetHeight-44;
  if(target.offsetHeight>space)return target.querySelector('.mobile-policy-title');
 }
 return target;
}
async function finish(){cancelAnimationFrame(frame);if(tour.open)tour.close();if(exampleOpen){await hooks.closeExample();exampleOpen=false;}await hooks.restore();window.SIM_PHONE?.navigate('stats');window.scrollTo(0,0);document.querySelector(phone.matches?'[data-page="stats"]':'#advance').focus({preventScroll:true});}
function place(){
 if(!tour.open)return;
 const target=targetForStep();if(!target)return;
 if(steps===mobileSteps){
  const w=tour.clientWidth,h=tour.clientHeight;
  const r=target.getBoundingClientRect();
  const gap=target.matches('.pg-dock,.pg-progress')?0:4;
  const top=Math.max(0,r.top-gap),bottom=Math.min(h,r.bottom+gap);
  const left=Math.max(0,r.left-4),right=Math.min(w,r.right+4);
  const below=h-bottom>=top,room=below?h-bottom:top;
  panel.style.maxHeight=Math.max(0,room-24)+'px';
  const x=Math.max(10,Math.min(w-panel.offsetWidth-10,(left+right-panel.offsetWidth)/2));
  Object.assign(spot.style,{top:top+'px',left:left+'px',width:(right-left)+'px',height:(bottom-top)+'px'});
  Object.assign(panel.style,{left:x+'px',top:(below?bottom+14:top-panel.offsetHeight-14)+'px'});
  panel.dataset.side=below?'below':'above';
  panel.style.setProperty('--arrow-x',Math.max(18,Math.min(panel.offsetWidth-18,(left+right)/2-x))+'px');
  return;
 }
 const r=target.getBoundingClientRect(),w=innerWidth,h=innerHeight,pad=6,ph=panel.offsetHeight,pw=panel.offsetWidth;
 const top=Math.max(8,r.top-pad),left=Math.max(8,r.left-pad),right=Math.min(w-8,r.right+pad);
 const side= w-right>=pw+24?'right':left>=pw+24?'left':null;
 let bottom=Math.min(h-8,r.bottom+pad);
 // Reserve room for the explanation when a section exceeds the viewport.
 if(!side&&!target.matches('.listings-card,.mobile-policy-card')&&h-bottom<ph+24&&top<ph+24)bottom=Math.max(top+20,h-ph-32);
 Object.assign(spot.style,{top:top+'px',left:left+'px',width:Math.max(0,right-left)+'px',height:Math.max(0,bottom-top)+'px'});
 if(side){
  const x=side==='right'?right+16:left-pw-16,y=Math.max(12,Math.min(h-ph-12,(top+bottom-ph)/2));
  Object.assign(panel.style,{left:x+'px',top:y+'px'});panel.dataset.side=side;
  panel.style.setProperty('--arrow-y',Math.max(18,Math.min(ph-18,(top+bottom)/2-y))+'px');
  return;
 }
 const below=h-bottom>=ph+24,above=top>=ph+24;
 const y=below?bottom+16:above?top-ph-16:h-ph-12;
 const x=Math.max(12,Math.min(w-pw-12,(left+right-pw)/2));
 Object.assign(panel.style,{left:x+'px',top:Math.max(12,y)+'px'});panel.dataset.side=below?'below':'above';panel.style.setProperty('--arrow-x',Math.max(18,Math.min(pw-18,(left+right)/2-x))+'px');
}
async function show(){
 transition=true;document.getElementById('tutorial-next').disabled=true;document.getElementById('tutorial-back').disabled=true;document.getElementById('tutorial-exit').disabled=true;
 const [page,title,selector,copy,phase]=steps[index];
 const mobile=steps===mobileSteps;
 const needsExample=mobile?!!phase:['.decision-config .modulation','.cost-grid','.finance-section','#confirm-policy'].includes(selector);
 if(exampleOpen&&!needsExample){await hooks.closeExample();exampleOpen=false;}
 if(mobile&&document.body.dataset.gamePage!==page)window.SIM_PHONE.navigate(page);
 if(selector==='#detail'||selector.includes('.is-current'))await hooks.selectExample();
 if(needsExample&&!exampleOpen){tour.close();await hooks.openExample();exampleOpen=true;tour.showModal();}
 if(phase)window.SIM_PHONE_STEPS.tutorial(phase);
 tour.querySelector('.tutorial-progress').textContent='Paso '+(index+1)+' de '+steps.length;
 document.getElementById('tutorial-title').textContent=title;
 const list=document.createElement(mobile?'div':'ul');
 for(const text of copy){
  const item=document.createElement(mobile?'p':'li');
  text.split('**').forEach((part,i)=>{if(i%2){const strong=document.createElement('strong');strong.textContent=part;item.append(strong);}else item.append(document.createTextNode(part));});
  list.append(item);
 }
 document.getElementById('tutorial-copy').replaceChildren(list);
 document.getElementById('tutorial-back').disabled=index===0;
 document.getElementById('tutorial-next').textContent=index===steps.length-1?'Empezar a jugar':'Siguiente →';
 if(mobile)panel.style.maxHeight='';
 const target=targetForStep();
 if(mobile){
  panel.scrollTop=0;
  if(phase){
   const body=document.querySelector('#policy-workspace .workspace-body');
   if(body.contains(target))body.scrollTop+=target.getBoundingClientRect().top-body.getBoundingClientRect().top-10;
  }else if(!target.closest('#phone-game')){
   const offset=document.querySelector('.pg-top').getBoundingClientRect().bottom+10;
   window.scrollBy({top:target.getBoundingClientRect().top-offset,behavior:'instant'});
  }
 }else if(target)target.scrollIntoView({block:target.getBoundingClientRect().height>innerHeight-panel.offsetHeight-48?'start':'center',behavior:'instant'});
 place();cancelAnimationFrame(frame);frame=requestAnimationFrame(place);panel.focus({preventScroll:true});transition=false;document.getElementById('tutorial-next').disabled=false;document.getElementById('tutorial-exit').disabled=false;
}
invite.querySelector('#tutorial-decline').onclick=()=>invite.close();
invite.querySelector('#tutorial-accept').onclick=()=>{invite.close();steps=phone.matches?mobileSteps:desktopSteps;index=0;tour.showModal();show();};
tour.querySelector('#tutorial-next').onclick=()=>{if(transition)return;if(index===steps.length-1)finish();else{index++;show();}};
tour.querySelector('#tutorial-back').onclick=()=>{if(transition)return;if(index){index--;show();}};
tour.querySelector('#tutorial-exit').onclick=finish;
tour.oncancel=e=>{e.preventDefault();finish();};
phone.addEventListener('change',()=>{if(tour.open&&!transition){steps=phone.matches?mobileSteps:desktopSteps;panel.style.maxHeight='';index=0;show();}});
window.addEventListener('resize',place);document.addEventListener('scroll',place,true);
window.SIM_TUTORIAL={offer(callbacks){hooks=callbacks;invite.showModal();}};
window.SIM_MODEL_READY.then(()=>{
 if(window.SIM_REMOTE){document.addEventListener('simulator:started',()=>{const r=window.SIM_REMOTE,previous=r.view.context.selected_index,example=r.view.context.tutorial_example;if(example<0)return;window.SIM_TUTORIAL.offer({selectExample:async()=>{await r.click('[data-measure=\"'+example+'\"]');window.SIM_MOBILE_PICKER?.reveal(example);},openExample:async()=>{await r.click('[data-measure=\"'+example+'\"]');return r.click('#open-policy');},closeExample:()=>r.action({type:'close-policy'}),restore:()=>r.click('[data-measure=\"'+previous+'\"]')});});return;}
 function offer(){
  const previous=current,example=D.measures.findIndex(m=>m.id==='a3_public_build');
  if(example<0)return;
  window.SIM_TUTORIAL.offer({
   selectExample(){current=example;catalog();renderMeasure();window.SIM_MOBILE_PICKER?.reveal(example);},
   openExample(){openPolicy(example);},
   closeExample(){cancelPolicy();},
   restore(){current=previous;catalog();renderMeasure();}
  });
 }
 const warning=document.getElementById('mobile-warning');
 let accepted=false;
 document.getElementById('start').addEventListener('click',()=>{
  if(phone.matches&&!accepted){if(!warning.open)warning.showModal();return;}
  offer();
 });
 document.getElementById('accept-mobile-warning').addEventListener('click',()=>{accepted=true;offer();});
}).catch(()=>{});
})();
