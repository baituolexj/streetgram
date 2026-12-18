#!/usr/bin/env bash
# One live NPC-style turn on a Workers AI model, through the cf CLI's own login.
# Costs Neurons from the account's daily 10,000, not OpenRouter requests.
# Usage: experiments/npc-model-smoke/run.sh [@cf/google/gemma-4-26b-a4b-it]
set -euo pipefail
cd "$(dirname "$0")/../.."
model="${1:-@cf/google/gemma-4-26b-a4b-it}"
node_modules/.bin/cf ai run "$model" --body "$(node experiments/npc-model-smoke/body.mjs)" \
  | node -e 'const r=JSON.parse(require("fs").readFileSync(0,"utf8"));const c=r.choices[0];console.log(JSON.stringify({finish:c.finish_reason,tools:c.message.tool_calls?.map(t=>t.function),usage:r.usage},null,1))'
