// Vite plugin: writes every page as full static HTML, plus sitemap.xml and robots.txt.
// index.html is the template; <!--app:head--> and <!--app:body--> are filled for each page.
import fs from 'node:fs'
import path from 'node:path'
import { createSite, allPages, head, body } from '../src/lib/render.js'
import { todayISO } from '../src/lib/core.js'
import { SITE_URL } from '../src/lib/site.js'

export default function staticSite() {
  let root, outDir, command

  const load = () => {
    const data = name => JSON.parse(fs.readFileSync(path.join(root, 'data', name + '.json'), 'utf8'))
    const site = createSite({ opportunities: data('opportunities'), signals: data('signals'), causes: data('causes') }, todayISO())
    return { site, pages: allPages(site) }
  }

  const fill = (template, site, page) => {
    for (const mark of ['<!--app:head-->', '<!--app:body-->']) {
      if (!template.includes(mark)) throw new Error('index.html is missing ' + mark)
    }
    return template.replace('<!--app:head-->', () => head(page)).replace('<!--app:body-->', () => body(site, page))
  }

  const write = (file, text) => {
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, text)
  }

  return {
    name: 'static-site',
    configResolved(config) {
      root = config.root
      outDir = path.resolve(config.root, config.build.outDir)
      command = config.command
    },

    // npm run dev: render the requested page on the fly
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url.split('?')[0]
        const wanted = url.endsWith('/') ? url : url.includes('.') ? null : url + '/'
        if (req.method !== 'GET' || !wanted) return next()
        try {
          const { site, pages } = load()
          const page = pages.find(p => p.path === wanted)
          if (!page) return next()
          const template = await server.transformIndexHtml(url, fs.readFileSync(path.join(root, 'index.html'), 'utf8'))
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.end(fill(template, site, page))
        } catch (error) {
          next(error)
        }
      })
    },

    // npm run build: index.html already carries the hashed asset tags, so reuse it for every page
    closeBundle() {
      if (command !== 'build') return
      const template = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8')
      const { site, pages } = load()
      for (const page of pages) {
        const file = page.path.endsWith('/') ? page.path + 'index.html' : page.path
        write(path.join(outDir, file), fill(template, site, page))
      }
      const listed = pages.filter(p => !p.noindex)
      write(path.join(outDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${listed.map(p => `  <url><loc>${SITE_URL}${p.path}</loc><lastmod>${site.today}</lastmod></url>`).join('\n')}
</urlset>
`)
      write(path.join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`)
      console.log(`static-site: wrote ${pages.length} pages, ${listed.length} in sitemap.xml`)
    }
  }
}
