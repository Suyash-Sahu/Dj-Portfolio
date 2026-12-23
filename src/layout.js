import { icon, escapeHTML as e } from './icons.js'
import { chapters } from './chapters.js'
import { musicMarkup } from './music.js'

export const ids = ['intro', 'story', 'music', 'sets', 'tour', 'gallery', 'press', 'booking', 'outro']
const index = (i) => String(i + 1).padStart(2, '0')
const mark =
  '<svg width="54" height="32" viewBox="0 0 48 32" fill="currentColor" aria-hidden="true"><path d="M0 30 13 2h8L8 30zm13 0L26 2h8L21 30zm13 0L39 2h8L34 30z"/></svg>'
const book = `<a class="btn book" href="#booking">Book ${icon('arrow-up-right')}</a>`
export function signal() {
  const bars = Array.from({ length: 91 }, (_, i) => {
    const x = i - 45
    const h =
      (1 + Math.cos(x * 0.76) * 0.7) *
      (2 + 11 * Math.exp((-x * x) / 180) + 5 * Math.exp(-((x + 23) ** 2) / 50))
    return `M${i * 3} ${(24 - h).toFixed(1)}v${(h * 2).toFixed(1)}`
  }).join('')
  return `<span class="signal" aria-hidden="true"><svg width="270" height="48" viewBox="0 0 270 48"><path stroke="currentColor" d="${bars}"/></svg></span>`
}

export function layout(site) {
  const sections = chapters(site)
  sections.music = musicMarkup(site.tracks)
  return `<a class="skip" href="#music">Skip to music</a>
  <header class="top">
    <a href="#intro" class="brand" aria-label="${e(site.name)} home">${mark}</a>
    ${signal()}
    <button class="motion" aria-label="Visual motion" aria-pressed="true">${icon('motion')}<span>Motion on</span></button>
    <button class="menu" aria-label="Open menu" aria-haspopup="dialog"><span>Menu</span>${icon('menu')}</button>
  </header>
  <dialog id="nav" aria-label="Site menu" data-lenis-prevent>
    <button class="dismiss" aria-label="Close menu">${icon('close')}</button>
    <nav>${ids.map((id, i) => `<a href="#${id}"><small>${index(i)}</small>${e(site.chapters[i])}</a>`).join('')}</nav>
    ${site.concept ? '<p>Concept imagery and demo media are placeholders.</p>' : ''}
  </dialog>
  <main>
  <section class="section hero" id="intro" tabindex="-1">
    <div class="stage">
      <img class="hero-image" src="${e(site.hero)}" alt="" fetchpriority="high">
      <div class="haze"></div>
    </div>
    <div class="wrap">
      <div class="hero-copy">
        <h1>${e(site.name)}</h1>
        <p class="role">${e(site.role)}</p>
        <div class="hero-actions">${book}<button id="skip">Skip intro ${icon('down')}</button></div>
      </div>
    </div>
    <a class="explore" href="#story">Scroll to explore ${icon('down')}</a>
  </section>
  ${ids
    .slice(1, -1)
    .map(
      (id, i) =>
        `<section id="${id}" class="section" tabindex="-1" aria-label="${e(site.chapters[i + 1])}">${sections[id] || ''}</section>`,
    )
    .join('')}
  </main>
  <footer id="outro" class="section" tabindex="-1">
    <img loading="lazy" class="backdrop" src="${e(site.outro)}" alt="">
    <div class="wrap"><div class="eyebrow">09</div><h2 class="display">${e(site.name)}</h2>
    <div class="socials">${
      Object.entries(site.socials)
        .filter(([, v]) => v)
        .map(([k, v]) => `<a href="${e(v)}">${e(k)} ${icon('arrow-up-right')}</a>`)
        .join('') || '<a href="#booking">Booking inquiries ' + icon('arrow-up-right') + '</a>'
    }
      <a href="#intro">Back to top ${icon('up')}</a></div>
    ${site.concept ? '<small>Concept visuals and demo audio are placeholders. Artist photos and releases pending.</small>' : ''}</div>
  </footer>
  <aside class="deck" aria-label="Music and navigation">
    <div class="transport">
      <button id="deck-prev" aria-label="Previous track">${icon('prev')}</button>
      <button id="deck-play" aria-label="Play track">${icon('play')}${icon('pause')}</button>
      <button id="deck-next" aria-label="Next track">${icon('next')}</button>
      <a class="current" href="#music"><strong id="deck-track">${e(site.tracks[0]?.title || 'Music')}</strong><small><span class="demo">${site.tracks[0]?.demo ? 'Demo · ' : ''}</span><span id="deck-time">0:00</span></small></a>
    </div>
    <div class="chapters">
      <button class="where" aria-label="Browse chapters" aria-haspopup="dialog"><b>01</b><span>Intro</span></button>
      <nav class="rail" aria-label="Chapter scrubber">${ids.map((id, i) => `<a href="#${id}" aria-label="${e(site.chapters[i])}" data-label="${e(site.chapters[i])}" ${i ? '' : 'aria-current="location"'}></a>`).join('')}</nav>
    </div>
    <div class="energy">
      <button class="energy-open" aria-label="Crowd energy" aria-expanded="false" aria-controls="energy-panel">${icon('energy')}</button>
      <div id="energy-panel">
        <label for="energy">${icon('energy')} Crowd energy</label>
        <input type="range" id="energy" min="0" max="100" value="35">
        <output for="energy">35%</output>
        <button aria-label="Close energy control">${icon('close')}</button>
      </div>
    </div>
    ${book}
  </aside>`
}
