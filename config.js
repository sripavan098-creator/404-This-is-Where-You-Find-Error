// Edit this file. Everything is optional except `routes`.
export const CFG = {
  // Real pages on your site. Add only pages that exist, or suggestions will 404.
  routes: [
    { n: 'Home', p: '/' },
    { n: 'About the manor', p: '/about/' }
  ],
  // Read real pages from /sitemap.xml too (keep the file, or the browser logs a failed request).
  sitemap: true,
  // Shared Atlas of Nowhere (Firestore REST). Leave empty to save notes on this device only.
  firebase: { project: '', key: '' },
  // Optional photoreal art you generate during the sprint. Absolute paths, e.g. '/assets/img/hall.webp'.
  // Empty = the scene is drawn in code. ghost = pale figure on black, blended in at the window.
  images: { window: '', hall: '', attic: '', vault: '', ghost: '' }
};

// Room mapping for dynamic backgrounds
const ROOMS = {
  '/': 'manor-exterior',
  '/ghost': 'hallway',
  '/attic': 'attic',
  '/cellar': 'cellar',
  '/weather/moon': 'attic',
  '_default': 'hallway'
};

function getRoomImage(path) {
  const key = Object.keys(ROOMS).find(k => path !== '/' && path.startsWith(k)) || '_default';
  return './images/' + ROOMS[key] + '.webp';
}
