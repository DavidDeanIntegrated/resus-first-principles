import { z } from 'zod';
import records from '../data/chapter-reviews.json' with { type: 'json' };

const sourceNote = z.string().trim().min(1).optional();
export const reviewSchema = z.discriminatedUnion('status', [
  z.strictObject({ status: z.literal('awaiting-review'), sourceNote }),
  z.strictObject({
    status: z.literal('reviewed'),
    reviewer: z.string().trim().min(1),
    reviewedOn: z.iso.date(),
    sourceNote,
  }),
]);

const reviews = z.record(z.string(), reviewSchema).parse(records);

export function chapterReview(slug: string, legacyNote?: string): string {
  const review = reviews[slug];
  if (!review) return legacyNote ?? 'Physician review status unrecorded.';
  return formatReview(review);
}

export function formatReview(review: z.infer<typeof reviewSchema>): string {
  const status = review.status === 'reviewed'
    ? `Reviewed by ${review.reviewer} on ${review.reviewedOn}.`
    : 'Awaiting independent physician review.';
  return [status, review.sourceNote].filter(Boolean).join(' ');
}
