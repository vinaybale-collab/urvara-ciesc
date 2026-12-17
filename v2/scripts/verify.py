"""Independent numerical replay from the published JSON data. No JS dependencies."""
import hashlib
import json
import math
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
raw = (BASE/'data/factors.json').read_bytes()
f = json.loads(raw)
ha = f['climate']['hectaresPerAcre']

def equal(a,b):
    if a is None and b is None:
        return
    if a is None or b is None or not math.isclose(a,b,rel_tol=1e-10,abs_tol=1e-9):
        raise ValueError(f'Mismatch: {a} != {b}')

def climate(kg,scenario='intact'):
    return kg * 12 / 44 / 1000 / ha / f['climate']['tonnesCarbonHaYr'][scenario]

def verify(x,y):
    receipt=y['receipt']
    if receipt['registrySha256']!=hashlib.sha256(raw).hexdigest() or receipt['engineSha256']!=hashlib.sha256((BASE/'src/engine.js').read_bytes()).hexdigest():
        raise ValueError('Snapshot mismatch')
    for entry,line in zip(x.get('serviceAccount',[]),y['serviceAccount'],strict=True):
        equal(entry['quantityYear']/entry['referenceUnitsPerAcreYear'],line['serviceAcreYears'])
        equal(entry['quantityYear']*entry['price']['netInrPerUnit'] if 'price' in entry else None,line['netInrYear'])
    if y['serviceValue']:
        equal(sum(l['quantityYear']*l['price']['netInrPerUnit'] for l in x['serviceAccount']),y['serviceValue']['selectedNetInrYear'])
    if 'residents' in x:
        kg,land=0,None
        if 'dietPattern' in x:
            pattern=f['dietPatterns'][x['dietPattern']]
            kg=365*pattern['kgCO2eDay']
            for k in ['blue','green']:
                equal(pattern[k+'LitresDay']*365/1000,y['dietWaterM3Year'][k])
        for key,v in x.items():
            if key in ('residents','dietPattern','serviceAccount'):
                continue
            a=f['activities'][key]
            q=v*a['periods']/(x['residents'] if a['divideByResidents'] else 1)
            kg+=q*(a['kgCO2ePerUnit'] or 0)
            if a['landM2YearsPerUnit'] is not None:
                land=(land or 0)+q*a['landM2YearsPerUnit']
        if y['biodiversity']:
            fish=x.get('fish',0)*365/7*f['activities']['fish']['landM2YearsPerUnit']
            for name,msa in f['biodiversity']['msa'].items():
                equal((land-fish)*(1-sum(msa)/2)/4046.8564224,y['biodiversity']['cases'][name])
        equal(kg,y['kgCO2e'])
        equal(climate(kg),y['climateAcres'])
        for k,b in y['benchmark'].items():
            equal(climate(kg,k),b['acres'])
        equal(None if land is None else land/(ha*10000),y['foodLandAcreYears'])
        equal(x['water']*12/x['residents'] if 'water' in x else None,y['householdWaterM3PerPersonYear'])
        equal(x['plot']/x['residents']/10000/ha if 'plot' in x else None,y['residentialAcres'])
        return
    def condition(c):
        return sum(c[k]*w for k,w in f['condition']['weights'].items())
    amounts,areas,deltas,methods,carbon=[],[],[],set(),[]
    mult=1 if x['unit']=='acre' else 1/ha
    equal(x['boundaryArea']*mult,y['boundaryAcres'])
    equal((x['boundaryArea']-x.get('excludedArea',0))*mult,y['assessedAcres'])
    for p,r in zip(x['parcels'],y['parcels'],strict=True):
        acres=p['area']*mult
        equal(acres,r['acres'])
        current=p.get('condition')
        if 'observations' in p:
            current={k:(m['observed']-m['degraded'])/(m['reference']-m['degraded']) for k,m in p['observations'].items()}
        if current:
            areas.append(acres*condition(current))
            equal(areas[-1],r['referenceAcres'])
        if 'scenario' in p:
            s=p['scenario']
            deltas.append(acres*(condition(s['with'])-condition(s['without'])))
        if 'carbon' in p:
            carbon.append(climate(1000*p['carbon']['annualNetTonnes']))
        if 'services' in p:
            h=f['karnataka']['habitats'][p['habitat']]
            amounts.append(sum(h['millionINRYear'][k] for k in p['services'])*10000*acres*ha/h['areaKm2'])
            methods.add('regional')
        elif 'local' in p:
            amounts.append(sum(v['quantityPerYear']*v['netInrPerUnit'] for v in p['local']['flows']))
            methods.add('local')
        if r['valuation']:
            equal(amounts[-1],r['valuation']['inrYear'])
        for item in r['comparisons']:
            if item['snapshotSha256']!=f['esvd']['sha256']:
                raise ValueError('Different ESVD release')
            equal(item['int2020HaYear']*acres*ha,item['comparatorInt2020Year'])
    def total(xs):
        return sum(xs) if len(xs)==len(x['parcels']) else None
    equal(total([p['area']*mult*sum(s['mean']-s['withoutProject'] for s in p['msaSeries']) for p in x['parcels'] if 'msaSeries' in p]),y['cumulativeAdditionalMsaAcreYears'])
    msas=[p for p in x['parcels'] if 'annualMSA' in p]
    equal(total([p['area']*mult*p['annualMSA']['mean'] for p in msas]),y['msaHeldAcreYears'])
    equal(total([p['area']*mult*(p['annualMSA']['mean']-p['annualMSA']['withoutProject']) for p in msas if 'withoutProject' in p['annualMSA']]),y['additionalMsaAcreYears'])
    equal(total(amounts) if len(methods)==1 else None,y['selectedServicesInrYear'])
    equal(total(areas),y['referenceAcres'])
    equal(total(deltas),y['incrementalReferenceAcres'])
    equal(total(carbon),y['climateAcres'])

if __name__=='__main__':
    paths=sys.argv[1:]
    if not paths:
        paths=[BASE/'examples'/f'{n}{ext}.json' for n in ['footprint','project','quick','digital-reserve'] for ext in ['','-result']]
    if len(paths)%2:
        sys.exit('Supply request and response pairs')
    for a,b in zip(paths[::2],paths[1::2]):
        verify(json.loads(Path(a).read_bytes()),json.loads(Path(b).read_bytes()))
        print('Verified',Path(a).name)
