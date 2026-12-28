import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  Cloud,
  CheckCircle2,
  ChevronRight,
  Flame,
  RotateCcw,
  Target,
  TriangleAlert,
} from 'lucide-react';
import { resolveDeck, topicDecks } from '../data';
import { notifyProgressUpdated, storageService } from '../services/storage';
import { useProgress } from '../hooks/useProgress';
import { getDeckProgress, getOverallStats, getTrickyCards } from '../utils/progress';
import { getLastSevenDays } from '../utils/date';
import { DeckIcon } from '../components/DeckIcon';
import { IpaText } from '../components/IpaText';
import { PosBadge } from '../components/PosBadge';
import { SpeakButton } from '../components/SpeakButton';

export function ProgressPage() {
  const progress = useProgress();
  const [confirmReset, setConfirmReset] = useState(false);

  const stats = useMemo(() => getOverallStats(progress), [progress]);
  const days = useMemo(() => getLastSevenDays(progress.activityByDay), [progress.activityByDay]);
  const maxActivity = Math.max(1, ...days.map((day) => day.count));
  const trickyCards = useMemo(() => getTrickyCards(progress, 6), [progress]);

  const deckRows = useMemo(
    () =>
      topicDecks.map((definition) => {
        const deck = resolveDeck(definition.id, progress)!;
        return { deck, stats: getDeckProgress(deck, progress) };
      }),
    [progress]
  );

  const handleReset = () => {
    storageService.resetAll();
    notifyProgressUpdated();
    setConfirmReset(false);
  };

  return (
    <div className="fade-up">
      <div className="mb-6">
        <span className="eyebrow">Tiến độ</span>
        <h1 className="page-title mt-1">Hành trình từ vựng của bạn</h1>
        <p className="page-subtitle mt-2 max-w-[60ch]">
          Mỗi lượt ôn đều được ghi nhận. Những từ bạn chưa nhớ sẽ tự động quay lại vào thời điểm thích hợp
          để bạn nhớ lâu hơn.
        </p>
      </div>

      <section className="stats-grid" aria-label="Thống kê tổng quan">
        <div className="stat-card accent-emerald">
          <span className="stat-icon">
            <CheckCircle2 className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="stat-value tabular">
            {stats.mastered}
            <span className="text-[15px] font-semibold text-[var(--text-3)]">/{stats.total}</span>
          </span>
          <span className="stat-label">Từ đã thuộc</span>
        </div>

        <div className="stat-card accent-amber">
          <span className="stat-icon">
            <CalendarClock className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="stat-value tabular">{stats.dueToday}</span>
          <span className="stat-label">Từ cần ôn hôm nay</span>
        </div>

        <div className="stat-card accent-blue">
          <span className="stat-icon">
            <BookOpen className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="stat-value tabular">{stats.learning}</span>
          <span className="stat-label">Từ đang học dở</span>
        </div>

        <div className="stat-card accent-violet">
          <span className="stat-icon">
            <Target className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="stat-value tabular">
            {stats.accuracyPct !== null ? `${stats.accuracyPct}%` : '—'}
          </span>
          <span className="stat-label">Độ chính xác</span>
        </div>
      </section>

      <div className="progress-columns">
        <section className="card card-pad" aria-labelledby="deck-progress-heading">
          <div className="section-head">
            <div>
              <h2 id="deck-progress-heading" className="section-title text-[18px]">
                Tiến độ theo bộ thẻ
              </h2>
              <p>{stats.masteredPct}% toàn bộ kho từ vựng đã thuộc.</p>
            </div>
          </div>

          <div>
            {deckRows.map(({ deck, stats: deckStats }) => (
              <Link key={deck.id} to={`/sets/${deck.id}`} className="deck-progress-row">
                <DeckIcon icon={deck.icon} accent={deck.accent} size="sm" />
                <div className="min-w-0">
                  <div className="deck-progress-meta">
                    <span className="deck-progress-title">{deck.title}</span>
                    <span className="tabular">
                      {deckStats.mastered}/{deckStats.total}
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className={`progress-fill ${deckStats.total > 0 && deckStats.mastered === deckStats.total ? 'is-success' : ''}`}
                      style={{ width: `${deckStats.masteredPct}%` }}
                    />
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[var(--text-3)]" strokeWidth={2} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>

        <div className="flex flex-col gap-4">
          <section className="card card-pad activity-card" aria-labelledby="activity-heading">
            <div className="streak-head">
              <div>
                <h2 id="activity-heading" className="section-title text-[18px]">
                  Hoạt động 7 ngày
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[var(--text-3)]">
                  {stats.reviewedCount > 0
                    ? `${stats.reviewedCount} lượt trả lời đã được ghi nhận`
                    : 'Chưa có lượt ôn tập nào'}
                </p>
              </div>
              <span className="streak-flame">
                <Flame className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
                {stats.streak > 0 ? `${stats.streak} ngày liền` : 'Bắt đầu hôm nay'}
              </span>
            </div>
            <div className="activity-bars" role="img" aria-label="Số lượt ôn tập trong 7 ngày gần nhất">
              {days.map((day) => {
                const heightPct =
                  day.count > 0 ? Math.max(12, Math.round((day.count / maxActivity) * 100)) : 0;
                return (
                  <div
                    key={day.key}
                    className={`activity-col ${day.count > 0 ? 'has-value' : ''} ${day.isToday ? 'is-today' : ''}`}
                    title={`${day.label}: ${day.count} lượt ôn`}
                  >
                    <div
                      className="activity-bar"
                      style={{ height: day.count > 0 ? `${heightPct}%` : '5px' }}
                    />
                    <span className="activity-label">{day.label}</span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="card card-pad" aria-labelledby="tricky-heading">
            <div className="section-head">
              <div>
                <h2 id="tricky-heading" className="section-title text-[18px]">
                  Từ cần chú ý
                </h2>
                <p>Những từ bạn từng trả lời sai và chưa thuộc.</p>
              </div>
            </div>

            {trickyCards.length === 0 ? (
              <div className="rounded-[13px] border border-dashed border-[var(--border-strong)] px-4 py-6 text-center">
                <p className="text-[14px] font-semibold">Chưa có từ nào cần chú ý</p>
                <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-2)]">
                  Làm một bài kiểm tra để biết bạn còn yếu ở đâu nhé.
                </p>
                <Link to="/sets/all/test" className="btn btn-outline btn-sm mt-3">
                  Làm bài kiểm tra
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <>
                <div>
                  {trickyCards.map(({ card, wrongCount }) => (
                    <div key={card.id} className="tricky-row">
                      <SpeakButton text={card.term} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[14.5px] font-bold leading-tight">{card.term}</span>
                          <IpaText ipa={card.ipa} />
                          <PosBadge pos={card.pos} />
                        </div>
                        <div className="mt-0.5 truncate text-[13px] text-[var(--text-2)]">{card.meaning}</div>
                      </div>
                      <span className="badge badge-danger shrink-0">
                        <TriangleAlert className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
                        Sai {wrongCount} lần
                      </span>
                    </div>
                  ))}
                </div>
                <Link to="/sets/all/learn" className="btn btn-outline btn-sm mt-4">
                  Tiếp tục luyện tập
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                </Link>
              </>
            )}
          </section>
        </div>
      </div>

      <div className="sync-banner">
        <div className="flex items-start gap-3">
          <span className="icon-tile accent-blue">
            <Cloud className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-[14.5px] font-bold">Đồng bộ giữa PC và bản web đã deploy</h2>
            <p className="mt-0.5 text-[13px] leading-relaxed text-[var(--text-2)]">
              Đăng nhập để tiến độ học tự động khớp trên mọi thiết bị, không cần chuyển tay.
            </p>
          </div>
        </div>
        <Link to="/sync" className="btn btn-outline btn-sm shrink-0">
          Cài đặt đồng bộ
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>

      <div className="danger-zone">
        <div>
          <h2 className="text-[14.5px] font-bold">Bắt đầu lại từ đầu</h2>
          <p className="mt-0.5 text-[13px] text-[var(--text-2)]">
            Xóa toàn bộ tiến độ, từ đã thuộc, gắn sao và lịch ôn tập trên thiết bị này.
          </p>
        </div>
        {confirmReset ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[13px] font-semibold text-[var(--danger-ink)]">
              Bạn chắc chắn? Thao tác này không thể hoàn tác.
            </span>
            <button type="button" className="btn btn-danger btn-sm" onClick={handleReset}>
              Xóa tất cả
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setConfirmReset(false)}
            >
              Hủy
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setConfirmReset(true)}
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            Xóa tiến độ
          </button>
        )}
      </div>
    </div>
  );
}
