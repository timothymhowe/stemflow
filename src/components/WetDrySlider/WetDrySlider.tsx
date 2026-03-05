import React from 'react';
import { StemName } from '../../types';
import { useSession } from '../../store/SessionContext';
import { audioEngine } from '../../services/audioEngine';
import './WetDrySlider.css';

interface WetDrySliderProps {
  stemName: StemName;
  mix: number;
}

export function WetDrySlider({ stemName, mix }: WetDrySliderProps) {
  const { dispatch } = useSession();

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = parseFloat(e.target.value);
    // Update both AudioEngine (real-time) and React state (display) synchronously
    audioEngine.setWetDryMix(stemName, value);
    dispatch({ type: 'SET_WET_DRY_MIX', stemName, mix: value });
  }

  return (
    <div className="wet-dry-slider">
      <span className="wet-dry-slider__label wet-dry-slider__label--dry">DRY</span>
      <input
        type="range"
        min="0"
        max="1"
        step="0.01"
        value={mix}
        onChange={handleChange}
        className="wet-dry-slider__input"
        title={`Wet/Dry: ${Math.round(mix * 100)}% wet`}
      />
      <span className="wet-dry-slider__label wet-dry-slider__label--wet">WET</span>
    </div>
  );
}
