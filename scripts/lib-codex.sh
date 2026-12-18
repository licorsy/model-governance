#!/usr/bin/env bash
# lib-codex.sh — sourced by ask.sh and check-clis.sh. Prints the codex binary
# path: PATH first, else the newest VS Code extension build. Exit 1 if none.
find_codex() {
  if command -v codex >/dev/null 2>&1; then command -v codex; return 0; fi
  local p
  p=$(find "$HOME/.vscode-server/extensions" "$HOME/.vscode/extensions" -maxdepth 4 \
         -path '*/openai.chatgpt-*/bin/linux-x86_64/codex' -type f 2>/dev/null \
       | sort -V | tail -1)
  [ -n "$p" ] && [ -x "$p" ] && { echo "$p"; return 0; }
  return 1
}
