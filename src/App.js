import React, { useState, useEffect, useCallback, useRef } from 'react';
import GameBoard from './components/GameBoard';
import Timer from './components/Timer';
import SoundToggle from './components/SoundToggle';
import BackgroundMusic from './components/BackgroundMusic';
import './App.css';

const animals = ['🐱', '🐺', '🐻', '🐰', '🦊', '🐼', '🐸', '🐨', '🐯', '🐷', '🐶', '🦁'].map((animal, i) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><rect width="240" height="240" rx="28" fill="${['#f7dfc6', '#dbe8df', '#f4e8bb', '#e8ddea'][i % 4]}"/><text x="120" y="157" text-anchor="middle" font-size="112">${animal}</text></svg>`)}`);

const readImage = file => new Promise((resolve, reject) => {
  const url = URL.createObjectURL(file);
  const image = new Image();
  image.onload = () => {
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 400 / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    resolve(canvas.toDataURL('image/jpeg', 0.8));
  };
  image.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not open an image.')); };
  image.src = url;
});

function App() {
  const [expanded, setExpanded] = useState(() => new URLSearchParams(window.location.search).has('large'));
  const [fullscreen, setFullscreen] = useState(false);
  const [customImages, setCustomImages] = useState(() => { try { return JSON.parse(localStorage.getItem('linlink-photos') || '[]'); } catch { return []; } });
  const [imageChoice, setImageChoice] = useState(() => { try { return localStorage.getItem('linlink-image-choice') || 'original'; } catch { return 'original'; } });
  const [boardVersion, setBoardVersion] = useState(0);
  const [roundResult, setRoundResult] = useState(null);
  const [photoMessage, setPhotoMessage] = useState('');

  const selectImages = choice => {
    setRoundResult(null);
    setImageChoice(choice);
    try { localStorage.setItem('linlink-image-choice', choice); } catch {}
    setGameState(prev => ({ ...prev, num_cli: 0, obj1: null, obj2: null }));
    setBoardVersion(v => v + 1);
  };

  const uploadImages = async event => {
    const files = Array.from(event.target.files);
    event.target.value = '';
    if (!files.length) return;
    if (files.length < 6 || files.length > 18 || files.some(file => !file.type.startsWith('image/'))) { setPhotoMessage('Please choose between 6 and 18 image files.'); return; }
    try {
      const images = await Promise.all(files.map(readImage));
      try { localStorage.setItem('linlink-photos', JSON.stringify(images)); setPhotoMessage('Photos saved in this browser.'); }
      catch { try { localStorage.removeItem('linlink-photos'); } catch {} setPhotoMessage('Photos are available for this visit, but could not be saved. Try fewer photos.'); }
      setCustomImages(images);
      selectImages('custom');
    } catch { setPhotoMessage('Could not open one of those images. Please try another file.'); }
  };

  const clearPhotos = () => {
    try { localStorage.removeItem('linlink-photos'); } catch {}
    setCustomImages([]);
    setPhotoMessage('Saved photos removed from this browser.');
    selectImages('original');
  };
  const [zoom, setZoom] = useState(1);
  const gameAreaRef = useRef(null);

  useEffect(() => {
    const updateFullscreen = () => setFullscreen(document.fullscreenElement === gameAreaRef.current);
    document.addEventListener('fullscreenchange', updateFullscreen);
    return () => document.removeEventListener('fullscreenchange', updateFullscreen);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (gameAreaRef.current?.requestFullscreen) await gameAreaRef.current.requestFullscreen();
      else setExpanded(true);
    } catch (error) {
      setExpanded(true);
    }
  };
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [gameState, setGameState] = useState(() => {
    const round = Number(sessionStorage.getItem('round') || 0);
    return {
      num_cli: 0, obj1: null, obj2: null, n: 6,
      img_num: round % 2 === 0 ? 16 : 17,
      imgdir: round % 2 === 0 ? 'image-set2/' : 'image-set1/',
      img_format: '.jpg', round, match: '',
    };
  });

  useEffect(() => {
    sessionStorage.setItem('round', gameState.round.toString());
  }, [gameState.round]);

  const nextRound = useCallback(() => {
    setGameState(prev => {
      const newRound = prev.round + 1;
      return {
        ...prev, round: newRound,
        img_num: newRound % 2 === 0 ? 16 : 17,
        imgdir: newRound % 2 === 0 ? 'image-set2/' : 'image-set1/',
        num_cli: 0, obj1: null, obj2: null, match: '',
      };
    });
  }, []);

  return (
    <main className="app-shell">
      <BackgroundMusic enabled={musicEnabled} />
      <header className="topbar">
        <a className="brand" href="./" aria-label="Linlink home"><span className="brand-mark">✳</span><span>LIN<span>LINK</span><small>THE MATCHING GAME</small></span></a>
        <div className="topbar-right"><span className="edition">A LITTLE GAME FOR A LITTLE BREAK</span><button className="sound-toggle" onClick={() => setMusicEnabled(value => !value)} aria-pressed={musicEnabled}><span aria-hidden="true">♫</span> MUSIC {musicEnabled ? 'ON' : 'OFF'}</button><SoundToggle soundEnabled={soundEnabled} setSoundEnabled={setSoundEnabled} /></div>
      </header>

      <div className="game-layout">
        <section className="intro" aria-labelledby="game-title">
          <div className="eyebrow"><span></span> YOUR MOMENT OF PLAY</div>
          <h1 id="game-title">A little<br /><em>connection</em><br />goes a long way<span className="title-dot">.</span></h1>
          <p className="intro-copy">Find the pairs, clear the board, and enjoy a little moment just for you.</p>
          <div className="photo-settings">
            <div className="section-label">CHOOSE YOUR PICTURES <span>✳</span></div>
            <div className="photo-buttons"><button onClick={() => selectImages('original')} aria-pressed={imageChoice === 'original'}>Original</button><button onClick={() => selectImages('animals')} aria-pressed={imageChoice === 'animals'}>Cute animals</button>{customImages.length > 0 && <button onClick={() => selectImages('custom')} aria-pressed={imageChoice === 'custom'}>My photos</button>}</div>
            <label className="upload-button">Choose your photos<input type="file" accept="image/*" multiple onChange={uploadImages} /></label>
            <p>Choose 6–18 photos. Fewer than 18 will appear more than once. They stay in this browser on this device; clearing browser data may remove them.</p>
            {customImages.length > 0 && <button className="clear-photos" onClick={clearPhotos}>Remove saved photos</button>}
            {photoMessage && <p role="status">{photoMessage}</p>}
          </div>
          <div className="instructions">
            <div className="section-label">HOW TO PLAY <span>✳</span></div>
            <div className="instruction"><span className="step-number">01</span><p><strong>Find a pair</strong><br />Select two matching pictures.</p></div>
            <div className="instruction"><span className="step-number">02</span><p><strong>Make a connection</strong><br />Link them in three straight lines or fewer.</p></div>
            <div className="instruction"><span className="step-number">03</span><p><strong>Beat the clock</strong><br />Clear all the tiles before time runs out.</p></div>
          </div>
          <a className="tutorial-link" href="https://drive.google.com/file/d/1OuHDLE8Lr1F_auysqus3i6GC4mWHL-un/view?usp=sharing" target="_blank" rel="noreferrer">Watch how to play <span>↗</span></a>
        </section>

        <section ref={gameAreaRef} className={`game-area${expanded ? ' is-expanded' : ''}`} aria-label="Game board">
          <div className="board-topline"><span>THE PLAYING FIELD</span><span>✦ &nbsp; TAKE YOUR TIME, BUT NOT TOO MUCH</span></div>
          <div className="game-card">
            <div className="view-controls"><button onClick={async () => { if (document.fullscreenElement === gameAreaRef.current) await document.exitFullscreen(); setExpanded(value => !value); }}>{expanded ? 'Close large view' : '⤢  Large view'}</button><button onClick={toggleFullscreen}>{fullscreen ? 'Exit full screen' : '⛶  Full screen'}</button></div>
            <div className="card-header">
              <div><span className="card-label">NOW PLAYING</span><h2>Round {String(gameState.round + 1).padStart(2, '0')}</h2></div>
              <div className="timer-box"><span className="card-label">TIME LEFT</span><Timer key={`${gameState.round}-${boardVersion}`} paused={!!roundResult} onExpire={() => setRoundResult('timeout')} /></div>
            </div>
            <div className="board-frame"><div className="board-scale" style={{ "--board-zoom": zoom }}><GameBoard key={boardVersion} customImages={imageChoice === 'animals' ? animals : imageChoice === 'custom' && customImages.length ? customImages : null} gameState={gameState} setGameState={setGameState} soundEnabled={soundEnabled} nextRound={() => setRoundResult('complete')} /></div></div>
            {roundResult && <div className="result-overlay" role="dialog" aria-modal="true" aria-labelledby="result-title"><div className="result-card"><span className="result-star">✳</span><h3 id="result-title">{roundResult === 'complete' ? 'Beautifully done!' : 'Time for another try'}</h3><p>{roundResult === 'complete' ? 'You found every pair. Ready for the next round?' : 'The clock ran out, but there are more matches waiting for you.'}</p><button onClick={() => { if (roundResult === 'complete') nextRound(); else setBoardVersion(v => v + 1); setRoundResult(null); }}>{roundResult === 'complete' ? 'Next round' : 'Play again'}</button></div></div>}
            <div className="card-footer"><span><span className="status-dot"></span> PICK TWO MATCHING TILES</span><div className="zoom-controls"><span>BOARD SIZE</span><button onClick={() => setZoom(z => Math.max(0.5, Math.round((z - 0.1) * 10) / 10))} aria-label="Make board smaller">−</button><button onClick={() => setZoom(z => Math.min(1.5, Math.round((z + 0.1) * 10) / 10))} aria-label="Make board larger">+</button></div></div>
          </div>
          <div className="board-bottomline"><span>MADE FOR PLAYING, MADE FOR YOU</span><span>GOOD LUCK! ✳</span></div>
        </section>
      </div>
      <footer className="site-footer"><span>LINLINK &nbsp; © &nbsp; A LITTLE JOY, EVERY DAY</span><span>FIND YOUR MATCH ✦</span></footer>
    </main>
  );
}
export default App;
