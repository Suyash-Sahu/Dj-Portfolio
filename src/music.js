import { icon, escapeHTML } from './icons.js'

function time(seconds) {
  if (!Number.isFinite(seconds)) return '–:––'
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')
}

function playIcon() {
  return `<span class="mix-toggle" aria-hidden="true">${icon('play')}${icon('pause')}</span>`
}

export function musicMarkup(tracks) {
  const heading =
    '<div><div class="eyebrow">03</div><h2 id="music-title" class="display">Music</h2></div>'
  if (!tracks.length)
    return `<div class="wrap">${heading}<p>Audio previews are currently unavailable.</p></div>`
  return `<div class="wrap mix-layout">
    <div class="mix-art">
      ${heading}
      <div class="mix-record" aria-hidden="true">
        <div class="mix-disc"></div>
        <div class="mix-sleeve"><img loading="lazy" decoding="async" alt="" width="480" height="480"></div>
      </div>
    </div>
    <div class="mix-player">
      <div class="mix-info">
        <div>
          <span class="mix-status">${tracks[0].demo ? 'Demo · ' : ''}Preview</span>
          <h3 class="mix-title">${escapeHTML(tracks[0].title)}</h3>
        </div>
        <div class="mix-buttons">
          <button type="button" id="mix-prev" aria-label="Previous track">${icon('prev')}</button>
          <button type="button" id="mix-play" aria-label="Play preview">${playIcon()}</button>
          <button type="button" id="mix-next" aria-label="Next track">${icon('next')}</button>
        </div>
      </div>
      <div class="mix-wave">
        <div id="waveform" aria-hidden="true"></div>
        <input id="mix-seek" type="range" min="0" max="1" step="0.1" value="0" aria-label="Seek in track" disabled>
      </div>
      <div class="mix-timing">
        <span id="mix-elapsed">0:00</span>
        <span id="mix-duration"></span>
      </div>
      <audio preload="none" hidden></audio>
      <p role="status" class="mix-message"></p>
      <ol aria-label="Track list" class="mix-list">
        ${tracks
          .map(
            (track) => `<li><button type="button">
          ${playIcon()}<span class="mix-name">${escapeHTML(track.title)}</span><span class="mix-length">${time(track.duration)}</span>
        </button></li>`,
          )
          .join('')}
      </ol>
    </div>
  </div>`
}

// Only route audio through a running context. A blocked analyser must leave native playback intact.
function reactiveAudio(audio, tracks) {
  let context,
    analyser,
    bins,
    previousTime = 0,
    level = 0
  const local = tracks.every((track) => new URL(track.src, location.href).origin === location.origin)

  async function enable() {
    if (!local || !window.AudioContext) return
    try {
      context ??= new AudioContext()
      if (context.state !== 'running') await context.resume()
      if (analyser || context.state !== 'running') return
      const node = context.createAnalyser()
      node.fftSize = 2048
      node.smoothingTimeConstant = 0
      const source = context.createMediaElementSource(audio)
      source.connect(context.destination)
      source.connect(node)
      bins = new Float32Array(node.frequencyBinCount)
      analyser = node
    } catch {
      // Web Audio is optional on devices with limited or suspended audio support.
    }
  }

  function bass() {
    if (!analyser) return 0
    let peak = -40
    if (!audio.paused && context.state === 'running') {
      analyser.getFloatFrequencyData(bins)
      const hz = context.sampleRate / analyser.fftSize
      for (let i = Math.round(45 / hz); i <= Math.round(140 / hz); i++) {
        peak = Math.max(peak, bins[i])
      }
    }
    const target = Math.min(1, (peak + 40) / 28)
    const now = performance.now()
    const easing = 1 - Math.exp((previousTime - now) / (target > level ? 80 : 300))
    previousTime = now
    level += (target - level) * easing
    return level
  }

  return { enable, bass }
}

