import { escapeHTML, icon } from './icons.js'
import { site } from './content.js'

const fields = [
  { key: 'name', label: 'Name', required: true, autocomplete: 'name', limit: 100 },
  { key: 'email', label: 'Email', required: true, autocomplete: 'email', type: 'email', limit: 254 },
  { key: 'date', label: 'Event date', required: true, type: 'date' },
  { key: 'venue', label: 'Venue', required: true, limit: 160 },
  { key: 'budget', label: 'Budget', limit: 60 },
  { key: 'message', label: 'Message', limit: 2000 },
]

function fieldLabel(field, currency) {
  return field.key === 'budget' && currency ? `Budget (${currency})` : field.label
}

function fieldMarkup(field, currency) {
  const { key, limit, type = 'text', required, autocomplete } = field
  const attrs = `id="booking-${key}" name="${key}" aria-describedby="error-${key}"
    ${required ? 'required' : ''} ${limit ? `maxlength="${limit}"` : ''}
    ${autocomplete ? `autocomplete="${autocomplete}"` : ''}`
  return `<div class="booking-field">
    <label for="booking-${key}">${fieldLabel(field, currency)}
      ${required ? '' : '<small>Optional</small>'}
    </label>
    ${key === 'message' ? `<textarea ${attrs} rows="4"></textarea>` : `<input type="${type}" ${attrs}>`}
    <span id="error-${key}" class="booking-error"></span>
  </div>`
}

function passMarkup(artist) {
  return `<aside class="booking-pass" aria-label="Request preview">
    <div class="pass-frame">
      <div class="pass-ribbon" aria-hidden="true"></div>
      <div class="pass-card">
        <div class="pass-heading">
          <strong>Request</strong>
          <div><span>Preview</span><span>${artist}</span></div>
        </div>
        <svg class="pass-wave" viewBox="0 0 280 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6">
          <path d="M0 20h35l3 3 3-6 4 7 5-13 4 19 3-14 3 7 5-3h14l4-6 5 15 4-20 3 19 6-16 3 9 3-2 4 11 6-29 3 34 6-30 4 21 6-11 2 8 4-4 5 3 4-5 3 7 3-19 3 33 4-29 5 20 3-12 4 5 5-9 4 14 3-12 5 8 4-3h16l4 4 4-9 4 9 3-8 4 4h48"/>
        </svg>
        <div class="pass-event">
          <span data-preview="venue">Venue</span>
          <span data-preview="date">Event date</span>
        </div>
        <div class="pass-info" id="pass-info">
          <span data-preview="name">Name</span>
          <span data-preview="email">Email</span>
          <span data-preview="budget">Budget</span>
          <span data-preview="message">Message</span>
        </div>
        <button type="button" class="pass-toggle" aria-controls="pass-info" aria-expanded="false">Show details</button>
        <div class="pass-barcode" aria-hidden="true"></div>
      </div>
      <div class="pass-eyelet" aria-hidden="true"></div>
    </div>
  </aside>`
}

export function bookingMarkup({ endpoint, currency, artist = site.name }) {
  return `<form class="wrap booking-form" id="booking-form" aria-labelledby="booking-heading" novalidate method="post">
    <div class="booking-details">
      <div class="eyebrow">08</div>
      <h2 class="display" id="booking-heading" tabindex="-1">Booking</h2>
      <div class="booking-fields">
        ${fields.map((field) => fieldMarkup(field, escapeHTML(currency || ''))).join('')}
      </div>
    </div>
    ${passMarkup(escapeHTML(artist))}
    <div class="booking-actions">
      ${endpoint ? '' : '<p class="booking-note">Preview mode. Copy your request to share it directly. No email will be sent.</p>'}
      <button type="submit" class="btn"><span>${endpoint ? 'Send request' : 'Copy request'}</span>${icon('arrow-up-right')}</button>
      <p class="booking-status" role="status" aria-atomic="true"></p>
      <textarea class="booking-manual" aria-label="Request text to copy" hidden readonly rows="6"></textarea>
    </div>
  </form>`
}

