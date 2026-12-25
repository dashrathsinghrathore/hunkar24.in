import React, { useState, useEffect } from 'react';
import { Share2, Bookmark } from 'lucide-react';
import { Article } from '../../types';
import { useNews } from '../../context/NewsContext';
import { SITE_CONFIG } from '../../config/siteConfig';
import { SafeImage } from '../common/SafeImage';
import { estimateReadingTime, sanitizeHeadline, sanitizeSummary } from '../../utils/newsUtils';

interface ArticleCardProps {
  article: Article;
  layout?: 'standard' | 'horizontal' | 'compact' | 'lead';
  showSummary?: boolean;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({
  article,
  layout = 'standard',
  showSummary = true
}) => {
  const { setActiveArticle } = useNews();

  const [isSaved, setIsSaved] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem('hunkar24_saved_articles');
      if (!raw) return false;
      const ids: string[] = JSON.parse(raw);
      return Array.isArray(ids) && ids.includes(article.id);
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const handleBookmarkChange = () => {
      try {
        const raw = localStorage.getItem('hunkar24_saved_articles');
        if (!raw) {
          setIsSaved(false);
          return;
        }
        const ids: string[] = JSON.parse(raw);
        setIsSaved(Array.isArray(ids) && ids.includes(article.id));
      } catch {}
    };

    window.addEventListener('hunkar24_bookmarks_updated', handleBookmarkChange);
    return () => window.removeEventListener('hunkar24_bookmarks_updated', handleBookmarkChange);
  }, [article.id]);

  const handleToggleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const raw = localStorage.getItem('hunkar24_saved_articles');
      const savedIds: string[] = raw ? JSON.parse(raw) : [];
      const updated = savedIds.includes(article.id)
        ? savedIds.filter(id => id !== article.id)
        : [...savedIds, article.id];
      setIsSaved(!savedIds.includes(article.id));
      localStorage.setItem('hunkar24_saved_articles', JSON.stringify(updated));
      window.dispatchEvent(new Event('hunkar24_bookmarks_updated'));
    } catch (err) {
      console.warn('Could not update bookmarks in localStorage:', err);
    }
  };

  const handleOpen = () => {
    setActiveArticle(article);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cleanTitle = sanitizeHeadline(article.headline);
  const cleanDesc = sanitizeSummary(article.summary, cleanTitle, article.category);
  const readTimeMinutes = estimateReadingTime(article.content, article.summary, article.readingTimeMinutes);

  const handleWhatsAppShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    const baseUrl =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : SITE_CONFIG.currentSiteUrl;
    const shareText = `*${cleanTitle}*\n\n${cleanDesc.slice(0, 120)}...\n\nपूरी खबर पढ़ें हुंकार 24 पर:\n${baseUrl}/news/${article.slug}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`, '_blank');
  };

  const formatPublishedDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const months = ['जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
      return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
    } catch {
      return 'आज';
    }
  };

  if (layout === 'compact') {
    return (
      <article
        onClick={handleOpen}
        className="group cursor-pointer py-3.5 border-b border-stone-200 dark:border-stone-800 last:border-0 active:bg-stone-100/60 dark:active:bg-stone-800/40 transition-colors"
      >
        <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400 mb-1">
          <div className="flex items-center gap-1.5 min-w-0 truncate">
            {article.district && (
              <>
                <span className="font-bold text-red-700 dark:text-red-400">{article.district}</span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span>{formatPublishedDate(article.publishedAt)}</span>
          </div>

          <button
            type="button"
            onClick={handleToggleSave}
            className={`min-w-[36px] min-h-[36px] -mr-2 flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
              isSaved ? 'text-red-700 dark:text-red-400' : 'text-stone-400 hover:text-stone-700 dark:hover:text-stone-200'
            }`}
            title={isSaved ? 'सहेजा गया' : 'सहेजें'}
            aria-label="खबर सहेजें"
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>
        <h4 className="text-[15px] font-bold text-stone-900 dark:text-stone-100 group-hover:text-red-700 dark:group-hover:text-red-400 font-newspaper-headline leading-snug line-clamp-2 transition-colors">
          {cleanTitle}
        </h4>
      </article>
    );
  }

  // Mobile-first compact news row (text left + thumbnail right on phones; photo left on sm+ desktop)
  if (layout === 'horizontal') {
    return (
      <article
        onClick={handleOpen}
        className="group cursor-pointer py-4 border-b border-stone-200 dark:border-stone-800 last:border-0 flex flex-row-reverse sm:flex-row gap-3.5 sm:gap-5 active:opacity-85 transition-opacity"
      >
        <div className="w-28 h-[84px] sm:w-52 sm:h-auto md:w-60 shrink-0 sm:aspect-16/10 overflow-hidden rounded-xl sm:rounded-lg bg-stone-200 dark:bg-stone-800 self-start">
          <SafeImage
            src={article.mainImage}
            alt={cleanTitle}
            category={article.category}
            district={article.district}
            className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>

        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400 mb-1">
              {article.district && (
                <>
                  <span className="font-bold text-red-700 dark:text-red-400">{article.district}</span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span>{formatPublishedDate(article.publishedAt)}</span>
              <span className="hidden sm:inline" aria-hidden="true">·</span>
              <span className="hidden sm:inline">{readTimeMinutes} मिनट पठन</span>
            </div>

            <h3 className="text-[15px] sm:text-lg font-bold text-stone-950 dark:text-stone-50 group-hover:text-red-700 dark:group-hover:text-red-400 font-newspaper-headline leading-snug line-clamp-3 sm:line-clamp-2 mb-1 sm:mb-1.5 transition-colors">
              {cleanTitle}
            </h3>

            {showSummary && (
              <p className="hidden sm:block text-sm text-stone-600 dark:text-stone-300 line-clamp-2 leading-relaxed">
                {cleanDesc}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 mt-1.5 sm:mt-2.5 text-xs">
            <span className="sm:hidden text-stone-400">{readTimeMinutes} मिनट</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleToggleSave}
                className={`min-h-[36px] inline-flex items-center gap-1 font-semibold transition-colors cursor-pointer ${
                  isSaved ? 'text-red-700 dark:text-red-400' : 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                }`}
                aria-label="खबर सहेजें"
              >
                <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                <span className="hidden sm:inline">{isSaved ? 'सहेजा गया' : 'सहेजें'}</span>
              </button>
              <button
                type="button"
                onClick={handleWhatsAppShare}
                className="min-h-[36px] inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                aria-label="व्हाट्सऐप पर भेजें"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>भेजें</span>
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  // Standard clean editorial card (crisp rounded-xl on mobile, zero overlay clutter)
  return (
    <article
      onClick={handleOpen}
      className="group cursor-pointer rounded-xl sm:rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1B1A18] hover:border-stone-300 dark:hover:border-stone-700 active:scale-[0.995] transition-all flex flex-col overflow-hidden"
    >
      <div className="aspect-16/10 overflow-hidden bg-stone-200 dark:bg-stone-800">
        <SafeImage
          src={article.mainImage}
          alt={cleanTitle}
          category={article.category}
          district={article.district}
          className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400 mb-1.5">
            {article.district && (
              <>
                <span className="font-bold text-red-700 dark:text-red-400">{article.district}</span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span>{formatPublishedDate(article.publishedAt)}</span>
          </div>

          <h3 className="text-[16px] sm:text-[17px] font-bold text-stone-950 dark:text-stone-50 group-hover:text-red-700 dark:group-hover:text-red-400 font-newspaper-headline leading-snug line-clamp-2 mb-2 transition-colors">
            {cleanTitle}
          </h3>

          {showSummary && (
            <p className="text-sm text-stone-600 dark:text-stone-300 line-clamp-2 leading-relaxed">
              {cleanDesc}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between pt-2.5 mt-3 border-t border-stone-100 dark:border-stone-800 text-xs">
          <span className="text-stone-500 dark:text-stone-400">{readTimeMinutes} मिनट पठन</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleToggleSave}
              className={`min-h-[38px] inline-flex items-center gap-1.5 font-semibold transition-colors cursor-pointer ${
                isSaved ? 'text-red-700 dark:text-red-400' : 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
              }`}
              aria-label="सहेजें"
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
              <span>{isSaved ? 'सहेजा गया' : 'सहेजें'}</span>
            </button>
            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="min-h-[38px] inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
              aria-label="व्हाट्सऐप पर भेजें"
            >
              <Share2 className="w-4 h-4" />
              <span>भेजें</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
