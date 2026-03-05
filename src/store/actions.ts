import { StemName, StemStatus } from '../types';

export type SessionAction =
  | { type: 'SET_STEM_STATUS';   stemName: StemName; status: StemStatus; errorMessage?: string }
  | { type: 'SET_VOICE_URL';     stemName: StemName; voiceUrl: string }
  | { type: 'SET_TRANSCRIPT';    stemName: StemName; transcript: string }
  | { type: 'SET_PROMPT';        stemName: StemName; prompt: string }
  | { type: 'SET_GENERATED_URL'; stemName: StemName; generatedUrl: string }
  | { type: 'SET_WET_DRY_MIX';  stemName: StemName; mix: number }
  | { type: 'SET_PLAYING';       isPlaying: boolean }
  | { type: 'RESET_STEM';        stemName: StemName };
