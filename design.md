# One Night, One Set

**Visual design for review · Single-page DJ portfolio · Read alongside [the PRD](prd.md)**

## The idea

Follow one violet line through a night. At the entrance it is the light escaping a warehouse door. Inside it sweeps across the mixer, settles into the waveform and runs along the edge of the stage. At the end it becomes a crease in a backstage pass and disappears into daylight.

The visitor controls the pace. A fan can play a track without leaving the story. A promoter can jump straight to booking before the first transition finishes. Only the opening and bio hold the viewport. The practical sections stay easy to scan.

### Visual walkthrough

| Board | Chapters | Lighting |
| --- | --- | --- |
| [Opening](design/01-opening.png) | Hero · Story · Music | Cold violet, deep shadow, first pink reflections |
| [Peak](design/02-peak.png) | Live sets · Tour · Gallery | Saturated stage light punctuated by a quiet black timetable |
| [Closing](design/03-closing.png) | Press kit · Booking · Footer | Monochrome portrait, paper white, violet fading to smoke |
| [Phone studies](design/04-mobile.png) | Hero · Music · Booking | Compact controls and ticket preview |

For consistency across boards, use the three slashes alone, a small two-digit chapter index above each section heading and nine rail stops on every screen. The phone study abbreviates the rail. Use the actual section numbers 01, 03 and 08 for these views. Remove ticket links from archive rows shown on the peak board. All artist photography should feature the same artist once supplied.

