import type { MatchState } from '../engine';

/** Bütün görünümler aynı maç durumunu okur; durum değiştirmez. tick her karede artar. */
export type RendererProps = { state: MatchState; tick: number; homeColor: string };
export type ViewId = 'A' | 'B' | 'C';
