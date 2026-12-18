# lib-codex.sh — sourced by ask.sh and check-clis.sh. Prints the codex binary
# path: PATH first, else the newest VS Code extension build. Exit 1 if none.
find_codex() {
  if command -v codex >/dev/null 2>&1; then command -v codex; return 0; fi
  local p
  p=$(ls -d "$HOME"/.vscode-server/extensions/openai.chatgpt-*/bin/linux-x86_64/codex \
         "$HOME"/.vscode/extensions/openai.chatgpt-*/bin/linux-x86_64/codex 2>/dev/null \
       | sort -V | tail -1)
  [ -n "$p" ] && [ -x "$p" ] && { echo "$p"; return 0; }
  return 1
}
