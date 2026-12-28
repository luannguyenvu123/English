import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  Check,
  LayoutGrid,
  Layers,
  ListChecks,
  Search,
  SearchX,
  Star,
} from 'lucide-react';
import { resolveDeck } from '../data';
import { notifyProgressUpdated, storageService } from '../services/storage';
import { useProgress } from '../hooks/useProgress';
import { getDeckProgress } from '../utils/progress';
import { DeckIcon } from '../components/DeckIcon';
import { EmptyState } from '../components/EmptyState';
import { IpaText } from '../components/IpaText';
import { PosBadge } from '../components/PosBadge';
import { SpeakButton } from '../components/SpeakButton';

type TermFilter = 'all' | 'unknown' | 'known' | 'starred';

const TERM_FILTERS: { value: TermFilter; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'unknown', label: 'Chưa thuộc' },
  { value: 'known', label: 'Đã thuộc' },
  { value: 'starred', label: 'Gắn sao' },
];

const PAGE_SIZE = 20;

function foldText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

export function DeckPage() {
  const { deckId } = useParams();
  const progress = useProgress();
  const deck = useMemo(() => resolveDeck(deckId, progress), [deckId, progress]);

  const [termQuery, setTermQuery] = useState('');
  const [termFilter, setTermFilter] = useState<TermFilter>('all');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [termQuery, termFilter, deckId]);

  const filteredCards = useMemo(() => {
    if (!deck) return [];
    const q = foldText(termQuery);
    const knownSet = new Set(progress.knownVocabIds);
    const starredSet = new Set(progress.starredVocabIds);
    return deck.cards.filter((card) => {
      if (termFilter === 'unknown' && knownSet.has(card.id)) return false;
      if (termFilter === 'known' && !knownSet.has(card.id)) return false;
      if (termFilter === 'starred' && !starredSet.has(card.id)) return false;
      if (!q) return true;
      const haystack = foldText(
        `${card.term} ${card.aliases.join(' ')} ${card.meaning} ${card.collocation ?? ''}`
      );
      return haystack.includes(q);
    });
  }, [deck, termQuery, termFilter, progress.knownVocabIds, progress.starredVocabIds]);

  if (!deck) {
    return (
      <EmptyState
        icon={<SearchX className="h-6 w-6" strokeWidth={2} aria-hidden="true" />}
        title="Không tìm thấy bộ thẻ"
        description="Bộ thẻ này không tồn tại hoặc đã bị thay đổi. Hãy quay lại thư viện để chọn bộ thẻ khác."
        action={
          <Link to="/library" className="btn btn-primary">
            Về thư viện
          </Link>
        }
      />
    );
  }

  const stats = getDeckProgress(deck, progress);
  const knownSet = new Set(progress.knownVocabIds);
  const starredSet = new Set(progress.starredVocabIds);
  const isEmpty = deck.cards.length === 0;

  const handleToggleKnown = (cardId: string) => {
    storageService.toggleKnownVocab(cardId);
    notifyProgressUpdated();
  };

  const handleToggleStar = (cardId: string) => {
    storageService.toggleStarredVocab(cardId);
    notifyProgressUpdated();
  };

  const visibleCards = filteredCards.slice(0, visibleCount);

  return (
    <div className="fade-up">
      <Link to="/library" className="breadcrumb">
        <ArrowLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        Thư viện
      </Link>

      <section className="card deck-hero">
        <div className="deck-hero-main">
          <DeckIcon icon={deck.icon} accent={deck.accent} size="lg" filledStar />
          <div className="min-w-0">
            <h1 className="deck-hero-title">{deck.title}</h1>
            <p className="deck-hero-desc">{deck.description}</p>
            <div className="deck-hero-meta">
              <span className="tabular">{stats.total} thuật ngữ</span>
              <span aria-hidden="true">·</span>
              <span className="tabular">
                Đã thuộc {stats.mastered}/{stats.total}
              </span>
              {stats.due > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="badge badge-warning">{stats.due} từ cần ôn</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="w-full shrink-0 sm:w-[232px]">
          <div className="mb-2 flex items-end justify-between gap-2">
            <span className="text-[12.5px] font-semibold text-[var(--text-3)]">Tiến độ bộ thẻ</span>
            <span className="text-[22px] font-extrabold leading-none tracking-[-0.03em] tabular">
              {stats.masteredPct}%
            </span>
          </div>
          <div className="progress-track">
            <div
              className={`progress-fill ${stats.total > 0 && stats.mastered === stats.total ? 'is-success' : ''}`}
              style={{ width: `${stats.masteredPct}%` }}
            />
          </div>
          <Link to={`/sets/${deck.id}/learn`} className="btn btn-primary btn-block mt-4">
            Học ngay
            <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      </section>

      {isEmpty ? (
        deck.id === 'due' ? (
          <EmptyState
            icon={<Check className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />}
            title="Hôm nay bạn đã ôn xong"
            description="Không còn từ nào đến hạn ôn. Bạn có thể khám phá bộ thẻ mới hoặc luyện nhanh toàn bộ kho từ vựng."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Link to="/sets/all/learn" className="btn btn-primary">
                  Học từ mới
                </Link>
                <Link to="/library" className="btn btn-outline">
                  Xem bộ thẻ khác
                </Link>
              </div>
            }
          />
        ) : (
          <EmptyState
            icon={<Star className="h-6 w-6" strokeWidth={2} aria-hidden="true" />}
            title="Chưa có từ nào được gắn sao"
            description="Nhấn biểu tượng ngôi sao bên cạnh một từ trong bất kỳ bộ thẻ nào để lưu vào đây và xem lại khi cần."
            action={
              <Link to="/library" className="btn btn-primary">
                Khám phá bộ thẻ
              </Link>
            }
          />
        )
      ) : (
        <>
          <section className="mode-grid" aria-label="Chọn chế độ học">
            <Link to={`/sets/${deck.id}/learn`} className="mode-card is-primary">
              <span className="icon-tile accent-blue">
                <Brain className="h-[21px] w-[21px]" strokeWidth={2} aria-hidden="true" />
              </span>
              <div>
                <h2 className="mode-card-title">Học</h2>
                <p className="mode-card-desc">Trắc nghiệm thích ứng, lặp lại từ chưa nhớ ngay trong phiên.</p>
              </div>
              <span className="mode-card-cta">
                Bắt đầu học <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
              </span>
            </Link>

            <Link to={`/sets/${deck.id}/flashcards`} className="mode-card accent-blue">
              <span className="icon-tile accent-blue">
                <Layers className="h-[21px] w-[21px]" strokeWidth={2} aria-hidden="true" />
              </span>
              <div>
                <h2 className="mode-card-title">Thẻ ghi nhớ</h2>
                <p className="mode-card-desc">Lật thẻ Anh – Việt, tự đánh giá mức độ ghi nhớ của bạn.</p>
              </div>
              <span className="mode-card-cta">
                Lật thẻ <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
              </span>
            </Link>

            <Link to={`/sets/${deck.id}/test`} className="mode-card accent-emerald">
              <span className="icon-tile accent-emerald">
                <ListChecks className="h-[21px] w-[21px]" strokeWidth={2} aria-hidden="true" />
              </span>
              <div>
                <h2 className="mode-card-title">Kiểm tra</h2>
                <p className="mode-card-desc">Trắc nghiệm, đúng/sai và tự luận trong một bài kiểm tra ngắn.</p>
              </div>
              <span className="mode-card-cta">
                Làm bài kiểm tra <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
              </span>
            </Link>

            <Link to={`/sets/${deck.id}/match`} className="mode-card accent-amber">
              <span className="icon-tile accent-amber">
                <LayoutGrid className="h-[21px] w-[21px]" strokeWidth={2} aria-hidden="true" />
              </span>
              <div>
                <h2 className="mode-card-title">Ghép cặp</h2>
                <p className="mode-card-desc">Nối từ với nghĩa thật nhanh, tính giờ và lưu kỷ lục cá nhân.</p>
              </div>
              <span className="mode-card-cta">
                Chơi ghép cặp <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
              </span>
            </Link>
          </section>

          <section className="card terms-panel" aria-labelledby="terms-heading">
            <div className="terms-toolbar">
              <div>
                <h2 id="terms-heading" className="section-title text-[18px]">
                  Danh sách thuật ngữ
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[var(--text-3)]">
                  Hiển thị {filteredCards.length}/{stats.total} thuật ngữ
                </p>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <div className="search-field">
                  <Search className="search-field-icon h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  <input
                    type="search"
                    value={termQuery}
                    onChange={(event) => setTermQuery(event.target.value)}
                    placeholder="Tìm trong bộ thẻ..."
                    aria-label="Tìm thuật ngữ trong bộ thẻ"
                  />
                </div>
                <div className="filter-row flex-nowrap overflow-x-auto pb-0.5">
                  {TERM_FILTERS.map((filter) => (
                    <button
                      key={filter.value}
                      type="button"
                      className={`chip ${termFilter === filter.value ? 'is-active' : ''}`}
                      aria-pressed={termFilter === filter.value}
                      onClick={() => setTermFilter(filter.value)}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {filteredCards.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <p className="text-[15px] font-semibold">Không có thuật ngữ nào khớp</p>
                <p className="mt-1 text-[13.5px] text-[var(--text-2)]">
                  Thử từ khóa khác hoặc bỏ bộ lọc để xem toàn bộ danh sách.
                </p>
                <button
                  type="button"
                  className="btn btn-outline btn-sm mt-4"
                  onClick={() => {
                    setTermQuery('');
                    setTermFilter('all');
                  }}
                >
                  Xóa bộ lọc
                </button>
              </div>
            ) : (
              <>
                <div>
                  {visibleCards.map((card, idx) => {
                    const isKnown = knownSet.has(card.id);
                    const isStarred = starredSet.has(card.id);
                    const index = idx + 1;
                    const subParts: string[] = [];
                    if (card.collocation) subParts.push(`Thường đi với: ${card.collocation}`);
                    if (card.aliases.length > 0) subParts.push(`Còn gọi: ${card.aliases.join(', ')}`);

                    return (
                      <div key={card.id} className="word-row">
                        <span className="word-row-index">{index}</span>

                        <div className="min-w-0">
                          <div className="word-row-term">
                            <strong>{card.term}</strong>
                            <IpaText ipa={card.ipa} />
                            <PosBadge pos={card.pos} />
                          </div>
                          {subParts.length > 0 && (
                            <span className="word-row-sub">{subParts.join(' · ')}</span>
                          )}
                        </div>

                        <p className="word-row-meaning">{card.meaning}</p>

                        <div className="word-row-actions">
                          <SpeakButton text={card.term} />
                          <button
                            type="button"
                            className={`icon-btn ${isStarred ? 'is-starred' : ''}`}
                            aria-label={isStarred ? `Bỏ gắn sao từ ${card.term}` : `Gắn sao từ ${card.term}`}
                            aria-pressed={isStarred}
                            title={isStarred ? 'Bỏ gắn sao' : 'Gắn sao để xem lại'}
                            onClick={() => handleToggleStar(card.id)}
                          >
                            <Star
                              className={`h-[18px] w-[18px] ${isStarred ? 'fill-current' : ''}`}
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                          </button>
                          <button
                            type="button"
                            className={`icon-btn ${isKnown ? 'is-known' : ''}`}
                            aria-label={
                              isKnown
                                ? `Bỏ đánh dấu đã thuộc từ ${card.term}`
                                : `Đánh dấu đã thuộc từ ${card.term}`
                            }
                            aria-pressed={isKnown}
                            title={isKnown ? 'Đã thuộc — nhấn để bỏ đánh dấu' : 'Đánh dấu đã thuộc'}
                            onClick={() => handleToggleKnown(card.id)}
                          >
                            <Check className="h-[18px] w-[18px]" strokeWidth={2.2} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {filteredCards.length > visibleCount && (
                  <div className="terms-footer">
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                    >
                      Xem thêm {Math.min(PAGE_SIZE, filteredCards.length - visibleCount)} thuật ngữ
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        </>
      )}
    </div>
  );
}