function localDate() {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

function validate(input) {
  let error = ''
  if (input.validity.badInput) error = 'Enter a valid date.'
  else if (input.required && !input.value.trim()) error = 'Please fill in this field.'
  else if (input.validity.typeMismatch) error = 'Enter a valid email address.'
  else if (input.validity.rangeUnderflow) error = 'Choose today or a future date.'
  else if (!input.validity.valid) error = input.validationMessage
  input.setAttribute('aria-invalid', String(Boolean(error)))
  document.getElementById(`error-${input.name}`).textContent = error
  return !error
}

async function sendRequest(endpoint, data) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 15000)
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      body: data,
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })
    if (!response.ok) throw new Error('Form declined')
  } finally {
    clearTimeout(timer)
  }
}

export function initBooking({ endpoint, currency, artist = site.name }) {
  const form = document.getElementById('booking-form')
  const submit = form.querySelector('button[type="submit"]')
  const buttonText = submit.querySelector('span')
  const status = form.querySelector('.booking-status')
  const manual = form.querySelector('.booking-manual')
  const more = form.querySelector('.pass-toggle')
  const formatter = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' })
  const controls = fields.map(({ key }) => form.elements.namedItem(key))
  const date = form.elements.namedItem('date')
  date.min = localDate()

  more.addEventListener('click', () => {
    const expanded = more.getAttribute('aria-expanded') === 'true'
    more.setAttribute('aria-expanded', String(!expanded))
    more.textContent = expanded ? 'Show details' : 'Hide details'
    form.querySelector('.pass-card').classList.toggle('is-open', !expanded)
  })

  function announce(message, state = '') {
    status.dataset.state = state
    status.textContent = message
  }

  const refresh = controls.map((input) => {
    const preview = form.querySelector(`[data-preview="${input.name}"]`)
    const initial = preview.textContent
    function update() {
      const value = input.value.trim()
      if (input === date && input.valueAsDate) preview.textContent = formatter.format(input.valueAsDate)
      else preview.textContent = value || initial
      preview.classList.toggle('filled', Boolean(value))
    }
    update()
    input.addEventListener('input', () => {
      update()
      if (input.getAttribute('aria-invalid') === 'true') validate(input)
      manual.hidden = true
      if (!submit.disabled) announce('')
    })
    return update
  })

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (submit.disabled) return
    date.min = localDate()
    const invalid = controls.filter((input) => !validate(input))
    if (invalid.length) {
      announce('Please check the highlighted fields.', 'error')
      invalid[0].focus()
      return
    }
    const data = new FormData(form)
    if (!endpoint) {
      const lines = fields.map((field) => {
        const value = data.get(field.key).trim()
        return value && `${fieldLabel(field, currency)}: ${value}`
      })
      const text = [`Booking request for ${artist}`, ...lines.filter(Boolean)].join('\n')
      try {
        await navigator.clipboard.writeText(text)
        manual.hidden = true
        announce('✓ Request copied. Paste it into your message to the artist.', 'success')
      } catch {
        manual.value = text
        manual.hidden = false
        manual.focus()
        manual.select()
        announce('Select and copy the request below.')
      }
      return
    }

    if (currency && data.get('budget')) data.set('currency', currency)
    submit.disabled = true
    buttonText.textContent = 'Sending…'
    controls.forEach((input) => {
      input.readOnly = true
    })
    try {
      await sendRequest(endpoint, data)
      form.reset()
      refresh.forEach((update) => update())
      announce('✓ Request sent. Your booking is pending confirmation.', 'success')
    } catch {
      announce('⚠ We couldn’t confirm delivery. Your details are here. Please try again.', 'error')
    } finally {
      controls.forEach((input) => {
        input.readOnly = false
      })
      submit.disabled = false
      buttonText.textContent = 'Send request'
    }
  })
}
