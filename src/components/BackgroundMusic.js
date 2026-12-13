import { useEffect, useRef } from 'react';

// A quiet, original music-box melody. Web Audio starts after a user gesture.
const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46, 659.25, 783.99, 987.77, 783.99, 587.33, 659.25, 523.25, 0];
const bass = [130.81, 146.83, 164.81, 130.81];

export default function BackgroundMusic({ enabled }) {
  const volumeRef = useRef(null);
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;
  useEffect(() => {
    if (volumeRef.current) volumeRef.current.gain.setTargetAtTime(enabled ? 1 : 0, volumeRef.current.context.currentTime, 0.05);
  }, [enabled]);
  useEffect(() => {
    let context;
    let interval;
    let step = 0;
    let nextNote = 0;
    const tone = (frequency, time, duration, volume, type = 'sine') => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(volume, time + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
      oscillator.connect(gain);
      gain.connect(volumeRef.current);
      oscillator.start(time);
      oscillator.stop(time + duration);
    };
    const schedule = () => {
      while (nextNote < context.currentTime + 0.2) {
        const frequency = melody[step % melody.length];
        if (frequency) tone(frequency, nextNote, 0.7, 0.025);
        if (step % 4 === 0) tone(bass[Math.floor(step / 4) % bass.length], nextNote, 1.6, 0.018, 'triangle');
        nextNote += 0.45;
        step++;
      }
    };
    const start = async () => {
      if (context) return;
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      context = new AudioContext();
      volumeRef.current = context.createGain();
      volumeRef.current.gain.value = enabledRef.current ? 1 : 0;
      volumeRef.current.connect(context.destination);
      try { await context.resume(); } catch { return; }
      nextNote = context.currentTime + 0.05;
      schedule();
      interval = window.setInterval(schedule, 100);
    };
    document.addEventListener('pointerdown', start, { once: true });
    document.addEventListener('keydown', start, { once: true });
    return () => {
      document.removeEventListener('pointerdown', start);
      document.removeEventListener('keydown', start);
      window.clearInterval(interval);
      if (context) context.close();
    };
  }, []); // The audio graph lives for the lifetime of the page.
  return null;
}
