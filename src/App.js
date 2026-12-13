import React, { useState, useEffect, useCallback, useRef } from 'react';
import GameBoard from './components/GameBoard';
import Timer from './components/Timer';
import SoundToggle from './components/SoundToggle';
import './App.css';

function App() {
  const [expanded, setExpanded] = useState(() => new URLSearchParams(window.location.search).has('large'));
  const [fullscreen, setFullscreen] = useState(false);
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
      <header className="topbar">
        <a className="brand" href="./" aria-label="Linlink home"><span className="brand-mark">✳</span><span>LIN<span>LINK</span><small>THE MATCHING GAME</small></span></a>
        <div className="topbar-right"><span className="edition">A LITTLE GAME FOR A LITTLE BREAK</span><SoundToggle soundEnabled={soundEnabled} setSoundEnabled={setSoundEnabled} /></div>
      </header>

      <div className="game-layout">
        <section className="intro" aria-labelledby="game-title">
          <div className="eyebrow"><span></span> YOUR MOMENT OF PLAY</div>
          <h1 id="game-title">A little<br /><em>connection</em><br />goes a long way<span className="title-dot">.</span></h1>
          <p className="intro-copy">Find the pairs, clear the board, and enjoy a little moment just for you.</p>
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
              <div className="timer-box"><span className="card-label">TIME LEFT</span><Timer key={gameState.round} /></div>
            </div>
            <div className="board-frame"><div className="board-scale" style={{ "--board-zoom": zoom }}><GameBoard gameState={gameState} setGameState={setGameState} soundEnabled={soundEnabled} nextRound={nextRound} /></div></div>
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
