import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { chapterReview, formatReview, reviewSchema } from '../src/lib/chapter-review.ts';

describe('chapter review', () => {
  it('requires a named reviewer and calendar date for sign-off', () => {
    const signed = { status: 'reviewed', reviewer: 'Example Reviewer', reviewedOn: '2026-03-01' };
    expect(formatReview(reviewSchema.parse(signed))).toBe('Reviewed by Example Reviewer on 2026-03-01.');
    expect(reviewSchema.safeParse({ ...signed, reviewer: ' ' }).success).toBe(false);
    expect(reviewSchema.safeParse({ ...signed, reviewedOn: '2026-02-30' }).success).toBe(false);
    expect(reviewSchema.safeParse({ ...signed, status: 'awaiting-review' }).success).toBe(false);
  });

  it('keeps older review notes and distinguishes an unrecorded status', () => {
    expect(chapterReview('legacy', 'Source check pending.')).toBe('Source check pending.');
    expect(chapterReview('legacy')).toBe('Physician review status unrecorded.');
  });

  it('shows each published record on the index and corresponding case with both navigation targets', () => {
    const home = readFileSync('dist/index.html', 'utf8');
    const items = Array.from(home.matchAll(/<li>([\s\S]*?)<\/li>/g), (match) => match[1]);
    for (const slug of readdirSync('dist/cases')) {
      const chapter = JSON.parse(readFileSync(`src/content/cases/${slug}.json`, 'utf8'));
      const label = chapterReview(slug, chapter.reviewNote);
      const page = readFileSync(`dist/cases/${slug}/index.html`, 'utf8');
      const listing = items.find((li) => li.includes(`href="/cases/${slug}"`));
      expect(listing, slug).toContain(label);
      expect(page, slug).toContain(label);
      const contents = page.match(/<nav class="toc-dock"[\s\S]*?<\/nav>/)?.[0];
      const targets = chapter.references?.length ? ['treatment-heading', 'references-heading'] : ['treatment-heading'];
      for (const target of targets) {
        expect(contents).toContain(`href="#${target}"`);
        expect(page).toContain(`id="${target}"`);
      }
    }
  });
});
