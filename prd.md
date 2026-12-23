# One Night, One Set

**Product requirements · DJ / producer portfolio · Draft for approval**

Build an original, mobile-first single page that follows a show from doors opening to the last track. Fans can listen, watch and find dates. Promoters can assess the act, download the press kit and reach booking in one tap from anywhere.

**Proposed priority** — Bookings, pending confirmation of the main goal. Streams and tickets remain accessible from the relevant sections.

## Starting point

The project folder was empty at inspection. No code, brand guide or artist assets were supplied.

| Input | Needed from the artist |
| --- | --- |
| Identity | Stage name, genre and vibe, city, approved bio, primary goal |
| Media | Asset folder, brand files, cleared photos, audio previews, video links and posters, social preview image |
| Shows and press | Confirmed dates, venue time zones, ticket links, past shows, downloadable bio, photos and technical rider |
| Contact | Spotify, SoundCloud, Instagram, YouTube, booking currency and Formspree endpoint |

Label demo material as **Placeholder**. Use honest empty states for missing lists and omit unavailable links. Never fabricate gigs, quotes, statistics or artist claims. Keep all editable copy, metadata, links, listings and asset paths in `src/content.js`.

## Creative direction

Use only the idea of a live show unfolding on scroll from the [reference](https://animatedwebs.com/demos/fogwire-summit-san-francisco/index.html). Create all layout, copy, code and visuals independently.

A thin violet line of light under the opening doors widens through the story, becomes the music waveform and fades to a quiet glow behind the booking card. Keep the artist name and actions legible throughout. Scrolling advances the story without starting sound.

Use full-bleed scenes, large left-aligned Anton headlines and Manrope body text. Start with `#090812` backgrounds, `#F5F3FA` primary text, `#B8B4C9` secondary text, `#6C3BFF` light and `#FF2E88` accents. Adopt supplied artist branding if available and verify contrast.

## Motion plan

**Proposed approach** — Give the opening a continuous, reversible sequence. Once the player comes into view, let visitors browse at their own pace. Keep **Book** available even during a transition.

| Moment | What the visitor sees | How it works |
| --- | --- | --- |
| Doors open | The artist name sits beside a narrow band of violet light. The first scroll opens the light across a stage. | Show the title, Book and a lightweight poster on first paint. Animate a mask over the image. Skip goes straight to readable content. |
| The room fills | A close-up of the controls gives way to a wide view from the booth. Each bio line enters, holds long enough to read and leaves before the next. | Hold one scene in view and map scroll distance to a GSAP timeline. Scrolling back reverses the sequence. Use approved stills or short sequences from cleared footage. |
| First track | The light narrows into the player baseline as the real track waveform appears. | End the pinned scene and return to normal page flow. The visitor can scroll past in silence. Play adds gentle bass-driven light pulses when the hero is visible. |
| Live sets through gallery | Posters, tour dates and photos enter in small groups. Controls stay still while the visitor interacts. | Use short reveals on entry. Avoid pinning lists or capturing scroll inside the gallery. Load video only on activation. |
| Last track | Lighting settles around the press kit and booking card. The line fades out at the footer. | Keep form fields stationary. Update only the card details that change. Never let decorative motion delay a download or booking. |

**Media decision** — The opening needs an artist portrait or stage image, a detail shot and a crowd or booth view. Prepare crops for phone and desktop. Without cleared footage, use original procedural lighting and labeled placeholder stills. A filmed performance requires suitable source material. Exclude the reference capture and its media from production assets.

**First animation check** — At the start of the animation stage, test the opening through the waveform handoff at 360 and 1280 px. Scroll quickly in both directions, skip, jump directly to Book and return. Check for blank frames, overlapping lines and focus loss. If the viewport cannot fit a scene, motion is reduced or a sequence fails to load, show the bio as normal stacked content with no empty scroll distance.

### Technology recommendation

Keep **Vite + HTML, CSS and modular JavaScript** for this single page. Use the following tools for distinct jobs.

- [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) holds the story in view and ties the animation timeline to scroll position. Run [Lenis](https://github.com/darkroomengineering/lenis#gsap-scrolltrigger) on the GSAP ticker when smoothing is enabled. Keep native scrolling for reduced motion.
- [Three.js](https://threejs.org/docs/pages/WebGLRenderer.html) renders the optional hero lighting and haze. Load it after the poster, limit resolution on phones and stop rendering offscreen. A static image remains beneath it.
- [wavesurfer.js](https://wavesurfer.xyz/docs/) and the deck share one audio player. [Web Audio](https://developer.mozilla.org/en-US/docs/Web/API/AnalyserNode) measures bass after Play. Crowd energy sets the base lighting level. Scroll position, track time and volume remain independent.
- [React](https://react.dev/learn/sharing-state-between-components) could organize shared controls if the interface grows. [Vite supports either approach](https://vite.dev/guide/). [Next.js](https://nextjs.org/docs/app/getting-started/server-and-client-components) becomes useful for separate release pages or server data. Browser animation still runs on the visitor’s device. Neither framework is required by the proposed effects.

## Page sequence

| Section | Visitor experience and acceptance criteria |
| --- | --- |
| 1. Intro and hero | Show the name and **Book** immediately. A silent entrance has a visible, keyboard-accessible Skip action. Book jumps directly to the form. |
| 2. Story | Each full-screen scene carries one approved bio line. Allow text to wrap and scenes to grow on small screens. |
| 3. Music | Select a track, play, pause and seek with a waveform or keyboard control. Show the current track and elapsed time. |
| 4. Live sets | Show posters first. Load a video only on activation and pause any playing track to prevent overlapping audio. |
| 5. Tour | Filter upcoming dates by city, clear the filter and explore past shows. Use venue-local dates and show a clear empty result. |
| 6. Gallery | Browse responsive, lazy-loaded photos with meaningful alternative text. |
| 7. Press kit | Read the bio and download the supplied bio, press photos and rider. |
| 8. Booking | Name, email, event date, venue, budget and message update a local card preview as the visitor types. Validate fields and submit to Formspree only on explicit action. Preserve input on failure, allow retry and confirm success only after acceptance. |
| 9. Footer | Link to the artist’s verified social and streaming profiles. |

## Persistent controls and fallbacks

- The fixed bottom deck shares one player with Music. Include play/pause, track name, a section scrubber and **Book**. The scrubber navigates sections while the waveform seeks audio. Reserve space for mobile safe areas and focused fields.
- After the visitor presses Play, use Web Audio analysis to drive Three.js hero lighting. The **Crowd energy** slider controls haze and light intensity independently of volume.
- Keep a static hero and native scrolling available. If analysis fails, retain ordinary playback where possible. If audio fails, show a useful playback message and available streaming links. Navigation and booking must still work.
- Support keyboard-only use, visible focus, labeled controls and readable contrast. Reduced motion skips the intro, smooth scrolling and reactive animation while preserving content and controls.

## Proposed file structure

```text
prd.md
index.html                 Semantic page and metadata
src/
  content.js               Single editable content source
  main.js                  Page assembly and initialization
  styles/                  Base, responsive layout and motion
  features/                Deck, player, scenes, hero, tour and booking
public/
  media/                   Images, previews and video posters
  fonts/                   Font files and notices
  press/                   Downloadable press kit
package.json
package-lock.json
README.md
```

## Implementation plan after approval

1. **Layout** — Set up Vite, HTML, CSS and JavaScript. Build the nine responsive sections, persistent Book action and native navigation.
2. **Content** — Connect the data file, media, filters, press kit, booking preview and Formspree. Generate title, description, Open Graph and social preview tags in initial HTML.
3. **Audio** — Connect wavesurfer.js, the deck and Web Audio API. Test user-initiated playback, seeking, track changes and failures.
4. **Animation** — Add GSAP with ScrollTrigger, Lenis and the Three.js hero. Verify reduced motion and fallback behavior.
5. **Polish** — Optimize media and rendering, run acceptance checks, build and preview production output. Document editing, Formspree setup and deployment in the README.

After each stage, run the app, fix observed errors and report changes, tests and any unverified behavior.

## Release checks

- Test at **360, 768, 1280 and 1920 px** in a browser. Check touch and keyboard paths, all nine sections, one-tap booking, playback, filters, downloads, submission and retry. Verify no console errors in normal use.
- Exercise reduced motion, unavailable WebGL and failed audio. Check that the fixed deck never covers content or form controls.
- Target **60 fps** during motion and **mobile LCP under 2.5 seconds**. Prioritize the hero, defer effects and lazy-load offscreen media. Record device, network and measurement conditions.
- Verify the production build and social metadata. Report missing assets and untested devices explicitly. Verify booking delivery with a configured test endpoint before claiming it works end to end.

## Dependency review

Install compatible stable releases only after approval. Recheck resolved versions, commit the lockfile and retain required notices.

- [Vite](https://github.com/vitejs/vite/blob/main/LICENSE), [Lenis](https://github.com/darkroomengineering/lenis/blob/main/LICENSE) and [Three.js](https://github.com/mrdoob/three.js/blob/dev/LICENSE) use MIT. [wavesurfer.js](https://github.com/katspaugh/wavesurfer.js/blob/main/LICENSE) uses BSD 3-Clause.
- [GSAP and ScrollTrigger](https://gsap.com/community/standard-license/) fall under the standard no-charge license for this website.
- [Anton](https://github.com/google/fonts/blob/main/ofl/anton/OFL.txt) and [Manrope](https://github.com/google/fonts/blob/main/ofl/manrope/OFL.txt) use SIL Open Font License 1.1. [Formspree](https://formspree.io/legal/terms-of-service/) is a hosted service subject to its terms.

## Appendix — Reference review

Reviewed the [live demo](https://animatedwebs.com/demos/fogwire-summit-san-francisco/index.html) in desktop Edge alongside the supplied full-page screenshot. These observations describe the reference only. The portfolio keeps its own layout, media, copy and interactions.

| Demo chapters | Observed behavior |
| --- | --- |
| 1–2 · Opening and stage film | Footage shows through the title as the letters expand beyond the viewport. The view stays in place while five shots, captions and lighting change. The large dark bands in the screenshot contain active scenes during live scrolling. |
| 3–4 · Speakers and schedule | Filtering dims unrelated cards in place. Selecting another day changes the session grid and the day indicator in the fixed header. |
| 5–6 · Venues and passes | Moving the fog slider from 40% to 87% changed the haze and travel estimate. The fixed action jumped to the pass form. Selecting a different pass updated the total immediately. |
| 7–9 · Exhibitors, party and closing | Vertical sponsor panels lead into a neon title that appears over changing footage. The opening wordmark returns in outline at the end. The chapter links and motion toggle stay available. |

[AnimatedWebs’ product listing](https://animatedwebs.com/templates/fogwire-summit-san-francisco) identifies HTML, CSS and JavaScript. It describes 312 frames of footage sampled at 12 fps across 6.4 viewport heights and a page weight of 16.1 MB excluding the hero video. The footage sampling rate is separate from the browser’s rendering rate. For the portfolio, prioritize the first image and load later scenes progressively.

The publisher does not specify the complete dependency list. The demo review covered desktop behavior. Mobile behavior, measured frame rate, network weight and form delivery were not independently tested.
