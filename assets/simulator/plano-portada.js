(() => {
  const setup = document.getElementById('setup');
  const canvas = document.getElementById('plano-barrio');
  const caption = document.getElementById('plano-medida');
  const viewport = canvas.parentElement;
  const context = canvas.getContext('2d');
  if (!context) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const colors = {
    background: '#182e4b', plot: '#253f60', building: '#405d80',
    detail: '#7894b1', light: '#eaf3ff', teal: '#249b91',
    paleTeal: '#9de3d7', gold: '#edbc62', red: '#fa9f98'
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
  const titleHold = 1400;
  const titleTravel = 480;
  const sceneDuration = 6900;
  const duration = titleHold + titleTravel + sceneDuration;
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
  function type(value, x, y, color = colors.light, size = 23) {
    context.font = `700 ${size}px system-ui, sans-serif`;
    context.fillStyle = color;
    context.textBaseline = 'middle';
    context.fillText(value, x, y);
  }
  function label(value, x, y, color = colors.light) {
    context.font = '700 23px system-ui, sans-serif';
    box(x, y, context.measureText(value).width + 20, 34, colors.background);
    type(value, x + 10, y + 17, color);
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
  function build(plot, color = colors.building, floors = 0) {
    const {x, y, width, height} = plot;
    box(x + 13, y + 12, width, height + floors * 6, color);
    box(x + 18, y + 17, width - 10, 3, colors.detail);
    for (let i = 0; i < floors; i++) {
      line(x + 15, y + height + 12 + i * 6, x + width + 10, y + height + 12 + i * 6, colors.paleTeal, 2);
    }
    box(x + 23, y + height + floors * 6 + 4, 8, 8, colors.background);
  }
  function neighborhood(empty = []) {
    parcels.forEach(plot => {
      box(plot.x, plot.y, 101, 70, colors.plot);
      if (empty.includes(plot)) {
        border(plot.x + 5, plot.y + 5, 91, 60, colors.detail, 1);
      } else {
        build(plot);
      }
    });
  }
  function outline(plot, color) {
    border(plot.x + 5, plot.y + 5, 91, 60, color, 3);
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
      if (time * 9 > i) {
        box(plot.x + 18 + i % 4 * 9, plot.y + 22 + Math.floor(i / 4) * 8, 5, 4, colors.gold);
      }
    }
  }
  function transit(ms) {
    const t = progress(ms, 600, 1700);
    const start = 185;
    const end = start + 630 * t;
    line(start, 290, end, 290, colors.gold, 6);
    [185, 380, 610, 815].forEach(x => {
      if (x <= end) dot(x, 290, 9, colors.gold);
    });
  }
  function newBuildings(ms) {
    neighborhood(site);
    markers(site, ms, plot => outline(plot, colors.teal), 750);
    if (ms > 2150) markers(site, ms, works, 2150, 100);
    if (ms > 3500) markers(site, ms, plot => build(plot, colors.teal), 3500, 180);
  }
  function ad(plot, value, color = colors.paleTeal) {
    label(value, plot.x + 8, plot.y + 7, color);
  }

  const scenes = [
    {title: 'Movilización de suelo público', draw(ms) {
      neighborhood(site);
      markers(site, ms, plot => outline(plot, colors.teal));
    }},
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
      label('Trámite ordinario', 263, 151);
      label('Trámite ágil', 621, 151);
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
          ad(plot, changed ? '780 €' : '900 €', changed ? colors.paleTeal : colors.light);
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
      ad(at(2,4), `${price.toLocaleString('es-ES')} €`, rising > 0 ? colors.red : colors.light);
      [174, 218, 263, 309].forEach((y,i) => {
        const arrival = clamp(t * 1.6 - i * .15);
        if (!arrival) return;
        const x = 278 + arrival * (240 - i * 19);
        const py = y + (250 - y) * arrival;
        line(278, y, x, py, colors.detail, 2);
        dot(x, py, 7, colors.gold);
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
    {title: 'Financiación pública', draw(ms) {
      neighborhood(site);
      box(125, 143, 750, 215, colors.background);
      const t = progress(ms, 1100, 1750);
      type('Partida de origen', 170, 197);
      type('Vivienda pública', 550, 197);
      box(170, 224, 290, 24, colors.plot);
      box(550, 224, 275, 24, colors.plot);
      box(170, 224, 290 - 100 * t, 24, colors.gold);
      box(550, 224, 65 + 100 * t, 24, colors.teal);
      line(464, 236, 540, 236, colors.detail, 2);
      dot(466 + 68 * t, 236, 5, colors.light);
      if (t > .97) type('Financiación asignada', 550, 295, colors.paleTeal, 21);
    }},
    {title: 'Construcción de vivienda pública', draw(ms) {
      neighborhood(site);
      const split = 320 + 337 * progress(ms, 900, 2100);
      context.save();
      context.beginPath();
      context.rect(0, 0, split, 500);
      context.clip();
      newBuildings(stillTime);
      context.restore();
      line(split, 0, split, 500, colors.gold, 4);
      label('Con la medida', 264, 52);
      label('Sin la medida', 615, 52);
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
    const opening = reduced.matches ? 0 : 1 - progress(ms, titleHold, titleTravel);
    viewport.style.setProperty('--plano-apertura', opening);
    const sceneTime = reduced.matches ? ms : Math.max(0, ms - titleHold - titleTravel);
    box(0, 0, 1000, 500, colors.background);
    context.save();
    const zoom = 1 + .26 * progress(sceneTime, 380, 1100);
    context.translate(500, 250);
    context.scale(zoom, zoom);
    context.translate(-500, -250);
    scene.draw(sceneTime);
    context.restore();

    const fade = reduced.matches ? 0 : Math.max((sceneTime - sceneDuration + 300) / 300, 0);
    if (fade > 0) {
      context.globalAlpha = clamp(fade);
      box(0, 0, 1000, 500, colors.background);
      context.globalAlpha = 1;
    }
  }

  function tick(now) {
    frame = null;
    if (previousTime !== undefined) elapsed += Math.min(now - previousTime, 50);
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
    if (reduced.matches) paint(1, stillTime);
    else frame = requestAnimationFrame(tick);
  }
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  new MutationObserver(sync).observe(setup, {attributes: true, attributeFilter: ['hidden']});
  paint(0, stillTime);
  sync();
})();
