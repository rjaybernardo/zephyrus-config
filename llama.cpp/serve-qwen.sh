#!/usr/bin/bash
set -euo pipefail

base="$HOME/AI/models/qwen/Qwen4-35B-A3B-UD-Q4_K_XL/Qwen4-35B-A3B-UD-Q4_K_XL"
for shard in "$base"-0000{1,2}-of-00002.gguf; do
    if [[ ! -r "$shard" || $(head -c 4 "$shard") != GGUF ]]; then
        echo "Missing or invalid Qwen4 file: $shard" >&2
        exit 1
    fi
done

# Use the packaged CUDA backend when system ggml lacks its own.
if [[ ! -e /usr/lib/ggml/libggml-cuda.so ]]; then
    export GGML_BACKEND_PATH=/usr/lib/ollama/cuda_v13/libggml-cuda.so
fi

# Start only the local router. Load Qwen4 on the first request.
exec /usr/bin/llama-server --offline --host "${G14_QWEN_HOST:-127.0.0.1}" --port 8081 \
    --cors-origins http://127.0.0.1:8081 --no-agent \
    --models-preset "$HOME/.config/llama.cpp/qwen4.ini" --models-max 1
