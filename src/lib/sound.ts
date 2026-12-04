import { APP_CONFIG } from "./appConfig";
import { createStorage } from "./storage";

const muteStorage = createStorage(APP_CONFIG.APP_SLUG + ":muted", (value): value is boolean => typeof value === "boolean");

type Tone = "click" | "pop" | "success";
const notes = {
  click: { frequencies: [550], length: 0.07, volume: 0.035 },
  pop: { frequencies: [340, 490], length: 0.075, volume: 0.045 },
  success: { frequencies: [523.25, 659.25, 783.99], length: 0.12, volume: 0.06 },
} satisfies Record<Tone, { frequencies: number[]; length: number; volume: number }>;

let context: AudioContext | undefined;
let muted = muteStorage.read() ?? true;

export function soundMuted() {
  return muted;
}

export function setSoundMuted(value: boolean) {
  muted = value;
  muteStorage.write(value);
}

export function playTone(tone: Tone) {
  if (muted || typeof AudioContext === "undefined") return;
  void (async () => {
    try {
      context ??= new AudioContext();
      const audio = context;
      if (audio.state === "suspended") await audio.resume();
      if (muted || audio.state !== "running") return;
      const { frequencies, length, volume } = notes[tone];
      for (const [index, frequency] of frequencies.entries()) {
        const start = audio.currentTime + index * length * 0.62;
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
        oscillator.connect(gain).connect(audio.destination);
        oscillator.addEventListener("ended", () => {
          oscillator.disconnect();
          gain.disconnect();
        }, { once: true });
        oscillator.start(start);
        oscillator.stop(start + length);
      }
    } catch {
      // Audio is optional and may be unavailable on locked-down devices.
    }
  })();
}
