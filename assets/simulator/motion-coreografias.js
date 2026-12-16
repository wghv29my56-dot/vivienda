window.drawMeasureMotion = (ctx, scene, ms) => {
  const paper='#f4f6f9', ink='#1d3556', block='#dce6ef', blue='#526a86';
  const teal='#198479', gold='#a0681c', muted='#879db3', rule='#c5d2df';
  const softTeal='#d4ece7', softGold='#f2e3c9';
  const ease=(start,length=1000)=>{
    const r=Math.max(0,Math.min(1,(ms-start)/length));
    return r*r*(3-2*r);
  };
  const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  const line=(points,color,width=4)=>{
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
  };
  const dot=(x,y,r,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();};
  function text(value,x,y,color=ink,size=28) {
    ctx.font=`700 ${size}px system-ui, sans-serif`;ctx.textAlign='left';
    ctx.fillStyle=color;ctx.fillText(value,x,y);
  }
  function building(x,y,w,h,color,windows=true) {
    rect(x,y,w,h,color);
    if(windows) for(let fy=12;fy<h-7;fy+=18)for(let fx=10;fx<w-7;fx+=18)rect(x+fx,y+fy,6,6,paper);
  }
  function parcels() {
    for(let row=0;row<3;row++)for(let col=0;col<10;col++){
      const x=30+col*116,y=73+row*77;
      rect(x,y,96,60,block);
      building(x+13,y+10,31+(row+col)%3*8,24,'#b1c3d5',false);
    }
  }
  const {kind,from,to,mode}=scene;
  const t=ease(950,1800);
  rect(0,0,1200,380,paper);
  text(from,52,46,blue,24);
  line([[52,60],[1148,60]],rule,1);
  line([[52,321],[1148,321]],rule,1);
  text(to,52,356,ink,27);

  const draw={
    curve(){
      const paths={flat:[0,0,0,0,0],step:[0,0,17,17,34],drop:[0,-50,-50,-50,-50],resale:[0,10,20,30,40],cap:[0,20,35,35,35]};
      const values=paths[mode];
      line([[120,100],[120,283],[1080,283]],muted,2);
      const points=values.map((v,i)=>[140+220*i,223-v]);
      line(values.map((_,i)=>[140+220*i,223-i*28]),muted,3);
      const limit=mode==='drop'?273:mode==='flat'?223:188;
      for(let x=140;x<1040;x+=30)line([[x,limit],[x+15,limit]],gold,2);
      ctx.save();ctx.beginPath();ctx.rect(115,85,950*t+25,212);ctx.clip();
      line(points,teal,7);points.forEach(([x,y])=>dot(x,y,7,teal));ctx.restore();
    },
    bars(){
      const heights=mode==='margin'?[62,89,114,127,162]:[83,92,107,126,150];
      heights.forEach((v,i)=>rect(170+i*181,284-v,112,v,i===2?teal:block));
      const y=284-heights[2]-(mode==='margin'?24:0);
      line([[114,y],[114+956*t,y]],gold,5);
      if(mode==='margin')rect(532,y,112,24*t,gold);
    },
    budget(){
      const [before,after]=({share:[.77,.35],guarantee:[.47,.74],refund:[.8,.61],cut:[.72,.49],add:[.57,.82]})[mode];
      rect(104,150,992,82,block);
      rect(104,150,992*before,82,muted);
      rect(104,150,992*(before+(after-before)*t),82,mode==='add'?gold:teal);
      line([[104+992*before,126],[104+992*before,253]],ink,2);
      if(mode==='guarantee')rect(104+992*before,150,992*(after-before)*t,82,gold);
      text(mode==='share'?'Renta / ingresos':mode==='guarantee'?'Parte avalada':mode==='refund'?'Deducción':mode==='add'?'Recargo':'Rebaja fiscal',104,113,gold,23);
    },
    formula(){
      const operands={rent:['AMORTIZACIÓN','RENTABILIDAD','RENTA / MES'],complement:['REFERENCIA','COMPLEMENTO','RENTA MÁXIMA'],sale:['COSTE AUDITADO','MARGEN','PRECIO MÁXIMO']}[mode];
      operands.forEach((s,i)=>{
        const x=80+i*365;
        const y=191+(1-ease(i*520,750))*24;
        rect(x,y-48,285,88,i===2?softTeal:block);
        text(s,x+17,y+3,ink,25);
        if(i<2)text(i===0?'+':'=',x+307,196,gold,36);
      });
    },
    score(){
      ['Superficie','Equipamiento','Eficiencia'].forEach((s,i)=>{
        const y=120+i*65;
        text(s,91,y,ink,24);
        rect(310,y-23,520,24,block);
        rect(310,y-23,[450,325,255][i]*ease(400+i*430,950),24,teal);
      });
      text('PUNTOS',912,196,gold,32);
    },
    balance(){
      const y=175, tilt=(mode==='negotiation'?65:-48)*(1-t);
      line([[290,y+tilt],[910,y-tilt]],teal,7);
      line([[600,y],[550,280],[650,280],[600,y]],blue,4);
      [290,910].forEach((x,i)=>{
        const py=y+(i?-tilt:tilt);
        line([[x,py],[x-75,py+58],[x+75,py+58],[x,py]],gold,3);
      });
    },
    exchange(){
      building(124,133,145,132,muted);
      building(931,133,145,132,muted);
      line([[286,155],[900,155]],muted,2);
      line([[286,226],[900,226]],muted,2);
      rect(290+510*t,133,92,44,softTeal);
      rect(805-510*t,204,92,44,softGold);
      text('PACTO',305+510*t,162,ink,20);
      text('IRPF',825-510*t,233,ink,20);
    },
    contract(){
      const x=437, y=85;
      rect(x,y,326,215,block);
      for(let i=0;i<5;i++)rect(x+27,y+30+i*25,155+i%2*72,4,muted);
      const stamps={zone:'ZONA TENSIONADA',protected:'VENTA PROTEGIDA',reverse:'CONTROL POSTERIOR',stamp:'PERMISO RESUELTO'};
      ctx.save();ctx.globalAlpha=t;ctx.translate(610,242-34*(1-t));ctx.rotate(-.08);
      line([[-119,-26],[119,-26],[119,25],[-119,25],[-119,-26]],teal,4);
      text(stamps[mode],-106,7,teal,20);ctx.restore();
    },
    queue(){
      const lanes=mode==='parallel'?3:1;
      for(let i=0;i<10;i++){
        const a=ease(740+i*115,1450);
        const x=110+(i%5)*104+a*(642-(i%5)*70);
        const y=111+Math.floor(i/5)*65+(i%lanes)*16;
        const blocked=['gate','quota'].includes(mode)&&i>4;
        const px=blocked?Math.min(x,680):x;
        rect(px,y,53,64,a>.7&&!blocked?softTeal:block);
        for(let r=0;r<3;r++)rect(px+10,y+13+r*11,30,3,blue);
      }
      if(['gate','quota','review'].includes(mode))line([[742,94],[742,287]],gold,5);
      if(mode==='training')text('ACREDITACIÓN',848,277,teal,23);
    },
    network(){
      parcels();
      const route=mode==='hub'?[[600,184],[335,120],[165,237],[600,184],[902,121],[1040,247]]:
        mode==='utility'?[[120,245],[400,245],[400,129],[745,129],[745,245],[1080,245]]:
        mode==='signal'?[[165,250],[380,190],[600,162],[835,190],[1035,250]]:
        [[120,247],[368,247],[503,145],[802,145],[1060,116]];
      ctx.save();ctx.beginPath();ctx.rect(65,72,1090*t,242);ctx.clip();
      line(route,teal,7);route.forEach(([x,y])=>dot(x,y,10,gold));ctx.restore();
      if(mode==='signal')for(let i=1;i<=3;i++){
        ctx.beginPath();ctx.arc(600,164,i*25*t,Math.PI,0);ctx.strokeStyle=gold;ctx.lineWidth=2;ctx.stroke();
      }
    },
    checklist(){
      for(let i=0;i<5;i++){
        const y=97+i*43;
        rect(156,y,820,20,block);rect(185,y+7,165+(i*113)%480,5,blue);
        const active=ease(650+i*300,430);
        if(active>.1){
          const color=mode==='audit'&&i===3?gold:teal;
          if(mode==='remove'&&i%2)rect(156,y,820*active,20,paper);
          else line([[976,y+8],[991,y+20],[1023,y-9]],color,5);
        }
      }
    },
    construction(){
      line([[80,281],[1120,281]],blue,3);
      [175,415,655,895].forEach((x,i)=>{
        const a=ease(900+i*320,mode==='height'?700:1220);
        const base=mode==='height'?65:mode==='repair'?106:15;
        const h=base+(mode==='repair'?0:108+i%2*21)*a;
        building(x,281-h,124,h,mode==='repair'&&a<.7?muted:teal);
        if(mode==='repair')for(let j=0;j<5*a;j++)rect(x+12+j*20,201,8,7,gold);
        if(mode==='modules'&&a<1)rect(x,116-45*(1-a),124,19,gold);
      });
      if(mode==='inspect'&&t>.92)text('HOMOLOGACIÓN',826,112,gold,22);
      if(mode==='coop')text('SUELO CEDIDO',80,106,gold,23);
    },
    plots(){
      parcels();
      const areas={lease:[12,13,22],mixed:[7,15,23,26],rural:[1,23],tax:[11,12,21,22],zones:[4,5,14,15,24,25],ruralTax:[0,1,10,11,20]}[mode];
      areas.forEach((i,j)=>{
        const x=30+i%10*116,y=73+Math.floor(i/10)*77,a=ease(700+j*220,700);
        if(a>0){rect(x,y,96*a,5,mode==='tax'?gold:teal);rect(x,y,5,60*a,mode==='tax'?gold:teal);}
        if(a>.8&&mode==='tax')text('SUELO',x+8,y+50,gold,17);
      });
    },
    stock(){
      const tags={buy:['VENTA','PÚBLICO'],transfer:['PRIVADA','PÚBLICO'],tenant:['ALQUILER','PROPIEDAD'],tax:['VACÍA','RECARGO'],register:['SIN REGISTRO','REGISTRADA']}[mode];
      for(let i=0;i<5;i++){
        const x=81+i*220,a=ease(950+i*330,630), selected= i<3&&a>.5;
        building(x+25,120,112,112,selected?teal:muted);
        text(tags[Number(selected)],x,275,selected?teal:ink,22);
      }
    },
    fallback(){
      const y=174;
      line([[142,y],[470,y]],gold,6);
      line([[535,y],[1060,y]],muted,3);
      line([[470,y],[470,260],[800,260],[800,y],[800+260*t,y]],teal,6);
      text('Pago del contrato',142,135,ink,24);
      text('Fondo público',503,248,teal,24);
      dot(470+330*t,260,11,teal);
    },
    grants(){
      for(let i=0;i<24;i++){
        const x=164+i%8*116,y=105+Math.floor(i/8)*62;
        const covered=(mode==='wide'?i%5!==0:i%4===0);
        building(x,y,54,38,covered&&ease(700+i*90,500)>.5?teal:muted);
      }
    },
    calendar(){
      const limits={support:8,pause:6,threshold:13,days:4};
      for(let i=0;i<16;i++){
        const x=118+i%8*122,y=110+Math.floor(i/8)*84;
        const active=i<Math.round(limits[mode]*t);
        rect(x,y,100,62,active?(mode==='threshold'?softGold:softTeal):block);
        text(String(i+1).padStart(2,'0'),x+16,y+40,active?ink:blue,23);
      }
      if(mode==='pause'&&t>.8)text('II',1099,272,gold,38);
    },
    route(){
      parcels();
      const reverse=mode==='return', round=mode==='loop';
      const routes=({direct:[[125,159],[430,265],[765,245],[1070,135]],work:[[125,122],[370,122],[700,250],[1065,250]],return:[[1070,238],[790,238],[440,123],[130,123]],loop:[[135,150],[900,150],[1020,230],[135,230]]})[mode]||[[130,190],[409,190],[655,152],[1050,152]];
      line(routes,muted,5);
      const count=mode==='single'?1:mode==='gate'?3:5;
      for(let i=0;i<count;i++){
        const a=ease(400+i*180,1750);
        const p=Math.min(mode==='gate'?.57:mode==='throttle'&&i>1?.48:.999,a)*(routes.length-1);
        const j=Math.floor(p), f=p-j;
        const [x,y]=routes[j], [nx,ny]=routes[j+1];
        dot(x+(nx-x)*f,y+(ny-y)*f+i*10,8,mode==='gate'?gold:teal);
      }
      if(mode==='gate')line([[670,111],[670,228]],gold,8);
      if(round||reverse)dot(routes.at(-1)[0],routes.at(-1)[1],12,gold);
    }
  };
  draw[kind]();
};
