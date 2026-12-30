# Getting started with llama.cpp and Qwen4 on the G14

Use **llama.cpp** for Qwen4 35B chat and **Ollama** for your existing Qwen3.5 automation workflows. Both run locally. You can read this guide with `llama-help` even when AI is off. Press **q** to close it.

## Optional web search

Inside `llama` or the browser opened by `llama-open`, enter `/web Shopify API release notes`. Only the words after
`/web` go to public search engines (DuckDuckGo, Google, Yahoo). Keep queries
public. The local model summarizes up to five snippets and cites numbered
links. Open the links to verify details. Follow-ups stay local unless you
use `/web` again. Use `/new` to clear the conversation.

In terminal `ai-chat`, try `/web what is the weather today` and enter a city
when prompted, or use `/web weather in Manila, Philippines`. Current weather
uses Open-Meteo directly. It receives the city name and coordinates for
the selected place. Check the place and timestamp in the result. If the
feed is unreachable, a public search for forecast links is attempted.

The browser uses http://127.0.0.1:8082/ for search. The original UI and
its separate history remain at http://127.0.0.1:8081/. Start a fresh message
with `/web` and use text only. Retrying a search sends the query again.
For current weather, include the city as in `/web weather in Dasmarinas, Cavite`. The browser also uses Open-Meteo directly and asks you to retry if the feed is unavailable.
The browser bridge stops with `llama-off`.

To rebuild the search helper if missing, run
`uv venv ~/.local/share/llama-web-env` then
`uv pip install --python ~/.local/share/llama-web-env/bin/python ddgs==9.16.1 aiohttp==3.14.5`.

## Daily workflow

