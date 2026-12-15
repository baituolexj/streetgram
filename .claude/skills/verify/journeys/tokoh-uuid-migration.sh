#!/usr/bin/env bash
set -euo pipefail

J="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
S="$J/../bin/sgv"
REPO="$(cd "$J/../../../.." && pwd)"
SGV_HOME="${SGV_HOME:-$HOME/.cache/streetgram-verify}"
old_rev="$(git -C "$REPO" rev-parse --short "${1:-origin/main}")"
old="$SGV_HOME/old-$old_rev"
state="$(mktemp -d "$SGV_HOME/state-tokoh-uuid-XXXX")"

if [[ ! -d $old ]]; then
  mkdir -p "$old"
  git -C "$REPO" archive "$old_rev" | tar -x -C "$old"
  ln -s "$REPO/node_modules" "$old/node_modules"
fi

up() { SGV_STATE="$state" "$@" "$S" up | sed -n 's/^RUN_ID=//p'; }

run="$(up env SGV_REPO="$old")"
echo "old code $old_rev: $run"
"$S" drive "$run" "$J/tokoh-uuid-before.mjs"
"$S" down "$run"

node "$J/tokoh-uuid-seed-legacy-yap.mjs" "$state" 'Ramlee suka usik pasal bata. Janji kopi dengan dia petang Khamis.'

run="$(up env SGV_REPO="$old")"
echo "old code $old_rev, delivering request 42 to legacy yap: $run"
url="$("$S" url "$run")"
token="$(grep '^TOKEN=' "$SGV_HOME/runs/$run/run.env" | cut -d= -f2)"
"$S" fixture-jpeg "$state/42.jpg"
"$S" r2 "$run" put npc/yap/42.jpg "$state/42.jpg"
curl -sf -X POST -H "authorization: Bearer $token" --data-urlencode 'alt=Bata di tapak.' "$url/api/admin/npc-deliver?key=npc/yap/42.jpg"
echo
"$S" down "$run"

run="$(up env)"
echo "this checkout: $run"
status=0
"$S" drive "$run" "$J/tokoh-uuid-after.mjs" || status=$?
"$S" down "$run"
echo "state kept at $state"
exit "$status"
