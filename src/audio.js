let audioCtx = null;
let musicInterval = null;
let isMuted = false;

const MELODY_NOTES = [261.63, 329.63, 392.0, 329.63, 293.66, 349.23, 440.0, 349.23];
let noteIndex = 0;

export function initAudio() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

export function toggleMute() {
  isMuted = !isMuted;
  return isMuted;
}

function playTone(freq, duration, type = "triangle", volume = 0.08, delay = 0) {
  if (!audioCtx || isMuted) return;

  const now = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(now);
  osc.stop(now + duration);
}

export function startBackgroundMusic() {
  initAudio();
  if (musicInterval) return;

  musicInterval = setInterval(() => {
    if (!audioCtx || isMuted) return;
    const freq = MELODY_NOTES[noteIndex % MELODY_NOTES.length];
    playTone(freq, 0.35, "triangle", 0.04);
    noteIndex += 1;
  }, 420);
}

export function playJumpSound() {
  initAudio();
  if (!audioCtx || isMuted) return;

  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(220, now);
  osc.frequency.exponentialRampToValueAtTime(440, now + 0.12);

  gain.gain.setValueAtTime(0.09, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(now);
  osc.stop(now + 0.14);
}

export function playDeliverySound() {
  initAudio();
  playTone(523.25, 0.16, "triangle", 0.1, 0);
  playTone(659.25, 0.16, "triangle", 0.1, 0.07);
  playTone(783.99, 0.24, "triangle", 0.12, 0.14);
}

export function playHitSound() {
  initAudio();
  playTone(110, 0.22, "sawtooth", 0.1, 0);
}
