#!/usr/bin/env bash
set -euo pipefail

J="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
S="$J/../bin/sgv"
REPO="$(cd "$J/../../../.." && pwd)"
SGV_HOME="${SGV_HOME:-$HOME/.cache/streetgram-verify}"
# Last main revision with slug-named agents, even after the migration lands.
old_rev="$(git -C "$REPO" rev-parse --verify "${1:-0cb92ca8c8b33147d2b63bd0090880beb14758eb}^{commit}")"
mkdir -p "$SGV_HOME"
state="$(mktemp -d "$SGV_HOME/state-tokoh-uuid-XXXX")"

old="$state/old"
mkdir "$old"
git -C "$REPO" archive "$old_rev" | tar -x -C "$old"
ln -s "$REPO/node_modules" "$old/node_modules"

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
