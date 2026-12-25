import { describe, expect, it } from 'vitest'
import { earliestDay, lastCompleteDay, noise, pacificToday, render, requests } from '../.agents/skills/streetgram-daily/scripts/search-weekly.ts'
import { mcpCheck, toMcp } from '../.agents/skills/streetgram-daily/scripts/search-weekly.ts'

const ok = (rows?: Row[]) => ({ status: 200, body: rows ? { rows } : {} })
type Row = { keys?: string[]; clicks: number; impressions: number; ctr: number; position?: number }
const row = (key: string, impressions: number, clicks = 0, position = 10) => ({ keys: [key], impressions, clicks, ctr: impressions ? clicks / impressions : 0, position })

describe('weekly Search Console report', () => {
  it('ends on the last day Search Console calls complete, or three days back when it does not say', () => {
    expect(lastCompleteDay({ metadata: { firstIncompleteDate: '2026-12-23' } }, '2026-12-28')).toEqual({ day: '2026-12-22', confirmed: true })
    expect(lastCompleteDay({}, '2026-12-28')).toEqual({ day: '2026-12-25', confirmed: false })
    const md = render({ end: '2026-12-25', today: '2026-12-28', res: {}, ledger: [], confirmed: false })
    expect(md).toContain('estimated as 2026-12-25 (Pacific today minus 3)')
  })

  it('uses the Pacific date, which is a day behind Kuala Lumpur on Monday morning', () => {
    expect(pacificToday(Date.parse('2026-12-28T13:00:00Z'))).toBe('2026-12-28')
    expect(pacificToday(Date.parse('2026-12-28T01:00:00Z'))).toBe('2026-12-27')
  })

  it('finds the earliest reported day whatever order zero-click rows come in', () => {
    const rows = [row('2026-12-23', 6), row('2026-11-26', 0), row('2026-12-21', 5)]
    expect(earliestDay(rows)).toBe('2026-11-26')
    const md = render({ end: '2026-12-23', today: '2026-12-28', res: { 'date.56': ok(rows) }, ledger: [] })
    expect(md).toContain('The earliest day Search Console reported in 2026-10-29 to 2026-12-23 is 2026-11-26. That is not proof of when the site was first indexed')
    expect(md).not.toContain('is 2026-12-23. That')
  })

  it('compares back-to-back periods and asks the AI scope only for what it has', () => {
    const r = requests('2026-12-27')
    expect([r['total.28'].startDate, r['total.28'].endDate, r['total.prev28'].startDate, r['total.prev28'].endDate])
      .toEqual(['2026-11-30', '2026-12-27', '2026-11-02', '2026-11-29'])
    expect([r['total.7'].startDate, r['total.prev7'].endDate]).toEqual(['2026-12-21', '2026-12-20'])
    const ai = Object.entries(r).filter(([k]) => k.startsWith('ai.'))
    expect(ai).toHaveLength(6)
    for (const [, b] of ai) {
      expect(b.scope).toBe('generativeAi')
      expect(b.dimensions).not.toContain('query')
    }
    for (const [k, b] of Object.entries(r)) if (!k.startsWith('ai.')) expect(b).not.toHaveProperty('scope')
  })

  it('asks for an experiment follow-up only once its 28 days are complete', () => {
    const e = { id: 'e1', url: 'https://streetgram.liongkj.com/jalan/x', change: 'c', served: '2026-12-01' }
    expect('exp.e1.follow' in requests('2026-12-28', [e])).toBe(false)
    expect(requests('2026-12-29', [e])['exp.e1.follow']).toMatchObject({ startDate: '2026-12-02', endDate: '2026-12-29' })
    expect(requests('2026-12-29', [e])['exp.e1.baseline']).toMatchObject({ startDate: '2026-11-03', endDate: '2026-11-30' })
    expect('exp.e1.baseline' in requests('2026-12-29', [{ ...e, served: null }])).toBe(false)
  })

  it('calls a difference within two standard deviations noise', () => {
    expect(noise(8, 4)).toBe(true)
    expect(noise(60, 20)).toBe(false)
  })

  it('reports failures, keeps AI apart from all search, and never turns missing rows into zeros', () => {
    const res = {
      'total.28': ok([{ clicks: 0, impressions: 24, ctr: 0, position: 14 }]),
      'total.prev28': ok(),
      'page.28': ok([row('https://streetgram.liongkj.com/jalan/jalan-tun-razak', 8, 0, 13.2)]),
      'query.28': ok([row('jalan tun razak kl', 2, 0, 8)]),
      'ai.page.28': { status: 403, body: { error: { message: 'User does not have sufficient permission' } } },
    }
    const md = render({ end: '2026-12-23', today: '2026-12-28', res, ledger: [{ id: 'e1', url: 'u', change: 'c', served: null }] })
    expect(md).toContain('403: User does not have sufficient permission')
    expect(md).toContain('24 impressions')
    expect(md).toMatch(/## Search generative AI features \(separate/)
    expect(md).toContain('- 28 days, sum of page rows: request failed')
    expect(md).toMatch(/24 impressions.*Earlier period: no rows returned, so no comparison/)
    expect(md).toContain('jalan tun razak kl')
    expect(md).toContain('https://streetgram.liongkj.com/jalan/jalan-tun-razak: 8 impr')
    expect(md).toContain('Not served yet')
    expect(md).toContain('not zeros')
    expect(md).not.toContain('no row in the earlier period')
  })

  it('compares rows only when the earlier period returned some', () => {
    const res = {
      'page.28': ok([row('/a', 1, 0, 5), row('/b', 9, 0, 5)]),
      'page.prev28': ok([row('/b', 3, 0, 6)]),
    }
    const md = render({ end: '2026-12-23', today: '2026-12-28', res, ledger: [] })
    expect(md.indexOf('/b: 9 impr')).toBeLessThan(md.indexOf('/a: 1 impr'))
    expect(md).toContain('/a: 1 impr (no row in the earlier period)')
    expect(md).toContain('/b: 9 impr (+6, within noise)')
  })

  it('repeats only when asked, and asks MCP for the same final data and scope as the API', () => {
    expect(Object.keys(requests('2026-12-23')).some((k) => k.startsWith('mcp.'))).toBe(false)
    const r = requests('2026-12-23', [], { mcp: true })
    expect(r['mcp.ai.page.28']).toEqual({ mcp: { siteUrl: 'sc-domain:streetgram.liongkj.com', startDate: '2026-11-26', endDate: '2026-12-23', type: 'WEB', dataState: 'FINAL', rowLimit: 250, scope: 'GENERATIVE_AI', dimensions: ['PAGE'] } })
    expect(toMcp(r['total.28'])).toMatchObject({ scope: 'OVERALL', dataState: 'FINAL' })
    expect('dimensions' in toMcp(r['total.28'])).toBe(false)
  })

  it('reports MCP matches, differences and failures without counting them as report failures', () => {
    const rows = [row('/a', 2, 0, 8), row('/b', 1, 0, 9)]
    const res = {
      'page.28': ok(rows), 'mcp.page.28': ok([...rows].reverse()),
      'date.28': ok([row('2026-12-21', 5, 0, 7.2)]), 'mcp.date.28': ok([row('2026-12-21', 4, 0, 7.2)]),
      'total.28': ok([{ clicks: 0, impressions: 24, ctr: 0, position: 14 }]), 'mcp.total.28': { status: 0, body: { error: { message: 'gone' } } },
    }
    const lines = mcpCheck(res)
    expect(lines).toContain('- page.28: same 2 rows')
    expect(lines.find((l) => l.startsWith('- date.28'))).toMatch(/differs/)
    expect(lines).toContain('- total.28: MCP failed (0: gone); the report uses the API')
    const md = render({ end: '2026-12-23', today: '2026-12-28', res, ledger: [] })
    expect(md).not.toContain('## Requests that failed')
    expect(md).toContain('## MCP cross-check (optional)')
  })
})
