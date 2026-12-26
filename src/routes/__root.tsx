import { HeadContent, Scripts, createRootRoute, useLocation } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { Shell } from '../components/Shell'
import { UIProvider } from '../components/ui'
import appCss from '../styles.css?url'
import { isEnglishPath } from '../lib/locale'
import { SITE_NAME, websiteJsonLd } from '../lib/seo'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'theme-color', content: '#000e7e' },
      { title: SITE_NAME },
      {
        name: 'description',
        content: 'Siapa di sebalik nama jalan di Kuala Lumpur? Kenali tokoh, tonton filem pendek, dan lihat jalan itu dulu dan kini.',
      },
      { property: 'og:site_name', content: SITE_NAME },
      websiteJsonLd,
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
  const english = useLocation({ select: (l) => isEnglishPath(l.pathname) })
  return (
    <html lang={english ? 'en' : 'ms'}>
      <head>
        <HeadContent />
      </head>
      <body>
        <UIProvider>
          <Shell>{children}</Shell>
        </UIProvider>
        <Scripts />
      </body>
    </html>
  )
}
