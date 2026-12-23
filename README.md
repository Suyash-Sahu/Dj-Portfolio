# Nishant Sahu — One Night, One Set

A single-page DJ portfolio with a silent opening, scroll-controlled story, shared audio deck, live video, tour archive, photo viewer, press downloads and booking preview.

[Product brief](prd.md) · [Design guide](design.md) · [Artist content](src/content.js)

## Run locally

Use Node.js 24 and npm. The project was built with Node 24.20.0. From this folder run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Vite inserts the artist markup and metadata into the page. Double-clicking the source HTML bypasses that step.

## Replace the sample content

Edit [src/content.js](src/content.js). The Vite plugin reads the same file as the browser. Put files in `public/` and omit `public` from their paths. For example, `public/media/artist.webp` becomes `/media/artist.webp`. All content and configuration sent to the browser is public. Keep secrets out.

| Field | Editing guide |
| --- | --- |
| name, role, title, description | Change the display name, role and search/social text together. |
| url, preview | Set the public HTTPS origin for canonical and absolute share links. Supply a 1200 × 630 JPG. |
| chapters | Keep nine labels in the current section order. Anchor IDs stay stable. |
| hero, outro | Supply cleared, wide photographs. The hero crops around 75% across the photo on phones. Keep its left side dark for type. |
| story | Each entry has a short approved bio line and image path. The present lines are mood copy. Use at least one scene. |
| tracks | Each preview has title, src, cover, duration in seconds and a demo flag. Use short local MP3s. Same-origin tracks support Web Audio analysis. Remote files need appropriate CORS for waveform decoding. |
| sets | Provide title, poster, demo flag and either a local src or youtube video ID. For local spoken footage add a captions path to a WebVTT file. |
| shows | Use confirmed listings only. The page derives filters from cities, groups dates by venue-local day and omits purchase links from past listings. |
| gallery | Supply each photo with image and descriptive alt text. Four images match the original composition. |
| press | Set portrait and approved bio. Each file takes title, href and info such as format and actual size. A generatedBio row downloads the displayed bio as text unless given a file path. Blank photo and rider paths show unavailable. |
| booking | Set currency and the public Formspree endpoint. INR is a provisional display label. |
| socials | Add confirmed artist URLs. Empty values are hidden. |
| concept | Leave true while using sample imagery or story copy. After replacing those, toggle it off. Set demo to false on each verified recording or video separately. |

### Show entry format

This is a schema illustration. Replace the tokens with verified details before adding an object to `shows`.

```js
{
  date: 'YYYY-MM-DD',
  city: 'CITY',
  venue: 'VENUE',
  zone: 'Asia/Kolkata',
  tickets: ''
}
```

Use a valid IANA time zone for each venue. The optional tickets value takes an HTTPS URL. An empty list shows an honest empty state.

### Booking

The form requires name, email, date and venue. Budget and message are optional. The preview stays local. With an empty endpoint, **Copy request** validates and copies the inquiry or displays selectable text. No email is sent.

1. Configure the artist's recipient and obtain a public form endpoint in [Formspree](https://formspree.io/).
2. Paste the full URL into `booking.endpoint` and rebuild. The action becomes **Send request**.
3. Test an authorized submission on the deployed domain and check the recipient inbox. Failed sends preserve the fields for retry. Acceptance of the inquiry never confirms a performance.

## Build, verify and deploy

```sh
npm run build
npm test
npm run preview
```

The browser suite uses Playwright Core with installed Microsoft Edge. To use installed Chrome set `BROWSER_CHANNEL` to `chrome`. Run after a fresh build. The tests expect the bundled sample tracks, MP4 and gallery. Update those assertions when swapping media. They exercise the built site at 360, 768, 1280 and 1920 px and save local screenshots in `.checks/`. The tour and send/retry scenarios use temporary listings and a local response interceptor. No test messages go to Formspree.

Publish the contents of `dist/` to the root of an HTTPS static host. Use `npm ci` and `npm run build` for automated deployment, with `dist` as the output directory. Root-relative media paths expect a dedicated domain or subdomain. Enable compression, correct MP3/MP4 content types and byte-range support. Check direct links to `#music` and `#booking`, the share image, all downloads and external links on the public origin.

The Three.js lighting module loads independently after hero decode when motion and WebGL are available. Its uncompressed size exceeds Vite’s default chunk advisory. Audio waits for interaction or proximity to Music. Live video loads only on click. Verify mobile LCP, frame pacing, touch controls and audio on physical devices under realistic network conditions before launch. Local timings are diagnostic.

## Files and credits

- `src/layout.js` and `src/chapters.js` supply markup and interactions. `src/main.js` connects navigation and deck controls.
- `src/music.js` handles playback and waveform synchronization. `src/booking.js` handles preview, validation and delivery.
- `src/motion.js` coordinates GSAP, ScrollTrigger and Lenis. `src/light.js` renders atmospheric lighting. Styles live beside the modules.
- `public/media/` contains generated concept images and a procedural tunnel video. These are placeholders and depict no verified Nishant Sahu performance. The three original synthesized demo tracks are sample audio. The video uses part of the first demo.
- `scripts/demo-audio.py` is an optional offline generator requiring NumPy, SciPy and FFmpeg. It writes the sample MP3 paths. Back up replacement recordings before running it.
- The build includes dependency and font notices in `dist/licenses.txt`. Retain those notices. The licensed reference supplied the live-show storytelling idea. All page assets and implementation are original to this project.
