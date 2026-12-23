import React from 'react';
import { ExternalLink, ArrowRight } from 'lucide-react';
import { useNews } from '../../context/NewsContext';
import { ArticleCard } from './ArticleCard';

interface AgricultureFarmersSectionProps {
  excludeIds?: Set<string>;
}

export const AgricultureFarmersSection: React.FC<AgricultureFarmersSectionProps> = ({ excludeIds }) => {
  const { articles, setSelectedCategory } = useNews();

  const publishedArticles = articles.filter(a => a.status === 'published');
  const candidateArticles = excludeIds && excludeIds.size > 0
    ? publishedArticles.filter(a => !excludeIds.has(a.id))
    : publishedArticles;

  const agriArticles = candidateArticles.filter(
    a => a.category === 'agriculture' || a.tags?.some(t => ['किसान', 'कृषि', 'मंडी भाव', 'फसल बीमा', 'सब्सिडी'].includes(t))
  );

  const farmerSchemes = [
    {
      id: 'sch-1',
      title: 'पीएम फसल बीमा योजना (रबी 2026-27)',
      benefit: 'फसल नुकसान पर सुरक्षा',
      desc: 'रबी फसलों का बीमा कराने के लिए फार्मर आईडी (एग्रीस्टैक) अनिवार्य की गई है। समय रहते आवेदन पूरा करें।',
      lastDate: '31 दिसंबर 2026',
      linkUrl: 'https://pmfby.gov.in'
    },
    {
      id: 'sch-2',
      title: 'खेत डिग्गी निर्माण अनुदान योजना',
      benefit: 'अधिकतम ₹3.40 लाख सहायता',
      desc: 'सिंचाई जल संरक्षण हेतु डिग्गी निर्माण पर राज किसान साथी पोर्टल के माध्यम से ऑनलाइन अनुदान आवेदन।',
      lastDate: 'ऑनलाइन आवेदन जारी',
      linkUrl: 'https://rajkisan.rajasthan.gov.in'
    },
    {
      id: 'sch-3',
      title: 'भूमिगत सिंचाई पाइपलाइन अनुदान',
      benefit: 'अधिकतम ₹18,000 सहायता',
      desc: 'खेतों में पानी की बचत और सीधी सिंचाई के लिए पाइपलाइन खरीद पर राज्य सरकार की सीधी सब्सिडी।',
      lastDate: 'ऑनलाइन आवेदन जारी',
      linkUrl: 'https://rajkisan.rajasthan.gov.in'
    },
    {
      id: 'sch-4',
      title: 'सामाजिक सुरक्षा पेंशन योजना',
      benefit: '₹1,450 प्रतिमाह (जनवरी 2027 से)',
      desc: 'वृद्धजन, विधवा व विशेष योग्यजन पेंशन में बढ़ोतरी। जन आधार 2.0 सत्यापन के जरिए खाते में सीधा भुगतान।',
      lastDate: '1 जनवरी 2027 से प्रभावी',
      linkUrl: 'https://ssp.rajasthan.gov.in'
    }
  ];

  return (
    <section className="mb-12">
      {/* Clean Broadsheet Header */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-2.5 border-b-2 border-stone-900 dark:border-stone-200 mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-stone-950 dark:text-stone-50 font-newspaper-headline tracking-tight">
            खेती, मंडी एवं किसान योजनाएं
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 mt-0.5">
            रबी सीजन, फसल बीमा, सिंचाई अनुदान और ग्रामीण विकास के ज़रूरी अपडेट
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSelectedCategory('agriculture');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-red-700 dark:text-red-400 hover:underline self-start sm:self-auto cursor-pointer whitespace-nowrap"
        >
          <span>सभी कृषि खबरें</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Agriculture & Rural Stories (7 cols) */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6 content-start">
          {agriArticles.slice(0, 4).map(art => (
            <ArticleCard key={art.id} article={art} layout="standard" showSummary={true} />
          ))}
        </div>

        {/* Right: Clean Flat Hairline-Divided Schemes Index (5 cols) */}
        <aside className="lg:col-span-5 bg-white dark:bg-[#1B1A18] rounded-lg border border-stone-200 dark:border-stone-800 p-5 sm:p-6">
          <div className="pb-3 mb-1 border-b border-stone-200 dark:border-stone-800">
            <h3 className="text-base font-extrabold font-newspaper-headline text-stone-950 dark:text-stone-50">
              किसानों व परिवारों के काम की योजनाएं
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              दिसंबर 2026 के प्रमुख सरकारी आवेदन और तिथियां
            </p>
          </div>

          <div className="divide-y divide-stone-200 dark:divide-stone-800">
            {farmerSchemes.map(sch => (
              <div key={sch.id} className="py-4 first:pt-3">
                <div className="flex items-baseline justify-between gap-2 mb-1">
                  <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100 leading-snug">
                    {sch.title}
                  </h4>
                </div>
                <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-400 mb-1">
                  {sch.benefit}
                </p>
                <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                  {sch.desc}
                </p>
                <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                  <span className="text-stone-500 dark:text-stone-400">
                    तिथि: <strong className="text-stone-800 dark:text-stone-200">{sch.lastDate}</strong>
                  </span>
                  <a
                    href={sch.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-red-700 dark:text-red-400 hover:underline whitespace-nowrap"
                  >
                    <span>पोर्टल खोलें</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-2 pt-3 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between text-xs">
            <span className="text-stone-600 dark:text-stone-400 font-medium">
              निःशुल्क किसान हेल्पलाइन:
            </span>
            <a
              href="tel:18001801551"
              className="text-sm font-bold tabular-nums text-stone-950 dark:text-stone-50 hover:text-red-700 dark:hover:text-red-400"
            >
              1800-180-1551
            </a>
          </div>
        </aside>
      </div>
    </section>
  );
};
