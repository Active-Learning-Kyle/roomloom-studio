"""Re-encode two author-published CC BY 4.0 full mixes; no tempo changes or cuts."""
import pathlib, subprocess, hashlib, sys
source=pathlib.Path(sys.argv[1]);output=pathlib.Path(sys.argv[2]);output.mkdir(parents=True,exist_ok=True)
for slug,title in [('amberlight','Amberlight'),('echoes-of-home','Echoes Of Home')]:
 origin=source/(slug+'.mp3')
 print(slug,hashlib.sha256(origin.read_bytes()).hexdigest(),flush=True)
 for level in (100,12,24,50,75):
  suffix='' if level==100 else '-'+str(level)
  target=output/('cozy-'+slug+suffix+'.mp3')
  subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(origin),'-map','0:a:0','-af',f'volume={level/100:.2f}','-c:a','libmp3lame','-b:a','160k' if level==100 else '112k','-ar','44100','-ac','2','-map_metadata','-1','-metadata','title='+title,'-metadata','artist=Scott Buckley','-metadata','copyright=CC BY 4.0; www.scottbuckley.com.au','-metadata','comment=Full mix, original speed; Cozy Room re-encode and gain variant',str(target)],check=True)
