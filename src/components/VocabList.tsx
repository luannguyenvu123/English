import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Layers, Search } from 'lucide-react';
import { getPosLabelVi, LESSON_THEMES } from '../constants/partOfSpeech';
import { storageService } from '../services/storage';
import { Badge, Card, EmptyState, Input, Select } from './ui';
import { LessonBadge, VocabPosBadge } from './PosBadge';
import { SpeakButton } from './SpeakButton';
import type { LessonId, VocabItem } from '../types';

interface VocabListProps {
  items: VocabItem[];
  fixedLessonId?: LessonId;
}

export function VocabList({ items, fixedLessonId }: VocabListProps) {
  const [search, setSearch] = useState('');
  const [posFilter, setPosFilter] = useState<string>('all');
  const [groupFilter, setGroupFilter] = useState<string>('all');
  const [lessonFilter, setLessonFilter] = useState<LessonId | 'all'>(fixedLessonId ?? 'all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'known' | 'unknown'>('all');
  const [knownIds, setKnownIds] = useState<string[]>(() => storageService.getProgress().knownVocabIds);

  const availablePos = useMemo(() => {
    const set = new Set(items.map((i) => i.pos));
    return Array.from(set).sort();
  }, [items]);

  const availableGroups = useMemo(() => {
    const set = new Set(items.map((i) => i.group).filter(Boolean));
    return Array.from(set);
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (lessonFilter !== 'all' && !item.lessonIds.includes(lessonFilter)) return false;
      if (posFilter !== 'all' && item.pos !== posFilter) return false;
      if (groupFilter !== 'all' && item.group !== groupFilter) return false;

      const isKnown = knownIds.includes(item.id);
      if (statusFilter === 'known' && !isKnown) return false;
      if (statusFilter === 'unknown' && isKnown) return false;

      if (q) {
        const hay = [item.term, ...item.aliases, item.meaningVi, item.collocation ?? '', item.note ?? '']
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, lessonFilter, posFilter, groupFilter, statusFilter, knownIds, search]);

  const handleToggleKnown = (id: string) => {
    const next = storageService.toggleKnownVocab(id);
    setKnownIds(next.knownVocabIds);
    window.dispatchEvent(new Event('app-progress-updated'));
  };

  const knownInScopeCount = useMemo(
    () => items.filter((item) => knownIds.includes(item.id)).length,
    [items, knownIds]
  );

  const studyUrl = useMemo(() => {
    const params = new URLSearchParams();
    const deck = lessonFilter !== 'all' ? lessonFilter : statusFilter === 'unknown' ? 'unknown' : 'all';
    params.set('deck', deck);
    if (posFilter !== 'all') params.set('pos', posFilter);
    if (groupFilter !== 'all') params.set('group', groupFilter);
    return `/study?${params.toString()}`;
  }, [lessonFilter, statusFilter, posFilter, groupFilter]);

  return (
    <div className="space-y-4">
      <Card className="p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-[var(--text-secondary)]">
            Hiển thị <strong className="font-mono-num text-[var(--text-primary)]">{filtered.length}</strong> /{' '}
            <span className="font-mono-num">{items.length}</span> từ &nbsp;•&nbsp; Đã thuộc:{' '}
            <strong className="font-mono-num text-[#065F46] dark:text-[#A7F3D0]">
              {knownInScopeCount}
            </strong>
          </p>

          <Link
            to={studyUrl}
            className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] px-3.5 py-2 sm:py-1.5 text-xs font-bold text-white transition-colors"
          >
            <Layers className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
            <span>Học bộ này</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="sm:col-span-2 lg:col-span-1">
            <Input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm từ tiếng Anh hoặc nghĩa..."
              aria-label="Tìm kiếm từ vựng"
              leftIcon={<Search className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />}
            />
          </div>

          {!fixedLessonId && (
            <Select
              aria-label="Lọc theo bài học"
              value={lessonFilter}
              onChange={(e) => setLessonFilter(e.target.value as LessonId | 'all')}
            >
              <option value="all">Tất cả bài học</option>
              {(['noun', 'pronoun', 'adjective', 'adverb'] as LessonId[]).map((id) => (
                <option key={id} value={id}>
                  Bài: {LESSON_THEMES[id].nameVi}
                </option>
              ))}
            </Select>
          )}

          <Select
            aria-label="Lọc theo loại từ"
            value={posFilter}
            onChange={(e) => setPosFilter(e.target.value)}
          >
            <option value="all">Tất cả loại từ</option>
            {availablePos.map((p) => (
              <option key={p} value={p}>
                {getPosLabelVi(p)}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Lọc theo nhóm từ"
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value)}
          >
            <option value="all">Tất cả nhóm từ</option>
            {availableGroups.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Lọc theo trạng thái thuộc"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'known' | 'unknown')}
          >
            <option value="all">Trạng thái: Tất cả</option>
            <option value="unknown">Chưa thuộc</option>
            <option value="known">Đã thuộc</option>
          </Select>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="h-6 w-6" strokeWidth={1.85} aria-hidden="true" />}
          title="Không tìm thấy từ vựng phù hợp"
          description="Thử xóa từ khóa tìm kiếm hoặc chọn lại bộ lọc bài học / loại từ."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((item) => {
            const isKnown = knownIds.includes(item.id);
            return (
              <div
                key={item.id}
                className={`rounded-xl border p-4 transition-colors ${
                  isKnown
                    ? 'border-[#A7F3D0] bg-[#ECFDF5]/45 dark:border-[#047857] dark:bg-[#052E16]/35'
                    : 'border-[var(--border-default)] bg-[var(--bg-surface)]'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2.5">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-lg font-bold text-[var(--text-primary)] break-words">
                        {item.term}
                        {item.collocation && (
                          <span className="ml-1 font-normal text-[var(--text-muted)]">
                            ({item.collocation})
                          </span>
                        )}
                      </span>
                      <VocabPosBadge pos={item.pos} />
                      {item.aliases.length > 0 && (
                        <span className="text-xs text-[var(--text-muted)]">
                          / {item.aliases.join(', ')}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-base font-medium text-[var(--text-secondary)] break-words">
                      {item.meaningVi}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <SpeakButton text={item.term} />
                    <button
                      type="button"
                      onClick={() => handleToggleKnown(item.id)}
                      className={`inline-flex min-h-[44px] sm:min-h-[34px] items-center gap-1 rounded-lg border px-3 sm:px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                        isKnown
                          ? 'border-[#047857] bg-[#047857] text-white dark:bg-[#059669] dark:border-[#059669]'
                          : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                      <span>{isKnown ? 'Đã thuộc' : 'Đánh dấu thuộc'}</span>
                    </button>
                  </div>
                </div>

                {(item.uncountable || item.isPerson || item.pluralForm || item.note || item.related.length > 0) && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {item.uncountable && <Badge variant="warning">Không đếm được</Badge>}
                    {item.isPerson && <Badge variant="accent">Chỉ người</Badge>}
                    {item.pluralForm && <Badge variant="neutral">Số nhiều: {item.pluralForm}</Badge>}
                    {item.note && <Badge variant="neutral">{item.note}</Badge>}
                    {item.related.length > 0 && (
                      <span className="rounded-md border border-[var(--border-default)] bg-[var(--bg-surface-muted)] px-2 py-0.5 text-xs text-[var(--text-secondary)]">
                        Liên quan:{' '}
                        {item.related
                          .map((r) => `${r.term}${r.pos ? ` (${r.pos})` : ''}${r.meaningVi ? `: ${r.meaningVi}` : ''}`)
                          .join(', ')}
                      </span>
                    )}
                  </div>
                )}

                {!fixedLessonId && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--border-default)]">
                    <span className="text-[11px] text-[var(--text-muted)] mr-1">{item.group}</span>
                    {item.lessonIds.map((lid) => (
                      <LessonBadge key={lid} lessonId={lid} />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
