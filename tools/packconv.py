import os, sys, zipfile, tempfile, shutil, subprocess
sys.path.insert(0,'/scratch/work')
from tovorbis import encode, Q
kits='/scratch/work/GAMEASSETS/kits'
packs=[('CluckFox_-_Rain_and_Thunder.zip','cluckfox-rain-and-thunder'),
       ('RPG_Voice_Starter_Pack.zip','cicifyre-rpg-voice-starter'),
       ('Warrior_Voice_Pack.zip','warrior-voice-pack'),
       ('Retro_Sounds_32-Bit_-_Update_1.zip','brainzplayz-retro-sounds-32-bit'),
       ('FreeSFX.zip','freesfx')]
AUD=('.wav','.mp3','.ogg','.flac','.aiff','.aif','.m4a','.wma')
for zname, kit in packs:
    zp=os.path.join('/scratch/input',zname)
    if not os.path.exists(zp):
        print('skip missing', zname); continue
    tmp=tempfile.mkdtemp(dir='/scratch/work/tmpconv')
    try:
        with zipfile.ZipFile(zp) as z: z.extractall(tmp)
    except Exception as e:
        print('extract fail', zname, e); shutil.rmtree(tmp,ignore_errors=True); continue
    out=os.path.join(kits,kit,'ogg')
    os.makedirs(out, exist_ok=True)
    n=0; b=0; a=0; fails=0
    for dp,_,fs in os.walk(tmp):
        for f in fs:
            if not f.lower().endswith(AUD): continue
            src=os.path.join(dp,f)
            rel=os.path.relpath(src,tmp)
            dst=os.path.join(out, os.path.splitext(rel)[0]+'.ogg')
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            ok,err=encode(src,dst,'3')
            if ok: n+=1; b+=os.path.getsize(src); a+=os.path.getsize(dst)
            else: fails+=1
    shutil.rmtree(tmp,ignore_errors=True)
    print(f'{kit}: {n} files  {b/1e6:.1f} -> {a/1e6:.1f} MB  fails {fails}')
