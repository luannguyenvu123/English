import {
  theoryGroups as pronounGroups,
  masterRows,
  masterCols,
  kindLabel as pronounKindLabel,
  errLabel as pronounErrLabel,
} from './pronounTheory.js'
import { pronounQuestions } from './pronounQuestions.js'
import { demos as pronounDemos, directions, directionsVi } from './pronounDemo.js'
import { pronounFlashcards } from './pronounFlashcards.js'

import { nounGroups, nounMaster, nounKindLabel, nounErrLabel } from './nounTheory.js'
import { nounQuestions } from './nounQuestions.js'
import { nounDemos } from './nounDemo.js'
import { nounFlashcards } from './nounFlashcards.js'

import {
  adjectiveGroups,
  adjectiveMaster,
  adjectiveKindLabel,
  adjectiveErrLabel,
} from './adjectiveTheory.js'
import { adjectiveQuestions } from './adjectiveQuestions.js'
import { adjectiveDemos } from './adjectiveDemo.js'
import { adjectiveFlashcards } from './adjectiveFlashcards.js'

const pronounMaster = {
  label: 'Bảng đối chiếu — in ra dán bàn học',
  head: ['Người', ...masterCols.map((c) => c.label)],
  hints: ['', ...masterCols.map((c) => c.hint)],
  rows: masterRows.map((r) => [r.who, r.sub, r.obj, r.adj, r.pos, r.ref]),
}

export const topics = [
  {
    id: 'pronoun',
    label: 'Đại từ',
    en: 'Pronoun',
    subtitle: 'Vị trí · Cấu trúc cố định · Bẫy thường gặp',
    kindLabel: pronounKindLabel,
    errLabel: pronounErrLabel,
    master: pronounMaster,
    groups: pronounGroups,
    questions: pronounQuestions,
    flashcards: pronounFlashcards,
    demos: pronounDemos,
    directions,
    directionsVi,
  },
  {
    id: 'noun',
    label: 'Danh từ',
    en: 'Noun',
    subtitle: 'Vị trí · Dấu hiệu & cấu trúc · Bẫy thường gặp',
    kindLabel: nounKindLabel,
    errLabel: nounErrLabel,
    master: nounMaster,
    groups: nounGroups,
    questions: nounQuestions,
    flashcards: nounFlashcards,
    demos: nounDemos,
    directions,
    directionsVi,
  },
  {
    id: 'adjective',
    label: 'Tính từ',
    en: 'Adjective',
    subtitle: 'Vị trí · Dấu hiệu & cấu trúc · Bẫy thường gặp',
    kindLabel: adjectiveKindLabel,
    errLabel: adjectiveErrLabel,
    master: adjectiveMaster,
    groups: adjectiveGroups,
    questions: adjectiveQuestions,
    flashcards: adjectiveFlashcards,
    demos: adjectiveDemos,
    directions,
    directionsVi,
  },
]

export function getTopic(id) {
  return topics.find((t) => t.id === id) || topics[0]
}
