export type StemName = 'Drums' | 'Bass' | 'Lead' | 'Pad';

export type StemStatus =
  | 'idle'
  | 'recording'
  | 'transcribing'
  | 'generating'
  | 'generated'
  | 'error';

export interface Stem {
  id: string;
  name: StemName;
  status: StemStatus;
  errorMessage?: string;

  // Audio URLs — object URLs until their respective steps complete
  voiceUrl?: string;       // object URL from MediaRecorder blob
  generatedUrl?: string;   // URL returned by Replicate

  // Pipeline artifacts
  transcript?: string;     // Whisper output
  prompt?: string;         // assembled prompt sent to MusicGen (stored for context accumulation)

  // Mix control: 0.0 = all voice (dry), 1.0 = all generated (wet)
  wetDryMix: number;
}

export interface SessionState {
  stems: Stem[];    // always 4 elements in canonical order: Drums, Bass, Lead, Pad
  isPlaying: boolean;
  bpm: number;      // fixed at 120 for v1
}
