export interface EvidenceSource {
  id: string;
  title: string;
  citation: string;
  url: string;
  note: string;
}

export interface PresentBiasEvidence {
  /** Required list of primary sources; keep as TODO placeholders until manually verified. */
  sources: EvidenceSource[];
  lastUpdated: string;
}

export const PRESENT_BIAS_EVIDENCE: PresentBiasEvidence = {
  sources: [
    {
      id: 'source-1',
      title: 'TODO: Add verified peer-reviewed source title',
      citation: 'TODO: Author(s), Year, Journal / Publisher',
      url: 'TODO',
      note: 'TODO: Summarize verified methodology or finding after reviewing the primary source.',
    },
    {
      id: 'source-2',
      title: 'TODO: Add verified source on hyperbolic / quasi-hyperbolic discounting',
      citation: 'TODO: Author(s), Year, Journal / Publisher',
      url: 'TODO',
      note: 'TODO: Add verified citation details only after reading the original paper.',
    },
  ],
  lastUpdated: 'December 12, 2026',
};
