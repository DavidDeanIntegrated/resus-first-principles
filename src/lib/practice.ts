import type { CaseDocument } from './schema.ts';

interface Exercise {
  title: string;
  questionId: string;
  context?: string;
  task?: string;
  debrief?: string;
}

export const chapterPractice: Readonly<Record<string, Exercise>> = {
  'shock-pressure-flow': {
    title: 'A pressure rise after a vasopressor',
    questionId: 'q-pressure-rise',
    task: 'Name one bedside observation that would change your judgment.',
    context: 'Patient B is a woman in her seventies with fever, confusion, and warm, flushed skin. The team is tracking her mean arterial pressure (MAP).',
  },
  'adult-cardiac-arrest': {
    title: 'Between chest compressions',
    questionId: 'cpp-relaxation-phase',
  },
  'acute-respiratory-failure': {
    title: 'Rising carbon dioxide',
    questionId: 'q-same-ve',
  },
  'cardiogenic-pulmonary-edema': {
    title: 'Hypoxemia after transfusion',
    questionId: 'q-define-transfer',
  },
  'physiologically-difficult-airway': {
    title: 'A change in saturation during intubation',
    questionId: 'q-curve-speed',
    context: 'The patient is apneic during laryngoscopy. The pulse oximeter has a reliable signal.',
  },
  'septic-shock': {
    title: 'Fever, confusion, and an elevated lactate',
    questionId: 'q-sepsis3-transfer',
  },
};

interface PracticePage extends Exercise {
  slug: string;
  chapter: CaseDocument;
  label: string;
  next?: { slug: string; label: string };
}

export function practicePages(chapters: CaseDocument[]): PracticePage[] {
  const pages: PracticePage[] = chapters.flatMap((chapter) => {
    const exercise = chapterPractice[chapter.slug];
    return exercise ? [{ ...exercise, slug: chapter.slug, chapter, label: 'Practice case' }] : [];
  });
  const shock = pages.find((page) => page.slug === 'shock-pressure-flow');
  const arrest = pages.find((page) => page.slug === 'adult-cardiac-arrest');
  if (shock && arrest) {
    const next = { slug: 'pressure-gradients-kidney', label: 'Compare two patients with different perfusion pressures' };
    shock.next = next;
    arrest.next = next;
    pages.push({
      slug: next.slug, chapter: shock.chapter, label: 'Paired exercise · Patient 1 of 2',
      title: 'The kidney in right heart failure', questionId: 'q-organ-gradient',
      task: 'Name the upstream and downstream pressures. What additional finding would help you assess renal perfusion?',
      next: { slug: 'pressure-gradients-heart', label: 'Continue to patient 2 · Cardiac arrest' },
    }, {
      slug: 'pressure-gradients-heart', chapter: arrest.chapter, label: 'Paired exercise · Patient 2 of 2',
      title: 'The heart during CPR', questionId: 'cpp-two-catheters',
      task: 'Which two pressures matter here? What else would you need to infer flow?',
      debrief: 'For the kidney, elevated venous pressure can narrow the driving gradient despite an apparently adequate arterial pressure. For the heart during CPR, compare aortic and right atrial pressures during relaxation. In either organ, resistance also matters. A pressure gradient alone cannot quantify blood flow.',
    });
  }
  return pages;
}
