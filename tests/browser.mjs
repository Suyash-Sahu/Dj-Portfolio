// Local integration tests. Build first. No external form submissions.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview, createServer } from 'vite'
import { site } from '../src/content.js'
import { layout } from '../src/layout.js'
import { mkdir } from 'node:fs/promises'

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' })
const server = await preview({ preview: { host: '127.0.0.1', port: 4273, open: false } })
const url = server.resolvedUrls.local[0]
const errors = []
let fixtures
await mkdir('.checks', { recursive: true })
async function open(width, height, options = {}) {
  const p = await browser.newPage({ viewport: { width, height }, hasTouch: width <= 768, ...options })
  p.setDefaultTimeout(6500)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  await p.addInitScript(() => {
    new PerformanceObserver((entries) => {
      window.lastPaint = entries.getEntries().at(-1)?.startTime
    }).observe({ type: 'largest-contentful-paint', buffered: true })
  })
  return p
}
async function jump(p, id) {
  await p.locator('.rail a[href="#' + id + '"]').click()
  await p.waitForFunction((id) => location.hash === '#' + id, id)
}
async function shot(p, name) {
  await p.screenshot({ path: '.checks/' + name + '.jpg', quality: 84 })
}
async function fill(p) {
  for (const [field, value] of Object.entries({
    name: 'Local test',
    email: 'test@example.invalid',
    date: '2099-12-18',
    venue: 'Fixture hall',
    budget: '500',
    message: 'Local preview',
  })) {
    await p.locator('#booking-' + field).fill(value)
    assert.ok(
      (await p.locator('[data-preview="' + field + '"]').textContent()).includes(
        field === 'date' ? '2099' : value,
      ),
    )
  }
}
try {
  for (const [width, height] of [
    [360, 780],
    [768, 1024],
    [1280, 800],
    [1920, 1080],
  ]) {
    const p = await open(width, height)
    let videoRequests = 0
    p.on('request', (request) => {
      if (request.url().includes('.mp4')) videoRequests++
    })
    await p.goto(url)
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(1450)
    console.log(
      width,
      'LCP observation in ms',
      await p.evaluate(() => window.lastPaint),
      'WebGL canvas',
      await p.locator('.stage canvas').count(),
    )
    await shot(p, 'built-' + width)
    assert.equal(await p.locator('.section').count(), 9)
    assert.equal(await p.locator('audio').evaluate((el) => el.paused), true)
    assert.equal(videoRequests, 0)
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width)
    if (width <= 768) await p.locator('.hero .book').tap()
    else await p.locator('.hero .book').click()
    await p.waitForFunction(() => document.activeElement.id === 'booking-heading')
    assert.ok(Math.abs((await p.locator('#booking').boundingBox()).y) < 3)
    await p.locator('.where').click()
    await p.locator('#nav [href="#intro"]').click()
    await p.waitForFunction(() => scrollY < 2)
    if (width === 360 || width === 1280) {
      if (width === 360) await p.click('.energy-open')
      await p.locator('#energy').press('End')
      assert.equal(await p.locator('#energy').inputValue(), '100')
      if (width === 360) await p.keyboard.press('Escape')
      const times = await p.evaluate(
        () =>
          new Promise((done) => {
            const start = performance.now()
            let frames = 0
            function step(now) {
              frames++
              if (now - start > 1000) done(Math.round((frames * 1000) / (now - start)))
              else requestAnimationFrame(step)
            }
            requestAnimationFrame(step)
          }),
      )
      console.log('Headless hero animation frame callbacks/s', times)
      if (width === 1280) {
        await jump(p, 'story')
        for (const t of [0.1, 0.5, 0.9, 0.1]) {
          await p.evaluate((t) => {
            const s = document.querySelector('#story')
            scrollTo(0, s.offsetTop + (s.clientHeight - s.firstElementChild.clientHeight) * t)
          }, t)
          await p.waitForTimeout(220)
          const opacities = await p
            .locator('.beat .wrap')
            .evaluateAll((nodes) =>
              nodes.map(
                (el) => +getComputedStyle(el).opacity * +getComputedStyle(el.parentElement).opacity,
              ),
            )
          console.log('Story progress', t, opacities)
          assert.ok(opacities[Math.floor(t * 3)] > 0.8)
          await shot(p, 'scene' + t)
        }
      }
      await p.locator('#deck-play').click()
      await p.waitForFunction(() => document.querySelector('audio').currentTime > 0.15)
      await jump(p, 'music')
      await p.waitForSelector('#waveform.loaded')
      await p.click('#mix-seek')
      assert.ok((await p.locator('audio').evaluate((a) => a.currentTime)) > 1)
      await p.click('#mix-next')
      await p.waitForFunction(
        () =>
          document.querySelector('#waveform.loaded') && document.querySelector('audio').currentTime > 0.1,
      )
      assert.equal(await p.locator('#deck-track').innerText(), site.tracks[1].title)
      await p.click('#mix-play')
      assert.ok(await p.locator('audio').evaluate((el) => el.paused))
      await p.locator('.mix-list button').last().click()
      await jump(p, 'sets')
      assert.equal(videoRequests, 0)
      await p.click('#play-set')
      await p.waitForFunction(() => document.querySelector('video')?.currentTime > 0.1)
      assert.ok(await p.locator('audio').evaluate((el) => el.paused))
      await p.keyboard.press('Escape')
      await jump(p, 'tour')
      await p.locator('#tour summary').click()
      assert.ok(await p.locator('#past').isVisible())
      await jump(p, 'gallery')
      await p.locator('.photos button').first().click()
      await p.keyboard.press('ArrowRight')
      assert.equal(await p.locator('#gallery dialog img').getAttribute('alt'), site.gallery[1].alt)
      await p.keyboard.press('Escape')
      assert.ok(
        await p
          .locator('.photos button')
          .first()
          .evaluate((el) => el === document.activeElement),
      )
      await jump(p, 'press')
      const download = p.waitForEvent('download')
      await p.locator('.files a').first().click()
      assert.equal((await download).suggestedFilename(), 'biography.txt')
      await p.locator('.deck .book').click()
      await p.click('#booking button[type=submit]')
      assert.equal(await p.locator('#booking-name').getAttribute('aria-invalid'), 'true')
      await fill(p)
      if (!site.booking.endpoint) {
        await p.click('#booking button[type=submit]')
        await p.waitForFunction(
          () =>
            document.querySelector('.booking-status').textContent.includes('copied') ||
            !document.querySelector('.booking-manual').hidden,
        )
      }
      await jump(p, 'outro')
      await p.locator('.socials a').last().click()
      await p.waitForFunction(() => scrollY < 2)
      await p.locator('.motion').click()
      assert.equal(await p.locator('html').getAttribute('data-motion'), 'off')
      assert.equal(await p.locator('.pinned').count(), 0)
    }
    await p.close()
  }
  const fallback = await open(1280, 800)
  await fallback.addInitScript(() => {
    const context = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' ? null : context.call(this, type, ...args)
    }
    window.AudioContext = undefined
    HTMLMediaElement.prototype.play = () => Promise.reject(new Error('test unavailable'))
  })
  await fallback.goto(url)
  await fallback.click('#deck-play')
  await fallback.waitForSelector('.mix-message:not(:empty)', { state: 'attached' })
  await fallback.click('.deck .book')
  await fallback.waitForFunction(() => document.activeElement.id === 'booking-heading')
  assert.equal(await fallback.locator('.stage canvas').count(), 0)
  await fallback.close()

  // Isolated synthetic listings and a loopback POST interceptor exercise unconfigured features.
  const data = structuredClone(site)
  data.shows = [
    { date: '2099-09-14', city: 'Fixture A', venue: 'Room 1', zone: 'Asia/Kolkata', tickets: '#ticket' },
    { date: '2001-01-15', city: 'Fixture B', venue: 'Room 2', zone: 'UTC', tickets: '#past-ticket' },
  ]
  data.booking.endpoint = '/local-test-submit'
  const fixturePlugin = {
    name: 'portfolio-fixture',
    configureServer(dev) {
      dev.middlewares.use('/test-portfolio', (_req, res) => {
        res.setHeader('Content-Type', 'text/html')
        res.end(`<!doctype html><meta charset="utf-8"><link rel="icon" href="/mark.svg">
      <link rel="stylesheet" href="/src/base.css"><body>${layout(data)}
      <script type="module">
        import { site } from '/src/content.js'
        site.booking.endpoint='/local-test-submit'
        site.shows=${JSON.stringify(data.shows)}
        await import('/src/main.js')
      </script>`)
      })
    },
  }
  fixtures = await createServer({
    plugins: [fixturePlugin],
    cacheDir: '.checks/fixture-cache',
    server: { host: '127.0.0.1', port: 5281, open: false },
  })
  await fixtures.listen()
  const origin = fixtures.resolvedUrls.local[0]
  const p = await open(1280, 800, { reducedMotion: 'reduce' })
  let attempts = 0
  await p.route(origin + 'local-test-submit', (route) => {
    attempts++
    assert.match(route.request().postData(), /Fixture hall/)
    return route.fulfill({ status: 200, json: {} })
  })
  await p.addInitScript(() => {
    const original = window.fetch
    let fail = true
    window.fetch = (url, opts) => {
      if (url === '/local-test-submit' && fail) {
        fail = false
        return Promise.reject(new Error('Offline'))
      }
      return original(url, opts)
    }
  })
  await p.goto(origin + 'test-portfolio')
  await p.waitForSelector('html[data-motion="off"]')
  assert.equal(await p.locator('.stage canvas,.pinned').count(), 0)
  await p.keyboard.press('Tab')
  await p.keyboard.press('Enter')
  await p.waitForFunction(() => location.hash === '#music')
  await jump(p, 'tour')
  assert.equal(await p.locator('#upcoming a').count(), 1)
  await p.selectOption('#city', 'Fixture B')
  await p.click('#tour summary')
  assert.equal(await p.locator('#past .event').count(), 1)
  assert.equal(await p.locator('#past a').count(), 0)
  await p.click('#upcoming button')
  assert.equal(await p.locator('#upcoming .event').count(), 1)
  await p.click('.deck .book')
  await fill(p)
  await p.click('#booking button[type=submit]')
  await p.waitForSelector('.booking-status[data-state="error"]')
  assert.equal(await p.locator('#booking-venue').inputValue(), 'Fixture hall')
  await p.click('#booking button[type=submit]')
  await p.waitForSelector('.booking-status[data-state="success"]')
  assert.equal(attempts, 1)
  assert.deepEqual(errors, [])
  console.log('All checks passed. No console errors.')
} finally {
  await browser.close()
  await fixtures?.close()
  await server.close()
}
