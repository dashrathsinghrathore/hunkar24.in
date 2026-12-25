import React, { useState } from 'react';
import {
  X,
  Search,
  PenLine,
  Megaphone,
  MapPin,
  ChevronRight,
  MessageCircle,
  Send,
  Sun,
  Moon
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useNews } from '../../context/NewsContext';
import { RAJASTHAN_DISTRICTS } from '../../config/siteConfig';

interface MobileNavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const PRIORITY_DISTRICTS = ['churu', 'bikaner', 'sikar', 'jhunjhunu', 'nagaur', 'jaipur'];

export const MobileNavDrawer: React.FC<MobileNavDrawerProps> = ({
  isOpen,
  onClose
}) => {
  const {
    categories,
    selectedCategory,
    setSelectedCategory,
    selectedDistrict,
    setSelectedDistrict,
    setActiveArticle,
    setIsSubmitNewsOpen,
    setIsPromotionModalOpen,
    setIsSearchOpen,
    theme,
    toggleTheme
  } = useNews();

  const [showDistricts, setShowDistricts] = useState(true);

  if (!isOpen) return null;

  const sortedDistricts = [...RAJASTHAN_DISTRICTS].sort((a, b) => {
    const ai = PRIORITY_DISTRICTS.indexOf(a.id);
    const bi = PRIORITY_DISTRICTS.indexOf(b.id);
    if (ai !== -1 && bi !== -1) return ai - bi;
    if (ai !== -1) return -1;
    if (bi !== -1) return 1;
    return 0;
  });

  const handleCategoryClick = (slug: string) => {
    const target = slug === 'home' || slug === 'all' ? 'all' : slug;
    setSelectedCategory(target);
    setActiveArticle(null);
    window.history.pushState(null, '', target === 'all' ? '/' : `/${target}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    onClose();
  };

  const handleDistrictClick = (districtId: string) => {
    setSelectedDistrict(districtId);
    setSelectedCategory(districtId === 'all' ? 'rajasthan' : districtId);
    setActiveArticle(null);
    window.history.pushState(null, '', districtId === 'all' ? '/rajasthan' : `/${districtId}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 lg:hidden flex">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />

      <aside className="relative w-[84vw] max-w-xs bg-[#F8F7F4] dark:bg-[#1B1A18] text-stone-900 dark:text-stone-100 h-full shadow-2xl flex flex-col z-10 overflow-hidden pt-safe pb-safe">
        {/* Drawer Header */}
        <div className="px-4 h-16 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between bg-white dark:bg-[#161514]">
          <button
            type="button"
            onClick={() => handleCategoryClick('all')}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <BrandLogo variant="mobile" showTagline={false} />
            <span className="text-xl font-black font-newspaper-headline text-red-700 dark:text-red-500">
              हुंकार 24
            </span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
            aria-label="मेन्यू बंद करें"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Trigger inside drawer */}
        <div className="p-3 bg-white dark:bg-[#161514] border-b border-stone-200 dark:border-stone-800">
          <button
            type="button"
            onClick={() => {
              onClose();
              setIsSearchOpen(true);
            }}
            className="w-full h-11 px-3.5 rounded-xl bg-[#F8F7F4] dark:bg-stone-900 border border-stone-300 dark:border-stone-700 flex items-center gap-2.5 text-sm text-stone-500 dark:text-stone-400 cursor-pointer"
          >
            <Search className="w-4 h-4 shrink-0" />
            <span>खबर, ज़िला या विषय खोजें...</span>
          </button>
        </div>

        {/* Scrollable Sections & Districts */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
          {/* Categories */}
          <div>
            <p className="text-xs font-semibold text-stone-500 dark:text-stone-400 px-3 mb-1.5">
              मुख्य अनुभाग
            </p>
            <div className="bg-white dark:bg-[#161514] rounded-xl border border-stone-200 dark:border-stone-800 divide-y divide-stone-100 dark:divide-stone-800/80 overflow-hidden">
              {categories
                .filter(c => c.isVisible)
                .sort((a, b) => a.order - b.order)
                .map(cat => {
                  const isActive =
                    selectedCategory === cat.slug ||
                    (cat.slug === 'home' && selectedCategory === 'all');
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCategoryClick(cat.slug)}
                      className={`w-full min-h-[46px] flex items-center justify-between px-3.5 text-sm transition-colors cursor-pointer ${
                        isActive
                          ? 'text-red-700 dark:text-red-400 font-bold bg-red-50/70 dark:bg-red-950/30'
                          : 'text-stone-800 dark:text-stone-200 font-medium hover:bg-stone-50 dark:hover:bg-stone-800/50'
                      }`}
                    >
                      <span>{cat.nameHi}</span>
                      <ChevronRight className={`w-4 h-4 ${isActive ? 'text-red-700 dark:text-red-400' : 'text-stone-400'}`} />
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Priority Districts */}
          <div>
            <button
              type="button"
              onClick={() => setShowDistricts(prev => !prev)}
              className="w-full min-h-[44px] flex items-center justify-between px-3 text-xs font-bold text-stone-700 dark:text-stone-300 cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-red-700 dark:text-red-400" />
                <span>राजस्थान के ज़िले</span>
              </span>
              <ChevronRight className={`w-4 h-4 transition-transform ${showDistricts ? 'rotate-90' : ''}`} />
            </button>

            {showDistricts && (
              <div className="grid grid-cols-2 gap-1.5 mt-1">
                <button
                  type="button"
                  onClick={() => handleDistrictClick('all')}
                  className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold text-left border transition-colors cursor-pointer ${
                    selectedDistrict === 'all'
                      ? 'bg-red-700 text-white border-red-700'
                      : 'bg-white dark:bg-[#161514] text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-800'
                  }`}
                >
                  सभी ज़िले
                </button>
                {sortedDistricts.slice(0, 15).map(dist => (
                  <button
                    key={dist.id}
                    type="button"
                    onClick={() => handleDistrictClick(dist.id)}
                    className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold text-left truncate border transition-colors cursor-pointer ${
                      selectedDistrict === dist.id || selectedCategory === dist.id
                        ? 'bg-red-700 text-white border-red-700'
                        : 'bg-white dark:bg-[#161514] text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-800'
                    }`}
                  >
                    {dist.nameHi}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Clean Drawer Footer Actions */}
        <div className="p-3.5 border-t border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161514] space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                setIsSubmitNewsOpen(true);
              }}
              className="h-11 flex items-center justify-center gap-1.5 bg-red-700 hover:bg-red-800 text-white font-bold rounded-xl text-xs cursor-pointer"
            >
              <PenLine className="w-3.5 h-3.5" />
              <span>खबर भेजें</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                setIsPromotionModalOpen(true);
              }}
              className="h-11 flex items-center justify-center gap-1.5 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 font-semibold rounded-xl text-xs cursor-pointer"
            >
              <Megaphone className="w-3.5 h-3.5" />
              <span>विज्ञापन दें</span>
            </button>
          </div>

          <div className="flex items-center justify-between pt-1 text-xs">
            <div className="flex items-center gap-3">
              <a
                href="https://chat.whatsapp.com/FCPFV5r3eruEvFMS9yy2Fa?s=cl&p=a&iam=2"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>व्हाट्सऐप</span>
              </a>
              <a
                href="https://t.me/HUNKAR24"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-400 font-semibold"
              >
                <Send className="w-3.5 h-3.5" />
                <span>टेलीग्राम</span>
              </a>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1 text-stone-600 dark:text-stone-300 font-medium cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{theme === 'dark' ? 'दिन मोड' : 'रात मोड'}</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};
