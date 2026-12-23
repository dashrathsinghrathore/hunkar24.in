import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useNews } from '../../context/NewsContext';
import { ArticleCard } from './ArticleCard';

interface GroundReportSectionProps {
  excludeIds?: Set<string>;
}

export const GroundReportSection: React.FC<GroundReportSectionProps> = ({ excludeIds }) => {
  const { articles, setSelectedCategory } = useNews();

  const publishedArticles = articles.filter(a => a.status === 'published');
  const candidateArticles = excludeIds && excludeIds.size > 0
    ? publishedArticles.filter(a => !excludeIds.has(a.id))
    : publishedArticles;

  const groundReports = candidateArticles.filter(
    a => a.category === 'ground-report' || a.isExclusive
  );

  if (groundReports.length === 0) return null;

  return (
    <section className="mb-12">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-2.5 border-b-2 border-stone-900 dark:border-stone-200 mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-stone-950 dark:text-stone-50 font-newspaper-headline">
            खास रिपोर्ट
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 mt-0.5">
            गाँव, कस्बों और शहरों से सीधी ज़मीनी पड़ताल
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSelectedCategory('ground-report');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-red-700 dark:text-red-400 hover:underline self-start sm:self-auto cursor-pointer whitespace-nowrap"
        >
          <span>सभी रिपोर्ट पढ़ें</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {groundReports.slice(0, 3).map(art => (
          <ArticleCard
            key={art.id}
            article={art}
            layout="standard"
            showSummary={true}
          />
        ))}
      </div>
    </section>
  );
};
