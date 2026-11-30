# 🏚️ The Wrecked Manor: 404 Reimagined

> An interactive haunted manor where every broken link is an explorable space.

🔗 **[Live Demo](https://404-this-is-where-you-find-error.vercel.app/ghost)** · 🎮 Try
[/ghost](https://404-this-is-where-you-find-error.vercel.app/ghost) and
[/a/b/c](https://404-this-is-where-you-find-error.vercel.app/a/b/c)

## 🎮 Quick Start (60 seconds)
1. Open a broken link such as [/ghost](https://404-this-is-where-you-find-error.vercel.app/ghost).
2. Wipe the frosted glass with the pointer, a swipe, or the arrow keys.
3. Press **Push Open the Front Door**, then use the in-scene buttons to visit the
   hallway, attic, and cellar.
4. Find a clue to recover a real route, then use the **Recovered Routes** bar.
5. Type `404` anywhere, or triple-click the **FREQ 40.4** stamp, for a secret.
6. Visit the same broken URL three times and watch the manor react.
7. Press `M` for sound (starts muted), `Escape` to close a dialog.

## ✨ Key Features
- **Dynamic 404 Content**: Route-aware messages ("Nobody answers at `/ghost`")
- **Spatial House**: Frosted-glass wipe outside, then clickable rooms inside
- **3-Visit Escalation**: Quiet manor → lit window → a presence at the glass
- **Spatial Audio**: Procedural Web Audio soundscape, silent until you opt in
- **Room-Reactive Drone**: The low drone retunes per room (foyer 42 Hz, attic 68 Hz,
  cellar 30 Hz) so moving through the house feels physical
- **Tactile Feedback**: Filtered noise taps on every button and hotspot
- **Cinematic Polish**: Animated film grain, dual-sine breathing, and a flashlight vignette
- **Adaptive Haunting**: A faint figure drifts toward the cursor when ignored and retreats when watched
- **Glitch + Heartbeat**: Distortion and a low heartbeat fire when the figure gets close
- **Reduce Scares**: One visible switch disables the ghost, glitches, and heartbeat
- **Receiver Mini-Game**: Tune the attic dial to 40.4 MHz; the static falls away and the About route unlocks
- **The Atlas of Nowhere**: XSS-sanitized guestbook stored on this device
- **Recovered Routes**: Clues unlock real working links back into the site
- **Zero Framework**: Pure vanilla JS/CSS/canvas for maximum performance

## 🛠️ Tech Stack
Vanilla JavaScript · HTML5 Canvas · CSS backdrop-filter · Web Audio API ·
dependency-free Node.js static server · Vercel routes · Netlify static hosting

## 🚀 Run Locally
```bash
npm start          # serves ./public on http://localhost:3000 (or $PORT)
```
Open <http://localhost:3000/> for the home page, or any missing path such as
<http://localhost:3000/ghost> for the manor. The Node server returns a real `404`
status with the custom page for unknown paths.

## 📦 Project Layout
```
public/
  index.html        home page (200)
  404.html          the haunted 404 experience (served with status 404)
  about/index.html  about page
  images/*.webp     manor, hallway, attic and vault art
  fonts/cinzel.woff2 self-hosted display font
server.js           dependency-free static server for Railway/Node
netlify.toml        publishes public/ and uses public/404.html
vercel.json         filesystem first, then /404.html with status 404
```

## 🌐 True HTTP 404 on Deploy
- **Vercel**: `vercel.json` serves real files first, then sends every other path to
  `/404.html` with a real `404` status. `curl -I /ghost` and `/a/b/c` both report 404.
- **Netlify**: publishes `public/`, so Netlify answers unknown paths with
  `public/404.html` and a 404 status. No catch-all redirect is used.
- **Node/Railway**: `server.js` returns `404.html` with status `404` for any path that
  is not a real file.

## 📖 Project Story
**World:** Haunted — *The Last Transmission*.

The lost destination is the address itself. Every URL that does not exist is treated
as a room in a wrecked manor: the visitor wakes outside a rain-soaked Victorian house,
wipes the condensation from the glass, and steps in. The hallway mirror, the attic
radio tuned to **40.4 MHz**, and the flooded archive each hold a fragment of a signal
that points back to a real page. The broken link is not a dead end; it is the reason
the house exists. The only way out is to listen, explore, and find the way home.

**How it was built:** one self-contained `404.html` drives the canvas scene, frost
wiping, room transitions, and the Web Audio engine; a tiny Node server and the
Vercel/Netlify configs make the same page return a true 404 on every host. The art is
generated stills layered under procedural fog, rain, lightning, and a flashlight
vignette, so the experience still works if an image fails to load.

## 🤖 AI Transparency
- **Planning & architecture:** human (project owner).
- **Code generation:** Claude and Gemini, used for the canvas/Web Audio implementation
  and copy; GitHub Codespaces used as the cloud editor.
- **Image assets:** Nano Banana (Google) generated the four room backgrounds
  (`manor-exterior`, `hallway`, `attic`, `cellar`).
- **Shipping pass:** OpenHands agent fixed deployment routing (serving from `public/`),
  corrected mismatched asset names, added the about page, self-hosted the font, and
  wrote this README.
- **No trackers, no analytics, no third-party runtime scripts.**

## 📜 Credits & Licenses
- **Cinzel** typeface by Natanael Gama, licensed under the SIL Open Font License 1.1,
  self-hosted at `public/fonts/cinzel.woff2` (no Google Fonts request at runtime).
- **Canvas 2D**, **Web Audio API**, **CSS backdrop-filter**: browser platform APIs.
- No JavaScript frameworks, UI kits, icon packs, or other third-party libraries.
