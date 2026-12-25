import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

function normalizeOrigin(raw: string | undefined): string | null {
  const value = raw?.trim()
  if (!value) return null
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`
  return withScheme.replace(/\/+$/, '')
}

function resolveSiteOrigin(): string | null {
  const {
    VITE_SITE_URL,
    SITE_URL,
    VERCEL_ENV,
    VERCEL_PROJECT_PRODUCTION_URL,
    VERCEL_URL,
    CONTEXT,
    URL,
    DEPLOY_PRIME_URL,
    CF_PAGES_URL,
  } = process.env

  const vercel =
    VERCEL_ENV === 'production'
      ? VERCEL_PROJECT_PRODUCTION_URL || VERCEL_URL
      : VERCEL_URL || VERCEL_PROJECT_PRODUCTION_URL
  const netlify = CONTEXT === 'production' ? URL : DEPLOY_PRIME_URL || URL

  return (
    [VITE_SITE_URL, SITE_URL, vercel, netlify, CF_PAGES_URL].map(normalizeOrigin).find(Boolean) ??
    null
  )
}

function ogMetaPlugin() {
  let base = '/'
  return {
    name: 'og-meta',
    configResolved(config: { base: string }) {
      base = config.base.endsWith('/') ? config.base : `${config.base}/`
    },
    transformIndexHtml(html: string, { path }: { path: string }) {
      const origin = resolveSiteOrigin()
      const imageUrl = origin ? `${origin}${base}og-image.jpg` : `${base}og-image.jpg`
      const updated = html.replaceAll('content="/og-image.jpg"', `content="${imageUrl}"`)
      if (!origin) return updated

      // "/index.html" is the site itself, and "/privacy.html" is served as "/privacy".
      const page = path.replace(/^\//, '').replace(/(index)?\.html$/, '')
      const pageUrl = `${origin}${base}${page}`
      return {
        html: updated,
        tags: [
          {
            tag: 'meta',
            attrs: { property: 'og:url', content: pageUrl },
            injectTo: 'head' as const,
          },
          { tag: 'link', attrs: { rel: 'canonical', href: pageUrl }, injectTo: 'head' as const },
        ],
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), ogMetaPlugin()],
  worker: { format: 'es' },
  build: { rolldownOptions: { input: ['index.html', 'privacy.html'] } },
  test: {
    environment: 'node',
    setupFiles: ['./src/test/setup.ts'],
  },
})
