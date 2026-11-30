// The Atlas of Nowhere: notes left for the next person lost at the same address.
// Shared through Firestore REST when configured; otherwise saved on this device only.
const BAD = /f+u+c+k|sh[i1]t|n[i1]gg|f[a@]gg|rape|nazi|kill|suicid/i;
export const clean = s => s.replace(/[\u0000-\u001f<>]/g, '').trim();
export const rude = s => BAD.test(s);

export function createAtlas(cfg, id, shown) {
  const fb = cfg.firebase, live = !!(fb.project && fb.key);
  const doc = `projects/${fb.project}/databases/(default)/documents`;
  const base = live ? `https://firestore.googleapis.com/v1/${doc}` : '';

  async function call(method, url, body) {
    const sep = url.includes('?') ? '&' : '?';
    const r = await fetch(base + url + sep + 'key=' + encodeURIComponent(fb.key), {
      method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined
    });
    if (!r.ok) throw new Error('atlas ' + r.status);
    return r.json();
  }
  const lget = () => { try { return JSON.parse(localStorage.getItem('a_' + id)) || { notes: [] }; } catch (e) { return { notes: [] }; } };
  const lset = o => { try { localStorage.setItem('a_' + id, JSON.stringify(o)); } catch (e) { /* storage blocked */ } };
  const str = s => ({ stringValue: s });

  return {
    live,
    async load() {
      if (!live) { const o = lget(); return { name: o.name || null, notes: o.notes.slice(0, 6) }; }
      // batchGet answers 200 even when the document is absent, so no console errors on new addresses.
      const a = await call('POST', ':batchGet', { documents: [`${doc}/atlas/${id}`] });
      const f = a[0] && a[0].found;
      const j = await call('GET', `/atlas/${id}/notes?pageSize=6`);
      return { name: f ? f.fields.name.stringValue : null, notes: (j.documents || []).map(d => d.fields.text.stringValue) };
    },
    async save(name, text) {
      if (!live) { const o = lget(); if (name) o.name = name; o.notes.unshift(text); lset(o); return; }
      if (name) await call('POST', `/atlas?documentId=${id}`, { fields: { path: str(shown), name: str(name) } });
      await call('POST', `/atlas/${id}/notes`, { fields: { text: str(text) } });
    }
  };
}
