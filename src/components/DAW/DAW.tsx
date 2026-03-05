import React from 'react';
import { useSession } from '../../store/SessionContext';
import { useStemPlayback } from '../../hooks/useStemPlayback';
import { Transport } from '../Transport/Transport';
import { StemLane } from '../StemLane/StemLane';
import './DAW.css';

export function DAW() {
  useStemPlayback(); // wires isPlaying state → AudioEngine, no render output

  const { state } = useSession();

  return (
    <div className="daw">
      <header className="daw__header">
        <h1 className="daw__title">StemFlow</h1>
        <p className="daw__tagline">Voice-first, stem-by-stem AI music builder</p>
      </header>

      <Transport />

      <div className="daw__stems">
        {state.stems.map(stem => (
          <StemLane key={stem.id} stem={stem} />
        ))}
      </div>
    </div>
  );
}
