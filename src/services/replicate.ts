const API_BASE = 'http://localhost:3001/api';
const POLL_INTERVAL_MS = 2000;
const POLL_TIMEOUT_MS = 120000;

export async function generateAudio(prompt: string, melodyBlob: Blob): Promise<string> {
  // Convert blob to base64 data URL for JSON transport to proxy
  const melodyDataUrl = await blobToDataUrl(melodyBlob);

  const res = await fetch(`${API_BASE}/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, melodyDataUrl }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Replicate prediction creation failed: ${err}`);
  }

  const prediction = await res.json();
  return pollPrediction(prediction.id);
}

async function pollPrediction(predictionId: string): Promise<string> {
  const deadline = Date.now() + POLL_TIMEOUT_MS;

  while (Date.now() < deadline) {
    await sleep(POLL_INTERVAL_MS);

    const res = await fetch(`${API_BASE}/generate/${predictionId}`);
    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Replicate poll failed: ${err}`);
    }

    const prediction = await res.json();

    if (prediction.status === 'succeeded') {
      // MusicGen returns an array; first element is the audio URL
      const output = Array.isArray(prediction.output) ? prediction.output[0] : prediction.output;
      if (!output) throw new Error('Replicate returned empty output');
      return output;
    }

    if (prediction.status === 'failed' || prediction.status === 'canceled') {
      throw new Error(`Replicate generation ${prediction.status}: ${prediction.error ?? 'unknown error'}`);
    }
  }

  throw new Error('Replicate generation timed out after 120 seconds');
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
