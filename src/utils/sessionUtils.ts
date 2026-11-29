export const newSessionId = () => crypto.randomUUID();
/** Plain-text share summary. No face data, ever. */
export const summaryText = (name: string, score: number) =>
  `I matched with ${name} on Pookie Match 💗 (${score}% visual similarity, just for fun!)`;
