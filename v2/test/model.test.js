'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const e=require('../src/engine'),{footprint:f,project:p}=e;
const example=()=>structuredClone(e.exampleProject);
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const one=(parcel={})=>({state:'Karnataka',district:'Kodagu',unit:'ha',boundaryArea:1,parcels:[{area:1,name:'A',habitat:'evergreen',...parcel}]});
const c=v=>({composition:v,structure:v,function:v});
test('Indian grid one unit per month shared by 2',()=>close(f({residents:2,grid:1}).kgCO2e,4.05));
test('personal consumption invariant to family size',()=>close(f({residents:10,petrol:5}).kgCO2e,136.3158));
test('no high-end clamp, business and economy stay distinct',()=>{
  close(f({residents:1,business:100000}).kgCO2e,18511.2);
  close(f({residents:1,economy:10000}).kgCO2e,638.28);
});
test('unknown versus zero',()=>{
  const x=f({residents:1,grid:0});
  assert.equal(x.foodLandAcreYears,null);assert.equal(x.climateAcres,0);
  assert.ok(x.missing.includes('rice'));assert.equal(f({residents:1,rice:0}).foodLandAcreYears,0);
});
test('group diets and itemised data are mutually exclusive',()=>{
  for(const dietPattern of Object.keys(e.diets))assert.throws(()=>f({residents:1,dietPattern,rice:0}),e.InputError);
  const y=f({residents:1,dietPattern:'wheatPulses'});
  close(y.kgCO2e,839.5);close(y.dietWaterM3Year.blue,305.14);assert.equal(y.foodLandAcreYears,null);
});
test('land, climate and water are independent',()=>{
  const x=f({residents:2,rice:7,plot:100,water:20});
  close(x.kgCO2e,1624.25);close(x.foodLandAcreYears,1022/4046.8564224);close(x.householdWaterM3PerPersonYear,120);
});
test('reject invalid inputs and unknown keys',()=>{
  for(const item of [null,[],{}, {residents:1,water:1},...[-1,Infinity,NaN,'2',null,{},true].map(grid=>({residents:1,grid})),
    {residents:1,grid:2,income:50000},{residents:0,grid:2},{residents:1.5,grid:2},JSON.parse('{"__proto__":1,"residents":1,"rice":0}')])
    assert.throws(()=>f(item),e.InputError);
});
test('one hectare is not one acre',()=>close(p(one()).boundaryAcres,2.47105381467));
test('Karnataka study recovered at original extent',()=>{
  for(const [habitat,[km2,...values]] of Object.entries(e.regional)){
    for(const [i,k] of Object.keys(e.services).entries()){
      const x=one({habitat,area:km2*100,services:[k],beneficiaries:'Test'});
      x.boundaryArea=km2*100;
      if(values[i]===null)assert.throws(()=>p(x));
      else assert.ok(Math.abs(p(x).selectedServicesInrYear/1e6-values[i])<1e-7);
    }
  }
});
test('7 acre example, exclusion, additionality, money',()=>{
  const y=p(example());close(y.referenceAcres,4.6);close(y.assessedAcres,6.5);
  close(y.incrementalReferenceAcres,1.95);close(y.selectedServicesInrYear,37965.21841035543);
  assert.equal(y.climateAcres,null);
});
test('zero additionality, negative outcomes and net emitter retained',()=>{
  const x=one({reference:'test',condition:c(1),scenario:{years:10,basis:'test',with:c(.7),without:c(.7)},carbon:{annualNetTonnes:-1,basis:'test'}});
  close(p(x).incrementalReferenceAcres,0);assert.ok(p(x).climateAcres<0);
  x.parcels[0].scenario.with=c(.2);close(p(x).incrementalReferenceAcres,-.5/e.acreHa);
});
test('one missing parcel suppresses total and retains known subtotal',()=>{
  const x=example();delete x.parcels[1].services;delete x.parcels[1].beneficiaries;
  const y=p(x);assert.equal(y.selectedServicesInrYear,null);assert.ok(y.subtotals[0].inrYear>0);
});
test('refuse incompatible area, location, scores, horizon, duplicates',()=>{
  for(const mutate of [x=>x.boundaryArea++,x=>x.state='Kerala',x=>x.parcels[0].condition.structure=1.01,
    x=>x.parcels[1].scenario.years=5,x=>x.parcels[0].services.push('erosion'),x=>x.parcels[0].name=x.parcels[1].name,
    x=>delete x.parcels[0].reference,x=>x.parcels[0].habitat='other',x=>x.parcels[0].area=-1]){
    const x=example();mutate(x);assert.throws(()=>p(x),e.InputError);
  }
});
test('site flows are parcel totals and require one price basis',()=>{
  const local={priceYear:2022,overlapReview:'Single service',flows:[{service:'filtration',beneficiary:'town',unit:'m3',quantityPerYear:1500,netInrPerUnit:4,source:'test'}]};
  const x=one({habitat:'wetland',local});x.state='Kerala';close(p(x).selectedServicesInrYear,6000);
  const z=example();z.parcels[0]={...x.parcels[0],area:5};assert.throws(()=>p(z));local.priceYear=2019;
  assert.equal(p(z).selectedServicesInrYear,null);
});
test('ESVD cannot be fetched from a public request',()=>assert.throws(()=>p(one({esvdRecords:['not-a-public-record']}))));
test('deterministic activity sweeps, increasing consumption and ordered sensitivity',()=>{
  for(const [k,,,max,rate] of e.groups.flatMap(g=>g.fields)){
    if(!rate)continue;
    let prev=-1;
    for(let i=0;i<=100;i++){
      const x={residents:3,[k]:i/100*max},r=f(x);
      assert.ok(r.kgCO2e>prev);prev=r.kgCO2e;
      assert.ok(r.benchmark.fast.acres<=r.climateAcres&&r.climateAcres<=r.benchmark.slow.acres);
      assert.ok(Number.isFinite(r.climateAcres));
    }
  }
});
test('area scaling over 500 parcels, condition is bounded',()=>{
  for(let i=1;i<=500;i++){
    const x=one({area:i,condition:c(i/500),reference:'test',services:['erosion'],beneficiaries:'farms'});x.boundaryArea=i;
    const y=p(x);assert.ok(y.referenceAcres<=y.assessedAcres);close(y.selectedServicesInrYear/i,14003*10000/10888);
  }
});
test('inverted field indicator, weakest link, zero-baseline species and missing anchor',()=>{
  const m={variable:'invasive cover',unit:'%',degraded:90,reference:10,observed:30,source:'transect'};
  const x=one({reference:'nearby site',observations:{composition:m,structure:{...m,observed:50},function:m},
    species:[{taxon:'example',riskEvidence:'not assessed',protocol:'repeat sampling',unit:'counts',baselineYear:2020,latestYear:2025,baseline:0,latest:3,source:'test'}]});
  const y=p(x);close(y.referenceAcres,2/3/e.acreHa);close(y.weakestDimensionAcres,.5/e.acreHa);
  assert.equal(y.parcels[0].species[0].relativeChange,null);
  m.reference=90;assert.throws(()=>p(x));m.reference=10;m.observed=1;assert.throws(()=>p(x));
});
test('overlap declaration and leave-one-service-out sensitivity',()=>{
  const x=example(),y=p(x);
  close(y.serviceSensitivity.find(r=>r.omit==='erosion').inrYear,4134.94468214548);
  delete x.parcels[0].overlapReview;assert.throws(()=>p(x));
});
test('service units: water is not added to other services',()=>{
  const line={service:'water',quantityYear:100,referenceUnitsPerAcreYear:20,zone:'demo',period:'2025',unit:'m3',source:'example'};
  const serviceAccount=[line,{...line,service:'filtration'}];
  assert.deepEqual(p({...one(),serviceAccount}).serviceAccount.map(l=>l.serviceAcreYears),[5,5]);
  close(f({residents:1,grid:1,serviceAccount}).serviceAccount[0].serviceAcreYears,5);
  assert.throws(()=>p({...one(),serviceAccount:[{...line,referenceUnitsPerAcreYear:0}]}));
});
test('agricultural land use and held vs additional MSA',()=>{
  const r=f({residents:1,rice:7,fish:2});
  close(r.biodiversity.msaLossAcreYears,1022*.696/4046.8564224);
  const x={...one({annualMSA:{year:2025,mean:.7,withoutProject:.6,source:'hypothesis'}}),unit:'acre'};
  close(p(x).msaHeldAcreYears,.7);close(p(x).additionalMsaAcreYears,.1);
  x.parcels[0].habitat='seagrass';assert.throws(()=>p(x));
});
test('2015 tile vs direct GDAL lookup, no extrapolation or point-to-parcel inference',()=>{
  const x={...one(),location:{latitude:12.401,longitude:75.551}};
  const r=p(x);assert.ok(Math.abs(r.context.msa-.331807375)<.000051);
  assert.equal(r.msaHeldAcreYears,null);assert.equal(r.referenceAcres,null);
  assert.equal(r.context.validCells,9);assert.ok(r.context.cellAcres>22);
  assert.equal(p({...x,location:{latitude:28,longitude:77}}).context.status,'outside regional tile');
});
test('climate categories reconcile under both food methods',()=>{
  for(const x of [e.examplePerson,{residents:3,dietPattern:'riceFruit',goods:20}]){
    const r=f(x);close(r.categoryTotals.reduce((s,v)=>s+(v.kgCO2e??0),0),r.kgCO2e);
  }
});
test('service money is withheld when price year or coverage differs',()=>{
  const price={netInrPerUnit:3,priceYear:2019,beneficiary:'homes',evidence:'demo',overlapReview:'distinct'};
  const line={service:'water',quantityYear:100,referenceUnitsPerAcreYear:20,zone:'demo',period:'2025',unit:'m3',source:'example'};
  const x={residents:1,grid:1,serviceAccount:[{...line,price}]};
  close(f(x).serviceValue.selectedNetInrYear,300);
  x.serviceAccount.push({...line,zone:'elsewhere'});assert.equal(f(x).serviceValue,null);
  x.serviceAccount[1].price={...price,priceYear:2020};assert.equal(f(x).serviceValue,null);
});
test('cumulative annual gains retain losses and reject gaps',()=>{
  const msaSeries=[{year:2025,mean:.3,withoutProject:.4,source:'test'},{year:2026,mean:.6,withoutProject:.4,source:'test'}];
  close(p(one({msaSeries})).cumulativeAdditionalMsaAcreYears,.1/e.acreHa);
  msaSeries[1].year++;assert.throws(()=>p(one({msaSeries})));
});
