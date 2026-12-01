const pentatonic = [261.63, 293.66, 349.23, 392, 440, 523.25];

export function audio() {
  let context = null;
  let muted = false;
  let unlocked = false;
  let musicIn = 0.25;

  function unlock() {
    try {
      context ??= new AudioContext();
      context.resume();
      unlocked = true;
    } catch {
      return false;
    }
    return true;
  }

  function tone(frequency, start, duration, shape = 'sine', volume = 0.045, endFrequency = frequency) {
    if (!context || muted) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = shape;
    oscillator.frequency.setValueAtTime(frequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  function noise(duration, random, volume, filterFrequency) {
    if (!context || muted) return;
    const length = Math.floor(context.sampleRate * duration);
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) channel[i] = (random() * 2 - 1) * (1 - i / length);
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    filter.type = 'lowpass';
    filter.frequency.value = filterFrequency;
    gain.gain.value = volume;
    source.buffer = buffer;
    source.connect(filter).connect(gain).connect(context.destination);
    source.start();
  }

  function phrase(notes, interval, duration, shape, volume) {
    if (!context || muted) return;
    const start = context.currentTime + 0.015;
    notes.forEach((frequency, index) => tone(frequency, start + index * interval, duration, shape, volume));
  }

  function play(name, random = () => 0.5) {
    if (!unlocked || muted || !context) return;
    const now = context.currentTime + 0.01;
    if (name === 'plant') tone(330, now, 0.13, 'triangle', 0.035, 215);
    else if (name === 'water') noise(0.25, random, 0.12, 1350);
    else if (name === 'harvest') phrase([659.25, 880], 0.105, 0.22, 'sine', 0.055);
    else if (name === 'coin') tone(1174.66, now, 0.16, 'sine', 0.05, 1396.91);
    else if (name === 'weed') noise(0.18, random, 0.075, 720);
    else if (name === 'error') tone(145, now, 0.19, 'triangle', 0.055, 82);
    else if (name === 'day') phrase([392, 493.88, 587.33, 783.99], 0.12, 0.2, 'triangle', 0.045);
    else if (name === 'season') phrase([392, 493.88, 587.33, 523.25, 659.25, 783.99], 0.13, 0.22, 'triangle', 0.05);
    else if (name === 'festival') phrase([523.25, 659.25, 783.99, 1046.5], 0.16, 0.32, 'sine', 0.06);
    else if (name === 'bird') phrase([1760, 2349.32, 1975.53], 0.075, 0.07, 'sine', 0.018);
  }

  function update(dt, season, random) {
    if (!unlocked || muted || !context) return;
    musicIn -= dt;
    if (musicIn > 0) return;
    musicIn = 0.4 + random() * 0.4;
    const note = pentatonic[Math.floor(random() * pentatonic.length)];
    const start = context.currentTime + 0.025;
    tone(note, start, 0.38 + random() * 0.22, 'triangle', 0.012, note * 0.985);
    if ((season === 'Spring' || season === 'Summer') && random() < 0.18) {
      play('bird', random);
    }
  }

  return {
    unlock,
    play,
    update,
    toggleMute() {
      muted = !muted;
      if (context) {
        if (muted) context.suspend();
        else context.resume();
      }
      return muted;
    },
    get muted() { return muted; },
    get unlocked() { return unlocked; },
  };
}
