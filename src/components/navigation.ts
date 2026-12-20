import { RiHome5Line, RiMap2Line, RiMovieLine, RiCupLine, RiShoppingBag3Line } from 'react-icons/ri'

// Shared by the app shell and the self-contained Mamak page.
export const nav = [
  { to: '/', key: 'navHome', Icon: RiHome5Line },
  { to: '/jalan', key: 'navJalan', Icon: RiMap2Line },
  { to: '/reels', key: 'navReels', Icon: RiMovieLine },
] as const
export { RiCupLine as MamakIcon, RiShoppingBag3Line as ShopIcon }
