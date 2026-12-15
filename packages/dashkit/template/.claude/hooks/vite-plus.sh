#!/bin/sh
# Claude Code hooks for Vite+ projects (DashKit). Exit 2 sends stderr back to Claude, which must act on it.
# Modes: pre-bash (block banned tools), post-edit (check the edited file), stop (check what changed).
# Works in a single project and in a workspace: each file is checked by the package that owns it.

mode="$1"
input=$(cat)
field() { printf '%s' "$input" | jq -r "$1 // empty"; }

cd "$(field .cwd)" 2>/dev/null
root=$(git rev-parse --show-toplevel 2>/dev/null || pwd)
grep -qs "vite-plus" "$root/vite.config.ts" || exit 0
# A project that ships its own copy runs that one; a global copy steps aside so nothing runs twice.
own="$root/.claude/hooks/vite-plus.sh"
[ -f "$own" ] && ! [ "$0" -ef "$own" ] && exit 0
cd "$root" || exit 0
PATH="$root/node_modules/.bin:$HOME/.local/share/vite-plus/bin:$PATH"

# The package that owns a path: the nearest folder above it with its own vite.config.ts.
package_of() {
  dir=$(dirname "$1")
  while [ "$dir" != "/" ] && [ "${dir#"$root"}" != "$dir" ]; do
    [ -f "$dir/vite.config.ts" ] && [ "$dir" = "$root" -o -f "$dir/package.json" ] && { printf '%s' "$dir"; return; }
    dir=$(dirname "$dir")
  done
  printf '%s' "$root"
}
# Generated files (TanStack Router, DashKit) carry their own directives and are skipped.
unjustified_disables() { grep -nE '(oxlint|eslint)-disable' "$@" 2>/dev/null | grep -v '\.gen\.ts:' | grep -v -- ' -- '; }
# Cloud resources are named <project>-<purpose>; <project> is the Worker's name in cloudflare.config.ts.
config=$(ls cloudflare.config.ts apps/*/cloudflare.config.ts 2>/dev/null | head -1)
project=$(sed -nE 's/^[[:space:]]*name:[[:space:]]*"([^"]+)".*/\1/p' "$config" 2>/dev/null | head -1)
named_for_project() { case "$1" in "$project"|"$project"-*) return 0 ;; *) return 1 ;; esac; }
NAME_HELP="Name every cloud resource <project>-<purpose> (here: $project-<purpose>, e.g. $project-db, $project-cache-sessions), so a dashboard says whose it is and what it holds."
REASON_HELP='Fix the cause. If a rule must be ignored, say why on the directive: // oxlint-disable-next-line <rule> -- <reason>  (whole file: /* oxlint-disable <rule> -- <reason> */ on line 1).'

case "$mode" in
  pre-bash)
    cmd=$(field .tool_input.command)
    if printf '%s' "$cmd" | grep -qE '(^|[;&|( ])(npm|npx|yarn) '; then
      echo "Vite+ project: use vp / vpx, not npm, npx or yarn." >&2; exit 2
    fi
    if printf '%s' "$cmd" | grep -qE -- '--no-verify'; then
      echo "Never bypass git hooks with --no-verify. Fix what the hook reports." >&2; exit 2
    fi
    # One Cloudflare CLI per project: cf, configured by cloudflare.config.ts.
    if [ -n "$config" ] && printf '%s' "$cmd" | grep -qE '(^|[;&|( /])wrangler( |$)'; then
      echo "This project uses the cf CLI (cloudflare.config.ts), not wrangler. Find the command with: vpx cf cli search \"<task>\"" >&2; exit 2
    fi
    # cf d1 create --name X, cf r2 buckets create --name X, cf kv namespaces create --title X, cf queues create --queue-name X…
    created=$(printf '%s' "$cmd" | grep -E '(^|[ /])cf[[:space:]].*[[:space:]]create([[:space:]]|$)' | sed -nE 's/.*--(name|title|queue-name|index-name)[ =]([^[:space:]]+).*/\2/p' | tr -d "\"'")
    if [ -n "$created" ] && [ -n "$project" ] && ! named_for_project "$created"; then
      printf '"%s" does not start with the project name.\n%s\n' "$created" "$NAME_HELP" >&2; exit 2
    fi
    if printf '%s' "$cmd" | grep -qE '(^|[ /])(eslint|prettier|jest|husky|lint-staged|commitlint)( |$)'; then
      echo "Vite+ replaces this tool: use vp check, vp lint, vp fmt, vp test, vp staged or vp hooks." >&2; exit 2
    fi
    ;;

  post-edit)
    file=$(field .tool_input.file_path)
    case "$file" in *.ts|*.tsx|*.js|*.jsx|*.mts|*.cts) ;; *) exit 0 ;; esac
    case "$file" in *.gen.ts|*/.cloudflare/*|*/node_modules/*) exit 0 ;; esac
    [ -f "$file" ] || exit 0
    command -v vp >/dev/null || { echo "vp not found: run vp install (or install Vite+: curl -fsSL https://vite.plus | bash)" >&2; exit 2; }
    cd "$(package_of "$file")" || exit 0
    # Twice: the lint fixer runs after the formatter, so one pass can leave its output unformatted.
    vp check --fix "$file" >/dev/null 2>&1; vp check --fix "$file" >/dev/null 2>&1
    lint=$(vp lint --deny-warnings "$file" 2>&1) || { printf '%s\n\n%s\n' "$lint" "$REASON_HELP" >&2; exit 2; }
    bad=$(unjustified_disables "$file") && { printf 'Lint disable without a reason:\n%s\n\n%s\n' "$bad" "$REASON_HELP" >&2; exit 2; }
    ;;

  stop)
    [ "$(field .stop_hook_active)" = "true" ] && exit 0
    changed=$(git status --porcelain 2>/dev/null | sed -E 's/^.{3}//; s/.* -> //')
    [ -z "$changed" ] && exit 0
    command -v vp >/dev/null || exit 0
    packages=$(printf '%s\n' "$changed" | while read -r path; do package_of "$root/$path"; echo; done | sort -u)
    for package in $packages; do
      # A workspace root holds no app: its packages carry the checks.
      [ "$package" = "$root" ] && [ -f pnpm-workspace.yaml ] && continue
      out=$(cd "$package" && vp check 2>&1) || { printf 'vp check fails in %s, fix it before finishing:\n%s\n' "${package#"$root"/}" "$(printf '%s' "$out" | tail -40)" >&2; exit 2; }
    done
    sources=$(for package in $packages; do [ -d "$package/src" ] && printf '%s\n' "$package/src"; done)
    [ -n "$sources" ] && bad=$(unjustified_disables -r $sources) && { printf 'Lint disable without a reason:\n%s\n\n%s\n' "$bad" "$REASON_HELP" >&2; exit 2; }
    ;;
esac
exit 0
