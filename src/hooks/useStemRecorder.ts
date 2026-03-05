import { useState, useRef } from 'react';
import { StemName, Stem } from '../types';
import { SessionAction } from '../store/actions';
import { audioEngine } from '../services/audioEngine';
import { transcribeAudio } from '../services/whisper';
import { generateAudio } from '../services/replicate';
import { buildPrompt } from '../services/promptBuilder';

export function useStemRecorder(
  stemName: StemName,
  stem: Stem,
  allStems: Stem[],
  dispatch: React.Dispatch<SessionAction>
) {
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  async function startRecording() {
    // initContext must be called synchronously in a click handler (browser autoplay policy)
    audioEngine.initContext();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm';

      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = e => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        // Stop mic stream tracks
        stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(chunksRef.current, { type: mimeType });
        runPipeline(blob);
      };

      mediaRecorder.start();
      setIsRecording(true);
      dispatch({ type: 'SET_STEM_STATUS', stemName, status: 'recording' });
    } catch (err) {
      dispatch({
        type: 'SET_STEM_STATUS',
        stemName,
        status: 'error',
        errorMessage: `Microphone access denied: ${String(err)}`,
      });
    }
  }

  function stopRecording() {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  }

  async function runPipeline(blob: Blob) {
    try {
      // 1. Voice URL — load dry signal into AudioEngine
      const voiceUrl = URL.createObjectURL(blob);
      dispatch({ type: 'SET_VOICE_URL', stemName, voiceUrl });
      await audioEngine.loadAudio(stemName, voiceUrl, 'voice');

      // 2. Transcribe verbal instructions via Whisper
      dispatch({ type: 'SET_STEM_STATUS', stemName, status: 'transcribing' });
      const transcript = await transcribeAudio(blob);
      dispatch({ type: 'SET_TRANSCRIPT', stemName, transcript });

      // 3. Build prompt with accumulated context from prior stems
      // Use the freshest stem data by merging transcript in
      const currentStem: Stem = { ...stem, transcript };
      const prompt = buildPrompt(currentStem, allStems);
      dispatch({ type: 'SET_PROMPT', stemName, prompt });

      // 4. Generate audio — voice blob goes as melody conditioning
      dispatch({ type: 'SET_STEM_STATUS', stemName, status: 'generating' });
      const generatedUrl = await generateAudio(prompt, blob);
      dispatch({ type: 'SET_GENERATED_URL', stemName, generatedUrl });

      // 5. Load generated audio into AudioEngine
      await audioEngine.loadAudio(stemName, generatedUrl, 'generated');
      dispatch({ type: 'SET_STEM_STATUS', stemName, status: 'generated' });
    } catch (err) {
      dispatch({
        type: 'SET_STEM_STATUS',
        stemName,
        status: 'error',
        errorMessage: String(err),
      });
    }
  }

  return { startRecording, stopRecording, isRecording };
}
