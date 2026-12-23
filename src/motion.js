import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import './motion.css'
import { signal } from './layout.js'

gsap.registerPlugin(ScrollTrigger)

export function initMotion(bass, updateChapter) {
  const root = document.documentElement
  const hero = document.querySelector('.hero')
  const story = document.querySelector('#story')
  const stage = hero.querySelector('.stage')
  const energy = document.querySelector('#energy')
  const beats = [...story.querySelectorAll('.beat')]
  const line = story.querySelector('.beam')
  line.innerHTML = signal()
  const wide = matchMedia('(min-width: 821px) and (min-height: 600px)')
  let lenis,
    ctx,
    light,
    loading = false,
    visible = false,
    on = false

  // One clock drives scrolling and rendering. Offscreen and hidden tabs do no stage work.
  function tick(time) {
    lenis?.raf(time * 1000)
    if (visible && light && !document.hidden) light.draw(time, bass(), energy.valueAsNumber / 100)
  }
  async function loadLight() {
    if (loading || !visible || !on || navigator.connection?.saveData) return
    loading = true
    try {
      await hero
        .querySelector('img')
        .decode()
        .catch(() => {})
      if (!on || !visible) {
        loading = false
        return
      }
      const gl = document.createElement('canvas').getContext('webgl2', {
        alpha: true,
        antialias: false,
        powerPreference: 'low-power',
      })
      if (!gl) return
      const { createLight } = await import('./light.js')
      light = createLight(stage, gl)
    } catch {
      // The poster and CSS light remain functional without a GPU.
    }
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    loadLight()
  }).observe(hero)

  function animateStory() {
    if (!wide.matches || beats.length < 2) return
    const height = hero.clientHeight
    if (beats.some((b) => b.querySelector('.wrap').scrollHeight > height * 0.76)) return
    story.style.setProperty('--travel', beats.length * 93 + 'svh')
    story.classList.add('pinned')
    const film = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: story,
        start: 'top top',
        end: () => '+=' + (story.clientHeight - story.firstElementChild.clientHeight),
        scrub: true,
        invalidateOnRefresh: true,
      },
    })
    beats.forEach((beat, i) => {
      const img = beat.querySelector('img')
      const copy = beat.querySelector('.wrap')
      film.fromTo(img, { scale: 1.03 }, { scale: 1.16, duration: 1.25 }, i - 0.16)
      if (i) {
        film
          .fromTo(beat, { opacity: 0 }, { opacity: 1, duration: 0.3 }, i - 0.16)
          .fromTo(copy, { y: 32, opacity: 0 }, { y: 0, opacity: 1, duration: 0.2 }, i)
      }
      if (i < beats.length - 1) film.to(copy, { y: -26, opacity: 0, duration: 0.18 }, i + 0.76)
    })
    film
      .to(line, { scaleX: 1, duration: 0.28 }, beats.length - 0.46)
      .fromTo(
        line.querySelector('svg'),
        { scaleY: 0.02 },
        { scaleY: 1.2, duration: 0.22 },
        beats.length - 0.23,
      )
    gsap.to(line, {
      scrollTrigger: { trigger: story, start: 'bottom bottom', end: 'bottom top', scrub: true },
      top: '100%',
      opacity: 0,
      ease: 'power1.in',
    })
  }
  function animateSections() {
    const heroScroll = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
    gsap
      .timeline({ scrollTrigger: heroScroll })
      .to(stage, { scale: 1.17, yPercent: 19, ease: 'none' }, 0)
      .to('.hero-copy', { yPercent: -15, opacity: 0, ease: 'power1.in' }, 0)
    animateStory()
    if (!story.classList.contains('pinned')) {
      beats.forEach((beat) =>
        gsap.from(beat.querySelector('.wrap'), {
          scrollTrigger: { trigger: beat, start: 'top 87%', end: 'top 38%', scrub: true },
          y: 28,
          opacity: 0.25,
        }),
      )
    }
    // Entry effects settle well before the section reaches a navigation stop.
    for (const target of document.querySelectorAll(
      '#music .mix-art, #sets .wrap, #tour .tour-top, #gallery .display, #press .wrap, #outro .wrap',
    )) {
      gsap.from(target, {
        scrollTrigger: { trigger: target, start: 'top 94%', end: 'top 66%', scrub: true },
        y: 32,
        opacity: 0.18,
      })
    }
    if (document.querySelector('.photos button')) gsap.from('.photos button', {
      scrollTrigger: { trigger: '.photos', start: 'top 96%', end: 'top 42%', scrub: true },
      clipPath: 'inset(0 0 45% 0)',
      y: 24,
      stagger: 0.12,
    })
    gsap.from('#outro .backdrop', {
      scrollTrigger: { trigger: '#outro', start: 'top bottom', end: 'bottom bottom', scrub: true },
      opacity: 0.15,
    })
  }
  function setup() {
    const oldMusicTop = document.querySelector('#music').getBoundingClientRect().top
    on = root.dataset.motion === 'on'
    ctx?.revert()
    story.classList.remove('pinned')
    gsap.ticker.remove(tick)
    lenis?.destroy()
    lenis = null
    if (on) {
      if (wide.matches && matchMedia('(pointer:fine)').matches) {
        lenis = new Lenis({
          lerp: 0.13,
          smoothWheel: true,
          autoRaf: false,
          prevent: (node) => node.tagName === 'DIALOG',
        })
        lenis.on('scroll', ScrollTrigger.update)
      }
      ctx = gsap.context(animateSections)
      gsap.ticker.add(tick)
      loadLight()
    }
    const delta = document.querySelector('#music').getBoundingClientRect().top - oldMusicTop
    if (oldMusicTop <= innerHeight * 0.5 && delta) scrollBy(0, delta)
    lenis?.resize()
    ScrollTrigger.refresh()
    updateChapter()
  }
  wide.addEventListener('change', setup)
  document.addEventListener('motionchange', setup)
  const observer = new ResizeObserver(() => {
    lenis?.resize()
    ScrollTrigger.refresh()
    updateChapter()
  })
  observer.observe(document.body)
  setup()
  return (top) => {
    if (lenis) lenis.scrollTo(top, { immediate: true, force: true })
    else scrollTo(0, top)
    ScrollTrigger.update()
  }
}
