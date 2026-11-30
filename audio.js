// Procedural Web Audio. Silent until the visitor turns it on (button or the M key).
export function createAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  let ac, master, rainG, droneG, staticG, toneG, noiseBuf;
  let on = false, scene = 'window', stage = 1, tuneS = 0, timer = 0;
  const now = () => ac.currentTime;

  function noise() { const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true; s.start(); return s; }
  function filt(type, f, q) { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q) b.Q.value = q; return b; }

  function init() {
    ac = new AC();
    master = ac.createGain(); master.gain.value = 0;
    const comp = ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    rainG = ac.createGain(); noise().connect(filt('highpass', 1400)).connect(filt('lowpass', 7000)).connect(rainG).connect(master);
    staticG = ac.createGain(); noise().connect(filt('bandpass', 2200, .7)).connect(staticG).connect(master);
    droneG = ac.createGain();
    const o1 = ac.createOscillator(), o2 = ac.createOscillator();
    o1.frequency.value = 46; o2.type = 'sawtooth'; o2.frequency.value = 48.6;
    o1.connect(droneG); o2.connect(filt('lowpass', 120)).connect(droneG); droneG.connect(master); o1.start(); o2.start();
    toneG = ac.createGain(); const o3 = ac.createOscillator(); o3.frequency.value = 404; o3.connect(toneG); toneG.connect(master); o3.start();
    [rainG, staticG, droneG, toneG].forEach(g => (g.gain.value = 0));
    apply();
  }
  function set(g, v) { g.gain.setTargetAtTime(v, now(), .4); }
  function apply() {
    if (!ac) return;
    set(rainG, scene === 'window' ? .11 : scene === 'hall' ? .025 : 0);
    set(droneG, .1 + stage * .03);
    set(staticG, scene === 'attic' ? .13 * (1 - tuneS) : 0);
    set(toneG, scene === 'attic' ? .05 * tuneS * tuneS : 0);
  }
  function creak() {
    if (!on) return;
    const d = .6 + Math.random() * .9, n = now(), up = Math.random() > .5;
    const s = ac.createBufferSource(), f = filt('bandpass', up ? 240 : 760, 20), g = ac.createGain();
    s.buffer = noiseBuf; s.loop = true;
    f.frequency.setValueAtTime(up ? 240 : 760, n); f.frequency.linearRampToValueAtTime(up ? 780 : 230, n + d);
    g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(.07, n + d * .4); g.gain.linearRampToValueAtTime(0, n + d);
    s.connect(f); f.connect(g); g.connect(master); s.start(n); s.stop(n + d + .05);
    timer = setTimeout(creak, 2500 + Math.random() * 5000);
  }
  return {
    get on() { return on; },
    toggle() {
      if (!AC) return false;
      on = !on;
      if (on) { if (!ac) init(); ac.resume(); master.gain.setTargetAtTime(.8, now(), .1); clearTimeout(timer); timer = setTimeout(creak, 1500); }
      else if (ac) { master.gain.setTargetAtTime(0, now(), .1); clearTimeout(timer); }
      return on;
    },
    scene(s, st) { scene = s; stage = st; apply(); },
    tune(v) { tuneS = v; apply(); }
  };
}
