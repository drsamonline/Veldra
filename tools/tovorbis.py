import os, subprocess, sys, shutil, tempfile
FF='/scratch/node_modules/ffmpeg-static/ffmpeg'
# quality per kind: sfx can be small, music must not artefact
Q={'sfx':'2','voice':'3','ambience':'2','music':'4'}

def encode(src, dst, q):
    tmp=dst+'.tmp.ogg'
    r=subprocess.run([FF,'-y','-i',src,'-c:a','libvorbis','-q:a',q,'-ar','48000','-ac','2',tmp],
                     capture_output=True, text=True)
    if r.returncode!=0:
        return False, r.stderr[-160:]
    if os.path.exists(dst): os.remove(dst)
    os.replace(tmp, dst)
    return True, ''

def walk_convert(root, out_root=None, kinds=None):
    saved_before=saved_after=0; n=0; fails=[]
    for dp,_,fs in os.walk(root):
        for f in fs:
            if not f.lower().endswith(('.wav','.mp3','.ogg','.flac','.aiff','.aif')): continue
            if f.startswith('._') or '__MACOSX' in dp: continue   # macOS resource forks
            src=os.path.join(dp,f)
            rel=os.path.relpath(src, root)
            kind=rel.split(os.sep)[0].lower()
            q=Q.get(kind,'3')
            dst=os.path.splitext(src)[0]+'.ogg'
            # re-encoding a lossy source costs quality for little size; leave it be
            if src.lower().endswith('.ogg') and not out_root and os.path.getsize(src) < 400_000:
                continue
            if out_root:
                dst=os.path.join(out_root, os.path.splitext(rel)[0]+'.ogg')
                os.makedirs(os.path.dirname(dst), exist_ok=True)
            before=os.path.getsize(src)
            ok,err=encode(src,dst,q)
            if not ok:
                fails.append((rel,err)); continue
            after=os.path.getsize(dst)
            saved_before+=before; saved_after+=after; n+=1
            if out_root is None and os.path.splitext(src)[1].lower()!='.ogg':
                os.remove(src)
    return n, saved_before, saved_after, fails

if __name__=='__main__':
    root=sys.argv[1]
    n,b,a,f=walk_convert(root)
    print(f'{n} files  {b/1e6:.1f} MB -> {a/1e6:.1f} MB  saved {(b-a)/1e6:.1f} MB')
    for x in f[:3]: print('FAIL', x)
