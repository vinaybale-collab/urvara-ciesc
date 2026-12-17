'use strict';
const {createHash}=require('node:crypto');
const {readFileSync}=require('node:fs');
const e=require('./engine');
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const factors={
  version:e.version, release:'2026-12-17', geography:'India',
  scope:'Annual screening for one person or one reserve. Separate condition, climate, land, water and value accounts.',
  sources:e.sources,
  provenance:{
    grid:'CEA v22, FY 2025–26 weighted average with renewables, 0.675 t CO2/MWh. Generation proxy.',
    lpg:'IPCC 2006 vol 2 ch 1 tables 1.2 and 1.4, 47.3 TJ/Gg × 63100 kg CO2/TJ ÷ 1e6.',
    road:'India GHG Program road paper. Fuel combustion and urban bus. Cab efficiency 12 km/L is a scenario.',
    rail:'India GHG Program rail paper, p 7, FY 2014–15 non-suburban.',
    domestic:'India GHG Program air paper, executive summary. Historic fleet mix, all cabins, domestic.',
    international:'UK DESNZ 2025 methodology Table 45 non-UK international CO2 g/pkm × 1.08 / 1000, paragraph 8.39.',
    food:'Poore & Nemecek 2018 via OWID, global product means. Egg 50g edible, coffee in grams.',
    land:'Poore & Nemecek 2018 via OWID, global m²·year per kg, same unit substitutions as food.',
    indiaDiet:'Green et al. 2018, Tables 1–2, Indian Migration Study. Group means, 6775 participants.',
    intact:'Qie et al. 2017, live above-ground biomass in intact Borneo plots. Historical mean and endpoints.',
    ghats:'Bhat and Ravindranath 2011 Table 4. (138.48 − 110.30)/25 t C per hectare per year.',
    karnataka:'NCAVES Karnataka Table 5.2.6, 2019 extent in km² and annual flows in million INR.',
    seea:'Conceptual separation only. Condition arithmetic and weights are Urvara assumptions.',
    user:'Supplied by caller. Check for duplicate system boundaries.'
  },
  activities:Object.fromEntries(e.groups.flatMap(g=>g.fields).map(([id,label,unit,max,kg,source,land])=>[id,{
    label,unit,max,source:source||'user',kgCO2ePerUnit:kg??null,landM2YearsPerUnit:land??null,
    periods:unit.endsWith('/ month')?12:unit.endsWith('/ week')?365/7:1,
    divideByResidents:['grid','water','lpg','plot'].includes(id)
  }])),
  dietPatterns:Object.fromEntries(Object.entries(e.diets).map(([id,[label,kg,green,blue]])=>[id,{
    label,kgCO2eDay:kg,greenLitresDay:green,blueLitresDay:blue,source:'indiaDiet'}])),
  climate:{hectaresPerAcre:e.acreHa,kgPerTonne:1000,co2PerC:44/12,tonnesCarbonHaYr:e.sinks,
    formula:'kgCO2e / (kgPerTonne * co2PerC * hectaresPerAcre * tonnesCarbonHaYr.intact)'},
  spatial:{doi:'10.1111/gcb.14848',year:2015,west:75,north:13,width:450,height:450,cellsPerDegree:360,
    scale:10000,nodata:65535,licence:'https://creativecommons.org/licenses/by/4.0/',
    rasterSha256:'4de4b7a690dd8a175f378c3120eb3b014504498991803dda210ee1ca7944d2ca',
    tileSha256:digest(readFileSync(require.resolve('../data/kodagu')))},
  biodiversity:{source:'globio',table:'3.1',columns:['birdsAndMammals','plants'],msa:e.landMSA,
    formula:'Agricultural acre-years except farmed fish * (1 - mean(MSA values))'},
  serviceAccount:'For each service independently, annual attributable physical quantity / annual flow per reference acre. Do not sum.',
  condition:{weights:{composition:1/3,structure:1/3,function:1/3},source:'Urvara screening assumption'},
  karnataka:{priceYear:2019,services:e.services,formula:'millionINRYear * 1000000 / (areaKm2 * 100) * parcelHa',
    habitats:Object.fromEntries(Object.entries(e.regional).map(([key,[areaKm2,...values]])=>[key,{
      areaKm2,millionINRYear:Object.fromEntries(Object.keys(e.services).map((k,i)=>[k,values[i]]))
    }]))},
  esvd:{terms:'https://www.esvd.info/terms-and-conditions',access:'Not included in the public beta.'}
};
const receipt={version:e.version,registry:'/api/v2/factors',
  registrySha256:digest(JSON.stringify(factors)),engineSha256:digest(readFileSync(require.resolve('./engine')))};
module.exports={factors,receipt,digest};
