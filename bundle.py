"""Build the offline browser version with no network dependency for local media."""
from pathlib import Path
import re,base64,mimetypes,os,json
os.chdir(Path(__file__).parent)
def data(f):
    return 'data:'+mimetypes.guess_type(str(f))[0]+';base64,'+base64.b64encode(Path(f).read_bytes()).decode()
html=Path('index.html').read_text().replace('<link rel="manifest" href="manifest.json" />','')
def style(m):
    return '<style>'+re.sub(r"\.\./(media/[\w.]+)",lambda x:data(x[1]),Path(m[1]).read_text())+'</style>'
html=re.sub('<link rel="stylesheet" href="([^"]+)" />',style,html)
def script(m):
    s=Path(m[1]).read_text().replace('const media=file=>"media/"+file;', 'const media=file=>offlineURL("media/"+file);')
    s=s.replace('    v.src=src===','    v.src=offlineURL(src===').replace("'assets/cat-playing.webm':src\n","'assets/cat-playing.webm':src)\n")
    for f in ['assets/cat-poster.jpg','assets/companion.png']:
        s=s.replace(f,data(f))
    return '<script>'+s.replace('</script','<\\/script')+'</script>'
html=re.sub('<script src="([^"]+)"></script>',script,html)
files={str(f):data(f) for f in [*Path('media').glob('*'),*Path('assets').glob('cat-playing.*')]}
boot="""<script>
const offlineFiles=%s
function offlineURL(key){
 const d=offlineFiles[key]
 if(!d || !d.startsWith('data:'))return d||key
 const bin=atob(d.slice(d.indexOf(',')+1)),bytes=new Uint8Array(bin.length)
 for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i)
 return offlineFiles[key]=URL.createObjectURL(new Blob([bytes],{type:d.slice(5,d.indexOf(';'))}))
}
</script>"""%json.dumps(files)
Path('../SEALOOK-ON.html').write_text(html.replace('<body>','<body>'+boot))
