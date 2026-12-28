import type { UserProgress, VocabSrsState } from '../types';

function newerSrs(a: VocabSrsState, b: VocabSrsState): VocabSrsState {
  const aTime = a.lastReviewedAt ? Date.parse(a.lastReviewedAt) : 0;
  const bTime = b.lastReviewedAt ? Date.parse(b.lastReviewedAt) : 0;
  if (aTime !== bTime) return aTime > bTime ? a : b;
  if (a.box !== b.box) return a.box > b.box ? a : b;
  return a.correctCount >= b.correctCount ? a : b;
}

function laterIso(a?: string, b?: string): string | undefined {
  if (!a) return b;
  if (!b) return a;
  return Date.parse(a) >= Date.parse(b) ? a : b;
}

/**
 * Gộp tiến độ giữa thiết bị và đám mây mà không mất dữ liệu:
 * - Đã thuộc / gắn sao: hợp nhất (union).
 * - SRS: chọn trạng thái ôn gần nhất; nếu bằng nhau chọn hộp cao hơn.
 * - Hoạt động theo ngày: lấy giá trị lớn nhất trong ngày (tránh cộng đôi).
 * - Kỷ lục Ghép cặp: lấy thời gian nhỏ nhất.
 * - Số phiên: lấy giá trị lớn nhất.
 * - Tùy chọn giao diện/phiên gần nhất: lấy từ bản được cập nhật sau hơn.
 */
export function mergeProgress(local: UserProgress, cloud: UserProgress): UserProgress {
  const vocabSrs: Record<string, VocabSrsState> = { ...cloud.vocabSrs };
  for (const [id, state] of Object.entries(local.vocabSrs)) {
    vocabSrs[id] = vocabSrs[id] ? newerSrs(state, vocabSrs[id]) : state;
  }

  const activityByDay: Record<string, number> = { ...cloud.activityByDay };
  for (const [day, count] of Object.entries(local.activityByDay)) {
    activityByDay[day] = Math.max(activityByDay[day] ?? 0, count);
  }

  const matchBestTimesMs: Record<string, number> = { ...cloud.matchBestTimesMs };
  for (const [deck, ms] of Object.entries(local.matchBestTimesMs)) {
    matchBestTimesMs[deck] =
      matchBestTimesMs[deck] === undefined ? ms : Math.min(matchBestTimesMs[deck], ms);
  }

  const localIsNewer = Date.parse(local.updatedAt ?? '') >= Date.parse(cloud.updatedAt ?? '');
  const newer = localIsNewer ? local : cloud;

  return {
    knownVocabIds: Array.from(new Set([...local.knownVocabIds, ...cloud.knownVocabIds])),
    starredVocabIds: Array.from(new Set([...local.starredVocabIds, ...cloud.starredVocabIds])),
    vocabSrs,
    activityByDay,
    matchBestTimesMs,
    sessionsCompleted: Math.max(local.sessionsCompleted, cloud.sessionsCompleted),
    themePreference: newer.themePreference,
    lastDeckId: newer.lastDeckId ?? local.lastDeckId ?? cloud.lastDeckId,
    updatedAt: laterIso(local.updatedAt, cloud.updatedAt),
  };
}
