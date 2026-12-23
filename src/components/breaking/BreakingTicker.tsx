import React, { useState, useEffect, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  X,
  ArrowUpRight
} from 'lucide-react';
import { useNews } from '../../context/NewsContext';
import { deduplicateBreakingNews, areHeadlinesDuplicate } from '../../utils/deduplication';
import { BreakingNewsItem } from '../../types';

export const BreakingTicker: React.FC = () => {
  const { breakingNews, articles, setActiveArticle } = useNews();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [showAllDrawer, setShowAllDrawer] = useState(false);

  const activeItems = useMemo(() => {
    const rawBreaking = breakingNews
      .filter(item => item.isActive)
      .sort((a, b) => {
        const diff = new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        if (diff !== 0) return diff;
        return (a.priority || 99) - (b.priority || 99);
      });

    const articleBulletins: BreakingNewsItem[] = articles
      .filter(a => a.status === 'published')
      .slice(0, 20)
      .map((a, idx) => ({
        id: `art-bulletin-${a.id}`,
        text: a.headline,
        category: a.category || 'rajasthan',
        linkArticleId: a.id,
        linkUrl: `/news/${a.slug}`,
        priority: a.isBreaking ? 1 : 10 + idx,
        isActive: true,
        createdAt: a.publishedAt
      }));

    return deduplicateBreakingNews([...rawBreaking, ...articleBulletins]).slice(0, 24);
  }, [breakingNews, articles]);

  const topBreakingId = activeItems[0]?.id;
  useEffect(() => {
    setCurrentIndex(0);
  }, [topBreakingId]);

  useEffect(() => {
    if (isPaused || activeItems.length <= 1 || showAllDrawer) return;
    const timer = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % activeItems.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isPaused, activeItems.length, showAllDrawer]);

  if (activeItems.length === 0) return null;

  const currentItem = activeItems[currentIndex % activeItems.length];

  const handleNext = () => setCurrentIndex(prev => (prev + 1) % activeItems.length);
  const handlePrev = () => setCurrentIndex(prev => (prev - 1 + activeItems.length) % activeItems.length);

  const handleClickItem = (itemToOpen: BreakingNewsItem = currentItem) => {
    let art = itemToOpen.linkArticleId ? articles.find(a => a.id === itemToOpen.linkArticleId) : null;
    if (!art) {
      art = articles.find(a => areHeadlinesDuplicate(a.headline, itemToOpen.text)) || null;
    }
    if (art) {
      setActiveArticle(art);
      setShowAllDrawer(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <>
      <div
        id="breaking-ticker"
        className="bg-[#181716] dark:bg-black text-stone-100 border-b border-stone-800 select-none"
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-10 flex items-center gap-3">
          <span className="bg-red-700 text-white text-xs font-bold px-2.5 py-0.5 rounded-sm shrink-0 whitespace-nowrap">
            ताज़ा
          </span>

          <button
            type="button"
            className="flex-1 text-left overflow-hidden cursor-pointer group"
            onClick={() => handleClickItem(currentItem)}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <span className="block truncate text-xs sm:text-sm font-medium text-stone-100 group-hover:text-white group-hover:underline">
              {currentItem.text}
            </span>
          </button>

          <div className="flex items-center gap-1 shrink-0 text-stone-400">
            <button
              type="button"
              onClick={() => setIsPaused(prev => !prev)}
              className="p-1 hover:text-white transition-colors cursor-pointer"
              title={isPaused ? 'चालू करें' : 'रोकें'}
              aria-label={isPaused ? 'चालू करें' : 'रोकें'}
            >
              {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={handlePrev}
              className="p-1 hover:text-white transition-colors cursor-pointer"
              title="पिछली खबर"
              aria-label="पिछली खबर"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="p-1 hover:text-white transition-colors cursor-pointer"
              title="अगली खबर"
              aria-label="अगली खबर"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setShowAllDrawer(true)}
              className="hidden sm:inline-block ml-2 pl-2 border-l border-stone-700 text-xs font-semibold text-stone-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              सभी ({activeItems.length})
            </button>
          </div>
        </div>
      </div>

      {showAllDrawer && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white dark:bg-[#1B1A18] rounded-xl w-full max-w-2xl max-h-[82vh] flex flex-col border border-stone-200 dark:border-stone-800 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold font-newspaper-headline text-stone-900 dark:text-stone-100">
                  आज की प्रमुख सुर्खियाँ
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  कुल {activeItems.length} ताज़ा समाचार
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAllDrawer(false)}
                className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 dark:hover:text-white hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                aria-label="बंद करें"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-5 py-2 overflow-y-auto divide-y divide-stone-200 dark:divide-stone-800 flex-1">
              {activeItems.map((item, idx) => (
                <button
                  key={item.id || idx}
                  type="button"
                  onClick={() => handleClickItem(item)}
                  className="w-full py-3.5 text-left flex items-start justify-between gap-3 group cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <span className="text-sm font-bold tabular-nums text-stone-400 w-6 shrink-0 pt-0.5">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-sm font-semibold text-stone-900 dark:text-stone-100 group-hover:text-red-700 dark:group-hover:text-red-400 leading-snug">
                      {item.text}
                    </span>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-stone-400 group-hover:text-red-700 shrink-0 mt-0.5" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
