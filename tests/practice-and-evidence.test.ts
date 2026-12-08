import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import arrest from '../src/content/cases/adult-cardiac-arrest.json' with { type: 'json' };
import { chapterPractice, practicePages } from '../src/lib/practice.ts';
import { caseSchema } from '../src/lib/schema.ts';

const built = (path: string) => readFileSync(`dist/${path}/index.html`, 'utf8');

describe('chapter practice', () => {
  it('exposes a practice route with a closed answer and a link back to the principle for each selected chapter', () => {
    for (const [slug, exercise] of Object.entries(chapterPractice)) {
      expect(built(`cases/${slug}`)).toContain(`href="/practice/${slug}/"`);
      const html = built(`practice/${slug}`);
      expect(html).toContain(`id="question-${exercise.questionId}"`);
      expect(html).toMatch(/<details>.*?class="answer".*?<\/details>/s);
      expect(html).toContain(`href="/cases/${slug}/#principle-`);
    }
  });

  it('only offers a paired exercise when both source chapters are included in the build', () => {
    const pages = practicePages([caseSchema.parse(arrest)]);
    expect(pages).toHaveLength(1);
    expect(pages[0].next).toBeUndefined();
    const first = built('practice/pressure-gradients-kidney');
    expect(first).toMatch(/class="answer".*?href="\/practice\/pressure-gradients-heart\/".*?<\/details>/s);
    expect(built('practice/pressure-gradients-heart')).toContain('id="question-cpp-two-catheters"');
  });
});

describe('claim-level evidence', () => {
  it('rejects missing sources and quotes that are missing or repeated', () => {
    const doc = structuredClone(arrest);
    const first = doc.treatmentApproach[0];
    first.evidence.referenceId = 'no-such-reference';
    expect(caseSchema.safeParse(doc).success).toBe(false);
    first.evidence.referenceId = 'aha-2025-algorithm';
    first.evidence.claim = 'A sentence that is absent.';
    expect(caseSchema.safeParse(doc).success).toBe(false);
    first.action += ' ' + first.evidence.claim + ' ' + first.evidence.claim;
    expect(caseSchema.safeParse(doc).success).toBe(false);
  });

  it('renders each annotated claim with its source and locator', () => {
    const html = built('cases/adult-cardiac-arrest');
    for (const { evidence } of arrest.treatmentApproach) {
      const source = arrest.references.find((r) => r.id === evidence.referenceId);
      expect(html).toContain(`href="${source?.url}" title="${evidence.locator}"`);
    }
    expect(html).toContain('Teaching interpretation.');
  });
});