These are static art-direction studies. Use this guide for exact labels, controls, dimensions and behavior where generated details vary. All portraits, tracks, venues, dates and artist details in the studies are illustrative placeholders. Never publish the studies as artist assets. The [reference](https://animatedwebs.com/demos/fogwire-summit-san-francisco/index.html) informs the unfolding live-show story only.

## Visual system

### Color and materials

| Swatch | Role | Application |
| --- | --- | --- |
| #090812 | Ink | Main background, dark button text, deep photographic shadows |
| #121020 | Raised surface | Deck, open menus and player fallback |
| #F5F3FA | Chalk | Display type, primary copy, waveform ahead of the playhead, paper pass |
| #B8B4C9 | Lavender gray | Captions, field labels, secondary links and durations |
| #6C3BFF | Ultraviolet | Door, atmospheric beams, record artwork and active chapter glow |
| #FF2E88 | Hot pink | Book, active playhead, selected details and Send request |
| #FF6FAE | Lit pink | Primary button hover with ink text |
| #817B99 | Outline | Field boundaries and visible slider tracks |
| #83E6C4 / #FF9C9C | Confirmation / error | Pair with a check or warning icon and a written message |

Keep roughly three quarters of a typical frame dark. Use a left-to-right ink overlay from 88% to 10% over photography, adjusted per crop. Preserve skin texture, silver hardware and true blacks. Use thin lines, square edges and a 4 px maximum radius on controls. Reserve circles for playback, slider handles and the pass eyelet. No glow behind body copy. Use a 2 px white focus outline with a 3 px ink gap. Check text contrast at every point in the animation, including the brightest lighting state.

### Type and spacing

| Role | Family and treatment | 360 px | 768 px | 1280 px | 1920 px |
| --- | --- | --- | --- | --- | --- |
| Name | Anton, uppercase, −0.02 em | 68 | 116 | 168 | 224 |
| Section | Anton, uppercase, −0.01 em | 48 | 72 | 96 | 128 |
| Bio line | Anton, sentence case | 36 | 56 | 72 | 88 |
| Body / field | Manrope 500, 1.5 line height | 16 | 17 | 18 | 20 |
| Labels | Manrope 700, +0.08 em | 12 | 12 | 13 | 14 |
| Actions | Manrope 700 | 15 | 16 | 16 | 18 |

Sizes are in CSS pixels and interpolate between widths. Display leading is 1.02, with extra clearance for accents. Fit the real name first, breaking on words before reducing size. Keep prose within 56 characters per line. Use tabular numerals for dates and playback timing. Use 4, 8, 12, 16, 24, 32, 48, 64, 96 and 144 px spacing.

| Viewport | Columns | Outer margin | Gutter | Section padding per end | Deck height before safe area |
| --- | --- | --- | --- | --- | --- |
| 360 | 4 | 20 | 12 | 64 | 88 |
| 768 | 8 | 40 | 20 | 80 | 76 |
| 1280 | 12 | 80 | 24 | 104 | 72 |
| 1920 | 12 | 144 | 32 | 144 | 80 |

Images bleed to the viewport edges. Cap the content width at 1632 px. Hero and story use the visible screen height minus the deck, growing when text needs more space. From 768 px, use two columns where both sides fit comfortably. At narrow landscape heights, remove scene pinning and stack the text and imagery.

### Persistent deck

On desktop, align play and current track left, the nine-stop chapter rail in the center, then Crowd energy and Book on the right. Highlight the current stop with a wider white tick and its chapter name. Hover or keyboard focus reveals the destination. Drag previews a section and release navigates. Selecting a stop jumps directly. Do not replay intermediate scenes.

On a 360 px phone, use the 320 px content width for a 44 px play target, flexible track name, 44 px energy button and 80 px Book button. The second row contains the chapter rail and current section number. Open energy in a small sheet above the deck with an accessible range, percentage and Close. Offer a section list as an alternative to dragging. Reserve bottom safe area and scroll padding. With the keyboard open, collapse to a slim row and keep the focused field visible.

Audio play/pause affects only the track. A separate **Motion** control at the top of the page and in deck options disables decorative movement. The deck never obscures the final social link or Send action.

## Nine chapters

### 01 · Doors open

Start in silence with the artist name already visible. On desktop allocate columns 1–7 to the name, role and Book, with a lit doorway centered in columns 9–11. Place a small provisional three-slash mark at the top left, Skip intro and Motion at the right. On a phone place the doorway above and behind the lower-left title. Keep the figure outside the letters.

Over 900 ms the light widens from a hairline to a narrow opening. A reflection extends toward the viewer. Scroll takes control immediately. Skip shows the finished hero and releases the page without starting audio. The first frame must stand alone as the social preview crop, with a separate 1200 × 630 export.

### 02 · Inside the booth

Use three approved one-line bio beats. Pair the artist’s beginnings with a hand on equipment, sound with a close portrait and live approach with a view from the booth. The listener moves from detail to wide angle. Vary crop and distance while keeping the text baseline steady in the lower left. A brief wash of reflected light connects shots.

On desktop, stretch the sequence over about three viewport heights of scroll. Within each beat, use 15% to enter, 65% to read, 20% to exit. Move text only 24 px. Reverse cleanly on upward scroll. On phones use stacked screen-height photographs with short reveals and no long pinned sequence. Where the bio is missing show a labeled placeholder, never invented achievements.

### 03 · First track

In columns 1–4 place Music and square sleeve art. In 6–12 place the selected track, waveform, elapsed time, duration and track list. The light line straightens over the final 20% of the story and meets the waveform baseline. Only show a real waveform once track data is available. Use pink for elapsed audio, ivory for remaining samples and a high-contrast playhead.

On phones use a compact artwork thumbnail beside the title, then a full-width 80 px waveform and at least 56 px per track row. Selecting a track updates both players. Make play intentional. Waveform seeking changes track time only. Show text alternatives for loading, retry and unavailable previews. With no tracks, keep the deck navigation and disable playback with a visible reason.

### 04 · Live sets

A wide crowd image fills the chapter. Place the title above the crowd line, with a large play target over a clear part of the frame, then set details and previous/next buttons. The poster holds steady while the title enters. Only activation loads the selected video and pauses portfolio audio. Keep controls and captions accessible. Never automatically restart music afterward.

On mobile put the title above a 16:9 poster and details underneath. Preserve the poster and an available external link if the embed fails. Hide navigation for a single video.

### 05 · On the road

After the visual peak, cut to clean ink. Align Tour with an All cities selector. Each upcoming row uses two columns for date, three for city, five for venue and two for Tickets. A fine violet line travels once across the heading. Rows remain still while filtering. Replace unmatched results with a clear message and Reset. Past shows expand beneath the upcoming list with no purchase links.

On phones, stack city and venue between date and a compact ticket action. Keep the filter above the list. No actual event data means no example event rows in the public site.

### 06 · In the crowd

Compose a photographic sequence with a wide monochrome crowd, a vertical violet booth portrait, a close detail and one saturated long exposure. Alternate 7/5 and 4/8 column pairs, with up to 48 px vertical offset. Reveal photographs through a short crop change. Keep faces uncropped. On phones, alternate one wide photo with two details.

Opening a photo displays it uncropped over ink with position, caption, previous, next and Close. Escape closes and restores focus. Swipe is optional. Reserve image dimensions while loading and provide a caption if an image fails.

### 07 · Press kit

Use a high-contrast monochrome portrait on the right and a short approved bio plus three ruled download rows on the left. A single violet reflection crosses the portrait on entry. Display document format and actual file size. Offer biography, press photos and technical rider individually. Missing files get a quiet availability note. On mobile show the title, portrait, bio and downloads in that order.

### 08 · Booking

Place the form in columns 1–6 and a slightly rotated paper backstage pass in 8–12. Pair Name with Email, Event date with Venue, then use full-width Budget with currency and Message. Use persistent labels, 48 px minimum input height and a 120 px message area. Use a pink Send request button. Confirm required fields and currency with the artist.

The pass has a violet strap, chrome eyelet, ink typography and a perforated edge. Its heading reads **Request preview**. Venue and date lead, followed by contact details, budget and a short message excerpt. Preserve the full input. Update text locally with a 120 ms fade and no layout jump. Never imply the show is confirmed. Errors appear beside fields. Keep entered data on failure and show success only after Formspree accepts it.

On mobile use one field per row and a compact live preview before Send, expandable for the full card. Keep the form free of pinned scrolling. No external transmission while typing.

### 09 · House lights

Return to the doorway, now open and empty. The final beam recedes over 600 ms. Set the name in solid ivory, with Spotify, SoundCloud, Instagram and YouTube below, followed by Back to top. Wrap links into two columns on phones. Omit unconfirmed profiles. The deck remains usable and audio continues only if the visitor chose playback.

## Motion and 3D direction

### Stage model

Build a small procedural stage for the opening. Place a luminous rectangular opening between two matte black sliding panels, a rough reflective floor beneath it and two translucent haze layers at different depths. Frame the opening at 74% of desktop width and 50% on mobile. A real artist photo or silhouette sits in front. Keep all text and controls in a separate accessible layer. No animated human model is needed.

Use a fixed eye-level camera with a 40° vertical field of view. During the opening, move it forward at most 6% of the distance to the door. A violet backlight defines the silhouette. A soft pink rim appears only near peak energy. Simulate floor reflection with a tapered light texture. Keep grain stationary. The press pass is a layered paper graphic with live text, a soft shadow and a single 3° settling rotation around the eyelet.

### Interaction timing

| Trigger | Response | Timing |
| --- | --- | --- |
| Hover or focus | Arrow travels 4 px, link gains underline | 160 ms ease out |
| Press | Button fills lighter pink, returns on release | 100 ms |
| Section enters | Heading lifts 16 px and fades in, rows follow | 420 ms ease out, 50 ms stagger capped at four rows |
| Filter or slide change | Crossfade results, preserve focus and scroll position | 180 ms |
| Photo opens | Dim background and enlarge photo slightly | 240 ms |
| Scroll through story | Advance image and text together, hold if stopped | Linear progress with at most 200 ms smoothing |
| Book from anywhere | Jump to form heading, set focus, bypass story | Immediate |

Crowd energy starts at 35%. At zero, leave a thin steady violet edge. At 50%, add drifting haze and a floor reflection. At 100%, widen the beam and add a pink rim. Interpolate over 200 ms. The percentage remains visible while adjusting, even with motion disabled. Volume never changes.

After Play, sample low frequencies around 45–140 Hz. Smooth the response over roughly 80 ms on attack and 300 ms on release. Limit the extra brightness to 15% above the chosen level. Keep pulses local to the beam, avoid full-frame flashing and fade to baseline on pause. Stop rendering outside the hero or when the tab is hidden.

### Fallbacks and handoff

- **Reduced motion** — Show the finished hero and stacked bio, disable pinning, smoothing, reactive pulses and parallax. Keep static lighting adjustment and manual audio controls.
- **Limited graphics** — Use a responsive poster with a simple tinted overlay. Start at a pixel ratio of 1 on phones and cap at 1.5 elsewhere. Drop haze layers before sacrificing input responsiveness.
- **Audio unavailable** — Keep navigation, browsing and booking working. If only analysis fails, keep ordinary playback and static light. If the waveform fails, expose native controls.
- **Media request** — Collect a landscape and portrait hero crop, three story shots, square cover artwork, cleared previews, video posters, four or more gallery photos, approved portrait, press files and verified links. Without cleared footage use light and stills for the story. Keep editable paths and copy in the single content file specified in the PRD.
- **Review after implementation** — Check 360, 768, 1280 and 1920 px, long names, touch, keyboard, reduced motion, audio failure and no WebGL. Measure mobile LCP against 2.5 seconds and motion against 60 fps. These remain design targets.
