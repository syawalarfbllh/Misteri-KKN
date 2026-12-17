"""Check full decoding, signal and seeking on the unmodified local preview server."""
import subprocess as sp,os,re,urllib.request,urllib.error,urllib.parse
from pathlib import Path
root=Path(__file__).resolve().parents[2]
client=urllib.request.build_opener(urllib.request.ProxyHandler({}))
server=sp.Popen(['node','scripts/serve.mjs'],cwd=root,env=dict(os.environ,PORT='0'),stdout=sp.PIPE,text=True)
try:
 base=re.search(r'http://127.0.0.1:[0-9]+/',server.stdout.readline()).group()
 files=sorted((root/'assets/audio').glob('*.mp3'))
 assert len(files)==4
 for path in files:
  url=base+urllib.parse.quote(path.relative_to(root).as_posix())
  raw=path.read_bytes()
  with client.open(urllib.request.Request(url,method='HEAD')) as response:
   assert response.headers.get_content_type()=='audio/mpeg' and response.headers['Accept-Ranges']=='bytes'
   assert int(response.headers['Content-Length'])==len(raw) and not response.read()
  for spec,start,end in [('0-1',0,2),('300-799',300,800),('-100',len(raw)-100,len(raw)),('800-',800,len(raw))]:
   with client.open(urllib.request.Request(url,headers={'Range':'bytes='+spec})) as response:
    assert response.status==206 and response.read()==raw[start:end]
    assert response.headers['Content-Range']==f'bytes {start}-{end-1}/{len(raw)}'
  try:
   client.open(urllib.request.Request(url,headers={'Range':'bytes=99999999-'}))
   raise AssertionError('bad range accepted')
  except urllib.error.HTTPError as e: assert e.code==416
  audio=client.open(url).read()
  assert audio==raw
  check=sp.run(['ffmpeg','-hide_banner','-xerror','-i','pipe:0','-af','volumedetect','-f','null','-'],input=audio,stderr=sp.PIPE,check=True)
  text=check.stderr.decode()
  mean=float(re.search(r'mean_volume: ([-.0-9]+)',text).group(1))
  assert -50<mean<0
  early=sp.run(['ffmpeg','-hide_banner','-xerror','-i','pipe:0','-t','5','-af','volumedetect','-f','null','-'],input=audio,stderr=sp.PIPE,check=True)
  startmean=float(re.search(r'mean_volume: ([-.0-9]+)',early.stderr.decode()).group(1))
  assert -50<startmean<0
  print('PASS',path.name,'full HTTP decode, MPEG, HEAD, 4 partial ranges, 416, mean',mean,'dB, first 5 s',startmean,'dB')
finally:
 server.terminate();server.wait(timeout=5)
