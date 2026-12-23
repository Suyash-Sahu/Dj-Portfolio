const paths = {
  play: '<path d="M6 3.8v16.4L20 12z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  next: '<path fill="currentColor" d="M5 6v12l10-6z"/><path d="M18 5v14"/>',
  prev: '<path fill="currentColor" d="M19 6v12L9 12z"/><path d="M6 5v14"/>',
  'arrow-up-right': '<path d="M5 19 19 5M5 5h14v14"/>',
  down: '<path d="M12 2v19m-7-7 7 7 7-7"/>',
  up: '<path d="M12 22V3m-7 7 7-7 7 7"/>',
  left: '<path d="M22 12H2m8-8-8 8 8 8"/>',
  right: '<path d="M2 12h20m-8-8 8 8-8 8"/>',
  close: '<path d="M4 4l16 16M20 4 4 20"/>',
  menu: '<path d="M1 8h22M1 16h22"/>',
  energy: '<path d="M2 10v4m5-9v14M12 1v22M17 7v10m5-7v4"/>',
  motion: '<path d="M2 12h4l3-8 5 16 3-8h5"/>',
  download: '<path d="M12 1v15m-6-6 6 6 6-6M3 16v5h18v-5"/>',
}
export function icon(name) {
  return `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">${paths[name] || ''}</svg>`
}
export const escapeHTML = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
  )
