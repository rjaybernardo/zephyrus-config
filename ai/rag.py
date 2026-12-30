"""Local VectorCode retrieval and scoped incremental indexing. Run with VectorCode's Python."""
import argparse
import fcntl
import json
import os
from pathlib import Path
import re
import socket
import subprocess as sp
import sys

from pathspec import GitIgnoreSpec
sys.path.insert(0,str(Path(__file__).resolve().parent))
import backend


def standalone(root):
    import semantic
    return (semantic.location(root).exists() or not ready()) and backend.available('llama')


STOP = set("a an are as at by can do does for from how i in is it my of on or should the this to use what when where which with would you".split())
PRIVATE = re.compile(r"(^|[./_-])(secrets?|credentials?|id_rsa|id_ed25519|private[-_]?key|env)([./_-]|$)|\.(pem|key|p12|pfx|jks)$", re.I)
DEFINITION = re.compile(r"^\s*(?:export |default |local |pub |async |public |static )*(?:function|def|class|model|enum|interface|type|struct|fn|const|let|var)\s+([\w.:]+)")


def ready():
    for port in (8100, 11434):
        try:
            with socket.create_connection(('127.0.0.1', port), timeout=0.4):
                pass
        except OSError:
            return False
    return True


def words(s):
    parts = re.sub(r'([a-z0-9])([A-Z])', r'\1 \2', s)
    return {w.removesuffix('s') if len(w) > 4 else w
            for w in re.findall(r'[a-z0-9]+', parts.lower()) if w not in STOP and len(w) > 1}


def files(root):
    config = root/'.vectorcode'
    def spec(name):
        path = config/name
        return GitIgnoreSpec.from_lines(path.read_text().splitlines() if path.is_file() else [])
    include, exclude = spec('vectorcode.include'), spec('vectorcode.exclude')
    listing = sp.run(['rg', '--files', '--null', '--no-config'], cwd=root, stdout=sp.PIPE, check=False)
    if listing.returncode > 1:
        raise ValueError('Cannot enumerate project files')
    for name in listing.stdout.decode(errors='replace').split('\0'):
        if not name or not name.isprintable() or PRIVATE.search(name) or not include.match_file(name) or exclude.match_file(name):
            continue
        p = root/name
        if p.is_file() and p.resolve() == p and p.stat().st_size <= 512*1024:
            yield name


def update(root, names):
    import semantic
    if semantic.location(root).exists() and backend.available('llama'):
        semantic.build(root,files(root),names)
    if not ready():
        return
    # Use the directory inode for serialization without a project lock file.
    fd = os.open(root/'.vectorcode', os.O_RDONLY | os.O_DIRECTORY)
    try:
        fcntl.flock(fd, fcntl.LOCK_EX)
        selected = sorted(set(names).intersection(files(root)))
        if selected:
            sp.run(['vectorcode', '--project_root', str(root), 'vectorise', '--',
                    *['./'+n for n in selected]], cwd=root, check=True, timeout=120)
    finally:
        os.close(fd)


def semantic(root, question, count):
    if standalone(root):
        import semantic as local_index
        try:
            hits=local_index.search(root,question,count)
            if hits: return hits
        except (OSError,ValueError,sp.SubprocessError) as error:
            print(f'{error} Using live text search.', file=sys.stderr)
        return []
    if not ready():
        print('Local AI services unavailable. Using text search only. Run ollama-on or llama-on.', file=sys.stderr)
        return []
    try:
        result = sp.run(['vectorcode', 'query', '--project_root', str(root), '--pipe',
                         '-n', str(max(10, count)), '--include', 'path', 'chunk', '--', question],
                        cwd=root, capture_output=True, text=True, timeout=14)
        rows = json.loads(result.stdout)
        if isinstance(rows, list):
            return rows
    except (OSError, ValueError, sp.TimeoutExpired):
        pass
    print('VectorCode unavailable. Using text search only. Check llm-rag-status.', file=sys.stderr)
    return []


