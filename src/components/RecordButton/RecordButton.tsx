import React from 'react';
import './RecordButton.css';

interface RecordButtonProps {
  isRecording: boolean;
  disabled: boolean;
  onStart: () => void;
  onStop: () => void;
}

export function RecordButton({ isRecording, disabled, onStart, onStop }: RecordButtonProps) {
  return (
    <button
      className={`record-btn ${isRecording ? 'record-btn--recording' : ''}`}
      disabled={disabled}
      onClick={isRecording ? onStop : onStart}
      title={isRecording ? 'Stop recording' : 'Start recording'}
    >
      {isRecording ? (
        <span className="record-btn__icon record-btn__icon--stop" />
      ) : (
        <span className="record-btn__icon record-btn__icon--mic" />
      )}
    </button>
  );
}
