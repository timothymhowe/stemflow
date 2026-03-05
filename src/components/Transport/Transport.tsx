import React from 'react';
import { useSession } from '../../store/SessionContext';
import './Transport.css';

export function Transport() {
  const { state, dispatch } = useSession();

  const hasAnyGenerated = state.stems.some(s => s.status === 'generated');

  function togglePlayback() {
    dispatch({ type: 'SET_PLAYING', isPlaying: !state.isPlaying });
  }

  return (
    <div className="transport">
      <button
        className={`transport__play-btn ${state.isPlaying ? 'transport__play-btn--playing' : ''}`}
        onClick={togglePlayback}
        disabled={!hasAnyGenerated}
        title={state.isPlaying ? 'Stop' : 'Play all stems'}
      >
        {state.isPlaying ? '■' : '▶'}
      </button>
      <div className="transport__info">
        <span className="transport__bpm">{state.bpm} BPM</span>
        <span className="transport__bars">4 Bars</span>
      </div>
    </div>
  );
}
