"""Historical terrestrial MSA for one small WGS84 parcel. GDAL >=3.12 with GEOS fractional support."""
import hashlib,json,math,subprocess,sys,tempfile
from pathlib import Path

src,zone=map(Path,sys.argv[1:])
meta=json.loads((Path(__file__).parent.parent/'data/factors.json').read_bytes())['spatial']
with src.open('rb') as handle:
    if hashlib.file_digest(handle,'sha256').hexdigest()!=meta['rasterSha256']:
        sys.exit('Unexpected raster release')
boundary=json.loads(zone.read_bytes())
if boundary.get('type')!='FeatureCollection' or 'crs' in boundary or len(boundary['features'])!=1:
    sys.exit('One RFC 7946 FeatureCollection, single feature required')
geom=boundary['features'][0]['geometry']
if geom['type']!='Polygon':
    sys.exit('Provide one valid polygon with optional holes')
def area(ring):
    if len(ring)<4 or ring[0]!=ring[-1]:
        sys.exit('Unclosed ring')
    x,y=ring[0]
    return abs(sum((a-x)*(d-y)-(b-y)*(c-x) for (a,b),(c,d) in zip(ring,ring[1:])))/2
rings=geom['coordinates']
lng,lat=zip(*rings[0])
if min(lat)<-85 or max(lat)>85 or min(lng)<-180 or max(lng)>180 or max(lng)-min(lng)>.25 or max(lat)-min(lat)>.25:
    sys.exit('Use small parcels within 0.25 degrees for the local area approximation')
sqdeg=area(rings[0])-sum(map(area,rings[1:]))
if not sqdeg>0:
    sys.exit('Invalid area')
acres=sqdeg*(math.pi*6371008.8/180)**2*math.cos(math.radians((max(lat)+min(lat))/2))/4046.8564224
with tempfile.TemporaryDirectory() as d:
    out=Path(d)/'stats.geojson'
    subprocess.run(['gdal','raster','zonal-stats','-q',str(src),str(out),'--zones',str(zone),
        '--pixels','fractional','--stat','mean','--stat','count','--stat','min','--stat','max'],check=True)
    stats=json.loads(out.read_bytes())['features'][0]['properties']
count=stats.get('count') or 0
coverage=count/(sqdeg*360**2)
if abs(coverage-1)>.001 or stats.get('mean') is None:
    sys.exit('Incomplete raster coverage. No parcel score issued.')
result=dict(model='GLOBIO4',year=2015,source=meta['doi'],polygonSha256=hashlib.sha256(zone.read_bytes()).hexdigest(),
    rasterSha256=meta['rasterSha256'],approxAcres=acres,cellEquivalents=count,
    min=stats['min'],max=stats['max'],mean=stats['mean'],coverage=coverage,
    note='2015 modelled terrestrial context. Use digital cadastral area in API. No present-day uplift inferred.')
if count>=1:
    result['annualMSA']=dict(year=2015,mean=stats['mean'],source=meta['doi']+' / polygon '+result['polygonSha256'])
else:
    result['note']='Smaller than one cell. Context only, no parcel index issued.'
print(json.dumps(result,indent=2))
