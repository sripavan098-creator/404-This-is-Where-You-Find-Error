# 🏚️ The Wrecked Manor: 404 Reimagined

> An interactive haunted manor where every broken link is an explorable space.

🔗 **[Live Demo](https://404-this-is-where-you-find-error.vercel.app/)** | 🎮 Try: [/ghost](https://404-this-is-where-you-find-error.vercel.app/ghost), [/a/b/c](https://404-this-is-where-you-find-error.vercel.app/a/b/c)

## ✨ Key Features
- **Dynamic 404 Content**: Route-aware error messages ("Nobody answers at `/ghost`")
- **Interactive UI**: Frosted glass wipe mechanic + door navigation
- **Spatial Audio**: Ambient manor soundscape via Web Audio API
- **Zero Framework**: Pure vanilla JS/CSS for maximum performance
- **Edge Rewrites**: Vercel-powered catch-all routing without server functions

## 🛠️ Tech Stack
Vanilla JavaScript · CSS Backdrop Filters · Web Audio API · Vercel Rewrites · Semantic HTML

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
server.js           dependency-free static server for Railway/Node
netlify.toml        publishes public/ and uses public/404.html
vercel.json         filesystem first, then /404.html with status 404
```

## 🌐 True HTTP 404 on Deploy
- **Vercel**: `vercel.json` serves real files first, then rewrites every other path to
  `/404.html` with `status: 404`.
- **Netlify**: publishes `public/`, so Netlify answers unknown paths with
  `public/404.html` and a 404 status. No catch-all redirect is used.
- **Node/Railway**: `server.js` returns `404.html` with status `404` for any path that
  is not a real file.

## 📖 Project Story
The story behind it simple just wake up in a haunted house when you have the wrong url

## 🤖 AI Transparency
- **Planning & Architecture**: Own
- **Code Generation**: Github Code spaces,Claude,Gemini
- **Image Assets**: Nano Banana
