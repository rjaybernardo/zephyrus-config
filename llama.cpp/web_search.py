"""Run in the separate ddgs environment. Only the explicit query enters stdin."""
import json
import sys
from urllib.parse import urlsplit

from ddgs import DDGS
from ddgs.exceptions import DDGSException


def clean(value):
    return " ".join("".join(c for c in value if c.isprintable()).split())


if __name__ == "__main__":
    results = []
    query = sys.stdin.read().strip()
    try:
        rows = DDGS(timeout=6).text(query, backend="duckduckgo,google,yahoo", max_results=5)
    except DDGSException:
        rows = []
    if not rows:
        rows = DDGS(timeout=6).text(query, backend="google", max_results=5)
    for row in rows:
        url = row.get("href", "")
        if len(url) > 1500 or not url.isprintable() or " " in url:
            continue
        try:
            parsed = urlsplit(url)
            if parsed.scheme not in ("http", "https") or not parsed.hostname or parsed.username:
                continue
        except ValueError:
            continue
        results.append(dict(title=clean(row.get("title") or "")[:160], url=url,
                            snippet=clean(row.get("body") or "")[:650]))
    print(json.dumps(results))
