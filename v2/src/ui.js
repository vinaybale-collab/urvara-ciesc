'use strict';
const e=CIESC,$=id=>document.getElementById(id);
let answers={}, step=0, projectInput={state:'Karnataka',unit:'acre',parcels:[{habitat:'evergreen'}]}, sample=false, projectSample=false;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt=(x,d=2)=>x==null?'Unknown':x.toLocaleString('en-IN',{maximumFractionDigits:d});
const metric=(key,val)=>'<div class="metric"><span>'+esc(key)+'</span><b>'+esc(val)+'</b></div>';
const button=(id,label,style='link-btn')=>'<button type="button" class="'+style+'" id="'+id+'">'+label+'</button>';
const primary=(id,label)=>button(id,label,'btn btn--amber');
const title=(k,t,h)=>'<div class="kicker">'+k+'</div><h1 class="question__title" tabindex="-1">'+t+'</h1><p class="question__sub">'+h+'</p>';
const aside=(label,num,unit,more)=>'<aside class="live-counter visible"><div class="live-counter__label">'+label+'</div><div class="live-counter__value" id="counter">'+num+'</div><div class="live-counter__unit">'+unit+'<hr>'+more+'</div></aside>';
function show(mode,body,side=''){
  for(const id of ['person','reserve','method'])$(id).setAttribute('aria-pressed',id===mode);
  $('err').textContent='';
  $('app').innerHTML='<div class="quiz__layout"><div>'+body+'</div>'+side+'</div>';
  window.scrollTo(0,0);
  document.querySelector('h1')?.focus({preventScroll:true});
}
function fail(err){$('err').textContent=err.message;$('err').focus()}
function field(k,label,value,unit='',max=1e8,kind='number'){
  const attr=kind==='number'?' min="'+(k==='residents'?1:0)+'" max="'+max+'" step="'+(k==='residents'?'1':'any')+'" inputmode="decimal"':' maxlength="300"';
  return '<label class="line"><span>'+esc(label)+'</span><input type="'+kind+'" name="'+k+'" value="'+esc(value)+'" '+attr+(k==='residents'?' required':'')+'>'+(unit?'<small>'+unit+'</small>':'')+'</label>';
}
function quiz(){
  const g=e.groups[step],pct=100*(step+1)/e.groups.length;
  const pattern=step===3&&answers.dietPattern;
  const chooser=step!==3?'':'<label class="line"><span>Food method</span><select id="diet"><option value="">Enter individual foods</option>'+Object.entries(e.diets).map(([k,v])=>'<option value="'+k+'" '+(pattern===k?'selected':'')+'>'+esc(v[0])+'</option>').join('')+'</select></label><p>Choose a typical Indian diet above for a quick estimate, or enter purchases for a land estimate. Switching to a pattern replaces itemised food entries.</p>';
  show('person','<div class="progress-wrap"><div class="progress"><span>Last 12 months</span><span>Step '+(step+1)+' / 6</span></div><div class="progress__track"><div class="progress__fill" style="width:'+pct+'%"></div></div></div>'+
    title(sample?'Example household · editable':'Personal footprint',g.title,g.hint)+
    '<form id="quiz">'+chooser+(pattern?'<p>Using a group average of '+e.diets[pattern][1]+' kg CO₂e per day. This skips the next food step.</p>':g.fields.map(([k,l,u,m])=>field(k,l,answers[k],u,m)).join(''))+
    (step<5&&!pattern?button('zeros','Set blanks here to zero'):'')+
    '<div class="actions">'+button('back',step?'← Back':'Clear answers')+'<button class="btn btn--amber">'+(step===5?'See my results':'Continue →')+'</button></div></form>',
    aside('Climate estimate only','—','kg CO₂e a year from the activities entered. See the full results for water, food land and biodiversity.',
    ['One unit on an Indian electricity bill is 1 kWh. A standard domestic LPG refill holds 14.2 kg. A kilolitre is 1,000 litres.',
    'For example, 600 km per month at 15 km/L shared equally with one other rider means 20 litres for you.',
    'A return flight with a connection each way has four legs. Count your seat once on each leg.',
    'For a 500 ml milk packet shared equally by two people each day, enter roughly 1.75 kg per week.',
    'Land use varies greatly by production system. Leave unknown items blank.',
    'For example, a phone with 60 kg of manufacturing emissions bought this year counts once.'][step]+
    (step===0?'<hr>'+button('example','Try an example →'):'')+'<p>Calculations run in this tab.</p>'));
  function read(){
    if(!pattern)for(const [k] of g.fields){
      const v=$('quiz').elements[k].value;
      if(v==='')delete answers[k];else answers[k]=Number(v);
    }
    try{$('counter').textContent=fmt(e.footprint(answers).kgCO2e,0)}catch{$('counter').textContent='—'}
  }
  read();$('quiz').oninput=read;
  if($('diet'))$('diet').onchange=()=>{
    if($('diet').value){
      answers.dietPattern=$('diet').value;
      for(const [key] of e.groups[3].fields.concat(e.groups[4].fields))delete answers[key];
    }else delete answers.dietPattern;
    quiz();
  };
  if($('zeros'))$('zeros').onclick=()=>{for(const [k] of g.fields)if(k!=='residents'&&!$('quiz').elements[k].value)$('quiz').elements[k].value=0;read()};
  $('back').onclick=()=>{if(step)step-=step===5&&answers.dietPattern?2:1;else{answers={};sample=false}quiz()};
  if($('example'))$('example').onclick=()=>{answers={...e.examplePerson};sample=true;personalResult()};
  $('quiz').onsubmit=ev=>{ev.preventDefault();read();if(step<5){step+=pattern?2:1;quiz()}else personalResult()};
}
function output(x,r){
  return '<details><summary>API request and calculation record</summary><pre>'+esc(JSON.stringify({request:x,response:r},null,2))+'</pre></details>';
}
function personalResult(){
  try{
    const r=e.footprint(answers),b=r.benchmark,driver=r.drivers[0];
    show('person',title(sample?'Example · annual results':'Your year in review','Your covered activities',r.activityCoverage.answered+' of '+r.activityCoverage.total+' quantities entered. Blank answers are excluded.')+
      metric('Emissions',fmt(r.kgCO2e/1000,3)+' t CO₂e')+metric('Food production',r.foodLandAcreYears==null?'Unknown':fmt(r.foodLandAcreYears,3)+' acre-years')+
      metric('Home plot share',r.residentialAcres==null?'Unknown':fmt(r.residentialAcres,4)+' acres')+metric('Home water',r.householdWaterM3PerPersonYear==null?'Unknown':fmt(r.householdWaterM3PerPersonYear)+' m³')+
      (r.biodiversity?'<h3>Annual biodiversity pressure</h3>'+metric('Modelled abundance shortfall',fmt(r.biodiversity.msaLossAcreYears,3)+' MSA acre-years')+'<p>This estimates how much less common the original species are on the land used for your food. Different farming methods give '+fmt(r.biodiversity.cases.extensive,3)+' to '+fmt(r.biodiversity.cases.intensive,3)+'. This excludes farmed fish and does not measure extinctions.</p>':'')+
      (r.dietWaterM3Year?metric('Diet · blue water',fmt(r.dietWaterM3Year.blue)+' m³')+metric('Diet · green water',fmt(r.dietWaterM3Year.green)+' m³'):'')+
      (driver?'<h3>Climate contributions</h3>'+r.categoryTotals.filter(d=>d.kgCO2e>0).map(d=>metric(d.label,fmt(d.kgCO2e,1)+' kg · '+fmt(100*d.fraction,1)+'%')+'<div class="bar"><i style="width:'+100*d.fraction+'%"></i></div>').join('')+
      '<p>A 10% reduction in emissions from “'+esc(driver.label)+'” would lower this estimate by '+fmt(driver.kgCO2e/10,1)+' kg CO₂e, all else equal.</p>':'')+
      '<details><summary>Coverage and assumptions</summary>'+r.caveats.map(c=>'<p>'+c+'</p>').join('')+'<p>Missing inputs · '+(r.missing.join(', ')||'none')+'</p></details>'+
      output(answers,r)+'<div class="actions">'+button('new','Start over')+primary('edit','Review answers')+'</div>',
      aside('Annual climate comparison',fmt(r.climateAcres),'acres of intact tropical forest at the Borneo study’s average above-ground carbon gain.',
        'The study’s faster and slower rates give '+fmt(b.fast.acres)+' to '+fmt(b.slow.acres)+' acres. A Western Ghats plot average gives '+fmt(b.westernGhats.acres)+'.<p>This is a scale comparison. It says nothing about actual land cleared or required for an offset.</p>'));
    $('edit').onclick=()=>{step=0;quiz()};$('new').onclick=()=>{sample=false;answers={};step=0;quiz()};
  }catch(err){fail(err)}
}
const pick=(name,label,opts,value)=>'<label class="line"><span>'+label+'</span><select name="'+name+'">'+opts.map(k=>'<option value="'+k+'" '+(value===k?'selected':'')+'>'+k.replace(/([A-Z])/g,' $1').toLowerCase()+'</option>').join('')+'</select></label>';
function parcel(p,i){
  const rates=projectInput.state?.trim().toLowerCase()==='karnataka'?e.regional[p.habitat]:null;
  return '<fieldset id="p'+i+'"><legend>Parcel '+(i+1)+'</legend>'+field('name','Parcel name',p.name,'',0,'text')+
    pick('habitat','Habitat',e.habitats,p.habitat)+field('area','Area',p.area,projectInput.unit)+
    '<p>Condition relative to a local reference, from 0 to 1. Leave all three blank if unassessed.</p>'+
    e.conditionFields.map((k,j)=>field(k,['Native species composition','Habitat structure','Ecological function'][j],p.condition?.[k],'',1)).join('')+
    field('reference','Reference site and evidence',p.reference,'',0,'text')+
    '<details><summary>Annual biodiversity model · optional</summary><p>Use a terrestrial polygon estimate for one year. Enter a comparable no-project scenario only if available.</p>'+
    field('year','Model year',p.annualMSA?.year,'',2100)+field('mean','Mean species abundance',p.annualMSA?.mean,'0 to 1',1)+
    field('withoutProject','Without the project',p.annualMSA?.withoutProject,'0 to 1',1)+field('source','Model, release and boundary',p.annualMSA?.source,'',0,'text')+'</details>'+
    (rates?'<p>Which services reach identifiable beneficiaries?</p>'+Object.entries(e.services).map(([k,label],j)=>rates[j+1]===null?'':'<label class="tick"><input type="checkbox" value="'+k+'" '+(p.services?.includes(k)?'checked':'')+'>'+label+'</label>').join('')+
    field('beneficiaries','Who benefits and where?',p.beneficiaries,'',0,'text')+
    field('overlapReview','For multiple services, how are benefits distinct?',p.overlapReview,'',0,'text'):'<p>Regional prices unavailable. Use the API for site-specific physical flows.</p>')+
    (projectInput.parcels.length>1?button('remove'+i,'Remove parcel'):'')+'</fieldset>';
}
function reserve(){
  const x=projectInput;
  show('reserve',title(projectSample?'Illustrative reserve · editable':'Reserve assessment','What is inside the boundary?','Enter non-overlapping parcels in India. Exclude buildings, roads and other unassessed areas.')+
    '<form id="project">'+field('state','State',x.state,'',0,'text')+field('district','District',x.district,'',0,'text')+
    '<p>Optional location for a 2015 landscape check in the Kodagu region.</p>'+
    field('latitude','Latitude',x.location?.latitude,'° N',90)+field('longitude','Longitude',x.location?.longitude,'° E',180)+
    pick('unit','Area unit',['acre','ha'],x.unit)+field('boundaryArea','Whole site',x.boundaryArea,x.unit)+field('excludedArea','Excluded area',x.excludedArea,x.unit)+
    x.parcels.map(parcel).join('')+button('add','+ Add parcel')+'<div class="actions">'+button('clear','Reset')+'<button class="btn btn--amber">Assess reserve →</button></div></form>',
    aside('Reserve assessment',x.parcels.length,'habitat parcel'+(x.parcels.length===1?'':'s'),'Digital records are sufficient for a screening estimate. The Karnataka screen uses 2019 values from the state ecosystem accounts. Select services only where there is a plausible beneficiary.<hr>'+button('demo','Try the two-service seven-acre example →')+'<p>Use the API for projections and site valuations. The public API does not offer ESVD comparisons.</p>'));
  const form=$('project');
  const read=(box,k)=>{const el=box.elements[k];return el.value===''?undefined:el.type==='number'?Number(el.value):el.value};
  function sync(){
    for(const k of ['state','district','unit','boundaryArea','excludedArea'])x[k]=read(form,k);
    const latitude=read(form,'latitude'),longitude=read(form,'longitude');
    x.location=latitude==null&&longitude==null?undefined:{latitude,longitude};
    x.parcels=x.parcels.map((_,i)=>{
      const box=$('p'+i),p={};
      for(const k of ['name','area','habitat','reference'])p[k]=read(box,k);
      const msa=Object.fromEntries(['year','mean','withoutProject','source'].map(k=>[k,read(box,k)]));
      if(Object.values(msa).some(v=>v!=null))p.annualMSA=msa;
      const condition=Object.fromEntries(e.conditionFields.map(k=>[k,read(box,k)]));
      if(Object.values(condition).some(v=>v!=null))p.condition=condition;
      const services=Array.from(box.querySelectorAll('input[type="checkbox"]:checked'),el=>el.value);
      if(services.length){p.services=services;p.beneficiaries=read(box,'beneficiaries');p.overlapReview=read(box,'overlapReview')}
      return p;
    });
  }
  form.oninput=ev=>{if(ev.target.tagName!=='SELECT')sync()};
  form.onchange=ev=>{
    const previous=x.unit;
    sync();
    if(ev.target.name==='unit'&&previous!==x.unit){
      const scale=x.unit==='ha'?e.acreHa:1/e.acreHa;
      for(const k of ['boundaryArea','excludedArea'])if(x[k]!=null)x[k]*=scale;
      for(const p of x.parcels)if(p.area!=null)p.area*=scale;
    }
    if(['unit','state','habitat'].includes(ev.target.name)){
      if(ev.target.name==='habitat'||ev.target.name==='state')x.parcels.forEach((p,i)=>{
        if(ev.target.name==='state'||$('p'+i).contains(ev.target)){delete p.services;delete p.beneficiaries;delete p.overlapReview}
      })
      reserve();
    }
  };
  x.parcels.forEach((_,i)=>{if($('remove'+i))$('remove'+i).onclick=()=>{x.parcels.splice(i,1);reserve()}});
  $('add').onclick=()=>{x.parcels.push({habitat:'evergreen'});reserve();$('p'+(x.parcels.length-1)).scrollIntoView({block:'center'})};
  $('clear').onclick=()=>{projectSample=false;projectInput={state:'Karnataka',unit:'acre',parcels:[{habitat:'evergreen'}]};reserve()};
  $('demo').onclick=()=>{projectSample=true;projectInput=structuredClone(e.exampleProject);for(const p of projectInput.parcels)delete p.scenario;reserve()};
  form.onsubmit=ev=>{
    ev.preventDefault();sync();
    try{
      const data=JSON.parse(JSON.stringify(x)),r=e.project(data);
      show('reserve',title(projectSample?'Illustration only':'Current reserve',esc(r.district)+' · '+esc(r.state),'Annual services at regional rates, where available.')+
        metric('Inside boundary',fmt(r.boundaryAcres)+' acres')+metric('Area entered as parcels',fmt(r.assessedAcres)+' acres')+
        metric('Weakest condition dimension per parcel',r.weakestDimensionAcres==null?'Unknown':fmt(r.weakestDimensionAcres)+' acres')+
        metric('Selected services, 2019 INR',r.selectedServicesInrYear==null?'Incomplete':'₹'+fmt(r.selectedServicesInrYear,0)+'/year')+
        (r.msaYear?metric('MSA acre-years held · '+r.msaYear,fmt(r.msaHeldAcreYears))+metric('Additional MSA acre-years',fmt(r.additionalMsaAcreYears)):'')+
        (r.context?'<h3>Landscape context · 2015</h3>'+metric('GLOBIO mean species abundance',r.context.msa==null?r.context.status:fmt(r.context.msa,3))+
        (r.context.cellAcres?metric('Approximate grid cell',fmt(r.context.cellAcres,1)+' acres'):''):'')+
        r.parcels.map(p=>'<h3>'+esc(p.name)+'</h3>'+metric('Reference-condition acres',fmt(p.referenceAcres))+
        (p.valuation?.lines.map(l=>metric(e.services[l.service],'₹'+fmt(l.inrYear,0))).join('')||'<p>Monetary value unknown.</p>')).join('')+
        (r.serviceSensitivity.length>1?'<h3>If one service is excluded</h3>'+r.serviceSensitivity.map(s=>metric('Without '+s.omit,'₹'+fmt(s.inrYear,0)+'/yr')).join(''):'')+
        r.warnings.map(w=>'<p>'+w+'</p>').join('')+output(data,r)+primary('edit','Edit reserve'),
        aside('Read condition by habitat',r.byHabitat.length,'habitat grouping'+(r.byHabitat.length===1?'':'s'),'Read each habitat against its own reference. Entered parcel area alone does not tell us its condition. Do not compare these scores with a person’s climate acres.'));
      $('edit').onclick=reserve;
    }catch(err){fail(err)}
  };
}
$('person').onclick=quiz;$('reserve').onclick=reserve;
$('method').onclick=()=>show('method',title('Urvara · CIESC v2','What the numbers mean','Each result can be traced in its calculation record.')+
  '<h3>Personal climate comparison</h3><p>We multiply activities by published factors. One reference acre gains above-ground carbon equivalent to about 638 kg CO₂ per year at the intact Borneo forest rate. This is a comparison with warming-equivalent emissions. Land occupation and water remain separate.</p>'+
  '<h3>Biodiversity pressure</h3><p>We multiply selected agricultural acre-years by a modelled 69.6% shortfall in original species abundance, using GLOBIOweb table 3.1. The historical 2015 map supplies landscape context only.</p>'+
  '<h3>Reserve condition</h3><p>For each habitat, multiply area by the average of native composition, structure and function relative to a documented local reference. Different habitats still need separate review.</p>'+
  '<h3>Annual service value</h3><p>For selected services, divide Karnataka’s 2019 annual value by the matching habitat area, then multiply by parcel area. This screening estimate is neither a land price nor a measured benefit of protection.</p>'+
  '<h3>Source register</h3>'+Object.entries(e.sources).map(([k,v])=>'<p><a href="'+v+'" target="_blank" rel="noopener">'+k+' ↗</a> · '+new URL(v).hostname+'</p>').join(''),
  aside('Method version','2.0','Research beta','No income, sign-in or personal identifiers required. The calculator makes no pledge or matching recommendation.'));
if(location.hash==='#reserve')reserve();else if(location.hash==='#method')$('method').click();else quiz();
