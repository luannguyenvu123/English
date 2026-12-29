import { describe, expect, it } from 'vitest';
import { mergeProgress } from './mergeProgress';
import type { UserProgress } from '../types';

const base: UserProgress = {
  knownVocabIds: ['a'],
  starredVocabIds: ['a'],
  vocabSrs: {
    a: {
      box: 2,
      dueAt: '2026-12-29T00:00:00.000Z',
      correctCount: 2,
      wrongCount: 1,
      lastReviewedAt: '2026-12-28T08:00:00.000Z',
    },
  },
  themePreference: 'light',
  lastDeckId: 'office',
  activityByDay: { '2026-12-28': 5 },
  matchBestTimesMs: { office: 30000 },
  sessionsCompleted: 3,
  updatedAt: '2026-12-28T08:00:00.000Z',
};

describe('mergeProgress', () => {
  it('gộp tiến độ hai thiết bị không mất dữ liệu', () => {
    const cloud: UserProgress = {
      knownVocabIds: ['b'],
      starredVocabIds: [],
      vocabSrs: {
        a: {
          box: 1,
          dueAt: '2026-12-28T09:00:00.000Z',
          correctCount: 1,
          wrongCount: 2,
          lastReviewedAt: '2026-12-28T07:00:00.000Z',
        },
        b: {
          box: 4,
          dueAt: '2027-01-04T00:00:00.000Z',
          correctCount: 4,
          wrongCount: 0,
          lastReviewedAt: '2026-12-28T09:00:00.000Z',
        },
      },
      themePreference: 'dark',
      lastDeckId: 'travel',
      activityByDay: { '2026-12-28': 7, '2026-12-27': 2 },
      matchBestTimesMs: { office: 42000, travel: 25000 },
      sessionsCompleted: 5,
      updatedAt: '2026-12-28T09:00:00.000Z',
    };

    const merged = mergeProgress(base, cloud);
    expect(merged.knownVocabIds).toEqual(['b']); // bản cập nhật sau hơn thắng
    expect(merged.starredVocabIds).toEqual([]);
    expect(merged.vocabSrs.a.box).toBe(2); // trạng thái ôn mới hơn thắng
    expect(merged.vocabSrs.b.box).toBe(4);
    expect(merged.activityByDay).toEqual({ '2026-12-27': 2, '2026-12-28': 7 });
    expect(merged.matchBestTimesMs).toEqual({ office: 30000, travel: 25000 });
    expect(merged.sessionsCompleted).toBe(5);
    expect(merged.themePreference).toBe('dark'); // bản cập nhật sau hơn thắng
    expect(merged.lastDeckId).toBe('travel');
    expect(merged.updatedAt).toBe('2026-12-28T09:00:00.000Z');
  });

  it('bỏ đánh dấu "đã thuộc" / "gắn sao" được đồng bộ theo bản mới hơn', () => {
    const cloud: UserProgress = {
      ...base,
      knownVocabIds: ['access-n'],
      starredVocabIds: ['access-n'],
      updatedAt: '2026-12-28T08:00:00.000Z',
    };
    const localAfterUnmark: UserProgress = {
      ...base,
      knownVocabIds: [],
      starredVocabIds: [],
      updatedAt: '2026-12-28T09:00:00.000Z',
    };

    const merged = mergeProgress(localAfterUnmark, cloud);
    expect(merged.knownVocabIds).toEqual([]);
    expect(merged.starredVocabIds).toEqual([]);
  });
});
