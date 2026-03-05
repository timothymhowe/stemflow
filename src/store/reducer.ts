import { v4 as uuidv4 } from 'uuid';
import { SessionState, Stem, StemName } from '../types';
import { SessionAction } from './actions';

export const STEM_ORDER: StemName[] = ['Drums', 'Bass', 'Lead', 'Pad'];

function makeStem(name: StemName): Stem {
  return {
    id: uuidv4(),
    name,
    status: 'idle',
    wetDryMix: 0.5,
  };
}

export const initialState: SessionState = {
  stems: STEM_ORDER.map(makeStem),
  isPlaying: false,
  bpm: 120,
};

function updateStem(stems: Stem[], stemName: StemName, patch: Partial<Stem>): Stem[] {
  return stems.map(s => (s.name === stemName ? { ...s, ...patch } : s));
}

export function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case 'SET_STEM_STATUS':
      return {
        ...state,
        stems: updateStem(state.stems, action.stemName, {
          status: action.status,
          errorMessage: action.errorMessage,
        }),
      };

    case 'SET_VOICE_URL':
      return {
        ...state,
        stems: updateStem(state.stems, action.stemName, { voiceUrl: action.voiceUrl }),
      };

    case 'SET_TRANSCRIPT':
      return {
        ...state,
        stems: updateStem(state.stems, action.stemName, { transcript: action.transcript }),
      };

    case 'SET_PROMPT':
      return {
        ...state,
        stems: updateStem(state.stems, action.stemName, { prompt: action.prompt }),
      };

    case 'SET_GENERATED_URL':
      return {
        ...state,
        stems: updateStem(state.stems, action.stemName, { generatedUrl: action.generatedUrl }),
      };

    case 'SET_WET_DRY_MIX':
      return {
        ...state,
        stems: updateStem(state.stems, action.stemName, { wetDryMix: action.mix }),
      };

    case 'SET_PLAYING':
      return { ...state, isPlaying: action.isPlaying };

    case 'RESET_STEM': {
      const stem = state.stems.find(s => s.name === action.stemName);
      // Revoke old object URLs to avoid memory leaks
      if (stem?.voiceUrl) URL.revokeObjectURL(stem.voiceUrl);
      return {
        ...state,
        stems: updateStem(state.stems, action.stemName, {
          ...makeStem(action.stemName),
          id: uuidv4(), // new ID forces WaveformDisplay to remount
        }),
      };
    }

    default:
      return state;
  }
}
