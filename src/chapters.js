import { escapeHTML as e, icon } from './icons.js'
import { bookingMarkup } from './booking.js'

const img = (path, alt = '', cls = 'backdrop') =>
  `<img class="${cls}" loading="lazy" decoding="async" src="${e(path)}" alt="${e(alt)}">`
function head(site, i) {
  return `<div class="eyebrow">0${i + 1}</div><h2 class="display">${e(site.chapters[i])}</h2>`
}
const close = `<button class="dismiss" aria-label="Close">${icon('close')}</button>`
function arrows(kind) {
  return `<button class="previous" aria-label="Previous ${kind}">${icon('left')}</button><button class="next" aria-label="Next ${kind}">${icon('right')}</button>`
}
function pressFile(file, site) {
  let { href, title, info } = file
  if (file.generatedBio && !href) {
    href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(site.press.bio)
    info = 'TXT'
  }
  return href
    ? `<a href="${e(href)}" download="${href.startsWith('data:') ? 'biography.txt' : ''}">${e(title)} <span>${e(info)} ${icon('download')}</span></a>`
    : `<div>${e(title)} <span>Unavailable</span></div>`
}
export function chapters(site) {
  return {
    story: `<div class="stage-story">${site.story
      .map(
        ({ line, image }, i) => `
    <article class="beat">${img(image)}
      <div class="wrap">
        <div class="eyebrow">02 &nbsp; / &nbsp; Story &nbsp; ${String(i + 1).padStart(2, '0')}</div>
        <h2 class="display">${e(line)}</h2>
        ${site.concept ? '<small class="micro">Concept story</small>' : ''}
      </div>
    </article>`,
      )
      .join('')}<div class="beam"></div></div>`,
    sets: `${site.sets.length ? img(site.sets[0].poster) : ''}
    <div class="wrap">${head(site, 3)}
    ${
      site.sets.length
        ? `<div class="set-row">${site.sets.length > 1 ? arrows('set') : ''}<span aria-live="polite"></span></div>
      <button id="play-set" aria-label="Play video">${icon('play')}</button>`
        : '<p>Live videos are not available yet.</p>'
    }</div>
    <dialog aria-label="Video player" data-lenis-prevent>${close}<div class="screen"></div></dialog>`,
    tour: `<div class="wrap">
      <div class="tour-top"><div>${head(site, 4)}</div>
      <select id="city" aria-label="Filter shows by city"><option value="">All cities</option>
      ${[...new Set(site.shows.map((s) => s.city))]
        .sort()
        .map((city) => `<option>${e(city)}</option>`)
        .join('')}</select></div>
      <h3>Upcoming</h3><div id="upcoming" aria-live="polite"></div>
      <details><summary>Past shows</summary><div id="past"></div></details>
    </div>`,
    gallery: `<div class="wrap">${head(site, 5)}
      <div class="photos">${site.gallery.map(({ image, alt }) => `<button aria-label="View ${e(alt)}">${img(image, alt, 'photo')}${icon('arrow-up-right')}</button>`).join('')}</div>
      ${!site.gallery.length ? '<p>Photos are not available yet.</p>' : site.concept ? '<small class="micro">Concept photography · Placeholders</small>' : ''}
    </div><dialog data-lenis-prevent aria-label="Photo viewer">${close}
      <figure><img alt=""><figcaption aria-live="polite"></figcaption></figure>
      ${arrows('photo')}</dialog>`,
    press: `${img(site.press.portrait)}<div class="wrap">${head(site, 6)}
      <p>${e(site.press.bio)}</p>
      <div class="files">${site.press.files.map((f) => pressFile(f, site)).join('')}</div>
    </div>`,
    booking: bookingMarkup(site.booking),
  }
}

