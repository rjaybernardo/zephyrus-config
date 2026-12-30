"""Discover already running local models without loading or starting them."""
import http.client
import json
from contextlib import closing

def available(name):
    llama = name == 'llama'
    try:
        with closing(http.client.HTTPConnection('127.0.0.1',8081 if llama else 11434,timeout=1.5)) as conn:
            conn.request('GET','/v1/models' if llama else '/api/tags')
            with conn.getresponse() as response:
                if response.status != 200: return False
                data=json.load(response)
        if llama:
            return any(m.get('id')=='qwen4-35b' for m in data['data'])
        return any(m['name'].split(':')[0]=='qwen3.5-automation' for m in data['models'])
    except (OSError,http.client.HTTPException,ValueError,TypeError,KeyError,AttributeError):
        return False

def select(prefer='ollama'):
    for name in (prefer,'llama' if prefer=='ollama' else 'ollama'):
        if available(name): return name
    raise ValueError('No local model ready. Run llama-on or ollama-on, then retry.')

if __name__ == '__main__':
    import sys
    try:
        print(select('llama' if sys.argv[1:]==['llama'] else 'ollama'))
    except ValueError as error:
        sys.exit(str(error))
