/* The game (local or server-rendered) remains the sole owner of the figures and actions. */
(() => {
  'use strict';
  const phone = matchMedia('(max-width:720px)');
  const byId = id => document.getElementById(id);
  const text = id => byId(id)?.textContent.trim() || '';
  const guide=byId('pg-guide');
  const pagesGuide=[
    ['Cómo jugar','M4 5h6l2 2 2-2h6v14h-6l-2 2-2-2H4ZM12 7v14'],
    ['Aviso importante','M12 3 2 21h20ZM12 10v4m0 3v.2'],
    ['Roadmap','M5 21V4m0 1q4-3 8-1t7 0v10q-3 2-7 0t-8 1']
  ];
  const guideLinks=byId('pg-guide-links');
  pagesGuide.forEach(([title,path],i)=>{
    const b=document.createElement('button');
    b.type='button';
    b.setAttribute('aria-haspopup','dialog');
    b.innerHTML=`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>${title}`;
    b.onclick=()=>{
      byId('pg-guide-title').textContent=title;
      const body=byId('pg-guide-body');
      body.replaceChildren();
      if(i===0){
        body.innerHTML=`<ol>
          <li><b>Elige la duración</b>Empiezas en enero de 2027. Cada turno dura tres meses. El objetivo es mejorar el acceso a la vivienda en España.</li>
          <li><b>Consulta Datos</b>Compara los precios, los anuncios y la demanda. La altura de cada edificio indica la felicidad de un colectivo.</li>
          <li><b>Prepara tus medidas</b>En Medidas puedes elegir hasta cinco por turno. Ajusta su alcance y revisa a quién benefician y a quién perjudican.</li>
          <li><b>Decide cómo pagarlas</b>Si una medida tiene coste, ajusta impuestos o partidas del presupuesto hasta cubrirlo.</li>
          <li><b>Avanza un trimestre</b>En Turno puedes revisar tus decisiones y aprobarlas. También puedes avanzar sin medidas.</li>
          <li><b>Comprueba los resultados</b>En Evolución, toca las variables para comparar sus trayectorias. Algunas medidas tardan años en dar resultado.</li>
        </ol>`;
      }else if(i===1){
        // Reuse the text without importing the desktop notice's frame.
        const paragraphs=document.querySelectorAll('#setup .disclaimer p');
        paragraphs.forEach(p=>body.append(p.cloneNode(true)));
      }else{
        const list=item(body,'ol','');
        list.className='pg-phases';
        document.querySelectorAll('#setup .roadmap-stage').forEach((stage,index)=>{
          const li=item(list,'li','');
          li.style.setProperty('--phase-delay',index*340+'ms');
          const current=stage.classList.contains('is-current');
          if(current)li.setAttribute('aria-current','step');
          item(li,'b',stage.querySelector('strong').textContent+(current?' · Ahora':''));
          li.append(stage.querySelector('p').textContent);
        });
        item(body,'small',document.querySelector('#setup .development-roadmap>small').textContent);
        item(body,'h3','Notas');
        item(body,'p',document.querySelector('.game-currency-note').textContent);
      }
      guide.showModal();
      body.scrollTop=0;
    };
    guideLinks.append(b);
  });
  guide.addEventListener('click',e=>{
    if(e.target===guide && e.clientY<guide.getBoundingClientRect().top)guide.close();
  });
  phone.addEventListener('change',()=>{if(!phone.matches)guide.close()});
  const pages = [
    ['stats','Datos','M4 20V10h3v10zM11 20V4h3v16zM18 20v-7h3v7z'],
    ['history','Evolución','M3 3v18h18M6 15l5-6 4 3 6-8M16 4h5v5'],
    ['choose','Medidas','M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9'],
    ['review','Turno','M3 12h17M13 5l7 7-7 7']
  ];
  const shell = document.createElement('div');
  shell.id = 'phone-game';
  shell.hidden = true;
  shell.innerHTML = `
    <div class="pg-top">
      <button type="button" class="pg-time" aria-haspopup="dialog"><img src="assets/brand/vivienda-thinktank-logo-final.png" alt=""><strong></strong><span aria-hidden="true"></span></button>
      <div class="pg-dock">
        <button aria-controls="pg-detail" aria-expanded="false" data-panel="groups">Felicidad<span class="pg-dots"></span></button>
        <button aria-controls="pg-detail" aria-expanded="false" data-panel="market"></button>
        <div id="pg-detail" hidden></div>
      </div>
    </div>
    <nav aria-label="Partida">${pages.map(([key,label,path])=>`
      <button data-page="${key}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>${label}</button>`).join('')}</nav>`;
  document.body.append(shell);
  const top = shell.querySelector('.pg-top'), detail = byId('pg-detail');
  const dock = shell.querySelector('.pg-dock');
  const market = dock.querySelector('[data-panel="market"]');
  const tabs = [...shell.querySelectorAll('[data-page]')];
  const positions = {};
  let page = 'stats', panel = '', lastTurn = -1;
  function item(parent, tag, value) {
    const node = document.createElement(tag);
    node.textContent = value;
    parent.append(node);
    return node;
  }
  function dot(parent, group) {
    const mark = item(parent,'i','');
    mark.style.setProperty('--level',group.level+'%');
    mark.style.color = group.color;
    mark.setAttribute('aria-label',group.label+' · '+group.level);
    mark.setAttribute('role','img');
  }
  // Render the same scores as the desktop meters. The roof peak marks the score.
  const street=document.createElement('section');
  street.className='pg-street';
  street.setAttribute('aria-label','Felicidad de los colectivos');
  street.innerHTML='<button class="street-total"><span>Felicidad colectiva</span><span class="street-track"><i></i></span><strong></strong><small>?</small></button><button type="button" class="street-scene" aria-label="Cómo leer el gráfico de felicidad" aria-haspopup="dialog"></button><div class="street-labels"></div>';
  const scene=street.querySelector('.street-scene'),legend=street.querySelector('.street-labels');
  const overall=street.querySelector('button');
  const help=document.createElement('dialog');
  help.className='street-help';
  help.setAttribute('aria-labelledby','street-help-title');
  help.innerHTML='<h2 id="street-help-title"></h2><div class="pg-help-copy"></div><form method="dialog"><button class="primary" value="dismiss">Entendido</button><button class="quiet pg-help-reset" value="reset" hidden>Volver a la vista conjunta</button></form>';
  document.body.append(help);
  const helpCopy=help.querySelector('.pg-help-copy');
  const helpReset=help.querySelector('.pg-help-reset');
  let resetHelpView;
  function explain(title,paragraphs,reset){
    help.querySelector('h2').textContent=title;
    helpCopy.replaceChildren();
    paragraphs.forEach(paragraph=>item(helpCopy,'p',paragraph));
    resetHelpView=reset;
    helpReset.hidden=!reset;
    help.returnValue='';
    help.showModal();
  }
  help.addEventListener('close',()=>{
    if(help.returnValue==='reset')resetHelpView?.();
  });
  scene.onclick=()=>explain('Cómo leer la calle',[
    'Cada edificio representa a un colectivo. Cuanto más alto es el tejado, mayor es su felicidad, de 0 a 100.',
    'La línea roja marca la felicidad colectiva. Si un tejado queda por debajo, ese grupo está menos satisfecho que el conjunto.',
    'Toca el nombre de un colectivo para saber más.'
  ]);
  const time=top.querySelector('.pg-time');
  time.onclick=()=>explain('Cronograma',[
    'Cada punto es un turno de tres meses. T1 va de enero a marzo, T2 de abril a junio, T3 de julio a septiembre y T4 de octubre a diciembre.',
    'El punto blanco marca el trimestre actual. Los verdes son los que ya has jugado y los grises son los que quedan.'
  ]);
  let residents=[],average=0;
  const shortNames={'Compradores residentes':'Compradoras residentes','Compradores no residentes':'Compradoras no residentes'};
  function showStreet(groups,total){
    if(!groups.length||!total)return;
    const status=panel==='groups'?detail:byId('bars').closest('.status');
    if(street.parentNode!==status)status.append(street);
    residents=groups;
    average=total.level;
    overall.style.setProperty('--score',average+'%');
    overall.querySelector('strong').textContent=average;
    overall.dataset.info='group:'+total.label;
    overall.setAttribute('aria-label',total.label+' · '+average+' de 100. Ver explicación');
    if(legend.children.length!==groups.length)legend.replaceChildren();
    groups.forEach(({label,level},i)=>{
      const button=legend.children[i]||item(legend,'button','');
      button.textContent=shortNames[label]||label;
      button.dataset.info='group:'+label;
      button.setAttribute('aria-label',label+' · '+level+' de 100. Ver explicación');
    });
    drawStreet();
  }
  function drawStreet(){
    if(!scene.clientWidth||!residents.length)return;
    const w=372,h=Math.round(scene.clientHeight*w/scene.clientWidth),base=h-5;
    const ink='#1d3556',wall=['#f1c48b','#d8c9e6','#9ed9cd','#a8c9e5','#f5b5a2','#c0d5a5'];
    const rect=(x,y,width,height,fill)=>`<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}"/>`;
    const path=(d,fill='none',stroke=ink)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="1.4" stroke-linejoin="round"/>`;
    const circle=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
    const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
    const pitch=w/residents.length;
    const scoreY=n=>base-(base-23)*n/100;
    let art=circle(184,h*.23,Math.min(24,h*.15),'#f8ce74')+path('M52 22q6 -5 12 0q6 -5 12 0M78 12q4 -4 9 0q5 -4 10 0');
    art+=repeat(24,i=>rect(16*i,base*(.56+(i*17%29)/100),18,base*.45,'#eee1ce'));
    let numbers='';
    residents.forEach(({level,color},i)=>{
      const x=pitch*(i+.5),peak=scoreY(level),height=base-peak;
      const roof=Math.min(i%2?7:13,height*.32),y=peak+roof;
      let house=rect(-25,y,50,base-y,wall[i%wall.length])+rect(18,y,7,base-y,color);
      if(height>0){
        house+=i%2?rect(-16,peak,23,roof,color)+rect(-26,y-1,52,2,ink):
          rect(10,peak+1,6,roof,ink)+path(`M-26 ${y}L0 ${peak}L26 ${y}Z`,color);
      }
      house+=repeat(Math.floor((base-y-21)/18),j=>{
        const top=base-36-18*j;
        return repeat(3,k=>rect(-19+k*14,top,9,13,ink)+rect(-17+k*14,top+2,5,6,j%2?'#ffebc5':'#e5f6fb'))+path(`M-21 ${top+10}h39v4h-39z`);
      });
      if(base-y>=19)house+=rect(-19,base-19,12,19,ink)+rect(-3,base-15,17,12,ink)+repeat(6,j=>rect(-5+j*3.5,base-19,3.5,6,j%2?'white':color));
      else if(base-y>5)house+=rect(-5,y+3,10,base-y-3,ink);
      art+=`<g transform="translate(${x},0) scale(${pitch/62},1)">${house}</g>`;
      if(scoreY(average)>=peak-20 && scoreY(average)<=peak-2){
        numbers+=rect(x-13,peak-19,26,17,'#fbf2df');
      }
      numbers+=`<text x="${x}" y="${peak-5}" text-anchor="middle" fill="${ink}" font-size="17" font-weight="800" stroke="#fbf2df" stroke-width="3" paint-order="stroke">${level}</text>`;
    });
    art+=rect(0,base,w,5,ink)+repeat(residents.length-1,i=>{
      const x=pitch*(i+1);
      return rect(x-1,base-14,2,16,ink)+circle(x,base-15,6,'#368778')+circle(x-2,base-12,4,'#67ac8e');
    });
    const line='M0 '+scoreY(average)+'H372';
    scene.innerHTML=`<svg aria-hidden="true" viewBox="0 0 372 ${h}" preserveAspectRatio="none">${art}<path d="${line}" stroke="#fff9" stroke-width="3"/><path d="${line}" stroke="#ab4035" stroke-dasharray="6 3" stroke-width="2"/>${numbers}</svg>`;
  }
  new ResizeObserver(drawStreet).observe(scene);
  // The local engine and the remote renderer both supply the same national cards.
  const nationalMap = (() => {
    const keys=['gdp','population','tourists','tourist_homes'];
    const ink='#1d3556', colors=['#268d85','#607cb8','#e69d32','#ce6659'];
    const names=['PIB real','Población','Turistas','Pisos turísticos'];
    // Visual thresholds only. Units: trillion euros, millions, millions, thousands.
    const factor=[1e12,1e6,1e6,1e3], bounds=[
      [0,1.2,1.6,1.9,2.2,2.5,2.8,3.1], [0,35,40,44,48,52,55,58],
      [0,30,50,68,82,94,110,130], [0,80,150,220,300,400,550,700]
    ];
    const level=i=>bounds[i].filter((v,j)=>j===7?values[i]>v*factor[i]:values[i]>=v*factor[i]).length;
    const spain='M24 33L21 30 23 28 18 26 21 23 16 19 24 13 32 14 36 10 42 13 55 12 70 15 79 14 87 18 96 17 102 21 110 19 119 23 126 22 133 26 146 25 145 32 136 38 126 42 124 48 116 58 115 63 121 68 114 72 109 81 102 84 99 91 89 92 84 96 72 95 64 100 59 106 54 103 48 94 40 91 41 84 46 79 42 73 46 67 42 63 44 55 43 48 48 43 46 39 40 38 38 33 33 34 29 31Z';
    const islands='M137 61l7 -5 5 3 -5 5z M151 54l5 2 -1 -3 -4 -1z M131 68l3 -4 2 2 -3 4z M9 93l3 2 -1 4 -3 -3z M16 98l8 -3 -4 7z M28 100l3 -2 2 4 -4 2z M36 98l4 -6 -1 6z M42 90l2 -3 1 2z M12 104l2 2 -3 1z M7 107l1 2 -3 -1z';
    function icon(i,n=0){
    const c=colors[i],alt=['#fac766','#74c8b7','#ef9d88','#abbce4'][n%4];
    let body=[
    n%3===0?'<path fill="#f3a570" d="M-9 8V-2l6 3v-4l6 4V-9h4L9 8Z"/><path d="M-6 4h2m2 0h2m2 0h3M3-6h4"/>':n%3===1?'<circle r="8" fill="#ffce61"/><path d="M3-4Q-4-6-4 0T3 4M-6-1h7m-7 3h7"/>':'<path fill="#91d2c1" d="M-7 8V-9H4v7h4V8Z"/><path d="M-4-6h1m3 0h1m-5 4h1m3 0h1m-5 4h1m3 0h1M-3 8V5h3v3"/>',
    '<path d="M-3 5v4m6-4v4" stroke-width="2.4"/><path fill="'+alt+'" d="M-7 5Q-7-2 0-2T7 5Z"/><circle cy="-5" r="4" fill="#ffd5aa"/><path fill="'+ink+'" d="M-4-5q1-8 8-2v2l-5-2Z"/>',
    n%6===5?'<rect x="-7" y="-5" width="14" height="12" rx="2" fill="#ffc85b"/><path d="M-3-5v-4h6v4M-5 7v2M5 7v2M-4-4V6M4-4V6"/>':
    '<path d="M-8 9V5Q-8-2 0-2T8 5V9Z" fill="#ffbc46"/><circle cy="-4" r="4.6" fill="#ffd7b1"/><path d="M-7-6H7M-5-6l2-4h6l2 4" fill="#ffcd5c" stroke-width="1.7"/><path d="M-5 0l3 5M5 0L3 5"/><rect x="-5" y="2" width="11" height="7" rx="1" fill="#193853"/><circle cx="1" cy="5.5" r="2.6" stroke="white" fill="#55899d"/><path d="M-3 3h1" stroke="white"/>',
    '<path d="M-8 9V-2L0-9 8-2V9Z" fill="#fff1d2"/><path d="M-10-1L0-10 10-1" stroke="#bf4a3e" stroke-width="3"/><path d="M-5 9V-1H2V9" fill="#de7760"/><path d="M2 3V1a2.5 2.5 0 0 1 5 0v2" stroke-width="1.7"/><rect x=".5" y="2" width="8" height="7.5" rx="1.4" fill="#20334d"/><path d="M2 4h5M3 6v1m2-1v1m2-1v1" stroke="#fff" stroke-width="1"/>'
    ][i];
    return '<g stroke="'+ink+'" stroke-width="1.15" stroke-linejoin="round" stroke-linecap="round" fill="none">'+body+'</g>'}
    let selected=-1, values=[], changes=[];
    const tint=['#b0e1d4','#c0d0f3','#ffdb87','#f6b6a4'];
    const pos=[[78,52],[56,24],[98,77],[120,35],[56,72],[92,29],[26,22],[74,89],[104,53],[56,49],[74,26],[88,70],[72,71],[108,27],[41,23],[94,43],[65,36],[112,66],[60,88],[132,31],[84,21]];
    function draw(){
    const i=selected,all=i<0,l=all?0:level(i),key='pg-national-land';
    const coast='<path d="'+spain+' '+islands+'"/>';
    let svg='<svg aria-hidden="true" viewBox="0 0 162 118"><defs><clipPath id="'+key+'">'+coast+'</clipPath></defs><g fill="#fbeac9">'+coast+'</g><g clip-path="url(#'+key+')">';
    if(all)svg+='<path d="M10 19 Q64 12 78 52 T119 91M37 99 Q54 55 134 26M85 8 Q112 51 71 106" stroke="#d7a050" stroke-width="1.4" stroke-dasharray="3 2" fill="none"/>';
    else svg+='<g class="fill"><g transform="translate(0 '+(99-Math.min(l,7)*12.5)+')"><path class="wave" d="M-44 0 '+('q11 -6 22 0t22 0 '.repeat(6))+'v120H-44Z" fill="'+tint[i]+'" stroke="'+colors[i]+'" stroke-width="1.4"/></g></g>';
    svg+='</g><g fill="none" stroke="'+ink+'" stroke-width="1.45" stroke-linejoin="round">'+coast+'</g>';
    function mark(x,y,k,n,size){let d=changes[k];return '<g transform="translate('+x+' '+y+') scale('+size+')"><g class="figure '+(Math.abs(d)<.1?'':d>0?'up':'down')+'" style="--delay:'+n*.025+'s;--phase:-'+n*.38+'s">'+icon(k,n)+'</g></g>'}
    pos.forEach(([x,y],n)=>{let k=all?[0,1,2,3,1,0,2,3,2,1,3,0,2,1,3,2,0,1,3,2,0][n]:i;
    if((all?n<level(k)*3:n<2*l+1))svg+=mark(x,y,k,n,n<4?.96:n<10?.82:.61)});
    svg+=mark(142,51,all?2:i,6,.72)+mark(21,90,all?3:i,7,.72);
    let exceed=names.map((_,k)=>k).filter(k=>(all||k===i)&&level(k)===8);
    if(exceed.length){[[19,52],[29,76],[126,87],[104,101]].forEach(([x,y],n)=>svg+=mark(x,y,exceed[n%exceed.length],n,.9));svg+='<circle cx="145" cy="13" r="9" fill="#b44938"/><path d="M140 13h10m-5-5v10" stroke="white" stroke-width="2"/>'}
    return svg+'</svg>'}
    const box=document.createElement('div');
    box.className='pg-atlas';
    box.innerHTML='<button class="pg-land" type="button"></button>'+names.map((name,i)=>
      `<div class="pg-nation" style="--tone:${colors[i]};--wash:${tint[i]}66">
        <button type="button" class="pg-indicator"><svg viewBox="-12 -12 24 24" aria-hidden="true">${icon(i)}</svg>
        <span>${name}</span><small></small><b></b></button>
        <button type="button" class="pg-source" aria-label="Explicar ${name}">?</button>
      </div>`).join('');
    const land=box.querySelector('.pg-land');
    const buttons=[...box.querySelectorAll('.pg-indicator')];
    const sources=[...box.querySelectorAll('.pg-source')];
    function paint(){
      land.innerHTML=draw();
      const label=selected<0?'Mapa conjunto de España':names[selected]+' · '+(level(selected)>7?'Fuera de escala':'Nivel '+level(selected)+' de 7');
      land.setAttribute('aria-label',label+'. Cómo leer el mapa');
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',selected===i));
    }
    land.setAttribute('aria-haspopup','dialog');
    land.onclick=()=>explain('Cómo leer el mapa',[
      'Las fábricas y monedas representan el PIB, las personas la población, las cámaras el turismo y las casas con caja de llaves los pisos turísticos. Los iconos son ilustrativos.',
      'Toca una cifra para ver su mapa. Cuanto más alta está la marea, mayor es el nivel del indicador en su escala de siete tramos. El signo + indica que ha superado esa escala.',
      'La flecha indica si la cifra subió, bajó o apenas cambió desde el trimestre anterior.'
    ],selected<0?undefined:()=>{selected=-1;paint()});
    buttons.forEach((b,i)=>b.onclick=()=>{selected=selected===i?-1:i;paint()});
    const number=s=>Number(s.replace(/[^0-9,−-]/g,'').replace('−','-').replace(',','.'));
    let previous='';
    return function refresh(turn){
      const grid=byId('national-grid');
      if(!grid)return;
      const cards=keys.map(key=>grid.querySelector('.national-stat [data-info="national:'+key+'"]')?.closest('.national-stat'));
      if(cards.some(c=>!c)||grid.querySelectorAll('.national-stat').length!==4){box.remove();return}
      const snapshot=cards.map(c=>c.textContent).join('|');
      if(box.parentNode===grid && previous===snapshot)return;
      previous=snapshot;
      if(!turn)selected=-1;
      values=cards.map(c=>number(c.querySelector('strong').textContent));
      changes=cards.map(c=>number(c.querySelector('small:last-child').textContent));
      if(![...values,...changes].every(Number.isFinite)){box.remove();return}
      buttons.forEach((b,i)=>{
        const card=cards[i], change=changes[i], stable=Math.abs(change)<.1;
        const delta=b.querySelector('small');
        delta.textContent=(stable?'→':change>0?'↗':'↘')+' '+Math.abs(change).toFixed(2).replace('.',',')+' %';
        delta.style.color=stable?ink:change>0?'#11776d':'#ad443d';
        b.querySelector('b').textContent=i?card.querySelector('strong').textContent:Math.round(values[i]/1e6).toLocaleString('es-ES')+' M€';
        b.setAttribute('aria-label',names[i]+' · '+card.querySelector('strong').textContent+' '+card.querySelector('small').textContent+' · '+card.lastElementChild.textContent);
        sources[i].onclick=()=>card.querySelector('[data-info]').click();
      });
      paint();
      if(box.parentNode!==grid)grid.append(box);
    };
  })();

  // Each figure is one household per listing, rounded. Keep the exact ratio beside it.
  function queueScene(count){
    // Fill the same diagonal, staggering shoulders as the gaps close.
    const shown=Math.min(count,16);
    const step=Math.min(16,51/Math.max(1,shown-1));
    const crowd=Math.min(1,Math.max(0,(shown-4)/6));
    const people=Array.from({length:shown},(_,j)=>{
      const x=53+j*step;
      const y=65+j*step*.46+(j%2?4:-4)*crowd;
      const scale=(.84-.10*crowd)*[1,.94,1.04,.99][j%4];
      const color=['#ffd183','#fff4d6','#f4ac63','#ffedbe'][j%4];
      const body=j%2?'M-4-18Q0-22 4-18L6-7H-6Z':'M-4-10V-18Q0-22 4-18V-10Z';
      const svg=`<g transform="translate(${x} ${y})">
        <ellipse cx="2" rx="6" ry="2" fill="#203850"/>
        <g transform="scale(${scale})"><g class="pg-wait" style="animation-delay:${-.33*j}s" fill="${color}" stroke="${color}">
        <circle cy="-24" r="3.55"/><path d="M-3-11L-3-1M3-11L3-1" stroke-width="3.3"/>
        <path d="${body}"/><path d="M-5-11v-5q0-3 5-3t5 3v5" stroke-width="2.1" fill="none"/></g></g></g>`;
      return {y,svg};
    }).sort((a,b)=>a.y-b.y).map(person=>person.svg).join('');
    return `<svg class="pg-model" viewBox="0 0 112 96" aria-hidden="true" stroke-linecap="round">
      <path d="M0 53L40 32L112 70L112 96L89 96Z" fill="#42637b"/>
      <path d="M5 24L28 12L53 25L30 38Z" fill="#fff4d6"/>
      <path d="M5 24L30 38V69L5 55Z" fill="#579d9a"/>
      <path d="M30 38L53 25V56L30 69Z" fill="#81e1cd"/>
      <path d="M10 24L28 15L47 25L30 34Z" fill="#91b8bd"/>
      <path d="M36 66V47L46 42V60Z" fill="#172f4a"/><circle cx="43" cy="54" r="1" fill="#ffd183"/>
      <path d="M9 33l6 3v10l-6-3zM19 38.6l6 3v10l-6-3z" fill="#fff4d6"/>
      ${people}</svg>`;
  }
  function marketBoard(compact){
    const column=document.querySelector('#game .market-column');
    const board=document.createElement('section');
    board.className='pg-portal'+(compact?' pg-scales':'');
    board.setAttribute('aria-label','Mercado de vivienda en Lidealisto');
    const masthead=item(board,'div','');
    masthead.className='pg-portal-header';
    masthead.append(column.querySelector('.listings-card .lidealisto-logo').cloneNode(true));
    const guideButton=item(masthead,'button','');
    guideButton.type='button';
    guideButton.setAttribute('aria-label','Cómo leer Lidealisto');
    guideButton.setAttribute('aria-haspopup','dialog');
    guideButton.onclick=()=>explain('Cómo leer Lidealisto',[
      'La balanza compara viviendas anunciadas y hogares que buscan vivienda. Si cae el lado dorado, hay más hogares buscando que anuncios.',
      ...(compact?[]:['La cola dibuja aproximadamente cuántos hogares compiten por un anuncio. Cuanto más apretada, más demanda hay.']),
      'La línea pequeña muestra cómo ha evolucionado el precio. Junto al precio ves el cambio trimestral. Bajo los anuncios ves cuánto han cambiado desde el inicio.'
    ]);
    function help(parent,trigger){
      const b=item(parent,'button','?');
      b.type='button';
      b.setAttribute('aria-label',trigger.getAttribute('aria-label'));
      b.onclick=()=>trigger.click();
    }
    for(const [key,label] of [['rent','Alquiler'],['sale','Venta']]){
      const row=item(board,'div','');
      row.className='pg-listing';
      const price=item(row,'div','');
      const heading=item(price,'b',label);
      help(heading,byId(key+'-m2').closest('.price').querySelector('[data-info]'));
      const value=item(price,'div','');
      item(value,'strong',text(key+'-m2'));
      item(value,'small',key==='rent'?' €/m² al mes':' €/m²');
      const change=item(price,'div',byId(key+'-change').dataset.compact);
      const trend=byId(key+'-trend').cloneNode(true);
      trend.removeAttribute('id');
      change.append(trend);
      item(price,'div','80 m² · '+text(key+'-home'));
      const art=item(row,'div','');
      const ratio=text(key+'-balance-ratio');
      const n=parseFloat(ratio.replaceAll('.','').replace(',','.'));
      if(!compact)art.innerHTML=queueScene(Number.isFinite(n)?Math.round(n):0);
      const scale=byId(key+'-balance').cloneNode(true);
      scale.removeAttribute('id');
      scale.removeAttribute('class');
      for(const node of scale.querySelectorAll('[id]')){
        if(node.id.endsWith('-beam'))node.style.transformOrigin='120px 65px';
        node.removeAttribute('id');
      }
      art.append(scale);
      const stats=item(row,'div','');
      for(const [suffix,caption] of [['listings','Anuncios'],['seekers','Demandantes']]){
        const source=byId(key+'-'+suffix);
        const line=item(stats,'div',caption);
        help(line,source.parentNode.querySelector('[data-info]'));
        item(line,'strong',source.textContent);
      }
      item(stats,'b',ratio.replace('demandantes por anuncio','por anuncio'));
      item(stats,'small',text(key+'-listings-change'));
    }
    return board;
  }
  function figures() {
    const groups=[];
    let summary;
    const dots = dock.querySelector('.pg-dots');
    dots.replaceChildren();
    market.replaceChildren();
    detail.replaceChildren();
    for (const column of document.querySelectorAll('#bars .happiness-column')) {
      const meter = column.querySelector('[role=meter]');
      if (!meter) continue;
      const group = {label:column.querySelector('.bar-full').textContent,
        level:parseFloat(meter.getAttribute('aria-valuenow').replace(',','.')),
        color:meter.firstElementChild.style.backgroundColor};
      column.style.setProperty('--score',group.level+'%');
      const total = column.classList.contains('collective-column');
      if (!total) dot(dots,group);
      if(total)summary=group;else groups.push(group);
    }
    showStreet(groups,summary);
    for (const [key,label] of [['rent','Alquiler'],['sale','Venta']]) {
      const row = item(market,'span','');
      item(row,'span',label);
      const trend = byId(key+'-trend').cloneNode(true);
      trend.removeAttribute('id');
      trend.setAttribute('aria-hidden','true');
      row.append(trend);
      item(row,'b',text(key+'-m2')+' €');
      const change = text(key+'-change').replace(' este trimestre','').replace('Punto de partida','→ 0,00 %');
      byId(key+'-change').dataset.compact=change;
      item(row,'small',change);
      row.className = key+'-card';
    }
    const column=document.querySelector('#game .market-column');
    column.querySelector('.pg-portal')?.remove();
    column.append(marketBoard(false));
    if(panel==='market')detail.append(marketBoard(true));
    market.setAttribute('aria-label','Precios por metro cuadrado y variación trimestral. '+[...market.children].map(r=>[...r.children].map(c=>c.textContent).join(' ')).join('. '));
  }
  function expand(key) {
    panel = key;
    for (const button of dock.querySelectorAll('[data-panel]')) button.setAttribute('aria-expanded',String(button.dataset.panel===key));
    detail.hidden = !key;
    detail.dataset.open = key;
    if (key || street.parentNode===detail) figures();
  }
  function display() {
    document.body.dataset.gamePage = page;
    dock.hidden = page==='stats'||page==='history';
    tabs.forEach(b=>b.setAttribute('aria-current',b.dataset.page===page?'page':'false'));
    if(page==='history')evolution();
  }
  // Share the chart's selection and indexed series with the desktop renderer.
  const order=[7,8,9,6,12,13,10,11,14,15,0,1,2,5,3,4];
  // Icons follow the simulator's series order, independent of the tile order.
  const seriesIcons=[
    'M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6',
    'M3 3v18h18M6 15l5-5 4 2 5-6M16 6h4v4',
    'M13 8a4 4 0 1 1-4-4 4 4 0 0 1 4 4Zm-1 3 8 8m-3-3 2-2m-5-1 2-2',
    'M3 11l9-8 9 8M6 10v10h12V10m-9 5 2 2 4-4',
    'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18m-9-9c4 4 4 14 0 18-4-4-4-14 0-18Z',
    'M4 20V4h12v16M2 20h20m-6-10h4v10M8 8h4m-4 4h4m-3 8v-4h3v4',
    'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM8 14q4 5 8 0M9 9h.01M15 9h.01',
    'M6 3h12v18l-3-2-3 2-3-2-3 2V3Zm3 5h6m-6 4h6',
    'M3 4h8l10 10-7 7L3 10V4Zm5 4h.01',
    'M5 11h14v10H5V11Zm3 0V7a4 4 0 0 1 8 0m-4 8v2',
    'M3 20h18M6 16v-4m6 4V8m6 8V4',
    'M15 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM5 20v-2a7 7 0 0 1 14 0v2M19 6a2 2 0 0 1 0 4M5 6a2 2 0 0 0 0 4',
    'M3 10l7-6 6 5M5 9v10h6m9 0 2 2m-2-5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    'M2 9h3l2 9h12l2-7H6m3 10h.01M17 21h.01m-6-13 3-3 3 3',
    'm3 13 8-3V5a1 1 0 0 1 2 0v5l8 3v2l-8-1v4l2 2h-6l2-2v-4l-8 1v-2Z',
    'M3 20V7h18v13M3 16h18M7 16v-5h10v5M3 7l9-4 9 4',
  ];
  const tones=['#935d14','#68559b','#b14a39','#4d70ac','#833d6d','#4b745e','#21395b','#087365','#475b91','#995332','#435465','#795a42','#216c87','#75516d','#8e404b'];
  const percent=new Intl.NumberFormat('es-ES',{maximumFractionDigits:1,signDisplay:'exceptZero'});
  const grid=document.createElement('div');
  grid.className='pg-variables';
  grid.setAttribute('role','group');
  grid.setAttribute('aria-label','Variación desde el inicio. Pulsa para mostrar u ocultar cada serie.');
  const plot=document.createElementNS('http://www.w3.org/2000/svg','svg');
  plot.classList.add('pg-plot');
  plot.setAttribute('role','img');
  plot.setAttribute('aria-label','Evolución por trimestre. Índice inicial 100.');
  const evolutionObserver=new MutationObserver(evolution);
  let chartHost;
  function evolution(){
    if(shell.hidden||page!=='history')return;
    const host=byId('chart');
    if(!host||!host.isConnected)return;
    const values=window.SIM_REMOTE?.view?.chart?.values ?? (typeof series==='function' && history.length
      ? history.map(series).map((row,_,all)=>row.map((v,i)=>indexValue(v,all[0][i]))) : []);
    if(!values.length)return;
    if(host!==chartHost){
      chartHost=host;
      evolutionObserver.disconnect();
      evolutionObserver.observe(host,{childList:true});
      host.after(plot,grid);
    }
    const last=values.at(-1),selected=[];
    const choices=[...byId('legend').querySelectorAll('[data-series]')];
    const rank=i=>order.includes(i)?order.indexOf(i):order.length+i;
    choices.sort((a,b)=>rank(+a.dataset.series)-rank(+b.dataset.series));
    if(grid.children.length!==choices.length)grid.replaceChildren();
    choices.forEach((source,j)=>{
      const i=+source.dataset.series;
      const button=grid.children[j]||item(grid,'button','');
      if(!button.firstChild)button.innerHTML='<svg class="pg-variable-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path/></svg><span></span><strong></strong>';
      button.querySelector('path').setAttribute('d',seriesIcons[i]||seriesIcons[10]);
      const label=source.textContent.trim().replace('Demandantes de','Demanda de');
      const chosen=source.getAttribute('aria-pressed')==='true';
      if(chosen)selected.push(i);
      button.style.setProperty('--tone',tones[i%tones.length]);
      button.setAttribute('aria-pressed',String(chosen));
      button.querySelector('span').textContent=label;
      button.lastChild.textContent=percent.format(last[i]-100)+' %';
      button.onclick=()=>{source.click();button.focus({preventScroll:true});};
    });
    const w=plot.clientWidth,h=plot.clientHeight;
    if(!w||!h)return;
    const scale=byId('scale-control').querySelector('[aria-pressed=true]')?.dataset.scale;
    const seriesValues=values.flatMap(row=>selected.map(i=>row[i]));
    const low=Math.min(100,...seriesValues),high=Math.max(100,...seriesValues);
    const unit=scale==='close'?0.5:scale==='wide'?10:2;
    const step=Math.max(unit,Math.ceil((high-low)/(4*unit))*unit);
    const min=low-(4*step-(high-low))/2;
    const x=t=>34+(w-51)*t/Math.max(4,values.length-1);
    const y=v=>h-25-(v-min)/(4*step)*(h-39);
    const number=new Intl.NumberFormat('es-ES',{maximumFractionDigits:1});
    let svg='';
    for(let k=0;k<=4;k++){
      const n=min+k*step,t=Math.round(Math.max(4,values.length-1)*k/4);
      svg+=`<path d="M34 ${y(n)}H${w-17}" stroke="#d4dfe8" stroke-dasharray="4 3"/><text x="1" y="${y(n)+4}">${number.format(n)}</text><text x="${x(t)}" y="${h-6}" text-anchor="middle">T${t}</text>`;
    }
    for(const i of selected){
      const tone=tones[i%tones.length];
      svg+=`<polyline points="${values.map((row,t)=>x(t)+','+y(row[i])).join(' ')}" fill="none" stroke="${tone}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${x(values.length-1)}" cy="${y(last[i])}" r="3.5" fill="${tone}"/>`;
    }
    if(!selected.length||values.length===1)svg+=`<text x="${w/2+12}" y="${h/2-13}" text-anchor="middle">${selected.length?'Avanza para ver la evolución':'Toca una variable para empezar'}</text>`;
    plot.innerHTML=svg;
  }
  new ResizeObserver(evolution).observe(plot);
  function navigate(next,restore=false) {
    if (shell.hidden) return;
    if (restore) positions[page] = scrollY;
    expand('');
    page = next;
    display();
    window.scrollTo({top:restore ? positions[next] || 0 : 0,behavior:'instant'});
  }
  const observer = new MutationObserver(sync);
  let observed;
  function sync() {
    const game = byId('game');
    if (!game) return;
    if (observed!==game) {
      observed = game;
      observer.disconnect();
      observer.observe(game,{attributes:true,attributeFilter:['hidden']});
      for (const id of ['timeline','bars','queue','rent-change','sale-change'])
        observer.observe(byId(id),{childList:true,subtree:true,characterData:true});
    }
    if (game.hidden || !phone.matches) {
      shell.hidden = true;
      delete document.body.dataset.gamePage;
      if (game.hidden) lastTurn=-1;
      return;
    }
    const total = game.querySelectorAll('.quarter-dot').length;
    const turn = game.querySelectorAll('.quarter-dot.done').length;
    if (!total) return;
    shell.hidden = false;
    if (turn!==lastTurn) {
      lastTurn=turn;
      for (const [key] of pages) positions[key]=0;
      navigate('stats');
      positions.stats=0;
    }
    time.querySelector('strong').textContent=text('game-subtitle').replace('Trimestre ','T').replace(' · ',' ');
    const timeline = time.querySelector('span');
    time.setAttribute('aria-label',time.querySelector('strong').textContent+'. '+turn+' de '+total+' trimestres completados. Cómo leer el cronograma');
    if (timeline.childElementCount!==total) {
      timeline.replaceChildren();
      timeline.style.setProperty('--quarters',total<=20?total:20);
      for (let i=0;i<total;i++) item(timeline,'i','');
    }
    Array.from(timeline.children).forEach((dot,i)=>{
      dot.className=i<turn?'past':i===turn?'current':'';
    });
    const count = game.querySelectorAll('#queue [data-remove]').length;
    tabs[3].dataset.count = count || '';
    tabs[3].setAttribute('aria-label','Próximo turno · '+count+' medidas preparadas');
    nationalMap(turn);
    figures();
    display();
  }
  tabs.forEach(button=>button.onclick=()=>navigate(button.dataset.page,button.dataset.page!==page));
  dock.addEventListener('click',e=>{
    const button=e.target.closest('[data-panel]');
    if (button) expand(panel===button.dataset.panel?'':button.dataset.panel);
  });
  document.addEventListener('click',e=>{if(panel&&!dock.contains(e.target)&&!help.contains(e.target)&&!time.contains(e.target))expand('');},true);
  document.addEventListener('keydown',e=>{if(panel&&!help.open&&e.key==='Escape')expand('');});
  document.addEventListener('simulator:render',sync);
  phone.addEventListener('change',sync);
  window.SIM_PHONE = {navigate};
  sync();
})();
