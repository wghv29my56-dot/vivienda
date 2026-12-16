(() => {
  const setup = document.getElementById('setup');
  const canvas = document.getElementById('plano-barrio');
  const caption = document.getElementById('plano-medida');
  const context = canvas.getContext('2d');
  if (!context) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const colors = {
    background: '#1d3556', plot: '#304c70', building: '#b9d1da',
    detail: '#aec6de', light: '#142b47', title: '#ffda85', teal: '#52cdb9',
    paleTeal: '#91eddb', gold: '#ffcf68', red: '#ff9991'
  };
  const parcels = Array.from({length: 40}, (_, i) => {
    const row = Math.floor(i / 8);
    const col = i % 8;
    return {
      x: 27 + col * 119, y: 29 + row * 91, row, col,
      width: 49 + (col * 2 + row) % 4 * 8,
      height: 23 + (col + row) % 3 * 7
    };
  });
  const at = (row, col) => parcels[row * 8 + col];
  const site = [at(1,3), at(1,4), at(2,3), at(2,4), at(3,3), at(3,4)];
  const scattered = [at(1,2), at(1,4), at(2,5), at(3,2), at(3,4)];
  const duration = 6900;
  const playbackRate = 1.15;
  const stillTime = 5000;
  const clamp = value => Math.max(0, Math.min(1, value));
  const easing = value => clamp(value) ** 2 * (3 - 2 * clamp(value));
  const progress = (ms, start, length = 800) => easing((ms - start) / length);

  function box(x, y, w, h, color) {
    context.fillStyle = color;
    context.fillRect(x, y, w, h);
  }
  function line(x, y, endX, endY, color, width = 3) {
    context.strokeStyle = color;
    context.lineWidth = width;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(endX, endY);
    context.stroke();
  }
  function border(x, y, w, h, color, width = 2) {
    context.strokeStyle = color;
    context.lineWidth = width;
    context.strokeRect(x, y, w, h);
  }
  function dot(x, y, radius, color) {
    context.fillStyle = color;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }
  function type(value, x, y, color = colors.title, size = 23) {
    context.font = `700 ${size}px system-ui, sans-serif`;
    context.fillStyle = color;
    context.textBaseline = 'middle';
    context.fillText(value, x, y);
  }
  function label(value, x, y, color = colors.title) {
    context.font = '700 23px system-ui, sans-serif';
    const width=context.measureText(value).width+18;
    box(x+2,y+3,width,34,'#1d355631');
    box(x,y,width,34,color);
    type(value,x+9,y+17,colors.light);
  }
  function markers(plots, ms, draw, start = 1100, step = 210) {
    plots.forEach((plot, i) => {
      const t = progress(ms, start + i * step);
      if (t <= 0) return;
      context.save();
      context.globalAlpha = t;
      draw(plot, t, i);
      context.restore();
    });
  }
  function polygon(points, fill, stroke=colors.light, weight=1.6){
    context.beginPath();
    points.forEach(([x,y],i)=>i?context.lineTo(x,y):context.moveTo(x,y));
    context.closePath();
    context.fillStyle=fill;
    context.fill();
    if(stroke){context.strokeStyle=stroke;context.lineWidth=weight;context.stroke()}
  }
  function build(plot, color = colors.building, floors = 0) {
    const {row,col}=plot;
    const i=(row*3+col*5+row*col)%6;
    const active=color===colors.teal;
    const wall=active?'#62c3af':['#f5ba88','#adc9dd','#cabfe7','#f2a28a','#a7c7b1','#f9d895'][i];
    const shade=active?'#25887e':['#d49366','#799cbf','#9387b6','#c67860','#66957f','#cd9955'][i];
    const h=32+((row+col*3)%3)*6+floors*14;
    const w=48+(col+row)%3*5;
    context.save();
    context.translate(plot.x+14,plot.y+60);
    polygon([[0,0],[w,0],[w+22,-13],[w+31,-4],[w+10,5],[5,4]],'#182e4b',null);
    polygon([[w,0],[w+17,-10],[w+17,-h-10],[w,-h]],shade);
    polygon([[0,0],[w,0],[w,-h],[0,-h]],wall);
    if((row+col)%3===0&&!active){
      polygon([[0,-h],[w/2,-h-13],[w,-h]],wall);
      polygon([[w/2,-h-13],[w/2+17,-h-23],[w+18,-h-10],[w,-h]],'#d87858');
      line(-2,-h,w/2,-h-13,colors.light,2.4);
      box(9,-h-14,6,9,colors.light)
    }else{
      polygon([[-1,-h],[16,-h-10],[w+18,-h-10],[w+1,-h]],'#fff9e6');
      polygon([[8,-h-2],[18,-h-8],[w+10,-h-8],[w,-h-2]],shade,null);
      box(18,-h-10,13,6,colors.light)
    }
    for(let y=-h+5;y<=-15;y+=14){
      for(let j=0;j<3;j++){
        const x=6+j*(w-20)/2;
        box(x,y,9,10,colors.light);
        box(x+1.5,y+1.5,6,5,active?'#fff5b4':'#e7f6f7');
      }
      line(4,y+9,w-4,y+9,colors.light,2);
      line(w+6,y-2,w+12,y-5,colors.light,3);
    }
    box(6,-12,10,12,colors.light);
    box(w-24,-10,17,10,colors.light);
    for(let j=0;j<6;j++)box(w-26+j*3.5,-12,3.5,5,j%2?'#fff8dd':shade);
    context.restore();
  }
  function neighborhood(empty=[]){
    for(const plot of parcels){
      const {x,y,row,col}=plot;
      box(x,y,101,70,colors.plot);
      if(empty.includes(plot)){
        box(x+5,y+5,91,60,'#d7e5c4');
        context.setLineDash([6,5]);
        border(x+5,y+5,91,60,'#699276',2);
        context.setLineDash([]);
        continue;
      }
      build(plot);
      if((col+row)%3!==1){
        const tx=x+92,ty=y+61;
        line(tx,ty,tx,ty-13,colors.light,2.4);
        dot(tx,ty-15,9,'#448977');
        dot(tx-3,ty-18,6,'#80ba95');
      }
    }
  }
  function outline(plot, color) {
    box(plot.x+5,plot.y+5,91,60,color+'30');
    border(plot.x + 5, plot.y + 5, 91, 60, color, 4);
  }
  function works(plot) {
    outline(plot, colors.gold);
    for (let i = 0; i < 6; i++) {
      const x = plot.x + 13 + i * 12;
      line(x, plot.y + 55, x + 18, plot.y + 15, colors.gold, 2);
    }
  }
  function windowLights(plot, time) {
    for (let i = 0; i < 8; i++) {
      if (time * 9 > i && i<6) {
        box(plot.x + 21 + i % 3 * (28+(plot.col+plot.row)%3*5)/2, plot.y + 34 - (plot.row+plot.col*3)%3*6 + Math.floor(i / 3) * 14, 6, 5, "#ffda64");
      }
    }
  }
  function transit(ms) {
    const t = progress(ms, 600, 1700);
    const start = 185;
    const end = start + 630 * t;
    line(start, 290, end, 290, colors.light, 10);
    line(start, 290, end, 290, "#fac968", 5);
    [185, 380, 610, 815].forEach(x => {
      if (x <= end) {dot(x,290,11,colors.light);dot(x,290,7,"#ffcf68")}
    });
  }
  function newBuildings(ms) {
    neighborhood(site);
    markers(site, ms, plot => outline(plot, colors.teal), 750);
    if (ms > 2150) markers(site, ms, works, 2150, 100);
    if (ms > 3500) markers(site, ms, plot => build(plot, colors.teal), 3500, 180);
  }
  function ad(plot, value, color = colors.paleTeal) {
    context.font='700 23px system-ui, sans-serif';
    const center=plot.x+51;
    const top=plot.y+7;
    polygon([[center-7,top+32],[center+7,top+32],[center,top+42]],color,null);
    label(value,center-context.measureText(value).width/2-9,top,color);
  }

  const scenes = [
    {title: 'Construcción de vivienda pública', draw: newBuildings},
    {title: 'Densificación urbana', draw(ms) {
      neighborhood();
      transit(ms);
      markers([at(2,3), at(2,4), at(3,4)], ms, (plot,t) => {
        build(plot, colors.teal, Math.ceil(t * 3));
      }, 1900);
    }},
    {title: 'Simplificación de licencias', draw(ms) {
      const plots = [at(2,2), at(2,5)];
      neighborhood(plots);
      label('Trámite ordinario', 197, 149);
      label('Trámite ágil', 594, 149);
      markers([plots[1]], ms, works, 1150);
      markers([plots[1]], ms, plot => build(plot, colors.teal), 2950);
      markers([plots[0]], ms, plot => outline(plot, colors.gold), 1250);
    }},
    {title: 'Rehabilitación de vivienda', draw(ms) {
      neighborhood();
      markers(scattered, ms, (plot,t) => {
        build(plot, colors.teal);
        windowLights(plot, t);
      }, 1050, 410);
    }},
    {title: 'Movilización de vivienda vacía', draw(ms) {
      neighborhood();
      markers(scattered, ms, plot => ad(plot, 'ALQUILER'), 1000, 370);
    }},
    {title: 'Regulación del alquiler turístico', draw(ms) {
      neighborhood();
      scattered.forEach((plot,i) => {
        const changes = i % 2 === 0 && ms > 1450 + i * 450;
        ad(plot, changes ? 'ALQUILER' : 'ESTANCIA', changes ? colors.paleTeal : colors.gold);
      });
    }},
    {title: 'Control de alquileres', draw(ms) {
      neighborhood();
      scattered.forEach((plot,i) => {
        const changed = ms > 1300 + i * 440;
        if (changed && (i === 1 || i === 3)) {
          ad(plot, 'RETIRADO', colors.red);
        } else {
          ad(plot, changed ? '780 €' : '900 €', changed ? colors.paleTeal : colors.title);
        }
      });
    }},
    {title: 'Ayudas al alquiler', draw(ms) {
      neighborhood();
      ad(at(2,4), 'ALQUILER');
      const t = progress(ms, 1250, 1600);
      line(340, 239, 340 + 165 * t, 239, colors.teal, 3);
      dot(340 + 165 * t, 239, 9, colors.paleTeal);
      if (t > .92) ad(at(2,4), 'OCUPADO');
      if (ms > 750) label('AYUDA', 280, 220, colors.gold);
    }},
    {title: 'Crecimiento de la demanda', draw(ms) {
      neighborhood();
      const t = progress(ms, 900, 2400);
      const rising = progress(ms, 2100, 1700);
      const price = Math.round((900 + 150 * rising) / 10) * 10;
      ad(at(2,4), `${price.toLocaleString('es-ES')} €`, rising > 0 ? colors.red : colors.title);
      [174, 218, 263, 309].forEach((y,i) => {
        const arrival = clamp(t * 1.6 - i * .15);
        if (!arrival) return;
        const x = 278 + arrival * (207 - i * 23);
        const py = y + (250 - y) * arrival;
        line(278, y, x, py, colors.detail, 2);
        dot(x,py-6,9,colors.light);
        dot(x,py-6,6,'#ffd3a4');
        box(x-8,py+3,16,15,colors.light);
        box(x-6,py+4,12,11,i%2?'#ffd183':'#91decc');
      });
    }},
    {title: 'Mejora del transporte', draw(ms) {
      neighborhood();
      transit(ms);
      markers([at(3,4),at(3,5),at(3,6)], ms, plot => outline(plot, colors.teal), 2450, 340);
    }},
    {title: 'Compra para alquiler público', draw(ms) {
      neighborhood();
      [at(2,3), at(2,4)].forEach((plot,i) => {
        const purchased = ms > 1500 + i * 660;
        if (purchased) build(plot, colors.teal);
        const x = plot.x + 5;
        const y = plot.y + 53;
        box(x, y, 91, 23, colors.background);
        type(purchased ? 'PÚBLICO' : 'VENTA', x + 7, y + 11, purchased ? colors.paleTeal : colors.gold, 17);
      });
    }},
    {title: 'Financiación pública', zoom: .06, draw(ms) {
      neighborhood(site);
      box(125, 143, 750, 215, colors.background);
      border(125,143,750,215,colors.title,2);
      const t = progress(ms, 1100, 1750);
      type('Partida de origen', 170, 197);
      type('Vivienda pública', 550, 197);
      box(170, 224, 290, 24, colors.plot);
      box(550, 224, 275, 24, colors.plot);
      box(170, 224, 290 - 100 * t, 24, colors.gold);
      box(550, 224, 65 + 100 * t, 24, colors.teal);
      line(464, 236, 540, 236, colors.detail, 2);
      dot(466 + 68 * t, 236, 5, colors.title);
      if (t > .97) type('Financiación asignada', 550, 295, colors.paleTeal, 21);
    }},
    {title: 'Construcción de vivienda pública', zoom: .06, draw(ms) {
      neighborhood(site);
      const split = 320 + 337 * progress(ms, 900, 2100);
      context.save();
      context.beginPath();
      context.rect(0, 0, split, 500);
      context.clip();
      newBuildings(stillTime);
      context.restore();
      line(split, 0, split, 500, colors.gold, 4);
      label('Con la medida', 129, 52);
      label('Sin la medida', 615, 52);
    }},
    {title: 'Movilización de suelo público', draw(ms) {
      neighborhood(site);
      markers(site, ms, plot => outline(plot, colors.teal));
    }}
  ];

  let elapsed = 0;
  let previousTime;
  let frame = null;
  let current = -1;

  function paint(index, ms) {
    const scene = scenes[index];
    if (current !== index) {
      current = index;
      caption.textContent = scene.title;
    }
    box(0, 0, 1000, 500, colors.background);
    context.save();
    const zoom = 1 + (scene.zoom ?? .23) * progress(ms, 380, 1100);
    context.translate(500, 250);
    context.scale(zoom, zoom);
    context.translate(-500, -250);
    scene.draw(ms);
    context.restore();

    const fade = reduced.matches ? 0 : Math.max((ms - duration + 300) / 300, 0);
    if (fade > 0) {
      context.globalAlpha = clamp(fade);
      box(0, 0, 1000, 500, colors.background);
      context.globalAlpha = 1;
    }
  }

  function tick(now) {
    frame = null;
    if (previousTime !== undefined) elapsed += Math.min(now - previousTime, 50) * playbackRate;
    previousTime = now;
    const offset = elapsed % (scenes.length * duration);
    paint(Math.floor(offset / duration), offset % duration);
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    previousTime = undefined;
    if (setup.hidden || document.hidden) return;
    if (reduced.matches) paint(0, stillTime);
    else frame = requestAnimationFrame(tick);
  }
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  new MutationObserver(sync).observe(setup, {attributes: true, attributeFilter: ['hidden']});
  paint(0, stillTime);
  sync();
})();
