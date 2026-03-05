import React from 'react';
import { Stem } from '../../types';
import { useSession } from '../../store/SessionContext';
import { useStemRecorder } from '../../hooks/useStemRecorder';
import { RecordButton } from '../RecordButton/RecordButton';
import { WaveformDisplay } from '../WaveformDisplay/WaveformDisplay';
import { WetDrySlider } from '../WetDrySlider/WetDrySlider';
import { StatusBadge } from '../StatusBadge/StatusBadge';
import './StemLane.css';

interface StemLaneProps {
  stem: Stem;
}

const INACTIVE_STATUSES = new Set(['transcribing', 'generating']);

export function StemLane({ stem }: StemLaneProps) {
  const { state, dispatch } = useSession();
  const { startRecording, stopRecording, isRecording } = useStemRecorder(
    stem.name,
    stem,
    state.stems,
    dispatch
  );

  const recordDisabled = INACTIVE_STATUSES.has(stem.status);

  return (
    <div className="stem-lane">
      <div className="stem-lane__name">{stem.name.toUpperCase()}</div>

      <RecordButton
        isRecording={isRecording}
        disabled={recordDisabled}
        onStart={startRecording}
        onStop={stopRecording}
      />

      <WaveformDisplay
        voiceUrl={stem.voiceUrl}
        generatedUrl={stem.generatedUrl}
      />

      {stem.status === 'generated' && (
        <WetDrySlider stemName={stem.name} mix={stem.wetDryMix} />
      )}

      <StatusBadge status={stem.status} errorMessage={stem.errorMessage} />
    </div>
  );
}
