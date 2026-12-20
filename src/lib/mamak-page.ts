import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { RiArrowRightSLine, RiSearchLine, RiCupFill, RiTimeLine, RiChat3Line } from 'react-icons/ri'
import { MamakIcon, nav, ShopIcon } from '../components/navigation'
import { dict } from './i18n'
import { activeTokoh } from '../data/personas'
import { tokoh, type Tokoh } from '../data/tokoh'
import template from '../mamak/index.html?raw'

type PublicActor = Pick<Tokoh, 'id' | 'name' | 'uuid' | 'routine'>

export const mamakCast = activeTokoh.map((id): PublicActor => {
  const { name, uuid, routine } = tokoh[id]
  return { id, name, uuid, routine }
})

const icons: Record<string, typeof MamakIcon> = {
  ...Object.fromEntries(nav.map(item => [item.key, item.Icon])),
  shop: ShopIcon, cup: MamakIcon, active: RiCupFill, search: RiSearchLine,
  next: RiArrowRightSLine, clock: RiTimeLine, chat: RiChat3Line,
}
const icon = (name: string) => renderToStaticMarkup(createElement(icons[name], { 'aria-hidden': true }))
const links = nav.map(({ to, key }) =>
  `<a href="${to}">${icon(key)}<span>${dict.ms[key]}</span></a>`
).join('')

const page = template
  .replace('__NAV__', () => links)
  .replace(/__ICON_(\w+)__/g, (_, name) => icon(name))

// Keep even future names or routine labels with HTML syntax inside the inert JSON block.
export function renderMamakPage(cast: readonly PublicActor[] = mamakCast) {
  const json = JSON.stringify(cast).replace(/</g, '\\u003c')
  return page.replace('__MAMAK_ROSTER__', () => json)
}
