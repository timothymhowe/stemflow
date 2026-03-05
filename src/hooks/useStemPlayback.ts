import { useEffect } from 'react';
import { useSession } from '../store/SessionContext';
import { audioEngine } from '../services/audioEngine';

export function useStemPlayback() {
  const { state } = useSession();

  useEffect(() => {
    if (state.isPlaying) {
      audioEngine.playAll();
    } else {
      audioEngine.stopAll();
    }
  }, [state.isPlaying]);
}