export function initMusic(tracks) {
  const section = document.querySelector('#music')
  const find = (selector) => section.querySelector(selector)
  const deckTitle = document.querySelector('#deck-track')
  const deckClock = document.querySelector('#deck-time')
  const deckDemo = document.querySelector('.current .demo')
  const deckPlay = document.querySelector('#deck-play')
  const previous = document.querySelector('#deck-prev')
  const next = document.querySelector('#deck-next')

  if (!tracks.length) {
    deckTitle.textContent = 'No previews'
    deckClock.textContent = ''
    deckPlay.disabled = previous.disabled = next.disabled = true
    return { pause() {}, bass: () => 0 }
  }

  const media = find('audio')
  const { enable, bass } = reactiveAudio(media, tracks)
  const rows = [...section.querySelectorAll('.mix-list button')]
  const cover = find('.mix-sleeve img')
  const mainPlay = find('#mix-play')
  const seek = find('#mix-seek')
  const waveform = find('#waveform')
  const status = find('.mix-status')
  const message = find('.mix-message')
  let index = 0
  let wave, WaveSurfer

  function fallback() {
    find('.mix-wave').hidden = find('.mix-timing').hidden = true
    media.hidden = false
    media.controls = true
  }

  function showWaveform() {
    if (!WaveSurfer || wave || !media.readyState) return
    try {
      wave = WaveSurfer.create({
        container: waveform,
        media,
        height: 'auto',
        interact: false, // The overlaid native range handles pointer and keyboard seeking.
        waveColor: '#F5F3FA',
        progressColor: '#FF2E88',
        cursorColor: '#FF2E88',
        cursorWidth: 2,
        barWidth: 2,
        barGap: 1,
        barRadius: 1,
        barMinHeight: 2,
      })
      wave.on('error', fallback)
      wave.on('ready', () => waveform.classList.add('loaded'))
    } catch {
      fallback()
    }
  }

  function updateTime() {
    const duration = Number.isFinite(media.duration) ? media.duration : tracks[index].duration
    const current = time(media.currentTime)
    const total = time(duration)
    find('#mix-elapsed').textContent = current
    find('#mix-duration').textContent = total
    rows[index].querySelector('.mix-length').textContent = total
    deckClock.textContent = media.error ? 'Retry playback' : current + ' / ' + total
    seek.disabled = !media.readyState || !duration
    seek.max = duration || 1
    seek.value = media.currentTime
    seek.setAttribute('aria-valuetext', current + ' of ' + total)
  }

  function sync() {
    const playing = !media.paused && !media.ended && !media.error
    const track = tracks[index]
    section.classList.toggle('is-playing', playing)
    status.textContent = (track.demo ? 'Demo · ' : '') + (playing ? 'Playing' : 'Preview')
    function setButton(button, active, title) {
      button.classList.toggle('playing', active)
      button.setAttribute('aria-label', (active ? 'Pause ' : 'Play ') + title)
    }
    setButton(deckPlay, playing, track.title)
    setButton(mainPlay, playing, track.title)
    rows.forEach((button, i) => {
      setButton(button, i === index && playing, tracks[i].title)
      button.setAttribute('aria-current', String(i === index))
    })
    updateTime()
  }

  function failure() {
    message.textContent = 'Preview unavailable. Press play to retry.'
    sync()
    deckClock.textContent = 'Retry playback'
  }

  function select(i) {
    wave?.destroy()
    wave = null
    if (WaveSurfer) {
      find('.mix-wave').hidden = find('.mix-timing').hidden = false
      media.hidden = true
      media.controls = false
    }
    waveform.classList.remove('loaded')
    media.pause()
    index = i
    const track = tracks[i]
    deckTitle.textContent = find('.mix-title').textContent = track.title
    if (deckDemo) deckDemo.textContent = track.demo ? 'Demo · ' : ''
    cover.hidden = !track.cover
    if (track.cover) cover.src = track.cover
    message.textContent = ''
    media.src = track.src
    sync()
  }

  function toggle(i = index) {
    if (i !== index || media.error) select(i)
    if (!media.paused) return media.pause()
    message.textContent = ''
    enable()
    media.play().catch((error) => {
      if (i === index && error.name !== 'AbortError') failure()
    })
  }

  function skip(delta) {
    const i = (index + tracks.length + delta) % tracks.length
    if (media.paused) select(i)
    else toggle(i)
  }

  rows.forEach((button, i) => button.addEventListener('click', () => toggle(i)))
  for (const button of [mainPlay, deckPlay]) button.addEventListener('click', () => toggle())
  for (const [button, delta] of [
    [previous, -1],
    [next, 1],
    [find('#mix-prev'), -1],
    [find('#mix-next'), 1],
  ]) {
    button.disabled = tracks.length < 2
    button.addEventListener('click', () => skip(delta))
  }
  seek.addEventListener('input', () => {
    media.currentTime = seek.valueAsNumber
    updateTime()
  })
  cover.addEventListener('error', () => {
    cover.hidden = true
  })
  media.addEventListener('play', () => {
    document.dispatchEvent(new CustomEvent('musicplay'))
    sync()
  })
  media.addEventListener('waiting', () => {
    message.textContent = 'Loading preview…'
  })
  media.addEventListener('playing', () => {
    message.textContent = ''
  })
  media.addEventListener('pause', () => {
    if (!media.error) message.textContent = ''
    sync()
  })
  media.addEventListener('ended', sync)
  media.addEventListener('timeupdate', updateTime)
  media.addEventListener('error', failure)
  media.addEventListener('loadedmetadata', () => {
    updateTime()
    showWaveform()
  })
  select(0)

  // The deck can start playback instantly even before the waveform library is needed.
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      media.preload = 'metadata'
      import('wavesurfer.js')
        .then((module) => {
          WaveSurfer = module.default
          showWaveform()
        })
        .catch(fallback)
    },
    { rootMargin: '450px' },
  )
  observer.observe(section)
  return { pause: () => media.pause(), bass }
}
