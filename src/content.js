// Artist content and media. Use public paths beginning with / or complete HTTPS URLs.
export const site = {
  name: 'Nishant Sahu',
  role: 'DJ / Producer',
  title: 'Nishant Sahu — DJ & Music Producer',
  description:
    'Explore music and live sets by DJ and producer Nishant Sahu. Find show dates, press resources and booking inquiries.',
  url: '', // Full deployed origin for canonical and absolute social preview URLs
  preview: '/media/share.jpg',
  hero: '/media/doors.webp',
  concept: true,
  chapters: ['Intro', 'Story', 'Music', 'Live sets', 'Tour', 'Gallery', 'Press kit', 'Booking', 'Outro'],
  story: [
    { line: 'A hand on the dial.', image: '/media/mixer.webp' },
    { line: 'The room goes quiet.', image: '/media/portrait.webp' },
    { line: 'Then the floor moves.', image: '/media/crowd.webp' },
  ],
  tracks: [
    { title: 'Afterglow', duration: 32, src: '/audio/01.mp3', cover: '/media/sleeve.webp', demo: true },
    { title: 'Slipstream', duration: 29, src: '/audio/02.mp3', cover: '/media/trails.webp', demo: true },
    {
      title: 'Slow Burn',
      duration: 35,
      src: '/audio/03.mp3',
      cover: '/media/headphones.webp',
      demo: true,
    },
  ],
  sets: [
    { title: 'Light tunnel', poster: '/media/crowd.webp', src: '/media/stage-preview.mp4', demo: true },
  ],
  shows: [],
  gallery: [
    { image: '/media/hands.webp', alt: 'Hands lifted into a shaft of light' },
    { image: '/media/portrait.webp', alt: 'Headphones silhouetted against stage haze' },
    { image: '/media/headphones.webp', alt: 'Headphones resting on a mixing desk' },
    { image: '/media/trails.webp', alt: 'Pink light trails across a dance floor' },
  ],
  press: {
    portrait: '/media/portrait.webp',
    bio: 'Nishant Sahu is a DJ and music producer.',
    files: [
      { title: 'Biography', href: '', info: '', generatedBio: true },
      { title: 'Press photos', href: '', info: '' },
      { title: 'Technical rider', href: '', info: '' },
    ],
  },
  booking: { endpoint: '', currency: 'INR' },
  socials: { Spotify: '', SoundCloud: '', Instagram: '', YouTube: '' },
  outro: '/media/hall.webp',
}
