/** A single paragraph, or one string per paragraph. */
export type ProseText = string | readonly string[];

/** A named paragraph keeps its figure attached when an editor changes the wording or order. */
export type Paragraph = string | { id: string; text: string };

export function paragraphText(paragraph: Paragraph): string {
  return typeof paragraph === 'string' ? paragraph : paragraph.text;
}

export function asParagraphs(text: string | readonly Paragraph[]): string[] {
  return typeof text === 'string' ? [text] : text.map(paragraphText);
}

/** Split a committed explanation into its first sentence and the remainder. */
export function splitLead(text: string): { lead: string; rest: string } {
  const trimmed = text.trim();
  const match = /^[\s\S]*?[.!?](?=\s|$)/.exec(trimmed);
  if (!match || match[0].length === trimmed.length) {
    return { lead: trimmed, rest: '' };
  }
  return {
    lead: match[0].trim(),
    rest: trimmed.slice(match[0].length).trim(),
  };
}
