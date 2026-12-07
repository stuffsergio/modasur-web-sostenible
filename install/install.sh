#!/usr/bin/env bash
# Instala el skill modasur-web-sostenible en un proyecto destino.
set -euo pipefail

TARGET="${1:-.}"
MODE="${2:-copy}" # copy | link
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
SKILL_SRC="$REPO_ROOT/modasur-web-sostenible"
SKILL_NAME="modasur-web-sostenible"

if [[ ! -f "$SKILL_SRC/SKILL.md" ]]; then
  echo "No se encuentra el skill en $SKILL_SRC" >&2
  exit 1
fi

install_one() {
  local dest_dir="$1"
  mkdir -p "$(dirname "$dest_dir")"
  if [[ -e "$dest_dir" ]]; then
    echo "Ya existe $dest_dir — omitiendo"
    return
  fi
  if [[ "$MODE" == "link" ]]; then
    ln -s "$SKILL_SRC" "$dest_dir"
    echo "Enlace: $dest_dir -> $SKILL_SRC"
  else
    cp -R "$SKILL_SRC" "$dest_dir"
    echo "Copiado: $dest_dir"
  fi
}

install_one "$TARGET/.cursor/skills/$SKILL_NAME"
install_one "$TARGET/.claude/skills/$SKILL_NAME"
install_one "$TARGET/.github/skills/$SKILL_NAME"
install_one "$TARGET/.agents/skills/$SKILL_NAME"

AGENTS_SNIPPET="$REPO_ROOT/adapters/AGENTS.snippet.md"
if [[ -f "$AGENTS_SNIPPET" ]]; then
  if [[ ! -f "$TARGET/AGENTS.md" ]]; then
    cp "$REPO_ROOT/adapters/AGENTS.md" "$TARGET/AGENTS.md"
    echo "Creado $TARGET/AGENTS.md"
  else
    if ! grep -q "modasur-web-sostenible" "$TARGET/AGENTS.md" 2>/dev/null; then
      echo "" >> "$TARGET/AGENTS.md"
      cat "$AGENTS_SNIPPET" >> "$TARGET/AGENTS.md"
      echo "Fragmento añadido a AGENTS.md"
    fi
  fi
fi

COPILOT="$TARGET/.github/copilot-instructions.md"
if [[ ! -f "$COPILOT" ]] && [[ -f "$REPO_ROOT/adapters/copilot-instructions.md" ]]; then
  mkdir -p "$TARGET/.github"
  cp "$REPO_ROOT/adapters/copilot-instructions.md" "$COPILOT"
  echo "Creado $COPILOT"
fi

echo "Instalación completada en $TARGET (modo: $MODE)"