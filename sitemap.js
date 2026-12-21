import { ROUTES } from './src/routes/config.js'

const SITE_URL = 'https://data-spark.sunsalesystem.com.br'
export const INSTITUTIONAL_PATHS = ['/sobre', '/planos', '/perguntas-frequentes', '/contato', '/politica-de-privacidade', '/termos-de-uso']

function buildSitemap() {
  const urls = [...ROUTES.map((route) => route.path), ...INSTITUTIONAL_PATHS]
    .map((path) => `  <url>\n    <loc>${SITE_URL}${path}</loc>\n  </url>`)
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

export default function sitemap() {
  return {
    name: 'sitemap',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: buildSitemap() })
    },
  }
}
