"""Private per-project vectors. No original source text is stored."""
import hashlib
import json
from pathlib import Path
import re
import sqlite3
import subprocess
from contextlib import closing
import numpy as np

BASE = Path.home()/'.local/share/llama-index'


def model():
    path = Path('/var/lib/ollama')
    manifest = path/'manifests/registry.ollama.ai/library/nomic-embed-text/latest'
    layers = json.loads(manifest.read_text()).get('layers', [])
    digest = next((x['digest'] for x in layers if x.get('mediaType')=='application/vnd.ollama.image.model'), '')
    if not re.fullmatch('sha256:[a-f0-9]{64}',digest):
        raise ValueError('Missing Nomic GGUF model')
    blob = path/'blobs'/digest.replace(':','-')
    if not blob.is_file(): raise ValueError('Install nomic-embed-text first.')
    return blob


def embed(blob, texts):
    cmd=['/usr/bin/llama-embedding','--offline','--no-escape','-m',str(blob),'-dev','none','-t','4',
         '--pooling','mean','--embd-output-format','array','-b','2048','-ub','2048','-f','/dev/stdin']
    payload='\n'.join(' '.join(text.split()) for text in texts)
    p=subprocess.run(cmd,input=payload,text=True,capture_output=True,timeout=90)
    if p.returncode: raise ValueError('llama-embedding failed. Check the Nomic model.')
    vectors=np.asarray(json.loads(p.stdout),dtype='float32')
    if vectors.ndim!=2 or len(vectors)!=len(texts) or not np.isfinite(vectors).all():
        raise ValueError('Incomplete Nomic embeddings')
    return vectors/np.maximum(np.linalg.norm(vectors,axis=1,keepdims=True),1e-10)


def location(root):
    return BASE/(hashlib.sha256(str(root).encode()).hexdigest()+'.sqlite3')


def chunks(text):
    pos=0
    while pos<len(text):
        end=min(len(text),pos+1100)
        if end<len(text):
            split=text.rfind('\n',pos+550,end)
            if split>=0: end=split+1
        if text[pos:end].strip(): yield text.count('\n',0,pos),text[pos:end]
        if end==len(text): break
        pos=end-100


def build(root, names, changed=None):
    blob=model()
    BASE.mkdir(mode=0o700,parents=True,exist_ok=True)
    path=location(root)
    path.touch(mode=0o600,exist_ok=True)
    with closing(sqlite3.connect(path,timeout=60)) as db, db:
        db.execute('CREATE TABLE IF NOT EXISTS vectors(file TEXT, digest TEXT, line INTEGER, v BLOB)')
        db.execute('CREATE INDEX IF NOT EXISTS by_file ON vectors(file)')
        db.execute('BEGIN IMMEDIATE')
        known=dict(db.execute('SELECT DISTINCT file,digest FROM vectors'))
        allowed=set(names)
        db.executemany('DELETE FROM vectors WHERE file=?',[(n,) for n in known.keys()-allowed])
        pending=[]
        def flush():
            if not pending: return
            matrix=embed(blob,[f'search_document: {name[:120]} {piece}' for name,_,_,piece in pending])
            db.executemany('INSERT INTO vectors VALUES (?,?,?,?)',
                [(n,h,i,v.tobytes()) for (n,h,i,_),v in zip(pending,matrix)])
            pending.clear()
        for name in sorted(allowed if changed is None else allowed.intersection(changed)):
            try: text=(root/name).read_text()
            except UnicodeError: text=''
            digest=blob.name+':'+hashlib.sha256(text.encode()).hexdigest()
            if known.get(name)==digest: continue
            db.execute('DELETE FROM vectors WHERE file=?',(name,))
            if '\0' in text: continue
            for line,piece in chunks(text):
                pending.append((name,digest,line,piece))
                if len(pending)==8: flush()
        flush()
    if changed is None: status(root)


def status(root):
    path=location(root)
    if not path.exists():
        print('No llama.cpp index. Run llama-index in this project.')
        return
    with closing(sqlite3.connect(path)) as db:
        files,sections=db.execute('SELECT COUNT(DISTINCT file), COUNT(*) FROM vectors').fetchone()
    print(f'{root} · llama.cpp / Nomic · {files} files · {sections} chunks')


def search(root, question, count):
    path=location(root)
    if not path.exists(): raise ValueError('Run llama-index first.')
    blob=model()
    query=embed(blob,['search_query: '+question[:1500]])[0]
    best={}
    with closing(sqlite3.connect(path)) as db:
        for name,line,data in db.execute('SELECT file,line,v FROM vectors WHERE digest LIKE ?', (blob.name+':%',)):
            score=float(np.frombuffer(data,dtype='float32') @ query)
            if name not in best or score>best[name][0]: best[name]=(score,line)
    return [dict(path=name,start_line=line,local_score=score) for name,(score,line) in
            sorted(best.items(),key=lambda item:-item[1][0])[:count]]
