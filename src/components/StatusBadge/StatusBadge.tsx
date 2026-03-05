import React from 'react';
import { StemStatus } from '../../types';
import './StatusBadge.css';

interface StatusBadgeProps {
  status: StemStatus;
  errorMessage?: string;
}

const LABELS: Record<StemStatus, string> = {
  idle: 'Ready',
  recording: 'Recording...',
  transcribing: 'Transcribing...',
  generating: 'Generating...',
  generated: 'Generated',
  error: 'Error',
};

export function StatusBadge({ status, errorMessage }: StatusBadgeProps) {
  return (
    <span
      className={`status-badge status-badge--${status}`}
      title={status === 'error' ? errorMessage : undefined}
    >
      {LABELS[status]}
    </span>
  );
}