def rank(root, question, hits, count):
    """Score live lines, interleave semantic results and return one excerpt per file."""
    terms = words(question)
    literals = [s.lower() for s in re.findall(r'<?[\w.>-]*\w', question)
                if '_' in s or '<' in s or '.' in s or re.search('[a-z][A-Z]', s)]
    lexical, semantic_rows = [], []
    candidates = {}
    for hit in hits:
        candidates.setdefault(hit.get('path'), hit)
    for name in files(root):
        try:
            content = (root/name).read_text()
        except (OSError, UnicodeError):
            continue
        if '\0' in content:
            continue
        lines = content.splitlines()
        best, index = 0, 0
        path_score = len(terms & words(name))
        for i, line in enumerate(lines):
            if len(line) > 2000:
                continue
            low = line.lower()
            if not any(t in low for t in terms) and not any(t in low for t in literals):
                continue
            common = len(words(line) & terms)
            if not common and not any(t in low for t in literals):
                continue
            score = 3*common + min(2, path_score)
            if 'desc =' in low:
                score += 2
            definition = DEFINITION.match(line)
            if definition:
                matched = terms & words(definition[1])
                score += 4*len(matched)
                if len(matched) >= 2 and re.search(r'\b(function|def|model|class|fn)\b', line):
                    score += 4
            if any(t in low for t in literals):
                score += 15
                if definition and definition[1].lower() in literals:
                    score += 10
            if question.lower() in low:
                score += 10
            if 'keymap.set(' in low or 'map("' in low:
                score += 1
            if score > best:
                best, index = score, i
        if best and lines:
            lexical.append((best, name, index, lines))
        hit = candidates.get(name)
        if hit and lines:
            start = hit.get('start_line')
            if isinstance(start, int) and 0 <= start < len(lines) and not best:
                index = start
            semantic_rows.append((list(candidates).index(name), name, index, lines))
    lexical.sort(key=lambda row: (-row[0], row[1]))
    semantic_rows.sort()
    seen = set()
    output = []
    # Two strong live hits, then semantic evidence. Avoid crowding out intent
    # searches with incidental matches on a single generic word.
    if semantic_rows and lexical and lexical[0][0] < 6:
        lexical = []
    pool = lexical[:2] + semantic_rows[:2] + lexical[2:3] + semantic_rows[2:] + lexical[3:]
    for _, name, index, lines in pool:
        if name in seen:
            continue
        seen.add(name)
        start = max(0, index-16)
        while start < index and len('\n'.join(lines[start:index+1])) > 1600:
            start += 1
        def numbered(begin, end):
            return '\n'.join(f'{n+1} | {lines[n]}' for n in range(begin, min(len(lines), end)))
        chunk = numbered(start, index+50)[:2280]
        # Keep the second evidence span if it differs from the live keyword hit.
        hit = candidates.get(name, {})
        other = hit.get('start_line')
        if isinstance(other, int) and 0 <= other < len(lines) and not start <= other < start+len(chunk.splitlines()):
            chunk = chunk[:1800] + '\n…\n' + numbered(other, other+15)[:470]
        output.append(dict(path=name, start_line=start, chunk=chunk, semantic_score=hit.get('local_score',0)))
        if len(output) >= count:
            break
    return output


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('action', choices=['query','update','text','index','status'])
    parser.add_argument('root', type=Path)
    parser.add_argument('count', type=int)
    parser.add_argument('args', nargs='*')
    args = parser.parse_args()
    root = args.root.resolve()
    if root in (Path('/'), Path.home()) or not (root/'.vectorcode/vectorcode.include').is_file():
        raise ValueError('Open an indexed project with .vectorcode/vectorcode.include')
    conf = json.loads((root/'.vectorcode/config.json').read_text())
    if (conf.get('db_url') != 'http://127.0.0.1:8100' or
            conf.get('embedding_function') != 'OllamaEmbeddingFunction' or
            conf.get('embedding_params', {}).get('url') != 'http://127.0.0.1:11434/api/embeddings'):
        raise ValueError('Expected local Chroma and Ollama in .vectorcode/config.json')
    if args.action in ('index','status'):
        import semantic as local_index
        if args.action=='status': return local_index.status(root)
        if not backend.available('llama'): raise ValueError('Run llama-on first.')
        return local_index.build(root,files(root))
    if args.action == 'update':
        # Only auto-index the known local configuration. Skip unknown projects.
        if conf.get('embedding_params', {}).get('model_name') != 'nomic-embed-text:latest':
            return
        return update(root, args.args)
    question = ' '.join(args.args).strip()
    if not question:
        raise ValueError('Enter a query')
    count = min(10, max(1, args.count))
    results = rank(root, question, semantic(root, question, count), count)
    if args.action == 'query':
        print(json.dumps(results))
    else:
        if not results:
            raise ValueError('No matching files in the project include list')
        for row in results:
            print('Path: {}:{}\n{}\n'.format(row['path'], row['start_line']+1, row['chunk']))


if __name__ == '__main__':
    try:
        main()
    except (OSError, ValueError, sp.SubprocessError) as error:
        sys.exit(str(error))
