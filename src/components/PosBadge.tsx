import { LESSON_THEMES, getVocabPosBadgeClass } from '../constants/partOfSpeech';
import type { LessonId } from '../types';

export function LessonBadge({ lessonId }: { lessonId: LessonId }) {
  const theme = LESSON_THEMES[lessonId];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-bold ${theme.badge}`}
    >
      <span>{theme.nameVi}</span>
    </span>
  );
}

export function VocabPosBadge({ pos }: { pos: string }) {
  return (
    <span
      className={`font-mono-num inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-bold uppercase tracking-wide ${getVocabPosBadgeClass(pos)}`}
    >
      {pos}
    </span>
  );
}
