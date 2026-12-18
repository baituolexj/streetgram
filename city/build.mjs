import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { renderCity } from './render.ts'

const input = process.argv[2] ?? 'city/example.json'
const page = renderCity(JSON.parse(readFileSync(input, 'utf8')))
mkdirSync('city/dist', { recursive: true })
writeFileSync('city/dist/index.html', page)
console.log('Open city/dist/index.html')
