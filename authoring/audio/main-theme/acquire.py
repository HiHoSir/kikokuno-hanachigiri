import json,re,pathlib,urllib.request,urllib.parse,concurrent.futures,time
a=json.load(open('vsco.json'))['tree']
data={
 'violin':('Strings/Violin Section/susVib',r'_(A3|D3|F#3|C4|E4|G4|B4|D5)_v[12]\.wav$'),
 'viola':('Strings/Viola Section/susvib',r'_(C2|E2|G2|B2|D3|A3|C4)_v[12]_1\.wav$'),
 'cello':('Strings/Cello Section/susvib',r'_(C1|E1|G1|B1|D2|F2|A2|C3|E3)_v[13]_1\.wav$'),
 'spic':('Strings/Cello Section/spic',r'_(C1|E1|G1|B1|D2|F2|A2|C3|E3)_v[12]_RR[12]\.wav$'),
 'pizz':('Strings/Cello Section/pizzT',r'_(C1|E1|G1|B1|D2|A2|C3)_v1_RR1\.wav$'),
 'oboe':('Woodwinds/Oboe/Sus',r'_(A#2|D3|A#3|D4|A#4|D5)_v[13]_Main\.wav$'),
 'clar':('Woodwinds/Clarinet/susLong',r'_(D2|A#2|D3|A#3|D4|A#4)_v[12]_rr1_sum\.wav$'),
 'bassoon':('Woodwinds/Bassoon/sus',r'_(C2|A1|C#1|D1|E2|F2|A3)_v1_1\.wav$'),
 'horn':('Brass/F Horn/sus',r'_(C1|A#1|D2|G2|A2|C3|E3|D3)_v[12]_1\.wav$'),
 'horns':('Brass/F Horn/stac',r'_(A#1|C1|A2|C3|D2|E3|G2)_v2_rr[12]\.wav$'),
 'trom':('Brass/Tenor Trombone/sus',r'_(A#0|C#1|A#1|F1|C3|C#3)_v[12]_1\.wav$'),
 'flute':('Woodwinds/Flute/susNV',r'_(C4|E4|A4|C5|E5|A3)_v[13]_1\.wav$'),
 'harp':('Strings/Harp',r'_(C3|C5|D4|D6|E3|E5|F4|G3|G5|A4|B3|B5)_mf\.wav$'),
 'timp':('Percussion/Timpani',r'Timpani[12345]_Hit_v[13]_rr[12]_Sum\.wav$'),
 'trumpet':('Brass/Trumpet/sus',r'_(A#3|A2|D3|F3|A3|E4|D4|G4|C4|A4)_v[12]_.*\.wav$'),
 'drum':('VSCO 1 Percussion/drums/other/ethnic/giant/mallet',r'(?:mf_1|f_1|ff_[12])\.wav$'),
}
items=[]
for name,(d,rx) in data.items():
 for x in a:
  path=x['path']
  if path.startswith(d+'/') and re.search(rx,path):items.append((name,path))
def get(item):
 typ,p=item
 f=pathlib.Path('sample')/typ/pathlib.Path(p).name;f.parent.mkdir(parents=True,exist_ok=True)
 url='https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/'+urllib.parse.quote(p,safe='/')
 for k in range(3):
  try:
   if not f.exists():
    with urllib.request.urlopen(url,timeout=18) as r:v=r.read()
    if v[:4]!=b'RIFF':raise ValueError('not WAV')
    f.write_bytes(v)
   return typ
  except Exception as e:
   if k==2: print('Missing',p,str(e)[:90],flush=True)
   time.sleep(k*.15)
 return 'failed'
with concurrent.futures.ThreadPoolExecutor(19) as p:
 from collections import Counter
 print(Counter(p.map(get,items)))
