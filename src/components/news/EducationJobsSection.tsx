import React from 'react';
import { ExternalLink, ArrowRight } from 'lucide-react';
import { useNews } from '../../context/NewsContext';
import { ArticleCard } from './ArticleCard';

interface JobAlert {
  id: string;
  title: string;
  dept: string;
  note: string;
  applyUrl: string;
  status: string;
}

interface EducationJobsSectionProps {
  excludeIds?: Set<string>;
}

export const EducationJobsSection: React.FC<EducationJobsSectionProps> = ({ excludeIds }) => {
  const { articles, setSelectedCategory } = useNews();

  const publishedArticles = articles.filter(a => a.status === 'published');
  const candidateArticles = excludeIds && excludeIds.size > 0
    ? publishedArticles.filter(a => !excludeIds.has(a.id))
    : publishedArticles;

  const educationArticles = candidateArticles.filter(
    a => a.category === 'education' || a.category === 'jobs' || a.category === 'schemes'
  );

  const jobAlerts: JobAlert[] = [
    {
      id: 'job-1',
      title: 'RPSC RAS प्री-2026 परिणाम घोषित',
      dept: 'राजस्थान लोक सेवा आयोग, अजमेर',
      note: '12,700 से अधिक अभ्यर्थी मुख्य परीक्षा के लिए सफल',
      applyUrl: 'https://rpsc.rajasthan.gov.in',
      status: 'परिणाम घोषित'
    },
    {
      id: 'job-2',
      title: 'RPSC व्याख्याता (विशेष शिक्षा) उत्तर कुंजी',
      dept: 'राजस्थान लोक सेवा आयोग, अजमेर',
      note: 'ऑनलाइन आपत्ति दर्ज करने की अंतिम तिथि 24 दिसंबर 2026',
      applyUrl: 'https://rpsc.rajasthan.gov.in',
      status: '24 दिसंबर तक'
    },
    {
      id: 'job-3',
      title: 'नई REET परीक्षा विज्ञप्ति की प्रतीक्षा',
      dept: 'माध्यमिक शिक्षा बोर्ड, अजमेर',
      note: 'प्रदेश के लगभग 9 लाख B.Ed व BSTC अभ्यर्थियों को इंतज़ार',
      applyUrl: 'https://rajeduboard.rajasthan.gov.in',
      status: 'अपडेट जारी'
    },
    {
      id: 'job-4',
      title: 'एग्रीस्टैक फार्मर आईडी पंजीकरण अभियान',
      dept: 'राजस्व एवं कृषि विभाग राजस्थान',
      note: 'PMFBY रबी फसल बीमा (31 दिसंबर तक) के लिए फार्मर आईडी ज़रूरी',
      applyUrl: 'https://rjfr.agristack.gov.in',
      status: '31 दिसंबर तक'
    }
  ];

  return (
    <section className="mb-12">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-2.5 border-b-2 border-stone-900 dark:border-stone-200 mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-stone-950 dark:text-stone-50 font-newspaper-headline tracking-tight">
            शिक्षा, भर्ती एवं परीक्षा समाचार
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 mt-0.5">
            RPSC, बोर्ड परीक्षाएं, परिणाम और युवाओं के लिए सरकारी अपडेट
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSelectedCategory('jobs');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-red-700 dark:text-red-400 hover:underline self-start sm:self-auto cursor-pointer whitespace-nowrap"
        >
          <span>सभी भर्ती समाचार</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Education & Jobs Articles (7 cols) */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6 content-start">
          {educationArticles.slice(0, 2).map(art => (
            <ArticleCard
              key={art.id}
              article={art}
              layout="standard"
              showSummary={true}
            />
          ))}
        </div>

        {/* Right: Clean Hairline Job & Result Index (5 cols) */}
        <aside className="lg:col-span-5 bg-white dark:bg-[#1B1A18] rounded-lg border border-stone-200 dark:border-stone-800 p-5 sm:p-6">
          <div className="pb-3 mb-1 border-b border-stone-200 dark:border-stone-800 flex items-baseline justify-between">
            <h3 className="text-base font-extrabold font-newspaper-headline text-stone-950 dark:text-stone-50">
              ताज़ा भर्ती व परिणाम सूची
            </h3>
            <span className="text-xs text-stone-500 dark:text-stone-400">आधिकारिक लिंक</span>
          </div>

          <div className="divide-y divide-stone-200 dark:divide-stone-800">
            {jobAlerts.map(job => (
              <div key={job.id} className="py-4 first:pt-3 last:pb-1">
                <div className="flex items-start justify-between gap-3">
                  <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100 leading-snug">
                    {job.title}
                  </h4>
                  <span className="text-xs font-semibold text-red-700 dark:text-red-400 whitespace-nowrap shrink-0">
                    {job.status}
                  </span>
                </div>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                  {job.dept}
                </p>
                <p className="text-xs text-stone-700 dark:text-stone-300 mt-1 leading-relaxed">
                  {job.note}
                </p>
                <div className="mt-2">
                  <a
                    href={job.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-stone-900 dark:text-stone-100 hover:text-red-700 dark:hover:text-red-400 hover:underline"
                  >
                    <span>आधिकारिक वेबसाइट देखें</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
};
