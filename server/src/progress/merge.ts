export interface VocabSrsState {
  box: number;
  dueAt: string;
  correctCount: number;
  wrongCount: number;
  lastReviewedAt?: string;
}

export interface UserProgressPayload {
  knownVocabIds?: string[];
  starredVocabIds?: string[];
  vocabSrs?: Record<string, VocabSrsState>;
  themePreference?: string;
  lastDeckId?: string | null;
  activityByDay?: Record<string, number>;
  matchBestTimesMs?: Record<string, number>;
  sessionsCompleted?: number;
  updatedAt?: string;
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function asNumberMap(value: unknown): Record<string, number> {
  const result: Record<string, number> = {};
  if (!value || typeof value !== 'object') return result;
  for (const [key, count] of Object.entries(value as Record<string, unknown>)) {
    if (typeof count === 'number' && Number.isFinite(count) && count > 0) result[key] = count;
  }
  return result;
}

function asSrsMap(value: unknown): Record<string, VocabSrsState> {
  const result: Record<string, VocabSrsState> = {};
  if (!value || typeof value !== 'object') return result;
  for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
    if (!item || typeof item !== 'object') continue;
    const s = item as Record<string, unknown>;
    if (typeof s.box !== 'number' || typeof s.dueAt !== 'string') continue;
    result[key] = {
      box: s.box,
      dueAt: s.dueAt,
      correctCount: typeof s.correctCount === 'number' ? s.correctCount : 0,
      wrongCount: typeof s.wrongCount === 'number' ? s.wrongCount : 0,
      lastReviewedAt: typeof s.lastReviewedAt === 'string' ? s.lastReviewedAt : undefined,
    };
  }
  return result;
}

function newerSrs(a: VocabSrsState, b: VocabSrsState): VocabSrsState {
  const aTime = a.lastReviewedAt ? Date.parse(a.lastReviewedAt) : 0;
  const bTime = b.lastReviewedAt ? Date.parse(b.lastReviewedAt) : 0;
  if (aTime !== bTime) return aTime > bTime ? a : b;
  if (a.box !== b.box) return a.box > b.box ? a : b;
  return a.correctCount >= b.correctCount ? a : b;
}

/** Giống mergeProgress.ts ở frontend: gộp hai bản tiến độ không mất dữ liệu. */
export function mergeProgressPayload(
  local: UserProgressPayload,
  cloud: UserProgressPayload
): UserProgressPayload {
  const vocabSrs = asSrsMap(cloud.vocabSrs);
  for (const [id, state] of Object.entries(asSrsMap(local.vocabSrs))) {
    vocabSrs[id] = vocabSrs[id] ? newerSrs(state, vocabSrs[id]) : state;
  }

  const activityByDay = asNumberMap(cloud.activityByDay);
  for (const [day, count] of Object.entries(asNumberMap(local.activityByDay))) {
    activityByDay[day] = Math.max(activityByDay[day] ?? 0, count);
  }

  const matchBestTimesMs = asNumberMap(cloud.matchBestTimesMs);
  for (const [deck, ms] of Object.entries(asNumberMap(local.matchBestTimesMs))) {
    matchBestTimesMs[deck] =
      matchBestTimesMs[deck] === undefined ? ms : Math.min(matchBestTimesMs[deck], ms);
  }

  const localTime = local.updatedAt ? Date.parse(local.updatedAt) : 0;
  const cloudTime = cloud.updatedAt ? Date.parse(cloud.updatedAt) : 0;
  const newer = localTime >= cloudTime ? local : cloud;

  return {
    // Bỏ đánh dấu "đã thuộc" / "gắn sao" phải được đồng bộ: bản cập nhật sau hơn thắng
    // (union sẽ làm cho việc bỏ đánh dấu không bao giờ có tác dụng).
    knownVocabIds: asStringArray(newer.knownVocabIds),
    starredVocabIds: asStringArray(newer.starredVocabIds),
    vocabSrs,
    activityByDay,
    matchBestTimesMs,
    sessionsCompleted: Math.max(local.sessionsCompleted ?? 0, cloud.sessionsCompleted ?? 0),
    themePreference: newer.themePreference ?? local.themePreference ?? cloud.themePreference,
    lastDeckId: newer.lastDeckId ?? local.lastDeckId ?? cloud.lastDeckId ?? null,
    updatedAt: new Date(Math.max(localTime, cloudTime, Date.now())).toISOString(),
  };
}
