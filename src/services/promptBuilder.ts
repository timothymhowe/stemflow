import { Stem, StemName } from '../types';
import { STEM_ORDER } from '../store/reducer';

export function buildPrompt(targetStem: Stem, allStems: Stem[]): string {
  const targetIndex = STEM_ORDER.indexOf(targetStem.name as StemName);

  const priorContext = allStems
    .filter(s => {
      const idx = STEM_ORDER.indexOf(s.name as StemName);
      return idx < targetIndex && s.status === 'generated' && s.prompt;
    })
    .map(s => s.prompt!)
    .join('. ');

  const base = `Instrument: ${targetStem.name}. ${targetStem.transcript ?? ''}`.trim();
  return priorContext ? `${base}. Musical context: ${priorContext}` : base;
}
