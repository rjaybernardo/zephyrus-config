"""Explicit, user-editable local preferences. Never write model or tool output."""
from pathlib import Path
import fcntl
import os
import re
import tempfile

FILE=Path.home()/'.local/share/local-ai-agent/preferences.md'
LIMIT=3000
PRIVATE=re.compile(r'(?i)\b(password|passphrase|secret|api[_ -]?key|credential|token|pin|authorization|private key|bearer|otp|seed phrase)s?\b|(?:sk-|ghp_|shpat_|xox[baprs]-|AKIA)[a-zA-Z0-9_-]{6,}|[a-zA-Z0-9_-]{40,}|\b\d{12,}\b')
def read():
    if not FILE.exists(): return []
    if FILE.is_symlink() or FILE.stat().st_mode & 0o077:
        raise ValueError('Preferences must be a private regular file. Check permissions and chmod 600 '+str(FILE))
    return [s[2:].strip() for s in FILE.read_text().splitlines() if s.startswith('- ') and s[2:].strip()]

def context():
    if os.getenv('LOCAL_AI_NO_MEMORY')=='1': return ''
    try: lines=read()
    except (OSError,ValueError): return ''
    return '\n'.join('- '+s for s in lines if not PRIVATE.search(s))[:LIMIT]

def change(action,value):
    FILE.parent.mkdir(mode=0o700,parents=True,exist_ok=True)
    fd=os.open(FILE.parent,os.O_RDONLY|os.O_DIRECTORY)
    try:
        fcntl.flock(fd,fcntl.LOCK_EX)
        lines=read()
        if action=='forget':
            if not value.isdigit() or not 1<=int(value)<=len(lines):
                raise ValueError('Use memory to see entry numbers, then forget NUMBER.')
            lines.pop(int(value)-1)
        else:
            value=value.strip()
            if not value.isprintable() or not 1<=len(value)<=300 or PRIVATE.search(value):
                raise ValueError('Use one short non-sensitive preference. Nothing saved.')
            if value.casefold() in [x.casefold() for x in lines]: return 'Already saved.'
            lines.append(value)
        content=''.join('- '+line+'\n' for line in lines)
        if len(content)>LIMIT and action!='forget':
            raise ValueError('Profile full. Edit '+str(FILE))
        with tempfile.NamedTemporaryFile(dir=FILE.parent,mode='w',delete=False) as f:
            f.write(content)
        os.replace(f.name,FILE)
        return 'Preference removed.' if action=='forget' else f'Saved preference {len(lines)}.'
    finally: os.close(fd)
