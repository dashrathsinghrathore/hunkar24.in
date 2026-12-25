import React, { useState, useEffect } from 'react';
import { ArrowRight, Share2, Volume2, VolumeX } from 'lucide-react';
import { useNews } from '../../context/NewsContext';
import { SITE_CONFIG } from '../../config/siteConfig';
import { SafeImage } from '../common/SafeImage';
import { estimateReadingTime, sanitizeHeadline, sanitizeSummary } from '../../utils/newsUtils';
import { Article } from '../../types';

export const HeroSection: React.FC = () => {
  const { articles, setActiveArticle } = useNews();
  const [isSpeaking, setIsSpeaking] = useState(false);

  const publishedArticles = articles.filter(a => a.status === 'published');
  const leadStory = publishedArticles[0];
  const headlineStack = publishedArticles.slice(1, 6);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [leadStory?.id]);

  if (!leadStory) return null;

  const leadTitle = sanitizeHeadline(leadStory.headline);
  const leadSummary = sanitizeSummary(leadStory.summary, leadTitle, leadStory.category);
  const leadReadTime = estimateReadingTime(leadStory.content, leadStory.summary, leadStory.readingTimeMinutes);

  const handleOpenArticle = (article: Article) => {
    setActiveArticle(article);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleLeadAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const text = `${leadTitle}। ${leadSummary}`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'hi-IN';
    utterance.rate = 0.92;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  const handleWhatsAppShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    const baseUrl =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : SITE_CONFIG.currentSiteUrl;
    const shareText = `*${leadTitle}*\n\n${leadSummary.slice(0, 120)}...\n\nपूरी खबर पढ़ें हुंकार 24 पर:\n${baseUrl}/news/${leadStory.slug}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`, '_blank');
  };

  const formatHindiDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const months = ['जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
      return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
    } catch {
      return 'आज';
    }
  };

  return (
    <section className="mb-10 pb-8 border-b border-stone-200 dark:border-stone-800">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10">
        {/* Dominant Lead Story (8 cols on desktop, full edge-to-edge feel on mobile) */}
        <article
          onClick={() => handleOpenArticle(leadStory)}
          className="lg:col-span-8 group cursor-pointer flex flex-col"
        >
          <div className="-mx-3 sm:mx-0 sm:rounded-xl aspect-16/9 overflow-hidden bg-stone-200 dark:bg-stone-800 mb-3.5 sm:mb-4">
            <SafeImage
              src={leadStory.mainImage}
              alt={leadTitle}
              category={leadStory.category}
              district={leadStory.district}
              className="w-full h-full transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-stone-600 dark:text-stone-400 mb-2">
            <span className="font-bold text-red-700 dark:text-red-400">
              {leadStory.district || 'प्रमुख समाचार'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{formatHindiDate(leadStory.publishedAt)}</span>
            <span aria-hidden="true">·</span>
            <span>{leadReadTime} मिनट पठन</span>
          </div>

          <h1 className="text-[22px] sm:text-3xl lg:text-[34px] font-black text-stone-950 dark:text-stone-50 group-hover:text-red-700 dark:group-hover:text-red-400 font-newspaper-headline leading-snug mb-2.5 sm:mb-3 transition-colors">
            {leadTitle}
          </h1>

          <p className="text-[15px] sm:text-base text-stone-700 dark:text-stone-300 leading-relaxed line-clamp-3 mb-4 sm:mb-5 max-w-3xl">
            {leadSummary}
          </p>

          {/* Large Touch-Friendly Action Row */}
          <div className="flex flex-wrap items-center gap-2.5 mt-auto">
            <span className="min-h-[44px] flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-red-700 group-hover:bg-red-800 text-white text-sm font-bold transition-colors whitespace-nowrap">
              <span>पूरी खबर पढ़ें</span>
              <ArrowRight className="w-4 h-4" />
            </span>

            <button
              type="button"
              onClick={handleToggleLeadAudio}
              className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                isSpeaking
                  ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 border-stone-900 dark:border-stone-100'
                  : 'bg-white dark:bg-[#1B1A18] text-stone-900 dark:text-stone-100 border-stone-300 dark:border-stone-700 hover:border-stone-500'
              }`}
            >
              {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-red-700 dark:text-red-400" />}
              <span>{isSpeaking ? 'रोकें' : 'खबर सुनें'}</span>
            </button>

            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/30 sm:bg-transparent hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors cursor-pointer whitespace-nowrap"
              aria-label="व्हाट्सऐप पर शेयर करें"
            >
              <Share2 className="w-4 h-4" />
              <span className="hidden sm:inline">व्हाट्सऐप</span>
            </button>
          </div>
        </article>

        {/* Right Editorial Column: Clean Headline Stack (4 cols) */}
        <aside className="lg:col-span-4 lg:border-l lg:border-stone-200 dark:lg:border-stone-800 lg:pl-8 flex flex-col">
          <div className="pb-2.5 mb-1 border-b-2 border-stone-900 dark:border-stone-200 flex items-baseline justify-between">
            <h2 className="text-base sm:text-lg font-extrabold font-newspaper-headline text-stone-950 dark:text-stone-50">
              ताज़ा सुर्खियाँ
            </h2>
            <span className="text-xs text-stone-500 dark:text-stone-400">आज का संस्करण</span>
          </div>

          <div className="divide-y divide-stone-200 dark:divide-stone-800 flex-1 flex flex-col justify-between">
            {headlineStack.map((art, idx) => (
              <article
                key={art.id}
                onClick={() => handleOpenArticle(art)}
                className="group cursor-pointer py-4 first:pt-3 last:pb-0 flex items-start gap-3.5 active:opacity-80 transition-opacity"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400 mb-1">
                    <span className="font-bold text-red-700 dark:text-red-400">
                      {art.district || 'राजस्थान'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatHindiDate(art.publishedAt)}</span>
                  </div>
                  <h3 className="text-[15px] sm:text-base font-bold text-stone-900 dark:text-stone-100 group-hover:text-red-700 dark:group-hover:text-red-400 font-newspaper-headline leading-snug line-clamp-3 transition-colors">
                    {sanitizeHeadline(art.headline)}
                  </h3>
                </div>
                {idx < 3 && art.mainImage && (
                  <div className="w-24 aspect-16/10 rounded-lg overflow-hidden bg-stone-200 dark:bg-stone-800 shrink-0 mt-1">
                    <SafeImage
                      src={art.mainImage}
                      alt={sanitizeHeadline(art.headline)}
                      category={art.category}
                      district={art.district}
                      className="w-full h-full transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                )}
              </article>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
};
