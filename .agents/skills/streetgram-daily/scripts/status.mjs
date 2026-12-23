// node .agents/skills/streetgram-daily/scripts/status.mjs [indexing-log]
// Vite loads the TypeScript because src/data/personas.ts uses import.meta.glob.
import { readFileSync, existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { runnerImport } from 'vite'

const log = process.argv[2] ?? `${homedir()}/.local/state/streetgram-daily/indexing.log`
const root = fileURLToPath(new URL('../../../../', import.meta.url))
const { module } = await runnerImport(fileURLToPath(new URL('./report.ts', import.meta.url)), { root, configFile: false, logLevel: 'error' })
console.log(await module.report(existsSync(log) ? readFileSync(log, 'utf8') : ''))
