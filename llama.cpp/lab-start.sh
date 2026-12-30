#!/bin/bash
set -eu
cd "$(dirname "$0")"
provider=$(/usr/bin/python3 -IB "$HOME/.config/nvim/ai/backend.py") || exit 1
echo "Local AI available: $provider. Choose a workflow configured for that endpoint."
systemctl is-active --quiet docker || sudo systemctl start docker
sudo docker compose up -d
for attempt in {1..60}; do
  if curl -fs http://127.0.0.1:5678/healthz/readiness >/dev/null; then
    url=http://127.0.0.1:5678/home/workflows
    echo "n8n ready: $url"
    if ! xdg-open "$url"; then
      echo "Browser launch failed. Run lab-open or open $url manually." >&2
    fi
    exit 0
  fi
  sleep 2
done
sudo docker compose logs --tail 20 n8n
exit 1
