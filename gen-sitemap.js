
const fs = require('fs')
const path = require('path')

const baseUrl = 'https://hyayum.github.io/timirufi'

const pages = [
  '/',
  '/list',
  '/timillery',
  '/lyrics',
  '/guideline',
  '/peyudochi',
  '/tools/peyudochi',
]

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(page => {
  const url = `${baseUrl}${page === '/' ? '/' : page}`
  return `  <url>
    <loc>${url}</loc>
  </url>`
}).join('\n')}
</urlset>
`

const output = path.join(process.cwd(), 'public', 'sitemap.xml')

fs.mkdirSync(path.dirname(output), { recursive: true })
fs.writeFileSync(output, xml, 'utf8')

console.log(`Generated: ${output}`)
