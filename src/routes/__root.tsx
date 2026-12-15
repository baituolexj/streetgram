import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { Shell, ShopSheet } from '../components/Shell'
import { UIProvider } from '../components/ui'
import { MiniPlayer } from '../components/MiniPlayer'
import appCss from '../styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'theme-color', content: '#000e7e' },
      { title: 'streetgram × Jalan Malaysia' },
      {
        name: 'description',
        content: 'Siapa di sebalik nama jalan di Kuala Lumpur? Kenali tokoh, tonton filem pendek, dan lihat jalan itu dulu dan kini.',
      },
      { property: 'og:site_name', content: 'streetgram × Jalan Malaysia' },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', type: 'image/png', href: '/img/mark.png' },
    ],
  }),
  shellComponent: RootDocument,
  notFoundComponent: () => (
    <section className="sinfo">
      <h1>Jalan ini tiada</h1>
      <p>Halaman ini tidak wujud.</p>
    </section>
  ),
})

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="ms">
      <head>
        <HeadContent />
      </head>
      <body>
        <UIProvider shop={(open, close) => <ShopSheet open={open} close={close} />}>
          <Shell>{children}</Shell>
          <MiniPlayer />
        </UIProvider>
        <Scripts />
      </body>
    </html>
  )
}
