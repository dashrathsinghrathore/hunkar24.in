import React, { useState } from 'react';
import {
  Search,
  PenLine,
  Sun,
  Moon,
  Menu
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useNews } from '../../context/NewsContext';

interface MainHeaderProps {
  onOpenMobileMenu: () => void;
}

export const MainHeader: React.FC<MainHeaderProps> = ({ onOpenMobileMenu }) => {
  const {
    setSelectedCategory,
    setSelectedDistrict,
    setIsSearchOpen,
    setIsSubmitNewsOpen,
    setActiveArticle,
    theme,
    toggleTheme
  } = useNews();

  const [headerSearchQuery, setHeaderSearchQuery] = useState('');

  const handleLogoClick = () => {
    setSelectedCategory('all');
    setSelectedDistrict('all');
    setActiveArticle(null);
    window.history.pushState(null, '', '/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearchOpen(true);
  };

  const getTodayHindiDate = () => {
    const today = new Date();
    const days = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
    const months = ['जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
    return `${days[today.getDay()]}, ${today.getDate()} ${months[today.getMonth()]} ${today.getFullYear()}`;
  };

  return (
    <header className="bg-white/95 dark:bg-[#1B1A18]/95 backdrop-blur-md border-b border-stone-200 dark:border-stone-800 transition-colors sticky top-0 z-40 pt-safe">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-[68px] flex items-center justify-between gap-2 sm:gap-4 md:gap-6">
        {/* Left: Crisp Masthead Wordmark */}
        <button
          type="button"
          onClick={handleLogoClick}
          className="flex items-center gap-2 sm:gap-3 shrink-0 cursor-pointer text-left group min-h-[44px]"
          aria-label="हुंकार 24 मुख्य पृष्ठ"
        >
          <BrandLogo variant="header" showTagline={false} />
          <div className="flex flex-col select-none">
            <span className="text-[20px] sm:text-2xl md:text-[26px] font-black font-newspaper-headline text-red-700 dark:text-red-500 tracking-tight leading-none whitespace-nowrap group-hover:text-red-800 dark:group-hover:text-red-400 transition-colors">
              हुंकार 24
            </span>
            <span className="text-[11px] font-medium text-stone-500 dark:text-stone-400 mt-1 leading-none whitespace-nowrap hidden sm:block">
              राजस्थान की बुलंद आवाज़
            </span>
          </div>
        </button>

        {/* Center: Clean Flat Desktop Search */}
        <div className="flex-1 max-w-md hidden md:block">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center w-full">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              placeholder="खबर, ज़िला या विषय खोजें..."
              value={headerSearchQuery}
              onChange={(e) => setHeaderSearchQuery(e.target.value)}
              onClick={() => setIsSearchOpen(true)}
              className="w-full h-10 pl-10 pr-4 text-sm bg-[#F8F7F4] dark:bg-stone-900 text-stone-900 dark:text-stone-100 rounded-lg border border-stone-300 dark:border-stone-700 focus:outline-hidden focus:border-red-700 dark:focus:border-red-500 transition-colors placeholder:text-stone-500"
            />
          </form>
        </div>

        {/* Right: Clean Touch-Friendly Controls (Mobile: Search + Theme + Menu) */}
        <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
          <span className="hidden lg:inline-block text-xs font-medium text-stone-600 dark:text-stone-400 pr-3 border-r border-stone-200 dark:border-stone-700 whitespace-nowrap">
            {getTodayHindiDate()}
          </span>

          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-stone-800 dark:text-stone-200 active:bg-stone-100 dark:active:bg-stone-800 transition-colors cursor-pointer"
            title="खबर खोजें"
            aria-label="खबर खोजें"
          >
            <Search className="w-[20px] h-[20px]" />
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="min-w-[44px] min-h-[44px] sm:min-w-[38px] sm:min-h-[38px] flex items-center justify-center rounded-xl sm:rounded-lg text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 sm:border sm:border-stone-200 dark:sm:border-stone-700 transition-colors cursor-pointer"
            title={theme === 'dark' ? 'दिन का मोड' : 'रात का मोड'}
            aria-label="थीम बदलें"
          >
            {theme === 'dark' ? <Sun className="w-[19px] h-[19px] text-amber-400" /> : <Moon className="w-[19px] h-[19px] text-stone-700" />}
          </button>

          <button
            type="button"
            onClick={() => setIsSubmitNewsOpen(true)}
            className="hidden sm:inline-flex h-9 items-center gap-1.5 px-4 rounded-lg bg-red-700 hover:bg-red-800 active:scale-[0.98] text-white text-sm font-bold transition-all cursor-pointer whitespace-nowrap shrink-0"
            title="अपनी खबर या फोटो भेजें"
          >
            <PenLine className="w-3.5 h-3.5" />
            <span>खबर भेजें</span>
          </button>

          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-stone-900 dark:text-stone-100 active:bg-stone-100 dark:active:bg-stone-800 transition-colors cursor-pointer"
            title="सभी अनुभाग"
            aria-label="सभी अनुभाग"
          >
            <Menu className="w-[22px] h-[22px]" />
          </button>
        </div>
      </div>
    </header>
  );
};
