const API_BASE = 'http://localhost:3001/api';

export async function transcribeAudio(audioBlob: Blob): Promise<string> {
  const formData = new FormData();
  // Use .webm extension — server proxy passes this through to OpenAI Whisper
  formData.append('file', audioBlob, 'recording.webm');

  const res = await fetch(`${API_BASE}/transcribe`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Whisper transcription failed: ${err}`);
  }

  const data = await res.json();
  return data.text ?? '';
}
