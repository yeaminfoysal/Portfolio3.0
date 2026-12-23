import type { Metadata, Viewport } from 'next'
import '@fontsource-variable/manrope'
import '@fontsource-variable/geist-mono'
import 'lenis/dist/lenis.css'
import './globals.css'
import { profile } from '@/content/portfolio'

const title = profile.name + ' — ' + profile.role
const description = profile.intro + ' Explore selected projects, skills and experience.'

export const metadata: Metadata = {
  title,
  description,
  ...(profile.site ? { metadataBase: new URL(profile.site), alternates: { canonical: '/' } } : {}),
  openGraph: {
    title,
    description,
    type: 'website',
    images: profile.site ? [{ url: '/social.jpg', width: 1200, height: 630, alt: title }] : [],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: profile.site ? ['/social.jpg'] : [],
  },
}
export const viewport: Viewport = { themeColor: '#050508', colorScheme: 'dark' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {!profile.site && (
          <>
            <meta property="og:image" content="/social.jpg" />
            <meta name="twitter:image" content="/social.jpg" />
          </>
        )}
      </head>
      <body>{children}</body>
    </html>
  )
}
