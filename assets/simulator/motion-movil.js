(() => {
  let host;
  const mobile = matchMedia('(max-width: 720px)');
  const namespace = 'http://www.w3.org/2000/svg';
  const shape = (tag, attrs, tone = 'base') => {
    const node = document.createElementNS(namespace, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    node.classList.add('micro-' + tone);
    return node;
  };
  const rect = (x,y,width,height,tone) => shape('rect',{x,y,width,height,rx:1},tone);
  const path = (d,tone) => shape('path',{d,pathLength:100},tone);
  const dot = (cx,cy,r,tone) => shape('circle',{cx,cy,r},tone);
  const many = (n, fn) => Array.from({length:n}, (_, i) => fn(i)).flat();
  const move = (item, x, y = 0) => {
    item.style.setProperty('--micro-x',x+'px');
    item.style.setProperty('--micro-y',y+'px');
    item.classList.add('micro-move');
    return item;
  };
  const grow = item => { item.classList.add('micro-grow'); return item; };
  const appear = (item,i=0) => {
    item.classList.add('micro-appear');
    item.style.setProperty('--micro-delay',i*135+'ms');
    return item;
  };
  function group(...parts) {
    const node=shape('g',{},'art');
    node.append(...parts);
    return node;
  }
  function house(x,y,w,h,i,active='') {
    const wall=active||['peach','sky','lilac','coral','sand'][i%5];
    const gable=i%3===0 && h<36;
    const node=group(
      path('M0 0h24l7 -3H6Z','shadow'),
      path(`M20 0l5 -3v-${h}l-5 3Z`,wall),
      path(`M20 0l5 -3v-${h}l-5 3Z`,'shade'),
      path(`M0 0V-${h}h20V0Z`,wall),
      path(`M0 -${h}`+(gable?'l10 -5 10 5Z':'l5 -3h20l-5 3Z'),'paper'),
      path(`M0 -${h}`+(gable?'l10 -5 5 -3 10 5 -5 3 -10 -5Z':'h20'),'roof'),
      rect(3,-6,4,6,'ink'),rect(10,-5,8,5,'ink'),
      path('M9 -6h10v2H9Z','paper')
    );
    for(let fy=-12;fy>=-h+1;fy-=7){
      node.append(path(`M2 ${fy}h3v4H2Z m6 0h3v4H8Z m6 0h3v4h-3Z`,active?'lit':'glass'),
        path(`M1 ${fy+4}h17m3 -3l3 -2`,'detail'));
    }
    node.setAttribute('transform',`translate(${x} ${y+h}) scale(${w/20} 1)`);
    return group(node);
  }
  const tree=(x,y)=>group(path(`M${x} ${y}v-7`,'detail'),dot(x,y-7,4,'leaf'),dot(x-1,y-8,2.4,'bud'));
  const coin=(x,y)=>group(dot(x,y,5.5,'sand'),path(`M${x+2} ${y-3}a3 3 0 1 0 0 6m-5 -3h4`,'detail'));
  const page=(x,y,tone)=>group(rect(x,y,13,16,tone),path(`M${x+3} ${y+4}h7m-7 3h7m-7 3h4`,'detail'));
  const plot = () => many(10,i=>{
    const x=15+i%5*31,y=12+Math.floor(i/5)*23;
    return [rect(x,y,25,17,'lot'),house(x+2,y+4,12,12,i),tree(x+21,y+16)];
  });
  const person=(x,y,tone)=>group(rect(x-4,y-3,8,10,tone),dot(x,y-6,3.8,'peach'));
  const curve = {
    flat:'M18 45H157',step:'M18 45H60V37H105V30H157',
    drop:'M18 25L54 43H157',resale:'M18 47L157 28',cap:'M18 47L91 30H157'
  };
  const render = {
    curve: ({mode}) => [path('M18 15H163M18 25H163M18 35H163M18 45H163','grid'),path('M18 10V53H163','thin'),path('M18 45L157 12','thin'),
      path('M17 29H161','limit'),path(curve[mode],'trace')],
    bars: ({mode}) => [[18,24,30,36,45].map((h,i)=>house(24+i*27,55-h,17,h,i,i===2?'mint':'')),
      path(mode==='margin'?'M16 19H163':'M16 25H163','trace-gold')].flat(),
    budget: ({mode}) => {
      const widths={share:52,guarantee:110,refund:85,cut:72,add:124};
      return [rect(16,23,148,19,'base'),grow(rect(16,23,widths[mode],19,mode==='add'?'gold':'accent')),path('M34 24v17m19 0V24m19 0v17m19 0V24m19 0v17m19 0V24m19 0v17','ticks'),path('M116 16V50','limit')];
    },
    formula: ({mode}) => [house(17,21,24,24,0),path('M56 32H68M62 26V38','thin'),
      rect(76,20,29,25,mode==='complement'?'peach':'paper'),coin(90,32),path('M111 29H122M111 35H122','thin'),
      appear(group(house(130,20,22,25,1,mode==='sale'?'sand':'mint'),coin(159,39)))],
    score: () => many(3,i=>[rect(20,14+i*17,122,8,'base'),grow(rect(20,14+i*17,104-i*23,8,'accent')),dot(154,18+i*17,4,'gold')]),
    balance: ({mode}) => {
      const beam=group(path('M35 28H145M35 28L23 45H47ZM145 28L133 45H157Z','trace'),
        path('M23 45h24l-5 5H28Z','sand'),path('M133 45h24l-5 5h-14Z','mint'),dot(90,28,3,'sand'));
      beam.classList.add(mode==='negotiation'?'micro-tilt':'micro-tilt-reverse');
      return [path('M90 28L76 54H104Z','thin'),beam];
    },
    exchange: () => [house(10,18,21,32,0),house(144,18,21,32,1),
      path('M36 24H144M36 43H144','thin'),move(page(43,14,'mint'),79),move(coin(127,43),-79)],
    contract: ({mode}) => [rect(61,9,63,50,'shadow'),rect(59,7,63,50,'paper'),path('M110 7v12h12Z','sand'),path('M67 16H104M67 24H103M67 32H111M67 40H96','thin'),
      appear(mode==='reverse'?path('M88 42H132M126 37L132 42L126 47','trace-gold'):path('M97 39L106 48L128 27',mode==='protected'?'trace-gold':'trace'))],
    queue: ({mode}) => {
      const gated=['gate','quota','review'].includes(mode);
      return [...many(5,i=>{
        const y=mode==='parallel'?12+i%3*16:24;
        const blocked=gated && i>2;
        return move(page(13+i*19,blocked?42:y,i<2?'mint':'paper'),blocked?8:gated?100:55);
      }),...(gated?[path('M111 10V55','limit')]:[])];
    },
    network: ({mode}) => {
      const [route,start,end]={
        hub:['M30 43L90 30L148 18M90 30L54 15M90 30L126 48',[30,43],[126,48]],
        utility:['M22 49H64V22H118V48H159',[22,49],[159,48]],
        signal:['M25 49L90 18L155 49',[25,49],[155,49]],
        rail:['M22 48H59L87 22H157',[22,48],[157,22]]
      }[mode];
      return [...plot(),path(route,'track'),path(route,'trace'),
        appear(dot(...start,2.7,'sand')),appear(dot(...end,2.7,'sand'),1)];
    },
    checklist: ({mode}) => [rect(24,5,138,55,'paper'),...many(4,i=>[dot(30,14+i*11,1.8,'gold'),
      rect(35,12+i*11,105-i%2*20,5,mode==='remove'&&i%2?'faint':'base'),
      appear(path('M141 '+(13+i*11)+'l4 4 8 -8',mode==='audit'&&i===2?'trace-gold':'trace'),i)
    ])],
    construction: ({mode}) => [path('M9 55H172','thin'),tree(15,54),tree(164,54),...many(4,i=>{
      const x=23+i*36,h=mode==='height'?28+i*6:23+i%2*9;
      if(mode==='repair') return [house(x,54-h,21,h,i),appear(house(x,54-h,21,h,i,'mint'),i)];
      const tower=house(x,54-h,21,h,i,mode==='inspect'&&i===3?'sand':'mint');
      tower.classList.add('micro-rise');
      tower.style.setProperty('--micro-delay',i*135+'ms');
      return tower;
    })],
    plots: ({mode}) => {
      const selected={lease:[1,2],mixed:[0,4,7],rural:[1,8],tax:[2,7],zones:[1,2,6,7],ruralTax:[0,5]}[mode];
      return [...plot(),...selected.map(i=>appear(rect(15+i%5*31,12+Math.floor(i/5)*23,25,17,mode==='tax'?'gold-frame':'frame'),i%5))];
    },
    stock: ({mode}) => many(5,i=>[
      house(14+i*31,19,20,27,i),
      ...(i<3?[appear(group(house(14+i*31,19,20,27,i,mode==='tax'?'sand':'mint'),rect(15+i*31,50,21,3,mode==='tax'?'gold':'accent')),i)]:[])
    ]),
    fallback: () => [path('M14 24H62M102 24H165','thin'),path('M60 24V48H105V24H165','trace'),
      rect(69,38,28,16,'base'),move(coin(70,48),30)],
    grants: ({mode}) => many(12,i=>{
      const x=21+i%6*24,y=14+Math.floor(i/6)*22;
      const covered=mode==='wide'?i%5!==0:i%4===0;
      return [house(x,y,14,13,i),...(covered?[appear(group(house(x,y,14,13,i,'mint'),coin(x+15,y+9)),i%6)]:[])];
    }),
    calendar: ({mode}) => {
      const count={support:5,pause:4,threshold:8,days:2}[mode];
      return many(10,i=>{
        const x=17+i%5*30,y=12+Math.floor(i/5)*23;
        return [rect(x,y,23,16,'paper'),
        ...(i<count?[appear(rect(x,y,23,16,mode==='threshold'?'sand':'mint'),i)]:[]),
          path(`M${x+5} ${y-2}v5m12 0v-5m-17 7h22`,'detail')];
      });
    },
    route: ({mode}) => {
      const loop=mode==='loop',reverse=mode==='return',gate=mode==='gate';
      return [...plot(),path(loop?'M22 25H150V47H22':'M22 35H158','thin'),
        ...(gate?[path('M103 18V51','limit')]:[]),
        ...many(mode==='single'?1:3,i=>move(person((reverse?143:26)+i*11,35+(i-1)*4,gate?'sand':'mint'),
          reverse?-113:gate||mode==='throttle'?50:105,loop?12:mode==='work'?-11:0))];
    }
  };
  function create(scene) {
    const figure = document.createElement('figure');
    figure.className = 'mobile-measure-motion';
    const canvas = document.createElementNS(namespace,'svg');
    canvas.setAttribute('viewBox','0 0 180 66');
    canvas.setAttribute('aria-hidden','true');
    canvas.append(...render[scene.kind](scene));
    const caption = document.createElement('figcaption');
    caption.textContent = scene.to;
    figure.append(canvas,caption);
    return figure;
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(({target,isIntersecting})=>target.classList.toggle('is-playing',isIntersecting));
  });
  let observed = [];
  function mount() {
    observed.forEach(figure=>{observer.unobserve(figure);figure.remove();});
    observed = [];
    if (!mobile.matches || !host) return;
    const measures = window.SIM_CATALOG?.measures || window.SIM_REMOTE?.presentation?.cards;
    host.querySelectorAll('.mobile-policy-card').forEach(card => {
      const scene = window.MOTION_ESCENAS.get(measures?.[+card.dataset.index]?.id);
      if (!scene) return;
      const figure = create(scene);
      card.querySelector('.mobile-policy-title + p').after(figure);
      observed.push(figure);
      observer.observe(figure);
    });
  }
  // The picker only replaces its direct children when rebuilding the catalog.
  const picker = new MutationObserver(mount);
  function bind() {
    const next = document.getElementById('mobile-measure-picker');
    if (next === host) return;
    picker.disconnect();
    host = next;
    if (host) picker.observe(host, {childList:true});
    mount();
  }
  document.addEventListener('simulator:render', bind);
  mobile.addEventListener('change',mount);
  bind();
})();
