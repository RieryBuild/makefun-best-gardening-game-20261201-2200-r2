// audio.js: tiny WebAudio blips, no files. Each game event maps to a
// short tone; the map lives here so main.js stays a boot + loop. Audio
// starts only after the first user gesture (browser rule).
const NOTES = {
  plant: [523, 0.07],
  water: [392, 0.09],
  harvest: [659, 0.08],
  coin: [880, 0.06],
  bee: [1046, 0.05],
  error: [196, 0.12],
  sleep: [330, 0.15],
  click: [440, 0.04],
};

export function makeAudio() {
  let ctx = null;
  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch {
      return null;
    }
    return ctx;
  }

  function playEvent(name) {
    const ac = ensure();
    if (!ac || !NOTES[name]) return;
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    const [freq, dur] = NOTES[name];
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  }

  return { playEvent };
}
