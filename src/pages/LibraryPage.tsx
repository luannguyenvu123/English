import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SearchX, X } from 'lucide-react';
import { getAllDecks, smartDeckMeta, topicDecks, vocabCards } from '../data';
import { useProgress } from '../hooks/useProgress';
import { getDeckStatus, type DeckStatus } from '../utils/progress';
import { DeckCard } from '../components/DeckCard';
import { EmptyState } from '../components/EmptyState';
import { IpaText } from '../components/IpaText';
import { PosBadge } from '../components/PosBadge';
import { SpeakButton } from '../components/SpeakButton';

type StatusFilter = 'all' | DeckStatus;

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'new', label: 'Chưa học' },
  { value: 'learning', label: 'Đang học' },
  { value: 'mastered', label: 'Đã thuộc' },
];

function foldText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

export function LibraryPage() {
  const progress = useProgress();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') ?? '';
  const [query, setQuery] = useState(urlQuery);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  useEffect(() => {
    setQuery(urlQuery);
  }, [urlQuery]);

  const updateQuery = (value: string) => {
    setQuery(value);
    const next = new URLSearchParams(searchParams);
    if (value.trim()) next.set('q', value);
    else next.delete('q');
    setSearchParams(next, { replace: true });
  };

  const allDecks = useMemo(() => getAllDecks(progress), [progress]);

  const filteredDecks = useMemo(() => {
    const q = foldText(query);
    return allDecks.filter((deck) => {
      const status = getDeckStatus(deck, progress);
      if (statusFilter !== 'all' && status !== statusFilter) return false;
      if (!q) return true;
      return foldText(`${deck.title} ${deck.description}`).includes(q);
    });
  }, [allDecks, progress, query, statusFilter]);

  const smartDecks = filteredDecks.filter((deck) => deck.kind === 'smart');
  const topicDecksFiltered = filteredDecks.filter((deck) => deck.kind === 'topic');

  const wordMatches = useMemo(() => {
    const q = foldText(query);
    if (!q) return [];
    return vocabCards.filter((card) => {
      const haystack = foldText(
        `${card.term} ${card.aliases.join(' ')} ${card.meaning} ${card.collocation ?? ''}`
      );
      return haystack.includes(q);
    });
  }, [query]);

  const noDeckMatch = filteredDecks.length === 0;
  const noWordMatch = query.trim().length > 0 && wordMatches.length === 0;
  const isEmptyResult = noDeckMatch && noWordMatch;

  return (
    <div className="fade-up">
      <div className="mb-6">
        <span className="eyebrow">Thư viện</span>
        <h1 className="page-title mt-1">Tìm bộ thẻ phù hợp với bạn</h1>
        <p className="page-subtitle mt-2 max-w-[62ch]">
          {allDecks.length} bộ thẻ được chia theo chủ đề, cùng dùng chung kho từ vựng đã chọn lọc. Bạn cũng
          có thể gõ một từ tiếng Anh hoặc nghĩa tiếng Việt để tra cứu nhanh.
        </p>
      </div>

      <div className="library-toolbar">
        <div className="search-field">
          <Search className="search-field-icon h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => updateQuery(event.target.value)}
            placeholder="Tìm bộ thẻ, từ tiếng Anh hoặc nghĩa tiếng Việt..."
            aria-label="Tìm bộ thẻ hoặc từ vựng"
            autoFocus={searchParams.has('q')}
          />
          {query && (
            <button
              type="button"
              className="search-clear"
              onClick={() => updateQuery('')}
              aria-label="Xóa từ khóa tìm kiếm"
            >
              <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="filter-row" role="group" aria-label="Lọc bộ thẻ theo tiến độ">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              className={`chip ${statusFilter === filter.value ? 'is-active' : ''}`}
              aria-pressed={statusFilter === filter.value}
              onClick={() => setStatusFilter(filter.value)}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {isEmptyResult && (
        <EmptyState
          icon={<SearchX className="h-6 w-6" strokeWidth={2} aria-hidden="true" />}
          title="Không tìm thấy kết quả phù hợp"
          description="Thử một từ khóa ngắn hơn, bỏ bộ lọc tiến độ hoặc tìm bằng nghĩa tiếng Việt."
          action={
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                updateQuery('');
                setStatusFilter('all');
              }}
            >
              Xóa bộ lọc
            </button>
          }
        />
      )}

      {smartDecks.length > 0 && (
        <section aria-labelledby="smart-decks-heading">
          <div className="section-head">
            <div>
              <h2 id="smart-decks-heading" className="section-title">
                Bộ thẻ nhanh
              </h2>
              <p>Tự động cập nhật theo tiến độ học của bạn.</p>
            </div>
          </div>
          <div className="deck-grid">
            {smartDecks.map((deck) => (
              <DeckCard key={deck.id} deck={deck} progress={progress} />
            ))}
          </div>
        </section>
      )}

      {topicDecksFiltered.length > 0 && (
        <section className={smartDecks.length > 0 ? 'mt-10' : ''} aria-labelledby="topic-library-heading">
          <div className="section-head">
            <div>
              <h2 id="topic-library-heading" className="section-title">
                Bộ thẻ theo chủ đề
              </h2>
              <p>{topicDecks.length} chủ đề thiết thực, mỗi bộ đủ ngắn để học trong vài phiên.</p>
            </div>
          </div>
          <div className="deck-grid">
            {topicDecksFiltered.map((deck) => (
              <DeckCard key={deck.id} deck={deck} progress={progress} />
            ))}
          </div>
        </section>
      )}

      {query.trim() && (
        <section className="word-results" aria-labelledby="word-results-heading">
          <div className="section-head">
            <div>
              <h2 id="word-results-heading" className="section-title">
                Từ vựng phù hợp
              </h2>
              <p>
                {wordMatches.length > 0
                  ? `Tìm thấy ${wordMatches.length} từ khớp với “${query.trim()}”.`
                  : `Không có từ vựng nào khớp với “${query.trim()}”.`}
              </p>
            </div>
          </div>

          {wordMatches.length > 0 && (
            <>
              <div className="word-result-list">
                {wordMatches.slice(0, 12).map((card) => (
                  <div key={card.id} className="word-result">
                    <SpeakButton text={card.term} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="word-result-term">{card.term}</span>
                        <IpaText ipa={card.ipa} />
                        <PosBadge pos={card.pos} />
                        {card.aliases.length > 0 && (
                          <span className="text-[12px] text-[var(--text-3)]">
                            ({card.aliases.join(', ')})
                          </span>
                        )}
                      </div>
                      <div className="word-result-meaning">{card.meaning}</div>
                    </div>
                  </div>
                ))}
              </div>
              {wordMatches.length > 12 && (
                <p className="mt-3 text-[13px] text-[var(--text-3)]">
                  Còn {wordMatches.length - 12} từ khác. Gõ thêm vài chữ để thu hẹp kết quả.
                </p>
              )}
            </>
          )}
        </section>
      )}

      {!query.trim() && smartDecks.length === 0 && topicDecksFiltered.length === 0 && (
        <EmptyState
          icon={<SearchX className="h-6 w-6" strokeWidth={2} aria-hidden="true" />}
          title="Chưa có bộ thẻ nào ở trạng thái này"
          description="Hãy chọn bộ lọc khác hoặc bắt đầu học một bộ thẻ mới."
          action={
            <button type="button" className="btn btn-outline" onClick={() => setStatusFilter('all')}>
              Xem tất cả bộ thẻ
            </button>
          }
        />
      )}

      <p className="mt-10 text-center text-[12.5px] text-[var(--text-3)]">
        {smartDeckMeta.length} bộ thẻ nhanh và {topicDecks.length} bộ thẻ chủ đề · {vocabCards.length} thuật ngữ
      </p>
    </div>
  );
}
