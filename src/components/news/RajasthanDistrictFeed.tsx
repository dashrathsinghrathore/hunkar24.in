import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useNews } from '../../context/NewsContext';
import { ArticleCard } from './ArticleCard';
import { RAJASTHAN_DISTRICTS } from '../../config/siteConfig';

interface RajasthanDistrictFeedProps {
  excludeIds?: Set<string>;
}

export const RajasthanDistrictFeed: React.FC<RajasthanDistrictFeedProps> = ({ excludeIds }) => {
  const {
    articles,
    selectedDistrict,
    setSelectedDistrict,
    setSelectedCategory
  } = useNews();

  const featuredDistricts = [
    { id: 'all', nameHi: 'सभी ज़िले' },
    { id: 'churu', nameHi: 'चूरू' },
    { id: 'bikaner', nameHi: 'बीकानेर' },
    { id: 'sikar', nameHi: 'सीकर' },
    { id: 'jhunjhunu', nameHi: 'झुंझुनूं' },
    { id: 'nagaur', nameHi: 'नागौर' },
    { id: 'jaipur', nameHi: 'जयपुर' },
    { id: 'jodhpur', nameHi: 'जोधपुर' },
    { id: 'udaipur', nameHi: 'उदयपुर' }
  ];

  const publishedArticles = articles.filter(a => a.status === 'published');
  const candidateArticles =
    selectedDistrict === 'all' && excludeIds && excludeIds.size > 0
      ? publishedArticles.filter(a => !excludeIds.has(a.id))
      : publishedArticles;

  const districtArticles = candidateArticles.filter(a => {
    if (selectedDistrict === 'all') return true;
    return a.district?.toLowerCase() === selectedDistrict.toLowerCase();
  });

  const currentDistrictName = selectedDistrict === 'all'
    ? 'समस्त राजस्थान'
    : RAJASTHAN_DISTRICTS.find(d => d.id === selectedDistrict)?.nameHi || selectedDistrict;

  return (
    <section className="mb-12">
      {/* Clean Broadsheet Header */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-2.5 border-b-2 border-stone-900 dark:border-stone-200 mb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-stone-950 dark:text-stone-50 font-newspaper-headline tracking-tight">
            आपका ज़िला, आपकी खबर
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 mt-0.5">
            चूरू, शेखावाटी व पूरे राजस्थान की ताज़ा ज़मीनी रिपोर्ट
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSelectedCategory('rajasthan');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-red-700 dark:text-red-400 hover:underline self-start sm:self-auto cursor-pointer whitespace-nowrap"
        >
          <span>राजस्थान विशेष</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Crisp Underline Filter Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-stone-200 dark:border-stone-800 mb-6">
        {featuredDistricts.map(dist => {
          const isSelected = selectedDistrict === dist.id;
          return (
            <button
              key={dist.id}
              type="button"
              onClick={() => setSelectedDistrict(dist.id)}
              className={`px-3.5 py-2 text-sm whitespace-nowrap shrink-0 border-b-2 -mb-px transition-colors cursor-pointer ${
                isSelected
                  ? 'border-red-700 text-red-700 dark:text-red-400 font-bold'
                  : 'border-transparent text-stone-600 dark:text-stone-400 hover:text-stone-950 dark:hover:text-white font-medium'
              }`}
            >
              {dist.nameHi}
            </button>
          );
        })}
      </div>

      {districtArticles.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {districtArticles.slice(0, 6).map(art => (
            <ArticleCard
              key={art.id}
              article={art}
              layout="standard"
              showSummary={true}
            />
          ))}
        </div>
      ) : (
        <div className="py-10 text-center bg-white dark:bg-[#1B1A18] rounded-lg border border-stone-200 dark:border-stone-800 px-6">
          <p className="text-sm font-bold text-stone-800 dark:text-stone-200">
            {currentDistrictName} की ताज़ा खबर अभी जोड़ी जा रही है
          </p>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
            आपके क्षेत्र की कोई सूचना या फोटो हो तो ऊपर &ldquo;खबर भेजें&rdquo; बटन से तुरंत साझा करें।
          </p>
        </div>
      )}
    </section>
  );
};
