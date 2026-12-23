import { defineConfig } from 'vite'
import { site } from './src/content.js'
import { layout } from './src/layout.js'
import { escapeHTML as esc } from './src/icons.js'
import { readFileSync } from 'node:fs'

export default defineConfig({
  plugins: [
    {
      name: 'artist-page',
      transformIndexHtml: {
        order: 'pre',
        handler(html) {
          const preview = site.url ? new URL(site.preview, site.url).href : site.preview
          return html
            .replace('<!--content-->', () => layout(site))
            .replace(
              '<!--canonical-->',
              site.url
                ? `<link rel="canonical" href="${esc(site.url)}"><meta property="og:url" content="${esc(site.url)}">`
                : '',
            )
            .replaceAll('__TITLE__', () => esc(site.title))
            .replaceAll('__DESC__', () => esc(site.description))
            .replaceAll('__IMAGE__', () => esc(preview))
        },
      },
      generateBundle() {
        const notices = [
          'lenis',
          'three',
          'wavesurfer.js',
          '@fontsource/anton',
          '@fontsource-variable/manrope',
        ].map((name) => name + '\n' + readFileSync('node_modules/' + name + '/LICENSE', 'utf8'))
        notices.push('GSAP © GreenSock. Standard license https://gsap.com/standard-license/')
        this.emitFile({ type: 'asset', fileName: 'licenses.txt', source: notices.join('\n\n') })
      },
    },
  ],
})
