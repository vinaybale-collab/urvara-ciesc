// The public API and the offline questionnaire run the same pure functions.
'use strict';
const CIESC = (() => {
const version = '2.0.0-beta.3';
const acreHa = 0.40468564224;
const sum = xs => xs.reduce((a,b)=>a+b,0);
const entries = Object.entries;
const sources = {
  indiaDiet: 'https://doi.org/10.1016/j.scitotenv.2018.06.258',
  globio:'https://www.globio.info/wp-content/uploads/2023/03/GlobioWeb_technical_documentation_20230219.pdf',
  spatial:'https://doi.org/10.1111/gcb.14848',
  grid: 'https://cea.nic.in/api/cdm-report-version/view-pdf/en/82#page=6',
  lpg: 'https://www.ipcc-nggip.iges.or.jp/public/2006gl/vol2.html',
  road: 'https://indiaghgp.org/sites/default/files/Road%20Transport%20Technical%20Paper.pdf',
  rail: 'https://indiaghgp.org/sites/default/files/Rail%20Transport%20Emission.pdf',
  domestic: 'https://indiaghgp.org/sites/default/files/AIR%20Transport%20Emission.pdf',
  international: 'https://www.gov.uk/government/publications/greenhouse-gas-reporting-conversion-factors-2025',
  food: 'https://ourworldindata.org/grapher/food-footprints',
  land: 'https://ourworldindata.org/grapher/land-use-per-kg-poore',
  intact: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5736600/',
  ghats: 'https://wgbis.ces.iisc.ac.in/biodiversity/pubs/ces_pubs/pubs_2011/theme3_50.pdf',
  karnataka: 'https://seea.un.org/sites/default/files/files/documents/2025/Apr/0_iisc_ecosystemservices_26may2022_india.pdf',
  seea: 'https://seea.un.org/en/Introduction-to-Ecosystem-Accounting',
  esvd: 'https://www.esvd.info/ourdatabase'
};
// Each tuple describes one observable input. Factors apply to the stated unit.
// key, prompt, unit, upper limit, kg CO2(e), source key, optional land m²·yr
const groups = [
  {title:'Who shares your home?', hint:'Use a typical month across the last year. Divide shared bills only once. If an activity is absent enter 0. Leave unknown quantities blank.',fields:[
    ['residents','People sharing these bills, including you','people',100],
    ['grid','Electricity imported from the grid, excluding vehicle charging','kWh / month',50000,.675,'grid'],
    ['lpg','Cooking gas used at home','kg / month',500,47.3*63.1/1000,'lpg'],
    ['water','Water delivered by pipes, borewell and tankers','kL / month',10000],
    ['plot','Ground occupied by your home or flat’s share of the plot','m²',100000]
  ]},
  {title:'How do you get around?',hint:'Give your share of fuel and grid charging each month. Include two-wheelers. Divide shared journeys by the number of riders. Exclude any trips counted here from taxis.',fields:[
    ['petrol','Petrol','litres / month',2000,2.27193,'road'],
    ['diesel','Diesel','litres / month',2000,2.6444,'road'],
    ['ev','Grid charging at home and away','kWh / month',10000,.675,'grid'],
    ['taxi','Petrol cabs, after sharing','km / month',30000,2.27193/12,'road'],
    ['bus','City bus','km / month',30000,.015161,'road'],
    ['rail','Indian Railways, non-suburban only','km / month',50000,.007837,'rail']
  ]},
  {title:'How far did you fly?',hint:'Use the last 12 months. Add both directions and every connection. Enter airport-to-airport distances for one person. A Bengaluru–Delhi return is about 3,400 km.',fields:[
    ['domestic','Within India, all cabins','km / year',1000000,.121,'domestic'],
    ...entries({economy:59.1,premium:94.5,business:171.4,first:236.4}).map(([k,v])=>
      [k,'International · '+(k==='premium'?'premium economy':k),'km / year',1000000,v*1.08/1000,'international'])
  ]},
  {title:'What goes into a week of meals?',hint:'Your share of purchases, including food eaten out and food wasted. Use dry weights for grains and dal. For rotis, count the flour.',fields:[
    ['rice','Rice','kg / week',20,4.45,'food',2.8],
    ['wheat','Wheat or atta','kg / week',20,1.57,'food',3.85],
    ['dal','Dal and other pulses','kg / week',15,1.79,'food',15.57],
    ['milk','Milk and curd, combined','kg / week',40,3.15,'food',8.95],
    ['cheese','Cheese, including paneer as a proxy','kg / week',10,23.88,'food',87.79],
    ['eggs','Eggs','eggs / week',150,4.67*.05,'food',6.27*.05],
    ['coffee','Roasted coffee','g / week',2000,28.53/1000,'food',21.62/1000]
  ]},
  {title:'Which proteins do you buy?',hint:'Your share per week, before cooking. One 100 g portion is 0.1 kg. Use farmed fish only. The lamb factor is a rough proxy for goat.',fields:[
    ['chicken','Chicken and other poultry','kg / week',15,9.87,'food',12.22],
    ['fish','Farmed fish','kg / week',15,13.63,'food',8.41],
    ['mutton','Lamb, mutton or goat','kg / week',15,39.72,'food',369.81],
    ['beef','Beef from a meat herd','kg / week',15,99.48,'food',326.21],
    ['dairyBeef','Beef from a dairy herd','kg / week',15,33.3,'food',43.24],
    ['pork','Pork','kg / week',15,12.31,'food',17.36],
    ['tofu','Tofu','kg / week',15,3.16,'food',3.52]
  ]},
  {title:'What else can you document?',hint:'Optional. Use product declarations or supplier estimates for the past year. Exclude use-phase energy, food and travel already counted. Leave blank if unknown.',fields:[
    ['goods','New goods, manufacturing and delivery','kg CO₂e / year',1000000,1,'user'],
    ['other','Other documented emissions outside the categories above','kg CO₂e / year',1000000,1,'user']
  ]}
];
// Indian Migration Study, Tables 1–2. Each is an alternative to itemised food.
const diets={
  riceSimple:['Rice, limited variety',2.47,2209,566],
  riceFruit:['Rice and fruit',2.57,2683,640],
  wheatPulses:['Wheat and pulses',2.30,2492,836],
  mixedGrains:['Wheat, rice and oils',2.05,2636,883],
  riceMeat:['Rice and meat',3.31,2776,677]
};
const fields=groups.flatMap(g=>g.fields);
const number=(maximum,minimum=0)=>({type:'number',minimum,maximum});
const text={type:'string',minLength:1,maxLength:300,pattern:'\\S'};
const choice=xs=>({type:'string',enum:xs});
const object=(properties,required=Object.keys(properties))=>({type:'object',additionalProperties:false,properties,required});
const list=(items,maxItems=30)=>({type:'array',items,minItems:1,maxItems,uniqueItems:true});
// Rates for a service must be supplied explicitly. This ledger never sums acres.
const priceSchema=object({netInrPerUnit:number(1e9),priceYear:{...number(2100,1900),type:'integer'},
  beneficiary:text,evidence:text,overlapReview:text});
const accountLine=object({price:priceSchema,service:text,unit:text,zone:text,period:text,
  quantityYear:number(1e15),referenceUnitsPerAcreYear:number(1e12,1e-12),source:text},
  ['service','unit','zone','period','quantityYear','referenceUnitsPerAcreYear','source']);
const accountSchema=list(accountLine);
function ledger(lines=[]){
  const serviceAccount=account(lines);
  const sameBasis=serviceAccount.length>0&&serviceAccount.every(l=>l.price&&
    l.price.priceYear===serviceAccount[0].price?.priceYear&&l.period===serviceAccount[0].period);
  return {serviceAccount,serviceValue:sameBasis?{priceYear:serviceAccount[0].price.priceYear,
    period:serviceAccount[0].period,selectedNetInrYear:sum(serviceAccount.map(l=>l.netInrYear)),
    scope:'Only the supplied final flows. Never add this to another valuation of the same services.'}:null};
}
function account(lines=[]){
  const seen=new Set();
  return lines.map(line=>{
    const id=JSON.stringify(['service','zone','period'].map(k=>line[k].trim().toLowerCase()));
    check(!seen.has(id),'$.serviceAccount','duplicate service for same zone and period');
    seen.add(id);
    return {...line,netInrYear:line.price?line.quantityYear*line.price.netInrPerUnit:null,serviceAcreYears:line.quantityYear/line.referenceUnitsPerAcreYear};
  });
}
const landMSA={general:[.452,.156],intensive:[.401,.149],extensive:[.502,.162]};
function foodPressure(rows){
  const land=rows.filter(r=>r.source==='food'&&r.key!=='fish');
  if(!land.length)return null;
  const includedAcreYears=sum(land.map(r=>r.landM2Years))/(acreHa*10000);
  const cases=Object.fromEntries(entries(landMSA).map(([id,[birdsMammals,plants]])=>
    [id,includedAcreYears*(1-(birdsMammals+plants)/2)]));
  return {includedAcreYears,msaLossAcreYears:cases.general,cases,
    scope:'Selected agricultural occupation only. Generic GLOBIOweb land-use factors. Excludes fish, direct residential land, climate, roads and other pressures.'};
}
const personSchema=object({serviceAccount:accountSchema,dietPattern:choice(Object.keys(diets)),...Object.fromEntries(fields.map(([key,,,max])=>
  [key,key==='residents'?{...number(max,1),type:'integer'}:number(max)]))},['residents']);
class InputError extends Error {
  constructor(path,message){super(path+' '+message);this.path=path}
}
function check(ok,path,reason){if(!ok) throw new InputError(path,reason)}
function validate(schema,x,path='$'){
  const {type}=schema;
  if(type==='object'){
    check(x!==null&&typeof x==='object'&&!Array.isArray(x),path,'must be an object');
    for(const k of schema.required) check(Object.hasOwn(x,k),path+'.'+k,'is required');
    for(const [k,value] of entries(x)){
      check(Object.hasOwn(schema.properties,k),path+'.'+k,'is unknown');
      validate(schema.properties[k],value,path+'.'+k);
    }
  }else if(type==='array'){
    check(Array.isArray(x)&&x.length>=1&&x.length<=schema.maxItems,path,'has invalid length');
    check(new Set(x.map(v=>JSON.stringify(v))).size===x.length,path,'contains duplicates');
    x.forEach((v,i)=>validate(schema.items,v,path+'['+i+']'));
  }else if(type==='string'){
    check(typeof x==='string'&&(schema.enum?schema.enum.includes(x):x.trim().length>0&&x.length<=300),path,'must be valid text or an allowed option');
  }else{
    check(Number.isFinite(x)&&x>=schema.minimum&&x<=schema.maximum&&(type!=='integer'||Number.isInteger(x)),path,'must be '+type+' in ['+schema.minimum+', '+schema.maximum+']');
  }
}
// Sensitivity to one denominator only, not statistical intervals on user impact.
const sinks={intact:.43,slow:.14,fast:.72,westernGhats:(138.48-110.30)/25};
const climateAcres=(kg,rate=sinks.intact)=>kg/(1000*rate*44/12*acreHa);
function footprint(x){
  validate(personSchema,x);
  const rows=[], missing=[], caveats=[];
  const pattern=x.dietPattern?diets[x.dietPattern]:null;
  if(pattern){
    rows.push({key:'dietPattern',label:pattern[0],unit:'days',input:1,annualMultiplier:365,share:1,
      quantity:365,source:'indiaDiet',kgPerUnit:pattern[1],kgCO2e:pattern[1]*365,landM2Years:null});
    caveats.push('Indian dietary group mean only. Food land is unavailable for this method. Water figures describe different parts of the water cycle.');
  }
  for(const [key,label,unit,,factor,source,land] of fields.slice(1)){
    if(pattern&&source==='food'){
      check(!Object.hasOwn(x,key),'$.'+key,'cannot be combined with dietPattern');continue;
    }
    if(!Object.hasOwn(x,key)){missing.push(key);continue}
    const scale=unit.endsWith('/ week')?365/7:unit.endsWith('/ month')?12:1;
    const share=['grid','water','lpg','plot'].includes(key)?1/x.residents:1;
    const quantity=x[key]*scale*share;
    rows.push({key,label,unit,input:x[key],annualMultiplier:scale,share,quantity,
      source:source||'user',kgPerUnit:factor??null,kgCO2e:factor===undefined?null:factor*quantity,
      landM2Years:land===undefined?null:land*quantity});
  }
  const ranked=rows.filter(r=>r.kgCO2e!==null).sort((a,b)=>b.kgCO2e-a.kgCO2e);
  check(ranked.length>0,'$','needs at least one emissions activity');
  const kg=sum(ranked.map(r=>r.kgCO2e));
  const foods=rows.filter(r=>r.source==='food');
  const categoryTotals=[['Home',['grid','lpg']],['Ground travel',['petrol','diesel','ev','taxi','bus','rail']],
    ['Flights',['domestic','economy','premium','business','first']],
    ['Food',['dietPattern',...fields.filter(a=>a[5]==='food').map(a=>a[0])]],['Goods and other',['goods','other']]]
    .map(([label,keys])=>{
      const included=ranked.filter(r=>keys.includes(r.key));
      const kgCO2e=included.length?sum(included.map(r=>r.kgCO2e)):null;
      return {label,kgCO2e,fraction:kg&&kgCO2e!==null?kgCO2e/kg:null};
    }).sort((a,b)=>(b.kgCO2e??-1)-(a.kgCO2e??-1));
  const drivers=ranked.filter(r=>r.kgCO2e>0).slice(0,3).map(r=>({
    key:r.key,label:r.label,kgCO2e:r.kgCO2e,fraction:r.kgCO2e/kg,
    reduceByTenPercent:{kgCO2e:r.kgCO2e/10,climateAcres:climateAcres(r.kgCO2e/10)}
  }));
  if(x.dietPattern)caveats.push('Do not describe a 10% change in the pattern estimate as a specific recommended change in food intake.');
  if(!x.dietPattern)caveats.push('Itemised foods cover selected products only. Other products and upstream household purchases may be substantial.');
  if(missing.length)caveats.push('Unanswered activities are excluded. Compare runs only at equal coverage.');
  if(x.taxi)caveats.push('Cab proxy assumes petrol at 12 km/L and excludes empty travel.');
  if(x.mutton||x.cheese||x.beef||x.dairyBeef)caveats.push('Production system and species strongly affect food factors. Buffalo, goat and paneer need local factors.');
  return {version,...ledger(x.serviceAccount),
    unpriced:['Species loss','Air pollution and health','Waste treatment','Climate damages','Water scarcity'],
    biodiversity:foodPressure(rows),scope:'one person, 365 days, covered activities only',missing,
    activityCoverage:{answered:rows.length,total:fields.length-1-(pattern?fields.filter(f=>f[5]==='food').length-1:0)},
    kgCO2e:kg,climateAcres:climateAcres(kg),
    benchmark:Object.fromEntries(entries(sinks).map(([key,rate])=>[key,{tonnesCarbonHaYr:rate,acres:climateAcres(kg,rate)}])),
    dietWaterM3Year:pattern?{green:pattern[2]*.365,blue:pattern[3]*.365}:null,
    foodLandAcreYears:foods.length?sum(foods.map(r=>r.landM2Years))/(acreHa*10000):null,
    residentialAcres:x.plot===undefined?null:x.plot/x.residents/(acreHa*10000),
    householdWaterM3PerPersonYear:rows.find(r=>r.key==='water')?.quantity??null,
    categoryTotals,drivers,rows,caveats:[...caveats,'Annual climate analogy only. No claim of habitat destruction, offset or equivalence to a reserve. Aviation excludes non-CO₂ effects.',pattern?'Diet groups use Indian study means.':'Itemised food uses global averages.']};
}
// NCAVES Karnataka, table 5.2.6. Columns are km² then million INR/year.
// A small curated basket avoids summing the report's entire accounting table.
const regional={
  evergreen:[10888,20807,44308,10491,14003,2225,2285],
  moistDeciduous:[7892,15082,32116,7604,10150,1613,1656],
  dryDeciduous:[4281,8181,17421,4125,5506,875,898],
  scrubGrass:[4907,9377,19969,4728,6311,1003,1030],
  openWater:[5934,null,null,null,null,1213,1245]
};
const services={
  air:'Air filtration near exposed residents',
  cooling:'Local cooling near people or crops',
  pollination:'Pollination with nearby dependent crops',
  erosion:'Soil retained on land used by people',
  purification:'Water purification upstream of users',
  recharge:'Aquifer recharge with connected wells'
};
const habitats=[...Object.keys(regional),'mangrove','seagrass','estuary','alpine','wetland','plantation','cropland','other'];
const conditionFields=['composition','structure','function'];
const conditionSchema=object(Object.fromEntries(conditionFields.map(k=>[k,number(1)])));
// Normalise observations against typed, local reference levels (SEEA EA ch 5).
const indicator=object({variable:text,unit:text,observed:number(1e12,-1e12),
  degraded:number(1e12,-1e12),reference:number(1e12,-1e12),source:text});
const observations=object(Object.fromEntries(conditionFields.map(k=>[k,indicator])));
function normalise(obs,path){
  return Object.fromEntries(conditionFields.map(k=>{
    const m=obs[k];
    check(m.reference!==m.degraded,path+'.'+k,'needs distinct reference and degraded anchors');
    const score=(m.observed-m.degraded)/(m.reference-m.degraded);
    check(score>=0&&score<=1,path+'.'+k,'falls outside anchors. Review reference levels');
    return [k,score];
  }));
}
// Extent, condition, population trend and extinction evidence remain distinct.
const speciesRecord=object({taxon:text,riskEvidence:text,protocol:text,unit:text,
  baselineYear:{...number(2100,1800),type:'integer'},latestYear:{...number(2100,1800),type:'integer'},
  baseline:number(1e10),latest:number(1e10),source:text});
const scenario=object({without:conditionSchema,with:conditionSchema,years:{...number(100,1),type:'integer'},basis:text});
const localFlow=object({
  service:text,beneficiary:text,unit:text,quantityPerYear:number(1e12),
  netInrPerUnit:number(1e9),source:text
});
const localSchema=object({priceYear:{...number(2100,1900),type:'integer'},flows:list(localFlow),overlapReview:text});
const co2Schema=object({annualNetTonnes:number(1e7,-1e7),basis:text});
const annualMSA=object({year:{...number(2100,1900),type:'integer'},mean:number(1),
  withoutProject:number(1),source:text},['year','mean','source']);
const msaSeries=list(object({year:{...number(2100,1900),type:'integer'},mean:number(1),
  withoutProject:number(1),source:text}),100);
const segmentSchema=object({
  name:text,habitat:choice(habitats),area:number(1e8,.000001),reference:text,
  condition:conditionSchema,observations,species:list(speciesRecord,50),overlapReview:text,scenario,services:list(choice(Object.keys(services)),6),
  beneficiaries:text,local:localSchema,carbon:co2Schema,
  annualMSA,msaSeries,esvdRecords:list(text,10)
},['name','habitat','area']);
const projectSchema=object({
  location:object({latitude:number(90,-90),longitude:number(180,-180)}),
  serviceAccount:accountSchema,state:text,district:text,unit:choice(['acre','ha']),boundaryArea:number(1e8,.000001),
  excludedArea:number(1e8),parcels:list(segmentSchema,50)
},['state','district','unit','boundaryArea','parcels']);
const score=c=>sum(conditionFields.map(k=>c[k]))/3;
let decoded;
function landscape({latitude,longitude}){
  const col=Math.floor((longitude-75)*360+1e-9),row=Math.floor((13-latitude)*360+1e-9);
  const meta={year:2015,source:'spatial',resolutionArcSeconds:10,latitude,longitude};
  if(col<0||row<0||col>=450||row>=450)return {...meta,status:'outside regional tile'};
  if(!decoded)decoded=atob(typeof module!=='undefined'?require('../data/kodagu'):globioTile);
  function value(x,y){
    if(x<0||y<0||x>=450||y>=450)return null;
    const j=2*(450*y+x),v=decoded.charCodeAt(j)+decoded.charCodeAt(j+1)*256;
    return v===65535?null:v/10000;
  }
  const values=[];
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const m=value(col+i,row+j);if(m!=null)values.push(m);
  }
  const msa=value(col,row);
  return {...meta,status:msa===null?'no data':'historical landscape only',msa,
    cellAcres:(Math.PI*6371008.8/64800)**2*Math.cos(latitude*Math.PI/180)/4046.8564224,
    validCells:values.length,neighbourhood:values.length?{min:Math.min(...values),max:Math.max(...values),mean:sum(values)/values.length}:null};
}
function project(x,db=null){
  validate(projectSchema,x);
  const total=sum(x.parcels.map(p=>p.area))+(x.excludedArea??0);
  check(Math.abs(total-x.boundaryArea)<=1e-9*Math.max(1,x.boundaryArea),'$.boundaryArea','must equal parcels plus exclusions');
  const names=new Set(),years=new Set(),horizons=new Set();
  const toAcre=a=>x.unit==='ha'?a/acreHa:a;
  const inKA=x.state.trim().toLowerCase()==='karnataka';
  const parcels=x.parcels.map((p,i)=>{
    const path='$.parcels['+i+']', key=p.name.trim().toLowerCase();
    check(!names.has(key),path+'.name','must be unique');names.add(key);
    check(!(p.condition&&p.observations),path,'choose measured indicators or pre-scored condition');
    const current=p.observations?normalise(p.observations,path+'.observations'):p.condition;
    const species=(p.species||[]).map(s=>{
      check(s.latestYear>s.baselineYear,path+'.species','expected a later follow-up survey');
      return {...s,change:s.latest-s.baseline,relativeChange:s.baseline===0?null:(s.latest-s.baseline)/s.baseline};
    });
    check(!(current||p.scenario)||p.reference,path+'.reference','must identify a local reference and evidence');
    check(!p.scenario||current,path+'.condition','is required with scenarios');
    check(!(p.services&&p.local),path,'choose regional OR local valuation for this parcel');
    check(!!p.services===!!p.beneficiaries,path,'provide services and beneficiaries together');
    const acres=toAcre(p.area),ha=acres*acreHa;
    const referenceAcres=current?acres*score(current):null;
    const weakestDimensionAcres=current?acres*Math.min(...Object.values(current)):null;
    check(!(p.services?.length>1)||p.overlapReview,path+'.overlapReview','explain why the selected benefits do not overlap');
    let projection=null;
    if(p.scenario){
      const s=p.scenario;
      horizons.add(s.years);
      const without=acres*score(s.without),withProject=acres*score(s.with);
      projection={years:s.years,without,withProject,incrementalReferenceAcres:withProject-without,basis:s.basis};
    }
    let valuation=null;
    if(p.local){
      const seen=new Set();
      const lines=p.local.flows.map(f=>{
        const id=f.service.trim().toLowerCase();
        check(!seen.has(id),path+'.local','aggregate each final service once');seen.add(id);
        return {...f,inrYear:f.quantityPerYear*f.netInrPerUnit};
      });
      years.add(p.local.priceYear);
      valuation={method:'site residual',priceYear:p.local.priceYear,lines,inrYear:sum(lines.map(f=>f.inrYear)),review:p.local.overlapReview};
    }
    if(p.services){
      check(inKA&&Object.hasOwn(regional,p.habitat),path+'.services','no matching regional study. Supply site flows or omit services');
      const rates=regional[p.habitat];
      const lines=p.services.map(k=>{
        const million=rates[Object.keys(services).indexOf(k)+1];
        check(million!=null,path+'.services','service unavailable for habitat');
        const inrHaYear=million*1e6/(rates[0]*100);
        return {service:k,beneficiary:p.beneficiaries,inrHaYear,inrYear:inrHaYear*ha};
      });
      years.add(2019);
      valuation={method:'Karnataka regional screen',source:'karnataka',table:'5.2.6',priceYear:2019,
        review:p.overlapReview??null,lines,inrYear:sum(lines.map(f=>f.inrYear))};
    }
    // A comparison is never added to a different monetary concept or currency.
    const comparisons=[];
    if(p.esvdRecords){
      check(db,path+'.esvdRecords','private ESVD source is not configured');
      const seen=new Set();
      for(const id of p.esvdRecords){
        const r=db.records.find(r=>r.id===id&&r.habitats.includes(p.habitat));
        check(r,path+'.esvdRecords','record missing, ineligible or incompatible with habitat');
        check(!seen.has(r.service),path+'.esvdRecords','choose one comparator per service');seen.add(r.service);
        comparisons.push({snapshot:db.version,snapshotSha256:db.sha256,...r,comparatorInt2020Year:r.int2020HaYear*ha});
      }
    }
    const carbon=p.carbon?{...p.carbon,climateAcres:climateAcres(p.carbon.annualNetTonnes*1000)}:null;
    const m=p.annualMSA;
    check(!(m&&p.msaSeries),path,'use either one year or a time series');
    const annualChanges=p.msaSeries?.map((s,j)=>{
      check(!j||s.year===p.msaSeries[j-1].year+1,path+'.msaSeries','supply consecutive annual averages');
      return {...s,additionalMsaAcreYears:acres*(s.mean-s.withoutProject)};
    });
    const trajectory=annualChanges?{annualChanges,cumulativeAdditionalMsaAcreYears:sum(annualChanges.map(r=>r.additionalMsaAcreYears))}:null;
    if(m||p.msaSeries)check(!['openWater','estuary','mangrove','wetland','seagrass'].includes(p.habitat),path+'.annualMSA','terrestrial habitats only');
    const intactness=m?{...m,msaHeldAcreYears:acres*m.mean,
      additionalMsaAcreYears:m.withoutProject==null?null:acres*(m.mean-m.withoutProject)}:null;
    return {trajectory,intactness,name:p.name,habitat:p.habitat,acres,ha,reference:p.reference??null,condition:current??null,
      observations:p.observations??null,weakestDimensionAcres,species,
      referenceAcres,projection,valuation,comparisons,carbon};
  });
  check(years.size<=1,'$.parcels','normalise all INR amounts to one price year');
  check(horizons.size<=1,'$.parcels','use one common scenario horizon');
  const aggregate=f=>parcels.every(p=>f(p)!=null)?sum(parcels.map(f)):null;
  const valued=parcels.filter(p=>p.valuation);
  const methods=[...new Set(valued.map(p=>p.valuation.method))];
  const subtotals=methods.map(method=>{
    const selected=valued.filter(p=>p.valuation.method===method);
    return {method,acres:sum(selected.map(p=>p.acres)),inrYear:sum(selected.map(p=>p.valuation.inrYear))};
  });
  const warnings=['Condition-weighted area is an index. It does not establish protection additionality or offset emissions.'];
  if(valued.length!==parcels.length)warnings.push('Missing monetary evidence. Unvalued parcels are not zero.');
  if(methods.length>1)warnings.push('Different valuation methods. Read the subtotals separately.');
  if(methods.includes('Karnataka regional screen'))warnings.push('Regional averages for selected services only. Local use, condition and marginal benefits are unverified.');
  if(parcels.some(p=>p.comparisons.length))warnings.push('ESVD study comparisons in 2020 international dollars are separate, non-additive screens.');
  const byHabitat=[...new Set(parcels.map(p=>p.habitat))].map(habitat=>{
    const subset=parcels.filter(p=>p.habitat===habitat);
    return {habitat,acres:sum(subset.map(p=>p.acres)),
      referenceAcres:subset.every(p=>p.referenceAcres!==null)?sum(subset.map(p=>p.referenceAcres)):null};
  });
  const serviceSensitivity=methods.length===1&&valued.length===parcels.length?
    [...new Set(valued.flatMap(p=>p.valuation.lines.map(l=>l.service)))].map(service=>({
      omit:service,inrYear:sum(valued.flatMap(p=>p.valuation.lines.filter(l=>l.service!==service).map(l=>l.inrYear)))
    })):[];
  const timelines=new Set(parcels.filter(p=>p.trajectory).map(p=>p.trajectory.annualChanges.map(a=>a.year).join(',')));
  check(timelines.size<=1,'$.parcels','align all scenario years');
  const cumulativeAdditionalMsaAcreYears=aggregate(p=>p.trajectory?.cumulativeAdditionalMsaAcreYears);
  const msaYears=new Set(parcels.filter(p=>p.intactness).map(p=>p.intactness.year));
  check(msaYears.size<=1,'$.parcels','use a common MSA year');
  const context=x.location?landscape(x.location):null;
  if(context)warnings.push('A historical point is landscape context only. It never populates a parcel score.');
  if(context?.cellAcres>toAcre(x.boundaryArea))warnings.push('Site is smaller than one raster cell.');
  return {version,cumulativeAdditionalMsaAcreYears,context,...ledger(x.serviceAccount),msaYear:[...msaYears][0]??null,
    msaHeldAcreYears:aggregate(p=>p.intactness?.msaHeldAcreYears),
    additionalMsaAcreYears:aggregate(p=>p.intactness?.additionalMsaAcreYears),byHabitat,serviceSensitivity,weakestDimensionAcres:aggregate(p=>p.weakestDimensionAcres),state:x.state,district:x.district,boundaryAcres:toAcre(x.boundaryArea),
    excludedAcres:toAcre(x.excludedArea??0),assessedAcres:sum(parcels.map(p=>p.acres)),
    referenceAcres:aggregate(p=>p.referenceAcres),horizonYears:[...horizons][0]??null,
    incrementalReferenceAcres:aggregate(p=>p.projection?.incrementalReferenceAcres),
    climateAcres:aggregate(p=>p.carbon?.climateAcres),priceYear:[...years][0]??null,
    selectedServicesInrYear:methods.length===1?aggregate(p=>p.valuation?.inrYear):null,
    subtotals,parcels,warnings};
}
const examplePerson={residents:3,grid:240,lpg:10,water:18,plot:45,petrol:30,diesel:0,ev:0,taxi:60,bus:100,rail:300,domestic:3400,economy:0,premium:0,business:0,first:0,rice:1,wheat:.7,dal:.35,milk:1.5,cheese:.1,eggs:4,coffee:60,chicken:.25,fish:0,mutton:0,beef:0,dairyBeef:0,pork:0,tofu:0};
const exampleProject={state:'Karnataka',district:'Kodagu',unit:'acre',boundaryArea:7,excludedArea:.5,parcels:[
  {name:'Illustrative forest',habitat:'evergreen',area:5,reference:'Hypothetical local evergreen reference, demonstration only',
    condition:{composition:.8,structure:.7,function:.9},services:['erosion','purification'],overlapReview:'Assume distinct on-site soil retention and non-sediment water treatment. Verify before use.',beneficiaries:'Downstream water users and on-site soil users (assumed)',
    scenario:{years:10,basis:'Illustration only, assumes degradation without protection',without:{composition:.6,structure:.5,function:.7},with:{composition:.9,structure:.8,function:1}}},
  {name:'Illustrative regrowth',habitat:'moistDeciduous',area:1.5,reference:'Hypothetical local deciduous reference, demonstration only',
    condition:{composition:.3,structure:.4,function:.5},services:['erosion'],beneficiaries:'Downslope farms (assumed)',
    scenario:{years:10,basis:'Illustrative regeneration only',without:{composition:.3,structure:.4,function:.5},with:{composition:.6,structure:.7,function:.8}}}
]};
return {version,acreHa,sources,landMSA,diets,groups,services,habitats,regional,conditionFields,sinks,personSchema,projectSchema,
  footprint,project,InputError,examplePerson,exampleProject};
})();
if(typeof module!=='undefined')module.exports=CIESC;
