import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Flame, Layers, Play, Sparkles, Star } from 'lucide-react';
import { resolveDeck, topicDecks } from '../data';
import { useProgress } from '../hooks/useProgress';
import { getDeckProgress, getOverallStats } from '../utils/progress';
import { getGreeting, getLastSevenDays } from '../utils/date';
import { DeckCard } from '../components/DeckCard';
import { DeckIcon } from '../components/DeckIcon';

export function HomePage() {
  const progress = useProgress();
  const stats = useMemo(() => getOverallStats(progress), [progress]);
  const days = useMemo(() => getLastSevenDays(progress.activityByDay), [progress.activityByDay]);
  const maxActivity = Math.max(1, ...days.map((day) => day.count));
  const todayCount = days[days.length - 1]?.count ?? 0;

  const decks = useMemo(
    () => topicDecks.map((deck) => resolveDeck(deck.id, progress)!).filter(Boolean),
    [progress]
  );

  const lastDeck = progress.lastDeckId ? resolveDeck(progress.lastDeckId, progress) : undefined;
  const lastDeckStats = lastDeck ? getDeckProgress(lastDeck, progress) : undefined;
  const nextTopicDeck = decks.find((deck) => {
    const deckStats = getDeckProgress(deck, progress);
    return deckStats.mastered < deckStats.total;
  });

  let heroTitle = '';
  let heroDesc = '';
  let primaryHref = '';
  let primaryLabel = '';
  let secondaryHref = '';
  let secondaryLabel = '';
  let heroEyebrow = 'Lộ trình hôm nay';

  if (stats.dueToday > 0) {
    heroEyebrow = 'Đến hạn ôn tập';
    heroTitle = `Hôm nay bạn có ${stats.dueToday} từ cần ôn`;
    heroDesc =
      'Ôn đúng những từ sắp quên giúp bạn nhớ lâu hơn mà không mất nhiều thời gian. Bắt đầu với một phiên ngắn nhé.';
    primaryHref = '/sets/due/learn';
    primaryLabel = 'Ôn tập ngay';
    secondaryHref = '/sets/due';
    secondaryLabel = 'Xem từ đến hạn';
  } else if (
    lastDeck &&
    lastDeckStats &&
    lastDeckStats.total > 0 &&
    lastDeckStats.mastered < lastDeckStats.total &&
    lastDeck.id !== 'due'
  ) {
    heroEyebrow = 'Tiếp tục hành trình';
    heroTitle = `Học tiếp: ${lastDeck.title}`;
    heroDesc = `Bạn đã thuộc ${lastDeckStats.mastered}/${lastDeckStats.total} thuật ngữ trong bộ này. Một phiên ngắn hôm nay sẽ giúp bạn tiến gần hơn tới mục tiêu.`;
    primaryHref = `/sets/${lastDeck.id}/learn`;
    primaryLabel = 'Học tiếp';
    secondaryHref = `/sets/${lastDeck.id}`;
    secondaryLabel = 'Xem bộ thẻ';
  } else if (nextTopicDeck) {
    const nextStats = getDeckProgress(nextTopicDeck, progress);
    heroEyebrow = 'Bắt đầu dễ dàng';
    heroTitle = `Bắt đầu với ${nextTopicDeck.title}`;
    heroDesc = `${nextStats.total} từ và cụm từ thiết yếu, được chia nhỏ thành từng phiên học ngắn để bạn không bị quá tải.`;
    primaryHref = `/sets/${nextTopicDeck.id}/learn`;
    primaryLabel = 'Học ngay';
    secondaryHref = `/sets/${nextTopicDeck.id}`;
    secondaryLabel = 'Xem bộ thẻ';
  } else {
    heroEyebrow = 'Chúc mừng';
    heroTitle = 'Bạn đã thuộc toàn bộ kho từ vựng';
    heroDesc = 'Hãy ôn lại định kỳ để giữ kiến thức luôn mới. Bạn có thể bắt đầu với một vòng thẻ ghi nhớ nhanh.';
    primaryHref = '/sets/all/flashcards';
    primaryLabel = 'Ôn nhanh toàn bộ';
    secondaryHref = '/progress';
    secondaryLabel = 'Xem tiến độ';
  }

  return (
    <div className="fade-up">
      <div className="home-head">
        <div>
          <span className="eyebrow">{getGreeting()}</span>
          <h1 className="page-title mt-1">Hôm nay bạn muốn học gì?</h1>
        </div>
        <Link to="/library" className="section-link">
          Khám phá thư viện
          <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>

      <section className="home-grid" aria-label="Tổng quan hôm nay">
        <div className="today-card">
          <div>
            <span className="today-eyebrow">
              <Sparkles className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              {heroEyebrow}
            </span>
            <h2 className="today-title">{heroTitle}</h2>
            <p className="today-desc">{heroDesc}</p>
          </div>

          <div className="today-stats">
            <div className="today-stat">
              <span className="today-stat-label">Cần ôn</span>
              <span className="today-stat-value tabular">{stats.dueToday}</span>
            </div>
            <div className="today-stat">
              <span className="today-stat-label">Đã thuộc</span>
              <span className="today-stat-value tabular">
                {stats.mastered}
                <span className="text-[14px] font-semibold text-white/70">/{stats.total}</span>
              </span>
            </div>
            <div className="today-stat">
              <span className="today-stat-label">Từ mới</span>
              <span className="today-stat-value tabular">{stats.fresh}</span>
            </div>
          </div>

          <div className="today-actions">
            <Link to={primaryHref} className="btn btn-on-brand btn-lg">
              <Play className="h-4 w-4 fill-current" strokeWidth={2} aria-hidden="true" />
              {primaryLabel}
            </Link>
            <Link to={secondaryHref} className="btn btn-on-brand-ghost btn-lg">
              {secondaryLabel}
            </Link>
          </div>
        </div>

        <div className="side-stack">
          <div className="card streak-card">
            <div className="streak-head">
              <div>
                <h2 className="text-[15px] font-bold tracking-[-0.01em]">Hoạt động 7 ngày</h2>
                <p className="mt-0.5 text-[12.5px] text-[var(--text-3)]">
                  {todayCount > 0 ? `Hôm nay: ${todayCount} lượt ôn` : 'Hôm nay chưa có lượt ôn nào'}
                </p>
              </div>
              <span className="streak-flame">
                <Flame className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
                {stats.streak > 0 ? `${stats.streak} ngày` : 'Bắt đầu'}
              </span>
            </div>

            <div className="activity-bars" role="img" aria-label="Số lượt ôn tập trong 7 ngày gần nhất">
              {days.map((day) => {
                const heightPct = day.count > 0 ? Math.max(12, Math.round((day.count / maxActivity) * 100)) : 0;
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
          </div>

          <div className="mini-stat-row">
            <Link to="/sets/starred" className="mini-stat accent-amber">
              <span className="stat-icon">
                <Star className="h-[17px] w-[17px]" strokeWidth={2} aria-hidden="true" />
              </span>
              <span className="mini-stat-value tabular">{stats.starred}</span>
              <span className="mini-stat-label">Từ đã gắn sao</span>
            </Link>
            <Link to="/progress" className="mini-stat accent-blue">
              <span className="stat-icon">
                <BookOpen className="h-[17px] w-[17px]" strokeWidth={2} aria-hidden="true" />
              </span>
              <span className="mini-stat-value tabular">{stats.learning}</span>
              <span className="mini-stat-label">Đang học dở</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-10" aria-labelledby="topic-decks-heading">
        <div className="section-head">
          <div>
            <h2 id="topic-decks-heading" className="section-title">
              Bộ thẻ theo chủ đề
            </h2>
            <p>Chọn một chủ đề gần với công việc hoặc mối quan tâm của bạn.</p>
          </div>
          <Link to="/library" className="section-link shrink-0">
            Xem tất cả
            <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>

        <div className="deck-grid">
          {decks.map((deck) => (
            <DeckCard key={deck.id} deck={deck} progress={progress} />
          ))}
        </div>
      </section>

      <section className="mt-10" aria-label="Mẹo học nhanh">
        <div className="card card-pad flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <DeckIcon icon="layers" accent="blue" />
            <div>
              <h2 className="text-[16px] font-bold tracking-[-0.015em]">Chưa biết bắt đầu từ đâu?</h2>
              <p className="mt-1 max-w-[58ch] text-[13.5px] leading-relaxed text-[var(--text-2)]">
                Học 15–20 từ mỗi phiên với chế độ Học, sau đó chuyển sang Kiểm tra để tự đánh giá. Các từ
                chưa nhớ sẽ tự động được xếp lịch ôn lại.
              </p>
            </div>
          </div>
          <Link to="/sets/all/learn" className="btn btn-outline shrink-0">
            <Layers className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            Học từ kho tổng
          </Link>
        </div>
      </section>
    </div>
  );
}
