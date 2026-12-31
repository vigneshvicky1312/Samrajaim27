import { useCallback, useRef } from 'react';

/**
 * Custom Web Audio API hook that synthesizes a gritty vintage metallic boxing bell ding.
 * No external audio files required.
 */
export function useBoxingBell(isMuted = true) {
  const audioCtxRef = useRef(null);

  const getContext = useCallback(() => {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const playBell = useCallback(
    (rings = 1, force = false) => {
      if (isMuted && !force) return;
      const ctx = getContext();
      if (!ctx) return;

      const hitBell = (startTime) => {
        // Metallic inharmonic partials resembling a brass boxing ring bell
        const partials = [
          { freq: 880, gain: 0.42, decay: 1.65 },
          { freq: 1328, gain: 0.28, decay: 1.35 },
          { freq: 1842, gain: 0.22, decay: 1.1 },
          { freq: 2475, gain: 0.14, decay: 0.85 },
          { freq: 3190, gain: 0.09, decay: 0.55 },
        ];

        const masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(0.65, startTime);
        masterGain.gain.exponentialRampToValueAtTime(0.001, startTime + 1.85);
        masterGain.connect(ctx.destination);

        partials.forEach(({ freq, gain, decay }) => {
          const osc = ctx.createOscillator();
          const partGain = ctx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, startTime);
          // Slight pitch drop on initial brass impact
          osc.frequency.exponentialRampToValueAtTime(freq * 0.994, startTime + 0.08);

          partGain.gain.setValueAtTime(0.0001, startTime);
          partGain.gain.linearRampToValueAtTime(gain, startTime + 0.006);
          partGain.gain.exponentialRampToValueAtTime(0.0001, startTime + decay);

          osc.connect(partGain);
          partGain.connect(masterGain);

          osc.start(startTime);
          osc.stop(startTime + decay + 0.05);
        });

        // Short metallic striker click transient
        const clickOsc = ctx.createOscillator();
        const clickGain = ctx.createGain();
        clickOsc.type = 'triangle';
        clickOsc.frequency.setValueAtTime(4200, startTime);
        clickOsc.frequency.exponentialRampToValueAtTime(1100, startTime + 0.025);

        clickGain.gain.setValueAtTime(0.18, startTime);
        clickGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.03);

        clickOsc.connect(clickGain);
        clickGain.connect(masterGain);
        clickOsc.start(startTime);
        clickOsc.stop(startTime + 0.035);
      };

      const now = ctx.currentTime;
      for (let i = 0; i < rings; i += 1) {
        hitBell(now + i * 0.34);
      }
    },
    [isMuted, getContext]
  );

  return { playBell };
}
