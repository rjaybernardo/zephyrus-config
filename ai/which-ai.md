# Which AI?

## Automatic local chat

Start one server with `ollama-on` or `llama-on`. Run `nvim-chat` or press `Space c n` in local mode for a fresh chat. Repeat after switching servers. When both run, the default is Ollama.

## Qwen4 in CodeCompanion

- Run `llama-on`. Press `Space c p` and choose Local Qwen4 35B, or use `:AiAssistant llama`.
- Use `:LocalCoding llama` for inline edits and new tool chats in this Neovim session. Restore with `:LocalCoding ollama`.
- Indexed projects use the existing local search and memory settings. The model has an 8K context, so use focused excerpts.

## Local Ollama in CodeCompanion

- Run `ollama-on` in your shell. Press `Space c c` for regular chat or pick Local Ollama with `Space c p` to open a fresh local chat.
- Explain a file, function, or error. Share the current file with `#{buffer}`.
- Use `Space c i` for inline edits or `Space c g` for small agent tasks with exact filenames.
- Use `RAG:` in chat or `llm-rag-query` when searching an indexed project. Next.js and Shopify projects also load a stack sheet.

## Codex

- Press `Space c x` to open Codex from your current project directory.
- Use it for changes across files, preview debugging, and diff review.

## Optional alternatives

- Pick Claude Code or Cursor from `Space c p` to open an installed CLI in Neovim’s terminal.
- In a terminal, press `Ctrl+\` followed by `Ctrl+n` to return to Normal mode. Selecting the same assistant again returns to its running session.
- To explicitly use Claude inside CodeCompanion, `Space c t` still toggles Claude and local. Use `Space c n` to start a fresh chat after toggling.
