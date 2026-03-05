import { StemName } from '../types';

interface StemNodes {
  voiceBuffer: AudioBuffer | null;
  generatedBuffer: AudioBuffer | null;
  voiceGain: GainNode;
  generatedGain: GainNode;
  masterGain: GainNode;
  // Running sources — replaced on every playAll()
  activeSources: AudioBufferSourceNode[];
}

class AudioEngine {
  private ctx: AudioContext | null = null;
  private stems: Map<StemName, StemNodes> = new Map();

  // Must be called synchronously inside a user gesture (click handler)
  initContext(): void {
    if (this.ctx) return;
    this.ctx = new AudioContext();
  }

  private getContext(): AudioContext {
    if (!this.ctx) throw new Error('AudioContext not initialized. Call initContext() first.');
    return this.ctx;
  }

  private getOrCreateStemNodes(stemName: StemName): StemNodes {
    const existing = this.stems.get(stemName);
    if (existing) return existing;

    const ctx = this.getContext();
    const voiceGain = ctx.createGain();
    const generatedGain = ctx.createGain();
    const masterGain = ctx.createGain();

    voiceGain.gain.value = 0.5;
    generatedGain.gain.value = 0.5;
    masterGain.gain.value = 1.0;

    voiceGain.connect(masterGain);
    generatedGain.connect(masterGain);
    masterGain.connect(ctx.destination);

    const nodes: StemNodes = {
      voiceBuffer: null,
      generatedBuffer: null,
      voiceGain,
      generatedGain,
      masterGain,
      activeSources: [],
    };

    this.stems.set(stemName, nodes);
    return nodes;
  }

  async loadAudio(stemName: StemName, url: string, type: 'voice' | 'generated'): Promise<void> {
    const ctx = this.getContext();
    const nodes = this.getOrCreateStemNodes(stemName);

    const response = await fetch(url);
    const arrayBuffer = await response.arrayBuffer();
    const audioBuffer = await ctx.decodeAudioData(arrayBuffer);

    if (type === 'voice') {
      nodes.voiceBuffer = audioBuffer;
    } else {
      nodes.generatedBuffer = audioBuffer;
    }
  }

  playAll(): void {
    const ctx = this.getContext();
    if (ctx.state === 'suspended') ctx.resume();

    // Stop any currently running sources first
    this.stopAll();

    const startTime = ctx.currentTime;

    this.stems.forEach(nodes => {
      // AudioBufferSourceNode is one-shot — create fresh instances every time
      if (nodes.voiceBuffer) {
        const source = ctx.createBufferSource();
        source.buffer = nodes.voiceBuffer;
        source.connect(nodes.voiceGain);
        source.start(startTime);
        nodes.activeSources.push(source);
      }

      if (nodes.generatedBuffer) {
        const source = ctx.createBufferSource();
        source.buffer = nodes.generatedBuffer;
        source.connect(nodes.generatedGain);
        source.start(startTime);
        nodes.activeSources.push(source);
      }
    });
  }

  stopAll(): void {
    this.stems.forEach(nodes => {
      nodes.activeSources.forEach(source => {
        try { source.stop(); } catch (_) { /* already stopped */ }
      });
      nodes.activeSources = [];
    });
  }

  setWetDryMix(stemName: StemName, mix: number): void {
    const nodes = this.stems.get(stemName);
    if (!nodes) return;
    nodes.voiceGain.gain.value = 1 - mix;
    nodes.generatedGain.gain.value = mix;
  }

  setStemVolume(stemName: StemName, volume: number): void {
    const nodes = this.stems.get(stemName);
    if (!nodes) return;
    nodes.masterGain.gain.value = volume;
  }

  // Call when a stem is reset so we don't hold stale buffers
  clearStem(stemName: StemName): void {
    const nodes = this.stems.get(stemName);
    if (!nodes) return;
    nodes.activeSources.forEach(source => {
      try { source.stop(); } catch (_) {}
    });
    nodes.voiceBuffer = null;
    nodes.generatedBuffer = null;
    nodes.activeSources = [];
  }
}

// Singleton — all components share one instance, one AudioContext
export const audioEngine = new AudioEngine();
