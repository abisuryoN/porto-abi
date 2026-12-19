import { build } from 'vite'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { base, pageTags } from '../src/data/metadata.js'
import { pathFor, projects } from '../src/data/projectsData.js'

await build({
  build: {
    ssr: 'scripts/render.jsx',
    outDir: 'node_modules/.vite/portfolio-ssr',
    copyPublicDir: false,
    rollupOptions: { output: { entryFileNames: 'render.mjs' } },
  },
})
const { render } = await import('../node_modules/.vite/portfolio-ssr/render.mjs')
const template = await readFile('dist/index.html', 'utf8')
const urls = []
for (const en of [false,true]) {
  const lang = en ? 'en' : 'id'
  for (const p of [null, ...projects(en)]) {
    const route = pathFor(en,p?.slug)
    const url = base + route
    urls.push(url)
    // Cross-document captures need the destination title and the complete
    // layout above it, even when the HTML arrives in several packets.
    const tags = [...pageTags(en, p), '<link rel="expect" href="#footer" blocking="render">']
    const html = template.replace('lang="id"','lang="'+lang+'"')
      .replace(/<title>.*?<\/title>/, () => tags.join('\n    '))
      .replace('<div id="root"></div>', () => '<div id="root">'+render(en,p?.slug)+'</div>')
    if (!html.includes('<h1')) throw new Error('Prerender failed for '+url)
    await mkdir('dist'+route, { recursive:true })
    await writeFile('dist'+route+'index.html',html)
  }
}
const sitemap = ['<?xml version="1.0" encoding="UTF-8"?>','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map(url=>'  <url><loc>'+url+'</loc></url>'),'</urlset>',''].join('\n')
await writeFile('dist/sitemap.xml',sitemap)
console.log('Rendered', urls.length, 'pages')
