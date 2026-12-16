/* Only change presentation. All inputs, validation and the final action belong to the game. */
(() => {
  const phone=matchMedia('(max-width:720px)');
  const get=id=>document.getElementById(id);
  // Short excerpts only. The catalog remains the source of the full description.
  const emphasis={
    freeze:['Mantiene la renta nominal','proporción de contratos','registro, comprobación de subidas, reclamaciones y sanciones'],
    index_cap:['subida anual de contratos vigentes','No fija la renta inicial'],
    benchmark:['renta máxima por características y zona','por debajo del alquiler actual'],
    income_cap:['en función de sus ingresos','rebaja equivalente'],
    cost_return:['alquiler por amortización','amortización anual','no al precio de mercado'],
    spain_rent:['contrato anterior','zona declarada tensionada','índice estatal de referencia'],
    germany_rent:['renta comparable local','excluir viviendas nuevas'],
    france_rent:['renta de referencia por zona','un máximo por encima de esa referencia'],
    netherlands_rent:['renta máxima','puntos por superficie','tramo libre'],
    sweden_rent:['viviendas equivalentes','No fija un techo nacional uniforme'],
    berlin_rent:['congelación de rentas','tablas de máximos'],
    voluntary_cap:['alquiler más bajo','beneficio de IRPF','no un 25 % de descuento'],
    protected_sale:['máximo de venta y reventa','precio por m² útil'],
    admin_staff:['Contrata personal técnico, jurídico y administrativo','reducir expedientes pendientes'],
    admin_parallel:['equipos estatales y autonómicos compartidos','convenios y coordinación'],
    admin_standard:['Código Técnico y exigencias ambientales','revisión normativa'],
    admin_risk:['declaración responsable','comprobación administrativa previa'],
    admin_digital:['construcción sin licencia previa','homologación al final'],
    public_build:['hasta dos millones de viviendas públicas','entre los años ocho y diez','no puedes aprobar otro programa igual'],
    ppp_build:['parcelas públicas ya aptas','de seis meses a un año'],
    cooperative:['Cede suelo limitado a cooperativas','vivienda a precio de coste'],
    land_ready:['calles, agua, saneamiento, electricidad y conexiones','hasta 200 millones de metros cuadrados'],
    upzone:['más plantas','ámbitos bien conectados','tardan décadas en renovarse'],
    infill:['uso residencial en suelo rústico o de servicios','protección ambiental'],
    industrial:['producir componentes de vivienda a escala','hasta mil millones de euros en diez años'],
    training:['formación práctica y acreditación','oficios con escasez de profesionales'],
    building_code:['materiales, huella de carbono y eficiencia energética','contenido técnico exigido'],
    rural_land:['de forma limitada','vivienda en suelo rústico','obtener autorización'],
    buy_existing:['alquiler público al 75 %','hasta el 50 % de los anuncios de venta'],
    expropriate_existing:['75 % de la renta de mercado','justiprecio estimado más el 5 %','entre uno y tres años'],
    empty_rehab:['viviendas vacías','alquiler al 75 % de mercado','hasta el 20 % de los anuncios'],
    rental_guarantee:['estructura pública de seguro','fondo para pagar impagos'],
    mediation:['orientación para propietarios e inquilinos','sin un seguro de impago'],
    rent_aid_target:['250 € al mes','hogares de bajos ingresos'],
    rent_aid_universal:['250 € mensuales','filtro de ingresos menos restrictivo'],
    housing_first:['alojamiento estable y acompañamiento social','ocupa vivienda existente'],
    legal_aid:['defensa jurídica','hogares en riesgo de desahucio'],
    mortgage_guarantee:['Avalar parte de la hipoteca','pocos ahorros para la entrada'],
    mortgage_relief:['deducción nueva por intereses','900 € al año'],
    tenant_purchase:['quienes ya ocupan una vivienda pública','descuento del 20 %'],
    eviction_moratorium:['Suspende temporalmente el lanzamiento judicial','entre tres meses y tres años','cancelar la suspensión'],
    transaction_tax_cut:['Reduce los tipos de ITP y AJD','primera vivienda'],
    supply_tax_cut:['Reduce el tipo de ICIO','coste de ejecución material'],
    vacancy_tax:['recargo fiscal','viviendas vacías injustificadamente','IRPF a personas físicas'],
    land_tax:['gravamen anual','valor del suelo','manteniendo el IBI'],
    anti_flip:['recargo','beneficio de revender una vivienda'],
    tourist_days:['Limita los días','estancias turísticas','entre una semana y tres meses'],
    tourist_licenses:['Frena las nuevas incorporaciones','sin cancelar las licencias'],
    seasonal_checks:['cuerpo especializado','número de efectivos'],
    foreign_surcharge:['impuesto adicional','compradores no residentes'],
    foreign_ban:['Impide las nuevas compras','compradores no residentes','Se activa o se desactiva'],
    transit:['zonas con vivienda más asequible','centros de empleo y servicios'],
    strategic_urban_agency:['entidad estatal','planeamiento, licencias y gestión urbanística'],
    rural_tax_zones:['IRPF y Sociedades','zonas de baja densidad','residencia real o actividad efectiva'],
    remote_work:['Mejora la conectividad','zonas con peor servicio'],
    migration_removals:['expulsiones individuales','reduce demanda','fuerte rechazo social'],
    migration_regularise:['oficinas de extranjería','resolver arraigos y permisos'],
    migration_construction:['contratación en origen','trabajadores especializados','hasta 10.000 al año'],
    migration_permits_limit:['entre el 1 % y el 100 %','nuevas entradas migratorias'],
    migration_seasonal_housing:['alojamientos temporales','migración circular'],
    migration_interior:['mudanzas, intermediación de empleo y apoyo temporal de vivienda','No reduce población'],
    migration_return:['retornar voluntariamente','presupuesto de gestión','bonificación por persona'],
    migration_remote_workers:['cupo anual','residentes de ingresos altos','umbral de ingresos'],
    sale_resale_cap:['precio de reventa','actualización anual limitada'],
    sale_cost_cap:['coste auditado','margen permitido'],
    sale_general_cap:['máximo de venta','precio de referencia','vigilancia se financia por separado'],
    regularise_existing:['legalización extraordinaria','viviendas consolidadas','La mayoría ya está ocupada']
  };
  function formatDescription(node,description,id){
    const lower=description.toLowerCase();
    const matches=(emphasis[id?.replace(/^a3_/,'')]||[]).map(phrase=>({
      start:lower.indexOf(phrase.toLowerCase()),length:phrase.length
    })).filter(m=>m.start>=0).sort((a,b)=>a.start-b.start);
    let offset=0;
    const parts=[];
    for(const {start,length} of matches){
      if(start<offset)continue;
      const strong=document.createElement('strong');
      strong.textContent=description.slice(start,start+length);
      parts.push(description.slice(offset,start),strong);
      offset=start+length;
    }
    node.replaceChildren(...parts,description.slice(offset));
  }
  const detailObserver=new MutationObserver(formatDetail);
  function formatDetail(){
    const detail=get('detail');
    if(!detail)return;
    const p=detail.querySelector('.measure-description');
    if(p&&!p.querySelector('strong'))formatDescription(p,p.textContent,detailId());
  }
  function detailId(){
    return document.querySelector('#detail [data-info^="measure:"]')?.dataset.info.slice(8);
  }
  function bindDetail(){
    detailObserver.disconnect();
    if(get('detail'))detailObserver.observe(get('detail'),{childList:true});
    formatDetail();
  }
  document.addEventListener('simulator:render',bindDetail);
  bindDetail();
  const title={intro:'La medida',config:'Configuración',impact:'Efectos previstos',pay:'Financiación',funded:'Efectos con financiación',check:'Revisión final'};
  let dialog, step='intro', active=false, measure='', steps=[];
  const observer=new MutationObserver(refresh);
  const opening=new MutationObserver(mount);
  function refresh(){
    if(!dialog?.open || !phone.matches || dialog.dataset.loading==='true')return;
    const free=get('funding-balance').textContent.trim()==='Sin gasto que financiar' && !get('policy-error').textContent.includes('Completa la financiación');
    steps=Object.keys(title).filter(key=>!free||!['pay','funded'].includes(key));
    if(!steps.includes(step))step='check';
    const index=steps.indexOf(step);
    dialog.dataset.phase=step==='funded'?'impact':step;
    dialog.toggleAttribute('data-funded',step==='funded');
    const progress=dialog.querySelector('.pg-progress');
    progress.querySelector('strong').textContent=title[step];
    progress.querySelector('span').textContent=(index+1)+' de '+steps.length;
    const line=progress.querySelector('div');
    if(line.children.length!==steps.length)line.innerHTML='<i></i>'.repeat(steps.length);
    line.style.setProperty('--distance',index*100/(steps.length-1)+'%');
    [...line.children].forEach((el,i)=>el.className=i===index?'here':i<index?'done':'');
    const next=dialog.querySelector('.pg-forward');
    next.disabled=['pay','funded'].includes(step)&&get('confirm-policy').disabled;
    dialog.querySelector('.pg-back').textContent=index?'← Atrás':'Cancelar';
    if(step==='check'){
      review();
    }
  }
  function review(){
    const box=dialog.querySelector('.pg-check');
    box.replaceChildren();
    function add(parent,tag,content){
      const node=document.createElement(tag);
      node.textContent=content;
      parent.append(node);
      return node;
    }
    function section(label,phase){
      const section=add(box,'section','');
      const heading=add(section,'h3',label);
      const edit=add(heading,'button','Editar');
      edit.type='button';
      edit.setAttribute('aria-label','Editar '+label.toLowerCase());
      edit.onclick=()=>go(phase);
      return section;
    }
    function entry(parent,label,value){
      const row=add(parent,'div','');
      add(row,'span',label);
      add(row,'strong',value);
    }
    const settings=section('Tu propuesta','config');
    for(const input of dialog.querySelectorAll('.decision-config input[type=range]')){
      if(input.closest('[hidden]'))continue;
      const group=input.closest('.modulation')||input.parentElement;
      entry(settings,input.labels?.[0]?.textContent||'Ajuste',group.querySelector('.modulation-top strong')?.textContent||input.getAttribute('aria-valuetext')||input.value);
    }
    for(const button of dialog.querySelectorAll('.decision-config :is([data-policy-enabled],[data-tax-carrier])[aria-pressed=true]')){
      if(!button.closest('[hidden]'))entry(settings,button.hasAttribute('data-tax-carrier')?'Impuesto':'Restricción',button.textContent);
    }
    const costs=dialog.querySelectorAll('.cost-grid>div');
    for(const cost of costs){
      const amount=cost.querySelector('strong')?.textContent;
      if(amount&&!cost.hidden)entry(settings,cost.querySelector('small')?.textContent||'Coste',amount);
    }
    const market=add(box,'div','');
    market.className='pg-outcome';
    for(const [i,card] of [...dialog.querySelectorAll('.policy-price-card')].entries()){
      const cell=add(market,'div','');
      cell.className=i?'sale-card':'rent-card';
      add(cell,'span',i?'Venta · 80 m²':'Alquiler · 80 m²');
      add(cell,'strong',card.querySelector('.policy-listing-price').textContent);
      add(cell,'small',card.querySelector('.policy-listing-delta').textContent.replace(' con esta decisión',''));
      const ads=dialog.querySelectorAll('.policy-listing-ads')[i];
      if(ads)add(cell,'small',ads.textContent.trim());
    }
    const sources=get('funding-summary');
    if(sources.children.length){
      const funding=section('Financiación',steps.includes('pay')?'pay':'config');
      for(const source of sources.children){
        const amount=source.querySelector('strong');
        if(amount)entry(funding,source.firstChild.textContent.trim(),amount.textContent);
        else add(funding,'p',source.textContent);
      }
    }
    const results=section('Efectos previstos',steps.includes('funded')?'funded':'impact');
    results.querySelector('button').textContent='Ver detalle';
    for(const indicator of dialog.querySelectorAll('.policy-macro-card')){
      const label=indicator.querySelector('.policy-macro-heading span:last-of-type')?.textContent;
      const delta=indicator.querySelector('.policy-macro-delta')?.firstChild?.textContent;
      if(label&&delta)entry(results,label,delta.replace(' con esta decisión','').trim());
    }
    const groups=[...dialog.querySelectorAll('#happiness-preview .impact-chip')].map(chip=>({
      name:chip.querySelector('span')?.textContent,
      value:chip.querySelector('strong')?.textContent
    })).filter(g=>g.name&&g.value);
    const number=g=>parseFloat(g.value.replace('−','-').replace(',','.'));
    groups.sort((a,b)=>number(b)-number(a));
    const changes=[groups[0],groups.at(-1)].filter((g,i)=>g&&(i?number(g)<0:number(g)>0));
    if(changes.length){
      const extremes=add(box,'aside','');
      extremes.className='pg-extremes';
      for(const group of changes){
        const up=number(group)>0;
        const item=add(extremes,'div','');
        item.className=up?'gain':'loss';
        add(item,'small',up?'Mayor mejora':'Mayor caída');
        add(item,'span',group.name);
        add(item,'strong',group.value+' puntos');
      }
    }
    const note=add(box,'details','');
    add(note,'summary','Plazos y condiciones');
    add(note,'p',get('maintenance').textContent);
    add(note,'p',get('cost-basis').textContent);
    for(const effect of dialog.querySelectorAll('.decision-flow .effect'))add(note,'p',effect.innerText||effect.textContent);
  }
  function go(to){
    if(!active||!steps.includes(to))return;
    step=to;
    refresh();
    dialog.querySelector('.workspace-body').scrollTop=0;
    dialog.querySelector('.pg-progress').focus({preventScroll:true});
  }
  function mount(){
    const next=get('policy-workspace');
    const oldScroll=dialog?.querySelector('.workspace-body')?.scrollTop||0;
    const replaced=next!==dialog;
    if(replaced){
      opening.disconnect();observer.disconnect();
      dialog=next;
      opening.observe(dialog,{attributes:true,attributeFilter:['open','data-loading']});
    }
    if(!dialog.open || !phone.matches){
      active=false;delete dialog.dataset.phase;
      return;
    }
    if(dialog.dataset.loading==='true')return;
    const name=get('policy-title').textContent;
    const resume=active&&measure===name;
    if(!resume)step='intro';
    active=true;measure=name;
    const head=dialog.querySelector('.workspace-head'),footer=dialog.querySelector('.workspace-footer');
    if(!dialog.querySelector('.pg-progress')){
      head.insertAdjacentHTML('afterend','<section class="pg-progress" tabindex="-1" aria-live="polite"><strong></strong><span></span><div aria-hidden="true"></div></section>');
      dialog.querySelector('.workspace-body').insertAdjacentHTML('afterbegin','<section class="pg-intro"><p></p></section><section class="pg-check"></section>');
      footer.insertAdjacentHTML('beforeend','<button type="button" class="pg-back">← Atrás</button><button type="button" class="pg-forward">Siguiente →</button>');
      dialog.querySelector('.pg-back').onclick=()=>step==='intro'?get('close-policy').click():go(steps[steps.indexOf(step)-1]);
      dialog.querySelector('.pg-forward').onclick=()=>go(steps[steps.indexOf(step)+1]);
    }
    const card=[...document.querySelectorAll('.mobile-policy-card')].find(el=>el.querySelector('h3').textContent.trim()===name.trim());
    // Editing a queued measure need not change the selected desktop card.
    const selected=document.querySelector('#detail .detail-top h3')?.firstChild?.textContent.trim()===name.trim();
    const model=window.SIM_CATALOG?.measures?.[card?.dataset.index];
    const full=selected&&document.querySelector('#detail .measure-description')?.textContent;
    const description=full||model?.selection_description||model?.explanation||card?.querySelector('p')?.textContent||get('policy-explanation').textContent;
    const intro=dialog.querySelector('.pg-intro');
    const id=selected?detailId():model?.id||window.SIM_REMOTE?.view?.presentation?.cards?.[card?.dataset.index]?.id;
    formatDescription(intro.querySelector('p'),description,id);
    intro.querySelector('figure')?.remove();
    const scene=card?.querySelector('figure')?.cloneNode(true);
    if(scene){
      scene.classList.add('is-playing');
      intro.prepend(scene);
    }
    observer.disconnect();
    for(const id of ['funding-balance','policy-error','funding-summary','cost-total'])observer.observe(get(id),{childList:true,subtree:true,characterData:true});
    observer.observe(get('confirm-policy'),{attributes:true,attributeFilter:['disabled']});
    refresh();
    if(replaced&&resume)dialog.querySelector('.workspace-body').scrollTop=oldScroll;
  }
  document.addEventListener('simulator:render',()=>queueMicrotask(mount));
  phone.addEventListener('change',mount);
  window.SIM_PHONE_STEPS={tutorial(phase){
    mount();
    go(phase);
  }};
  mount();
})();
