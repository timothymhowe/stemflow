import React, { useEffect, useRef } from 'react';
import WaveSurfer from 'wavesurfer.js';
import './WaveformDisplay.css';

interface WaveformDisplayProps {
  voiceUrl?: string;
  generatedUrl?: string;
}

export function WaveformDisplay({ voiceUrl, generatedUrl }: WaveformDisplayProps) {
  const voiceContainerRef = useRef<HTMLDivElement>(null);
  const generatedContainerRef = useRef<HTMLDivElement>(null);
  const voiceWsRef = useRef<WaveSurfer | null>(null);
  const generatedWsRef = useRef<WaveSurfer | null>(null);

  useEffect(() => {
    if (!voiceUrl || !voiceContainerRef.current) return;

    // Destroy previous instance if any
    voiceWsRef.current?.destroy();

    voiceWsRef.current = WaveSurfer.create({
      container: voiceContainerRef.current,
      url: voiceUrl,
      waveColor: 'var(--color-voice)',
      progressColor: 'var(--color-voice)',
      height: 32,
      interact: false,
      normalize: true,
    });

    return () => {
      voiceWsRef.current?.destroy();
      voiceWsRef.current = null;
    };
  }, [voiceUrl]);

  useEffect(() => {
    if (!generatedUrl || !generatedContainerRef.current) return;

    generatedWsRef.current?.destroy();

    generatedWsRef.current = WaveSurfer.create({
      container: generatedContainerRef.current,
      url: generatedUrl,
      waveColor: 'var(--color-accent)',
      progressColor: 'var(--color-accent)',
      height: 32,
      interact: false,
      normalize: true,
    });

    return () => {
      generatedWsRef.current?.destroy();
      generatedWsRef.current = null;
    };
  }, [generatedUrl]);

  return (
    <div className="waveform-display">
      <div
        ref={voiceContainerRef}
        className={`waveform-display__track waveform-display__track--voice ${!voiceUrl ? 'waveform-display__track--empty' : ''}`}
      />
      <div
        ref={generatedContainerRef}
        className={`waveform-display__track waveform-display__track--generated ${!generatedUrl ? 'waveform-display__track--empty' : ''}`}
      />
    </div>
  );
}
