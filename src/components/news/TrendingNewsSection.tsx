import React from 'react';
import { useNews } from '../../context/NewsContext';
import { Article } from '../../types';
import { sanitizeHeadline } from '../../utils/newsUtils';

export const TrendingNewsSection: React.FC = () => {
  const { articles, setActiveArticle } = useNews();

  const trendingArticles = articles
    .filter(a => a.status === 'published')
    .sort((a, b) => {
      const timeDiff = new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
      if (timeDiff !== 0) return timeDiff;
      return (a.isBreaking ? -1 : 0) - (b.isBreaking ? -1 : 0);
    })
    .slice(0, 5);

  const handleOpen = (article: Article) => {
    setActiveArticle(article);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-white dark:bg-[#1B1A18] rounded-lg border border-stone-200 dark:border-stone-800 p-5">
      <div className="pb-2.5 mb-1 border-b-2 border-stone-900 dark:border-stone-200">
        <h3 className="text-base font-extrabold font-newspaper-headline text-stone-950 dark:text-stone-50">
          सबसे ज़्यादा पढ़ी गई खबरें
        </h3>
      </div>

      <div className="divide-y divide-stone-200 dark:divide-stone-800">
        {trendingArticles.map((article, index) => (
          <button
            key={article.id}
            type="button"
            onClick={() => handleOpen(article)}
            className="w-full text-left group cursor-pointer flex items-start gap-3.5 py-3.5 last:pb-1"
          >
            <span className="text-2xl font-black tabular-nums text-stone-300 dark:text-stone-700 group-hover:text-red-700 dark:group-hover:text-red-400 leading-none w-7 shrink-0 pt-0.5 transition-colors">
              0{index + 1}
            </span>

            <div className="flex-1 min-w-0">
              {article.district && (
                <span className="block text-xs font-bold text-red-700 dark:text-red-400 mb-0.5">
                  {article.district}
                </span>
              )}
              <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100 group-hover:text-red-700 dark:group-hover:text-red-400 font-newspaper-headline leading-snug line-clamp-2 transition-colors">
                {sanitizeHeadline(article.headline)}
              </h4>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
