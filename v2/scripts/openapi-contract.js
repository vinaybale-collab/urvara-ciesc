'use strict';
// Public response schemas and transport contract. Calculation code is unchanged.
module.exports=(e,questions,factors,legacy)=>{
const S={type:'string'}, N={type:'number'}, I={type:'integer'}, nil={type:'null'};
const arr=items=>({type:'array',items}), obj=(properties,required=Object.keys(properties))=>({type:'object',properties,required,additionalProperties:false}), opt=s=>({anyOf:[s,nil]}), map=s=>({type:'object',additionalProperties:s});
const score=obj({composition:N,structure:N,function:N});
const measure=obj({variable:S,unit:S,observed:N,degraded:N,reference:N,source:S});
const measurement=obj({composition:measure,structure:measure,function:measure});
const price=obj({netInrPerUnit:N,priceYear:I,beneficiary:S,evidence:S,overlapReview:S});
const serviceValue=opt(obj({priceYear:I,period:S,selectedNetInrYear:N,scope:S}));
const ledger=arr(obj({service:S,unit:S,zone:S,period:S,quantityYear:N,referenceUnitsPerAcreYear:N,source:S,price,netInrYear:opt(N),serviceAcreYears:N},['service','unit','zone','period','quantityYear','referenceUnitsPerAcreYear','source','netInrYear','serviceAcreYears']));
const contextKeys={year:I,source:S,resolutionArcSeconds:I,latitude:N,longitude:N,status:{enum:['historical landscape only','outside regional tile','no data']},msa:opt(N),cellAcres:N,validCells:I,neighbourhood:opt(obj({min:N,max:N,mean:N}))};
const localLine=obj({service:S,beneficiary:S,unit:S,quantityPerYear:N,netInrPerUnit:N,source:S,inrYear:N});
const regionalLine=obj({service:S,beneficiary:S,inrHaYear:N,inrYear:N});
const valuation=opt({oneOf:[
obj({method:{const:'site residual'},priceYear:I,lines:arr(localLine),inrYear:N,review:S}),
obj({method:{const:'Karnataka regional screen'},source:{const:'karnataka'},table:{const:'5.2.6'},priceYear:I,lines:arr(regionalLine),inrYear:N,review:opt(S)})]});
const parcel=obj({name:S,habitat:S,acres:N,ha:N,reference:opt(S),condition:opt(score),observations:opt(measurement),weakestDimensionAcres:opt(N),referenceAcres:opt(N),
projection:opt(obj({years:I,without:N,withProject:N,incrementalReferenceAcres:N,basis:S})),valuation,
comparisons:{type:'array',items:false,maxItems:0,description:'Always empty on the public Worker; private comparisons are not offered.'},
carbon:opt(obj({annualNetTonnes:N,basis:S,climateAcres:N})),
intactness:opt(obj({year:I,mean:N,source:S,withoutProject:N,msaHeldAcreYears:N,additionalMsaAcreYears:opt(N)},['year','mean','source','msaHeldAcreYears','additionalMsaAcreYears'])),
trajectory:opt(obj({annualChanges:arr(obj({year:I,mean:N,withoutProject:N,source:S,additionalMsaAcreYears:N})),cumulativeAdditionalMsaAcreYears:N})),
species:arr(obj({taxon:S,riskEvidence:S,protocol:S,unit:S,baselineYear:I,latestYear:I,baseline:N,latest:N,source:S,change:N,relativeChange:opt(N)}))});
const food=obj({includedAcreYears:N,msaLossAcreYears:N,cases:obj({general:N,intensive:N,extensive:N}),scope:S});
const age=obj({label:S,kgCO2eDay:N,greenLitresDay:N,blueLitresDay:N,source:S});
const typ=x=>x===null?nil:Array.isArray(x)?arr(x.length?typ(x[0]):{}):typeof x==='object'?obj(Object.fromEntries(Object.entries(x).map(([k,v])=>[k,typ(v)]))):{type:typeof x};
const f=typ(factors);f.properties.activities=map(obj({label:S,unit:S,max:N,source:S,kgCO2ePerUnit:opt(N),landM2YearsPerUnit:opt(N),periods:N,divideByResidents:{type:'boolean'}}));f.properties.karnataka.properties.habitats=map(obj({areaKm2:N,millionINRYear:map(opt(N))}));
return {
footprint:obj({...legacy.footprint.properties,unpriced:arr(S),biodiversity:opt(food),serviceValue,serviceAccount:ledger,dietWaterM3Year:opt(obj({green:N,blue:N}))}),
project:obj({...legacy.project.properties,context:opt(obj(contextKeys,['year','source','resolutionArcSeconds','latitude','longitude','status'])),serviceValue,serviceAccount:ledger,
byHabitat:arr(obj({habitat:S,acres:N,referenceAcres:opt(N)})),serviceSensitivity:arr(obj({omit:S,inrYear:N})),parcels:arr(parcel)}),
questions:obj({version:S,dietPatterns:map(age),groups:arr(obj({title:S,hint:S,fields:arr(obj({key:S,label:S,unit:S,required:{type:'boolean'},min:N,max:N}))})),
project:obj({habitats:arr(S),services:map(S),condition:arr(S),schema:{type:'object',description:'JSON Schema for project inputs.'}}),sources:map(S)}),
factors:f,
root:obj({name:S,version:S,routes:arr(S)})
};
};

