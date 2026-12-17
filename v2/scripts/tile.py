"""Rebuild the regional context tile from the Schipper et al. 2015 global GeoTIFF."""
import base64,hashlib,struct,subprocess,sys,tempfile
from pathlib import Path
with open(sys.argv[1],'rb') as f:
    if hashlib.file_digest(f,'sha256').hexdigest()!='4de4b7a690dd8a175f378c3120eb3b014504498991803dda210ee1ca7944d2ca':
        sys.exit('Unexpected global input. Check year, coordinate system and release.')
with tempfile.TemporaryDirectory() as d:
    f=Path(d)/'region.raw'
    subprocess.run(['gdal_translate','-q','-of','ENVI','-ot','Float32','-srcwin','91800','27720','450','450',sys.argv[1],str(f)],check=True)
    if 'byte order = 0' not in f.with_suffix('.hdr').read_text():
        sys.exit('Little endian host required')
    values=struct.unpack('<202500f',f.read_bytes())
    data=struct.pack('<202500H',*(round(v*10000) if 0<=v<=1 else 65535 for v in values))
header="""// GLOBIO4, Schipper et al. (2020) doi:10.1111/gcb.14848. PBL CC BY 4.0.
// Derived 2015 subset, 75..76.25 E, 11.75..13 N. See scripts/tile.py.
// https://www.globio.info/globio-data-downloads | https://creativecommons.org/licenses/by/4.0/
const globioTile='"""
Path('data/kodagu.js').write_text(header+base64.b64encode(data).decode()+"';\nif(typeof module!=='undefined')module.exports=globioTile;\n")
