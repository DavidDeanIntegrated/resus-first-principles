import { paragraphText, type Paragraph } from './prose.ts';
import { physiologyFigures } from './physiology-figures.ts';

/** Figures the presentation layer places inside a principle. */
export const placedFigureIds = [
  ...physiologyFigures.map((figure) => figure.id),
  'reversible-cause-overlap',
  'coronary-circuit',
  'pressure-pairs',
  'compression-release',
  'pressure-gradient',
] as const;

export type PlacedFigureId = (typeof placedFigureIds)[number];

export interface ProseGroup {
  paragraphs: string[];
  figures: readonly PlacedFigureId[];
}

/** Primer figures anchored to one source paragraph. They are not physiology assets. */
const primerInline = [
  {
    id: 'coronary-circuit',
    principleId: 'coronary-cerebral-perfusion',
    paragraphId: 'coronary-oxygen-extraction',
  },
  {
    id: 'pressure-pairs',
    principleId: 'coronary-cerebral-perfusion',
    paragraphId: 'coronary-pressure-equation',
  },
  {
    id: 'compression-release',
    principleId: 'coronary-cerebral-perfusion',
    paragraphId: 'compression-and-release',
  },
  {
    id: 'pressure-gradient',
    principleId: 'coronary-cerebral-perfusion',
    paragraphId: 'heart-and-brain-gradients',
  },
] as const satisfies readonly {
  id: PlacedFigureId;
  principleId: string;
  paragraphId: string;
}[];

/** Figures that follow the whole prose block, before causes and questions. */
export function figuresForPrinciple(id: string): readonly PlacedFigureId[] {
  const physiology = physiologyFigures
    .filter((figure) => figure.principleId === id && !figure.paragraphId)
    .map((figure) => figure.id);
  if (id === 'reversible-causes') return [...physiology, 'reversible-cause-overlap'];
  return physiology;
}

const inlinePlacements = [...physiologyFigures.filter((figure) => figure.paragraphId), ...primerInline];

export function inlineFiguresAfter(principleId: string, paragraph: Paragraph): readonly PlacedFigureId[] {
  if (typeof paragraph === 'string') return [];
  return inlinePlacements
    .filter((figure) => figure.principleId === principleId && figure.paragraphId === paragraph.id)
    .map((figure) => figure.id);
}

export function inlineAnchorErrors(principleId: string, paragraphs: readonly Paragraph[]): string[] {
  return inlinePlacements.flatMap((figure) => {
    if (figure.principleId !== principleId) return [];
    const hits = paragraphs.filter((p) => typeof p !== 'string' && p.id === figure.paragraphId);
    return hits.length === 1 ? [] : [`${figure.id} needs one paragraph "${figure.paragraphId}" in ${principleId}, found ${hits.length}`];
  });
}

/**
 * Keep paragraph order, and close a group where a figure is anchored.
 * `visibleText` returns the words that actually render for that source paragraph.
 */
export function groupParagraphs(
  paragraphs: readonly Paragraph[],
  visibleText: (paragraph: string, index: number) => string,
  figuresAfter: (paragraph: Paragraph) => readonly PlacedFigureId[],
): ProseGroup[] {
  const groups: ProseGroup[] = [];
  let bucket: string[] = [];
  paragraphs.forEach((paragraph, index) => {
    const visible = visibleText(paragraphText(paragraph), index);
    if (visible.length > 0) bucket.push(visible);
    const figures = figuresAfter(paragraph);
    if (figures.length > 0) {
      groups.push({ paragraphs: bucket, figures });
      bucket = [];
    }
  });
  if (bucket.length > 0) groups.push({ paragraphs: bucket, figures: [] });
  return groups;
}
