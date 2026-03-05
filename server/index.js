import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';
import FormData from 'form-data';

const app = express();
const PORT = 3001;

// MusicGen-Melody model version on Replicate (pin for reproducibility)
const MUSICGEN_VERSION = 'b05b1dff1d8c6dc63d14b0cdb42135378dcb87f6373b0d3d341ede46e59e2b38';

app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json({ limit: '20mb' })); // melody data URLs can be large

// --- POST /api/transcribe ---
// Proxies audio blob to OpenAI Whisper
app.post('/api/transcribe', express.raw({ type: '*/*', limit: '25mb' }), async (req, res) => {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return res.status(500).json({ error: 'OPENAI_API_KEY not set' });

    // Rebuild multipart form from raw body
    const contentType = req.headers['content-type'] ?? '';
    const form = new FormData();

    // req.body is the raw multipart buffer — pass it through as-is with boundary
    // Extract filename hint from Content-Disposition if present
    form.append('file', req.body, {
      filename: 'recording.webm',
      contentType: 'audio/webm',
      knownLength: req.body.length,
    });
    form.append('model', 'whisper-1');

    const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        ...form.getHeaders(),
      },
      body: form,
    });

    const data = await response.json();
    if (!response.ok) return res.status(response.status).json(data);
    res.json(data);
  } catch (err) {
    console.error('Transcribe error:', err);
    res.status(500).json({ error: String(err) });
  }
});

// --- POST /api/generate ---
// Creates a Replicate prediction for MusicGen-Melody
app.post('/api/generate', async (req, res) => {
  try {
    const apiKey = process.env.REPLICATE_API_KEY;
    if (!apiKey) return res.status(500).json({ error: 'REPLICATE_API_KEY not set' });

    const { prompt, melodyDataUrl } = req.body;
    if (!prompt) return res.status(400).json({ error: 'prompt is required' });

    const input = {
      prompt,
      duration: 8,           // 4 bars at 120 BPM ≈ 8 seconds
      model_version: 'melody',
      output_format: 'mp3',
      normalization_strategy: 'peak',
    };

    // Only include melody conditioning if a voice blob was provided
    if (melodyDataUrl) {
      input.melody = melodyDataUrl;
    }

    const response = await fetch('https://api.replicate.com/v1/predictions', {
      method: 'POST',
      headers: {
        Authorization: `Token ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ version: MUSICGEN_VERSION, input }),
    });

    const data = await response.json();
    if (!response.ok) return res.status(response.status).json(data);
    res.json(data);
  } catch (err) {
    console.error('Generate error:', err);
    res.status(500).json({ error: String(err) });
  }
});

// --- GET /api/generate/:id ---
// Polls a Replicate prediction by ID
app.get('/api/generate/:id', async (req, res) => {
  try {
    const apiKey = process.env.REPLICATE_API_KEY;
    if (!apiKey) return res.status(500).json({ error: 'REPLICATE_API_KEY not set' });

    const response = await fetch(`https://api.replicate.com/v1/predictions/${req.params.id}`, {
      headers: { Authorization: `Token ${apiKey}` },
    });

    const data = await response.json();
    if (!response.ok) return res.status(response.status).json(data);
    res.json(data);
  } catch (err) {
    console.error('Poll error:', err);
    res.status(500).json({ error: String(err) });
  }
});

app.listen(PORT, () => {
  console.log(`StemFlow proxy server running on http://localhost:${PORT}`);
});
