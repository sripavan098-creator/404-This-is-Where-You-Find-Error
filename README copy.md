# 404 · The Wrecked Manor (FREQ 40.4)

A haunted-house 404 page for the **haX.baby 404 Hackathon** (Haunted world: "The Last Transmission").
Every address that does not exist is a manor. Wipe the frost off the window, walk through the rooms with a flashlight, tune the attic radio to 40.4, and recover the real routes home.

## What it does
- **Outside the glass**: a rainy estate window with a pre-cleared keyhole smudge. Wipe the frost with a pointer, finger or arrow keys, or press "Clear the glass".
- **Inside**: four connected rooms, each a full-screen scene with a volumetric flashlight and 2.5D parallax: window, mirror hall (first floor), attic broadcast room (third floor), flooded archive vault (basement). Doors, stairs, the mirror, the radio and the filing box are real buttons.
- **Return visitor**: each address counts your visits (per browser). Visit 1 is quiet, visit 2 lights an upstairs lamp, visit 3 puts a figure at the window and in the mirror.
- **Recovered routes**: three clues (mirror, radio, filing box) unlock real routes from `/sitemap.xml` or `config.js`, closest to the broken URL first (Levenshtein distance). "It knows the way back" suggests the nearest page at once.
- **The Atlas of Nowhere**: name the address and leave a note for the next person who gets lost. Local by default; shared via Firestore if configured.
- **Secret**: triple-click the `FREQ 40.4` stamp, or type `404`.
- **Sound** is procedural Web Audio (drone, rain, creaks, radio static). It is off until the visitor turns it on (button or `M`).

## Rules and safety
No blood, gore, jumpscares or loud screams. No trackers, cookies or accounts. Notes are plain text with a basic word filter and a 30-second cooldown.
Accessibility: keyboard throughout (Tab to doors and objects, arrows to move the light, `M` mutes, Esc closes dialogs), live-region announcements, 44px touch targets, works at 360px, and `prefers-reduced-motion` stops rain, drift and animation while keeping all content and links.
Zero-trap: the explanation, the broken path, Home, Go back and the nearest real page are visible from the first frame, with or without JavaScript or interaction.

## Stack
Static HTML, CSS and ES modules (no build step), Canvas 2D, Web Audio, optional Firestore REST. A small dependency-free Node server (`server.js`) is included for Railway.

```
public/
  404.html            the experience (served for every missing path)
  index.html, about/  real pages, so Home and suggestions work
  sitemap.xml         real routes (replace YOUR-DOMAIN)
  assets/manor.css
  assets/js/          main.js, audio.js, atlas.js, config.js
  assets/img/         optional photoreal art
server.js, netlify.toml, vercel.json
```

## Run locally
```
npm start        # http://localhost:3000
```
Plain `python -m http.server` will NOT show the custom 404; use `npm start`.

## True HTTP 404 (verify after every deploy)
```
curl -I https://YOUR-SITE/ghost
curl -I https://YOUR-SITE/a/b/c
curl -I https://YOUR-SITE/weather/moon
```
Each must print `404`. In DevTools, Network, filter "Doc", reload two invented URLs: status must be 404.
- **Netlify**: import the repo; `netlify.toml` publishes `public/`. Netlify serves `404.html` with status 404. Never add a catch-all redirect.
- **Vercel**: import the repo, Framework "Other", no build command; `vercel.json` sets output to `public/`. Vercel serves `404.html` with status 404.
- **Railway**: deploy from GitHub; start command `npm start`. `server.js` returns `404.html` with a real 404 for any non-file path (including nested).
- **GitHub Pages**: publish the contents of `public/` at a custom domain's root. Project sites under `/repo/` break the absolute `/assets/` paths.

## Setup
1. Edit `public/assets/js/config.js` (routes) and replace `YOUR-DOMAIN.example` in `public/sitemap.xml` (only the path is used).
2. Optional photoreal art: generate images during the sprint, save as WebP under `public/assets/img/`, 1920x1080 and under 250 KB, and set `images` in `config.js` (absolute paths). Prompts: window ("rain-streaked Victorian window at night, dim hall inside, frost on glass"), hall ("long hallway, tall mirror, dust sheets, staircase, cellar door"), attic ("attic room, old radio with glowing dial, reel recorder, desk lamp"), vault ("flooded basement archive, shelves of boxes, lantern reflecting in black water"), ghost ("pale translucent figure facing forward on pure black"). Add "no people, no text, no blood or gore". Without images the rooms are drawn in code.
3. Shared atlas: create a Firestore database, put the project id and web API key in `config.js`, and use these rules:
```
rules_version = '2';
service cloud.firestore { match /databases/{db}/documents {
  match /atlas/{id} {
    allow read: if true;
    allow create: if request.resource.data.keys().hasOnly(['path','name'])
      && request.resource.data.name is string && request.resource.data.name.size() <= 28
      && request.resource.data.path is string && request.resource.data.path.size() <= 120;
    allow update, delete: if false;
    match /notes/{n} {
      allow read: if true;
      allow create: if request.resource.data.keys().hasOnly(['text'])
        && request.resource.data.text is string && request.resource.data.text.size() <= 120;
      allow update, delete: if false;
    }
  }
}}
```
Restrict the API key to your domain in Google Cloud.

## Project story
A missing page is not nothing: it is a house nobody answers at. The manor remembers each address, hides the way home in objects you have to find, and never traps you: Home, Go back and the nearest real page are always on screen.

## AI and asset disclosure
Claude (Anthropic) helped plan and write the code during the hackathon window. Image tool (if used): _fill in_. No other third-party assets; sound is synthesized in the browser.
