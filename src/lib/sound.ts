export type BeepKind = "success" | "error";

function beep(freq: number, durationMs: number, gainValue: number) {
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  gain.gain.value = gainValue;

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();

  const stopAt = ctx.currentTime + durationMs / 1000;
  osc.stop(stopAt);
  osc.onended = () => ctx.close();
}

export function playBeep(kind: BeepKind) {
  if (kind === "success") beep(880, 90, 0.06);
  if (kind === "error") beep(180, 140, 0.08);
}

