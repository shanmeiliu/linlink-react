import React from 'react';

function SoundToggle({ soundEnabled, setSoundEnabled }) {
  return (
    <button className="sound-toggle" onClick={() => setSoundEnabled(!soundEnabled)} aria-pressed={soundEnabled}>
      <span aria-hidden="true">{soundEnabled ? '♪' : '♩'}</span> EFFECTS {soundEnabled ? 'ON' : 'OFF'}
    </button>
  );
}
export default SoundToggle;
