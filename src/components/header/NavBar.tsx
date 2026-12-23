import React, { useState, useEffect } from 'react';
import { ChevronDown, MapPin, Bookmark, Menu } from 'lucide-react';
import { useNews } from '../../context/NewsContext';
import { RAJASTHAN_DISTRICTS } from '../../config/siteConfig';

interface NavBarProps {
  onOpenMobileMenu: () => void;
}

export const NavBar: React.FC<NavBarProps> = ({ onOpenMobileMenu }) => {
  const {
    categories,
    selectedCategory,
    setSelectedCategory,
    selectedDistrict,
    setSelectedDistrict,
    setActiveArticle
  } = useNews();

  const [isDistrictMenuOpen, setIsDistrictMenuOpen] = useState(false);
  const [savedCount, setSavedCount] = useState<number>(() => {
    try {
      const raw = localStorage.getItem('hunkar24_saved_articles');
      const ids = raw ? JSON.parse(raw) : [];
      return Array.isArray(ids) ? ids.length : 0;
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    const updateCount = () => {
      try {
        const raw = localStorage.getItem('hunkar24_saved_articles');
        const ids = raw ? JSON.parse(raw) : [];
        setSavedCount(Array.isArray(ids) ? ids.length : 0);
      } catch {}
    };
    window.addEventListener('hunkar24_bookmarks_updated', updateCount);
    return () => window.removeEventListener('hunkar24_bookmarks_updated', updateCount);
  }, []);

  const handleCategoryClick = (slug: string) => {
    const target = slug === 'home' || slug === 'all' ? 'all' : slug;
    setSelectedCategory(target);
    setActiveArticle(null);
    setIsDistrictMenuOpen(false);
    window.history.pushState(null, '', target === 'all' ? '/' : `/${target}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDistrictSelect = (districtId: string) => {
    setSelectedDistrict(districtId);
    setSelectedCategory(districtId === 'all' ? 'rajasthan' : districtId);
    setActiveArticle(null);
    setIsDistrictMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const visibleCategories = categories
    .filter(cat => cat.isVisible)
    .sort((a, b) => a.order - b.order);

  return (
    <nav
      aria-label="मुख्य अनुभाग"
      className="bg-white dark:bg-[#1B1A18] border-b border-stone-200 dark:border-stone-800 relative z-30"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-11 sm:h-12 gap-2">
          {/* Mobile Horizontal Quick Scroll Tabs + Menu */}
          <div className="flex lg:hidden items-center gap-1 overflow-x-auto no-scrollbar flex-1 min-w-0">
            <button
              type="button"
              onClick={onOpenMobileMenu}
              className="flex items-center gap-1 pr-2.5 mr-1 border-r border-stone-200 dark:border-stone-700 text-xs font-bold text-stone-800 dark:text-stone-200 shrink-0 whitespace-nowrap"
              aria-label="सभी अनुभाग"
            >
              <Menu className="w-4 h-4" />
              <span>मेन्यू</span>
            </button>
            {visibleCategories.slice(0, 7).map(cat => {
              const isActive =
                selectedCategory === cat.slug ||
                (cat.slug === 'home' && selectedCategory === 'all');
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryClick(cat.slug)}
                  className={`px-2.5 py-1.5 text-[13px] whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'border-red-700 text-red-700 dark:text-red-400 font-bold'
                      : 'border-transparent text-stone-700 dark:text-stone-300 font-medium'
                  }`}
                >
                  {cat.nameHi}
                </button>
              );
            })}
          </div>

          {/* Desktop Clean Editorial Underline Tabs */}
          <div className="hidden lg:flex items-center gap-1 overflow-x-auto no-scrollbar h-full">
            {visibleCategories.map(cat => {
              const isActive =
                selectedCategory === cat.slug ||
                (cat.slug === 'home' && selectedCategory === 'all');

              if (cat.slug === 'rajasthan') {
                return (
                  <div
                    key={cat.id}
                    className="relative h-full flex items-center"
                    onMouseLeave={() => setIsDistrictMenuOpen(false)}
                  >
                    <button
                      type="button"
                      onClick={() => handleCategoryClick('rajasthan')}
                      onMouseEnter={() => setIsDistrictMenuOpen(true)}
                      className={`h-full flex items-center gap-1 px-3 text-sm whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                        isActive
                          ? 'border-red-700 text-red-700 dark:text-red-400 font-bold'
                          : 'border-transparent text-stone-700 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white font-semibold'
                      }`}
                    >
                      <span>{cat.nameHi}</span>
                      <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
                    </button>

                    {isDistrictMenuOpen && (
                      <div className="absolute left-0 top-full w-80 bg-white dark:bg-[#1B1A18] text-stone-900 dark:text-stone-100 shadow-xl border border-stone-200 dark:border-stone-700 p-3 z-50">
                        <div className="flex items-center justify-between pb-2 mb-2 border-b border-stone-200 dark:border-stone-800 text-xs font-bold text-stone-800 dark:text-stone-200">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-red-700" />
                            <span>राजस्थान के ज़िले चुनें</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDistrictSelect('all')}
                            className="text-red-700 dark:text-red-400 hover:underline cursor-pointer"
                          >
                            सभी ज़िले
                          </button>
                        </div>
                        <div className="grid grid-cols-3 gap-1 max-h-64 overflow-y-auto text-xs">
                          {RAJASTHAN_DISTRICTS.map(dist => (
                            <button
                              key={dist.id}
                              type="button"
                              onClick={() => handleDistrictSelect(dist.id)}
                              className={`text-left px-2 py-1.5 rounded transition-colors truncate cursor-pointer ${
                                selectedDistrict === dist.id
                                  ? 'bg-red-700 text-white font-bold'
                                  : 'hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300'
                              }`}
                              title={dist.nameHi}
                            >
                              {dist.nameHi}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryClick(cat.slug)}
                  className={`h-full px-3 text-sm whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'border-red-700 text-red-700 dark:text-red-400 font-bold'
                      : 'border-transparent text-stone-700 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white font-semibold'
                  }`}
                >
                  {cat.nameHi}
                </button>
              );
            })}
          </div>

          {/* Right: Quiet Saved Link Only */}
          <button
            type="button"
            onClick={() => handleCategoryClick('saved')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedCategory === 'saved'
                ? 'text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/40'
                : 'text-stone-600 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white'
            }`}
            title="सहेजे गए समाचार"
          >
            <Bookmark className={`w-3.5 h-3.5 ${savedCount > 0 ? 'fill-current text-red-700 dark:text-red-400' : ''}`} />
            <span className="hidden sm:inline">सहेजे गए</span>
            {savedCount > 0 && (
              <span className="text-xs font-bold tabular-nums text-red-700 dark:text-red-400">
                ({savedCount})
              </span>
            )}
          </button>
        </div>
      </div>
    </nav>
  );
};