export function initTour(shows) {
  const city = document.querySelector('#city')
  const today = (zone) => {
    const date = new Intl.DateTimeFormat('sv-SE', {
      timeZone: zone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
    return date.format(new Date())
  }
  function render() {
    const future = [],
      past = []
    for (const show of [...shows].sort((a, b) => a.date.localeCompare(b.date))) {
      if (city.value && city.value !== show.city) continue
      const upcoming = show.date >= today(show.zone)
      const date = new Date(show.date + 'T00:00:00Z').toLocaleDateString('en-GB', {
        timeZone: 'UTC',
        dateStyle: 'medium',
      })
      const row = `<div class="event"><time datetime="${e(show.date)}">${date}</time><b>${e(show.city)}</b><span>${e(show.venue)}</span>
        ${upcoming && show.tickets ? `<a href="${e(show.tickets)}">Tickets ${icon('arrow-up-right')}</a>` : ''}</div>`
      if (upcoming) future.push(row)
      else past.unshift(row)
    }
    document.querySelector('#upcoming').innerHTML =
      future.join('') ||
      `<p>${city.value ? 'No upcoming shows in this city. <button>Reset filter</button>' : 'No dates announced yet.'}</p>`
    document.querySelector('#past').innerHTML = past.join('') || '<p>No past shows listed.</p>'
  }
  city.onchange = render
  document.querySelector('#upcoming').onclick = (ev) => {
    if (ev.target.closest('button')) {
      city.value = ''
      render()
      city.focus()
    }
  }
  render()
}

export function initMedia(site, pauseMusic) {
  const gallery = document.querySelector('#gallery dialog')
  const player = document.querySelector('#sets dialog')
  for (const dialog of [gallery, player]) {
    dialog.onclick = (ev) => {
      if (ev.target === dialog || ev.target.closest('.dismiss')) dialog.close()
    }
  }
  let photoIndex = 0
  function photo(i) {
    photoIndex = (i + site.gallery.length) % site.gallery.length
    const { image, alt } = site.gallery[photoIndex]
    const frame = gallery.querySelector('img')
    frame.alt = alt
    frame.src = image
    gallery.querySelector('figcaption').textContent =
      `${photoIndex + 1} / ${site.gallery.length}   —   ${alt}`
  }
  document.querySelectorAll('.photos button').forEach(
    (b, i) =>
      (b.onclick = () => {
        photo(i)
        gallery.showModal()
      }),
  )
  gallery.querySelector('.previous').onclick = () => photo(photoIndex - 1)
  gallery.querySelector('.next').onclick = () => photo(photoIndex + 1)
  gallery.onkeydown = (ev) => {
    if (ev.key === 'ArrowLeft') photo(photoIndex - 1)
    if (ev.key === 'ArrowRight') photo(photoIndex + 1)
  }
  if (!site.sets.length) return
  const screen = player.querySelector('.screen')
  const trigger = document.querySelector('#play-set')
  let setIndex = 0
  function showSet(i) {
    setIndex = (i + site.sets.length) % site.sets.length
    const set = site.sets[setIndex]
    document.querySelector('#sets img').src = set.poster
    document.querySelector('.set-row span').textContent = (set.demo ? 'Demo visual · ' : '') + set.title
    trigger.setAttribute('aria-label', 'Play ' + set.title)
  }
  if (site.sets.length > 1) {
    document.querySelector('.set-row .previous').onclick = () => showSet(setIndex - 1)
    document.querySelector('.set-row .next').onclick = () => showSet(setIndex + 1)
  }
  showSet(0)
  trigger.onclick = () => {
    pauseMusic()
    const set = site.sets[setIndex]
    player.showModal()
    if (set.youtube) {
      const frame = document.createElement('iframe')
      frame.title = set.title
      frame.allow = 'autoplay; fullscreen'
      frame.src =
        'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(set.youtube) + '?autoplay=1'
      screen.append(frame)
    } else {
      const video = document.createElement('video')
      video.controls = true
      video.playsInline = true
      video.src = set.src
      video.onerror = () => {
        screen.textContent = 'This video is currently unavailable.'
      }
      if (set.captions) video.innerHTML = `<track kind="captions" src="${e(set.captions)}" default>`
      screen.append(video)
      video.play().catch(() => {})
    }
  }
  player.onclose = () => {
    screen.querySelector('video')?.pause()
    screen.replaceChildren()
  }
  document.addEventListener('musicplay', () => player.close())
}
