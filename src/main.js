import { ids } from './layout.js'
import { site } from './content.js'
import { initBooking } from './booking.js'
import { initTour, initMedia } from './chapters.js'
import './chapters.css'
import './booking.css'
import { initMusic } from './music.js'
import './music.css'
import { initMotion } from './motion.js'

initTour(site.shows)
initBooking(site.booking)
const music = initMusic(site.tracks)
initMedia(site, music.pause)

const $ = (s) => document.querySelector(s)
const html = document.documentElement
const nav = $('#nav')
for (const open of [$('.menu'), $('.where')]) open.onclick = () => nav.showModal()
nav.onclick = (event) => {
  if (event.target === nav || event.target.closest('a,button')) nav.close()
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
function setMotion(on) {
  html.dataset.motion = on ? 'on' : 'off'
  $('.motion').setAttribute('aria-pressed', String(on))
  $('.motion span').textContent = on ? 'Motion on' : 'Motion off'
  if (!on) finishIntro()
  document.dispatchEvent(new Event('motionchange'))
}
function finishIntro() {
  if (document.activeElement === $('#skip')) $('.hero .book').focus({ preventScroll: true })
  html.classList.add('entered')
  $('#skip').hidden = true
}
$('#skip').onclick = finishIntro
setTimeout(finishIntro, 2700)
setMotion(!reduced.matches)
reduced.onchange = () => setMotion(!reduced.matches)
$('.motion').onclick = () => setMotion(html.dataset.motion !== 'on')

const energy = $('#energy')
const energyOpen = $('.energy-open')
const viewport = window.visualViewport
function adjustForKeyboard() {
  const editing = $('#booking').contains(document.activeElement)
  html.classList.toggle('typing', editing && viewport.height < innerHeight * 0.8)
}
if (viewport) {
  viewport.addEventListener('resize', adjustForKeyboard)
  document.addEventListener('focusin', adjustForKeyboard)
  document.addEventListener('focusout', adjustForKeyboard)
}
function toggleEnergy(enabled) {
  $('.energy').classList.toggle('open', enabled)
  energyOpen.setAttribute('aria-expanded', String(enabled))
  if (enabled) energy.focus()
}
energyOpen.onclick = () => toggleEnergy(!$('.energy.open'))
$('#energy-panel button').onclick = () => {
  toggleEnergy(false)
  energyOpen.focus()
}
document.addEventListener('pointerdown', (ev) => {
  if (!ev.target.closest('.energy')) toggleEnergy(false)
})
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape' && $('.energy.open')) $('#energy-panel button').click()
})
energy.oninput = () => {
  html.style.setProperty('--intensity', energy.value / 100)
  $('#energy-panel output').textContent = energy.value + '%'
  energy.setAttribute('aria-valuetext', energy.value + ' percent')
}
energy.oninput()

const sections = ids.map((id) => document.getElementById(id))
const stops = [...$('.rail').children]
let active = -1
function updateChapter() {
  let i = sections.findLastIndex((s) => s.getBoundingClientRect().top <= innerHeight * 0.4)
  if (scrollY + innerHeight >= html.scrollHeight - 2) i = sections.length - 1
  if (i < 0 || active === i) return
  active = i
  $('.where b').textContent = String(i + 1).padStart(2, '0')
  $('.where span').textContent = site.chapters[i]
  stops.forEach((a, n) => {
    if (n === i) a.setAttribute('aria-current', 'location')
    else a.removeAttribute('aria-current')
  })
}
addEventListener('scroll', updateChapter, { passive: true })
addEventListener('resize', updateChapter)
updateChapter()
const rail = $('.rail')
let drag
function preview(e) {
  const box = rail.getBoundingClientRect()
  drag = Math.max(
    0,
    Math.min(stops.length - 1, Math.floor(((e.clientX - box.left) * stops.length) / box.width)),
  )
  stops.forEach((a, i) => a.classList.toggle('preview', i === drag))
}
rail.onpointerdown = (e) => {
  if (e.button !== 0) return
  rail.setPointerCapture(e.pointerId)
  preview(e)
}
rail.onpointermove = (e) => {
  if (rail.hasPointerCapture(e.pointerId)) preview(e)
}
rail.onlostpointercapture = () => {
  stops.forEach((a) => a.classList.remove('preview'))
}
rail.onpointerup = (e) => {
  if (rail.hasPointerCapture(e.pointerId)) stops[drag].click()
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]')
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return
  const section = sections.find((s) => '#' + s.id === a.hash)
  if (!section) return
  e.preventDefault()
  finishIntro()
  if (location.hash !== a.hash) history.pushState(null, '', a.hash)
  jump(section)
})
function jump(section) {
  const top = section.getBoundingClientRect().top + scrollY
  goTo(top)
  const target = section.id === 'booking' ? $('#booking-heading') || section : section
  target.focus({ preventScroll: true })
  updateChapter()
}
function restore() {
  const section = sections.find((s) => '#' + s.id === location.hash)
  if (section) jump(section)
}
const goTo = initMotion(music.bass, updateChapter)
addEventListener('hashchange', restore)
addEventListener('load', restore)