Open a new Zsh terminal with **Super + T**. Press **Ctrl + Super + /** for AI commands and automation. **Super + /** shows general shell commands. Press **q** to close the list.

1. **Start one server.** Run `llama-on` for Qwen4 35B or `ollama-on` for Qwen3.5 9B and Chroma. Each is one command. Skip this step if the server is already running.
2. **Open chat.** Run `ai-chat` in the terminal or `nvim-chat` for CodeCompanion. For Qwen4 browser chat, use `llama-open`.
3. **Finish.** Type `/exit` in terminal chat, then run `ai-off` in Zsh to stop both servers and Chroma.

> [!tip] Switching models
> Run `ai-off` before starting the other server. Check `ai-status` if unsure. In Neovim, press **Space c n** for a fresh local chat.

## Individual switches

| Start | Stop | Model |
| --- | --- | --- |
| `llama-on` | `llama-off` | Qwen4 35B via llama.cpp |
| `ollama-on` | `ollama-off` | Qwen3.5 via Ollama with Chroma |

Terminal chat checks availability before each request. When both are on, `ai-chat` prefers Qwen4 and `local-ai` prefers Ollama. If both are off, start one manually. Run `nvim-chat` to open CodeCompanion with the available local provider. It prefers Ollama when both are running. After switching, open a fresh chat with **Space c n**. Browser chat uses llama.cpp only. Existing n8n workflows use their configured endpoints. Project search works with llama.cpp alone after you run `llama-index`.

### Semantic project search with llama.cpp alone

In a project with a local `.vectorcode/config.json` and `.vectorcode/vectorcode.include`, review the include and exclude rules. Run these commands in Zsh.

```zsh
llama-on
llama-index
llama-rag-status
ai-chat
```

Ask `/code Where does the editor choose the active model?` in the Neovim project. Use `/index` to refresh and `/rag-status` to check counts. Rerun after large edits. The separate index stores filenames, line numbers, hashes and vectors in `~/.local/share/llama-index`. It uses the installed Nomic model file and VectorCode Python environment. Keep both installed. The Ollama and Chroma services can stay off. Obsidian `/notes` still searches live Markdown by keyword.

## Tools inside ai-chat

| Type in chat | Purpose |
| --- | --- |
| `/agent` | Enter assistant mode with local memory, study tools and automatic project retrieval. |
| `/agent help` | List assistant operations. Prefix an assistant request with `/agent` for one turn. |
| `/notes TOPIC` | Find Obsidian notes and cite matching lines. |
| `/code QUESTION` or `/rag QUESTION` | Search the project or retrieve course material. |
| `/index` and `/rag-status` | Confirm indexing or inspect the current project. |
| `/today`, `/memory`, `/recall TOPIC` | Review local goals and journal entries. |
| `/lesson 9`, `/study`, `/practice 1` | Start a learning activity. |
| `/demo`, `/audit FILE.json`, `/agent lab` | Run synthetic triage, check a workflow or check service status. |
| `/save`, `/history`, `/resume 1`, `/export` | Save, list, resume or export the chat. Use `/keep` for a suggested memory. |
| `/status`, `/logs`, `/gpu`, `/browser` | Check services, view llama.cpp logs, inspect NVIDIA usage or open browser chat. |
| `/chat`, `/new`, `/exit` | Return to ordinary chat, start fresh or leave. |

## Choose how to chat

Run `llama-on` for Qwen4. In a terminal, type `ai-chat` for a conversation. To use the browser, run `llama-open` from a second terminal. Both use the same Qwen4 model. Each chat has its own history. The server handles one generation at a time, so a second request may wait.

### Terminal walkthrough

1. Run `ai-chat` and wait for the **You ›** prompt. Type questions directly without quotes.
2. Ask “Give me two ways to classify a support ticket in n8n.” When the reply finishes, ask “Show me an example of the second one.”
3. Type `/new` for a fresh conversation, `/help` for controls, or `/exit` to return to Zsh. **Ctrl + C** cancels a reply. Exiting chat leaves the server on.
4. Chat stays in memory unless you save or export it. If you reach the 8K context limit, start a new chat with a short summary. Use `llama-ask "question"` for one independent answer.

### Formatting and code

Replies stream in a short preview and then display as Markdown using the same Glow theme as the Ollama chat. Code blocks get syntax highlighting. The time below a reply includes waiting for the model.

- Type `/c` to copy the first fenced code block in the latest reply. Use `/c 2` for the second block. Review copied commands before running them.
- Type `"""` on its own line, paste multiple lines, then type `"""` again on a separate line to send.
- `llama-ask` uses the theme in a terminal. Redirect its output for plain Markdown, for example `llama-ask "Explain JSON" > explanation.md`.
- The theme lives in `~/.config/nvim/ai/glow-style.json`. Install Glow for formatting and wl-clipboard for copying on Wayland.

### Browser walkthrough

1. Open a new Zsh terminal with **Super + T**. Run `llama-on` for this example. Neither server starts at login.
2. Run `ai-status`. Look for **active** beside llama.cpp. An empty Ollama model list is normal before the first prompt.
3. Run `llama-open`. Choose `qwen4-35b` in the browser. Ask “Design a three-step n8n workflow to label damaged orders for human review.” The first request took about 40 seconds in our test.
4. In the same chat, ask “What should happen when the order number is missing?” This keeps the first prompt in context. Chat gives advice. It has no direct access to your n8n workflows or Shopify orders.
5. For a quick, independent question, run the command below in a terminal. Each invocation starts fresh. Quote the whole prompt.

```zsh
llama-ask "Give me three sample support messages for testing a refund workflow."
```

6. When finished, wait for running jobs to complete. If you started n8n, run `lab-off`. Run `ai-off` to stop both AI servers and Chroma. Closing a browser tab leaves the servers running.

## Command cheat sheet

Press **Ctrl + Super + /** for the daily AI workflow. Type `/ai-chat` and press **Enter** to search. Press **n** for the next match or **q** to close. **Super + /** opens general shell commands. Both are reference lists. Run the commands in a terminal.

| Command | What happens |
| --- | --- |
| `ollama-on` / `ollama-off` | Start or stop Ollama and Chroma. |
| `llama-on` / `llama-off` | Start or stop llama.cpp. Qwen4 loads on its first request. |
| `ai-status` | Shows service state, Ollama models in memory and system memory. |
| `ai-restart` | Restarts the running AI servers. Interrupts active requests. |
| `llama-help` | Reads this tutorial in the terminal. |
| `llama-cheat` | Lists the llama.cpp commands and shared switches. |
| `ai-chat` | Starts terminal chat. Use `/new` to reset, `/exit` to quit. |
| `/c` or `/c 2` | In terminal chat, copy code block 1 or 2 from the latest reply. |
| `"""` | Start or end multiline input on a line by itself. |
| `llama-agent` | Use the existing local assistant with Qwen4. Type `help` for study, memory, tools and automation. |
| `llama-rag` | Look up course material or indexed project files. |
| `llama-code` | Search the current indexed repository. |
| `llama-notes` | Search local Obsidian Markdown by topic and cite excerpts. |
| `llama-lab` | Ask Qwen4 to design or debug an automation. |
| `llama-index` | Build or refresh the llama.cpp project index on CPU. |
| `llama-rag-status` | Inspect project collections and indexed files. |
| `llama-history` | List explicitly saved terminal chats. |
| `llama-save` | Export the latest saved snapshot to Obsidian. |
| `llama-aider` | Start Aider with Qwen4 in the current project. Aider can edit files. |
| `llama-open` | Opens [local chat with search](http://127.0.0.1:8082/) in the browser. Choose `qwen4-35b`. |
| `llama-ask "Explain this n8n expression"` | Streams one independent Qwen4 reply. Use `ai-chat` or `llama-open` for follow-ups. |
| `llama-status` | Checks both servers and memory without querying Chroma. |
| `ollama run qwen3.5-automation` | Chats with the existing Ollama model. |
| `llama-gpu` | Checks NVIDIA memory use. |
| `llama-logs` | Shows recent service logs. |
| `ai-off` | Stops both inference servers and Chroma. This interrupts active requests. |

Start the server your workflow uses before `lab-on`. The n8n container still has its own `lab-off` switch. Stop it separately if needed. Use 01.json with Ollama or 01-llama.json with llama.cpp. Each workflow calls only its configured server.

## Search and memory

Use `ai-chat` with your chosen server. Ask normally for a fast answer. Use one of these prompts when you want sources.

```text
/notes Which command opens the browser in the Llama.cpp Command Cheat Sheet?
/rag What does my automation course say about webhooks?
/code Where is llama_qwen4 configured in this project?
/lab Design a manual n8n test for three damaged items.
```

A mode by itself stays active until you switch. Use `/chat` for plain questions. These commands run in the terminal. The browser remains a separate chat without direct file access.

**Project retrieval** uses the local Nomic index when available. Ollama and Chroma remain available for VectorCode. It can fall back to live text search. Run `llama-index` inside a configured project. Inspect its include and exclude files first. **Notes** uses live keyword search over non-hidden Markdown files up to 1 MiB in your Zephyrus vault. It skips symlinks and filters common secret patterns. It can miss relevant information. Check citations before relying on them. No vault-wide embedding database is created.

**Saving** is explicit. Inside `ai-chat`, use `/save` for a private JSON snapshot, `/history` to list, `/resume 1` to replace the current chat with the newest snapshot, and `/export` to write the current chat to `Workflow/05 AI Sessions/Llama` in Obsidian. Snapshots in `~/.local/share/llama-chat` include questions and replies. Replies may quote private notes. Exported notes may sync with your vault.

**Assistant mode** uses `llama-agent` for the same local preferences, journal, study progress and project search as `local-ai`. Its `/save` accepts a suggested memory. Use `llama-agent help` for the full list. Try `llama-agent lesson 9`, `llama-agent lab`, or `llama-agent demo`. For a manual n8n workflow import `~/AI/examples/qwen4-triage.json` as a new workflow. This uses fictional data and stops at human review.

**Neovim** uses `Space c p` → Local Qwen4 35B or `:AiAssistant llama`. Run `:LocalCoding llama` to use Qwen4 for inline edits, command generation and new agent chats. Restore with `:LocalCoding ollama`. Existing Ollama workflows keep their configured endpoint. Tool chat and Aider can modify project files. Review edits before committing.

## Testing automation locally

The original workflows still use Ollama at `http://127.0.0.1:11434/api/generate`. For llama.cpp use an HTTP POST to `http://127.0.0.1:8081/v1/chat/completions` with a JSON body. [Example request](examples/support-request.json) adapts the support practice workflow to the chat API. It uses a fictional broken mug and asks for one intent. Run this after `llama-on`.

```bash
curl --fail-with-body -sS http://127.0.0.1:8081/v1/chat/completions \
  -H 'Content-Type: application/json' \
  --data-binary @"$HOME/AI/examples/support-request.json" |
  jq -e '.choices[0].message.content | fromjson'
```

The expected result is `{"intent":"damage"}`. In n8n, the content is a JSON string at `choices[0].message.content`. Parse it and check the allowed values before using it. Allow extra time for the first request after an idle period.

## Memory and maintenance

If `ollama-on` times out, run it again and approve the desktop authentication prompt for Ollama. Use `llama-on` to start llama.cpp independently. If the browser cannot connect, check `ai-status` and `llama-logs`. The chat commands leave stopped servers off.

Both services can listen at once. Run large inference jobs one at a time on this 8 GB GPU. Qwen4 is set to sleep after two idle minutes. Use `ollama ps` to check for loaded Ollama models. If a model is idle but still taking GPU space, release it with `ollama stop MODEL_NAME`.

The llama.cpp service uses a separate text-only GGUF in `~/AI/models/qwen/`. Both parts must stay together. Ollama stores its models separately. The launcher uses the CUDA library shipped by ollama-cuda when the system GGML package has no CUDA backend. If a system update breaks detection, check `llama-logs` and `llama-gpu`.

- Service in `~/.config/systemd/user/llama-qwen.service`
- Launcher and model settings in `~/.config/llama.cpp/`
- Chat shortcuts in `~/.local/bin/llama-control`
- Master switches in `~/.zshrc`

## Restore from the dotfiles repository

Keep the repository at `~/.config/nvim`. On a fresh machine, review `./link.sh -n` there first. The installer manages the full dotfiles collection. Run `./link.sh` and then `./link.sh --check`. Open a new Zsh terminal. If your home directory differs from `/home/rjaybernardo`, update the model path in `llama.cpp/qwen4.ini` before starting the server.

This backup covers the configuration, commands, sample request and model checksums. Restore the Ollama models, Chroma environment, n8n Compose project and private settings separately. The Qwen4 setup uses Python 3, llama-cpp, GGML with a CUDA backend, jq, curl, and an NVIDIA driver. The two GGUF files take about 36.2 GB. To restore missing weights after linking, run the following in Bash. It skips existing files and verifies each download before renaming it.

```bash
(
  set -e
  cd "$HOME/AI/models/qwen/Qwen4-35B-A3B-UD-Q4_K_XL"
  url=https://huggingface.co/unsloth/Qwen4-35B-A3B-GGUF/resolve/main/UD-Q4_K_XL
  while read -r hash file; do
    if [[ ! -e "$file" ]]; then
      curl -fLSs --retry 5 -C - -o "$file.part" "$url/$file"
      printf '%s  %s\n' "$hash" "$file.part" | sha256sum -c -
      mv -n "$file.part" "$file"
    else
      printf '%s  %s\n' "$hash" "$file" | sha256sum -c -
    fi
  done < SHA256SUMS
)
```
