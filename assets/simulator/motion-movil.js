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
  const lot = (x,y,on) => [rect(x,y,25,17,on?'frame':'base'),rect(x+5,y+5,9,6,on?'accent':'dim')];
  const plot = (selected=[]) => many(10,i=>lot(15+i%5*31,12+Math.floor(i/5)*23,selected.includes(i)));
  const curve = {
    flat:'M18 45H157',step:'M18 45H60V37H105V30H157',
    drop:'M18 25L54 43H157',resale:'M18 47L157 28',cap:'M18 47L91 30H157'
  };
  const render = {
    curve: ({mode}) => [path('M18 10V53H163','thin'),path('M18 45L157 12','thin'),
      path('M17 29H161','limit'),path(curve[mode],'trace')],
    bars: ({mode}) => [[18,24,30,36,45].map((h,i)=>rect(25+i*27,55-h,16,h,i===2?'accent':'base')),
      path(mode==='margin'?'M16 19H163':'M16 25H163','trace-gold')].flat(),
    budget: ({mode}) => {
      const widths={share:52,guarantee:110,refund:85,cut:72,add:124};
      return [rect(16,23,148,19,'base'),grow(rect(16,23,widths[mode],19,mode==='add'?'gold':'accent')),path('M116 16V50','limit')];
    },
    formula: ({mode}) => [rect(13,20,36,25,'base'),path('M56 32H68M62 26V38','thin'),
      rect(76,20,29,25,mode==='complement'?'gold':'dim'),path('M111 29H122M111 35H122','thin'),
      appear(rect(129,20,38,25,mode==='sale'?'gold':'accent'))],
    score: () => many(3,i=>[rect(20,14+i*17,122,8,'base'),grow(rect(20,14+i*17,104-i*23,8,'accent')),dot(154,18+i*17,4,'gold')]),
    balance: ({mode}) => {
      const beam=path('M35 28H145M35 28L23 45H47ZM145 28L133 45H157Z','trace');
      beam.classList.add(mode==='negotiation'?'micro-tilt':'micro-tilt-reverse');
      return [path('M90 28L76 54H104Z','thin'),beam];
    },
    exchange: () => [rect(13,18,23,32,'base'),rect(144,18,23,32,'base'),
      path('M36 24H144M36 43H144','thin'),move(rect(43,19,17,10,'accent'),79),move(rect(120,38,17,10,'gold'),-79)],
    contract: ({mode}) => [rect(59,7,63,50,'base'),path('M67 16H111M67 24H103M67 32H111M67 40H96','thin'),
      appear(mode==='reverse'?path('M88 42H132M126 37L132 42L126 47','trace-gold'):path('M97 39L106 48L128 27',mode==='protected'?'trace-gold':'trace'))],
    queue: ({mode}) => many(5,i=>move(rect(13+i*19,mode==='parallel'?12+i%3*16:24,13,16,i<2?'accent':'dim'),
      ['gate','quota','review'].includes(mode)&&i>2?15:55)).concat(
        ['gate','quota','review'].includes(mode)?[path('M111 10V55','limit')]:[]),
    network: ({mode}) => [...plot(),path(({hub:'M30 43L90 30L148 18M90 30L54 15M90 30L126 48',
      utility:'M22 49H64V22H118V48H159',signal:'M25 49L90 18L155 49'})[mode]||'M22 48H59L87 22H157','trace')],
    checklist: ({mode}) => many(4,i=>[
      rect(35,12+i*11,105-i%2*20,5,mode==='remove'&&i%2?'faint':'base'),
      appear(path('M141 '+(13+i*11)+'l4 4 8 -8',mode==='audit'&&i===2?'trace-gold':'trace'),i)
    ]),
    construction: ({mode}) => [path('M13 55H167','thin'),...many(4,i=>{
      const x=23+i*36,h=mode==='height'?28+i*6:23+i%2*9;
      if(mode==='repair') return [rect(x,54-h,23,h,'dim'),appear(rect(x+5,60-h,12,5,'gold'),i)];
      const house=rect(x,54-h,23,h,mode==='inspect'&&i===3?'gold':'accent');
      house.classList.add('micro-rise');
      house.style.setProperty('--micro-delay',i*135+'ms');
      return house;
    })],
    plots: ({mode}) => {
      const selected={lease:[1,2],mixed:[0,4,7],rural:[1,8],tax:[2,7],zones:[1,2,6,7],ruralTax:[0,5]}[mode];
      return [...plot(),...selected.map(i=>appear(rect(15+i%5*31,12+Math.floor(i/5)*23,25,17,mode==='tax'?'gold-frame':'frame'),i%5))];
    },
    stock: ({mode}) => many(5,i=>[
      rect(14+i*31,19,23,27,'dim'),
      ...(i<3?[appear(rect(14+i*31,19,23,27,mode==='tax'?'gold':'accent'),i)]:[])
    ]),
    fallback: () => [path('M14 24H62M102 24H165','thin'),path('M60 24V48H105V24H165','trace'),
      rect(69,38,28,16,'base'),move(dot(70,48,4,'gold'),30)],
    grants: ({mode}) => many(12,i=>{
      const x=21+i%6*24,y=14+Math.floor(i/6)*22;
      const covered=mode==='wide'?i%5!==0:i%4===0;
      return [rect(x,y,18,13,'base'),...(covered?[appear(rect(x,y,18,13,'accent'),i%6)]:[])];
    }),
    calendar: ({mode}) => {
      const count={support:5,pause:4,threshold:8,days:2}[mode];
      return many(10,i=>[rect(17+i%5*30,12+Math.floor(i/5)*23,23,16,'base'),
        ...(i<count?[appear(rect(17+i%5*30,12+Math.floor(i/5)*23,23,16,mode==='threshold'?'gold':'accent'),i)]:[])]);
    },
    route: ({mode}) => {
      const loop=mode==='loop',reverse=mode==='return',gate=mode==='gate';
      return [...plot(),path(loop?'M22 25H150V47H22':'M22 35H158','thin'),
        ...(gate?[path('M103 18V51','limit')]:[]),
        ...many(mode==='single'?1:3,i=>move(dot((reverse?148:26)+i*9,35+(i-1)*7,4,gate?'gold':'accent'),
          reverse?-113:gate||mode==='throttle'?62:105,loop?12:mode==='work'?-11:0))];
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
