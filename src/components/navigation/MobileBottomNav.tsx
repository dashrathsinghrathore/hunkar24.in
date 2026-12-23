import React, { useState } from 'react';
import {
  Home,
  MapPin,
  MessageCircle,
  Newspaper,
  PhoneCall,
  X,
  Send,
  FileText,
  Megaphone
} from 'lucide-react';
import { useNews } from '../../context/NewsContext';

export const MobileBottomNav: React.FC = () => {
  const {
    selectedCategory,
    setActiveArticle,
    setSelectedCategory,
    setSelectedDistrict,
    setIsSubmitNewsOpen,
    setIsPromotionModalOpen
  } = useNews();

  const [isConnectSheetOpen, setIsConnectSheetOpen] = useState(false);

  const handleHomeClick = () => {
    setActiveArticle(null);
    setSelectedCategory('all');
    setSelectedDistrict('all');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setIsConnectSheetOpen(false);
  };

  const handleChuruClick = () => {
    setActiveArticle(null);
    setSelectedCategory('churu');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setIsConnectSheetOpen(false);
  };

  const handleLatestClick = () => {
    setActiveArticle(null);
    setSelectedCategory('latest');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setIsConnectSheetOpen(false);
  };

  return (
    <>
      {isConnectSheetOpen && (
        <div className="sm:hidden fixed inset-0 z-50 bg-black/60 flex flex-col justify-end">
          <div className="fixed inset-0" onClick={() => setIsConnectSheetOpen(false)} />

          <div className="relative bg-white dark:bg-[#1B1A18] border-t border-stone-200 dark:border-stone-800 rounded-t-2xl p-5 shadow-2xl z-10 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-stone-800">
              <div>
                <h3 className="text-base font-bold text-stone-950 dark:text-stone-50">
                  संपर्क एवं सहायता
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  हुंकार 24 न्यूज़ डेस्क
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsConnectSheetOpen(false)}
                className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                aria-label="बंद करें"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <a
                href="https://wa.me/917726084809"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsConnectSheetOpen(false)}
                className="flex items-center gap-2.5 p-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-[#F8F7F4] dark:bg-stone-900"
              >
                <MessageCircle className="w-5 h-5 text-emerald-700 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-stone-900 dark:text-stone-100">व्हाट्सऐप</p>
                  <p className="text-[11px] tabular-nums text-stone-500">7726084809</p>
                </div>
              </a>

              <a
                href="https://t.me/HUNKAR24"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsConnectSheetOpen(false)}
                className="flex items-center gap-2.5 p-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-[#F8F7F4] dark:bg-stone-900"
              >
                <Send className="w-5 h-5 text-sky-700 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-stone-900 dark:text-stone-100">टेलीग्राम</p>
                  <p className="text-[11px] text-stone-500">@HUNKAR24</p>
                </div>
              </a>

              <button
                type="button"
                onClick={() => {
                  setIsConnectSheetOpen(false);
                  setIsSubmitNewsOpen(true);
                }}
                className="flex items-center gap-2.5 p-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-[#F8F7F4] dark:bg-stone-900 text-left cursor-pointer"
              >
                <FileText className="w-5 h-5 text-red-700 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-stone-900 dark:text-stone-100">खबर भेजें</p>
                  <p className="text-[11px] text-stone-500">फोटो व सूचना</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsConnectSheetOpen(false);
                  setIsPromotionModalOpen(true);
                }}
                className="flex items-center gap-2.5 p-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-[#F8F7F4] dark:bg-stone-900 text-left cursor-pointer"
              >
                <Megaphone className="w-5 h-5 text-stone-700 dark:text-stone-300 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-stone-900 dark:text-stone-100">विज्ञापन दें</p>
                  <p className="text-[11px] text-stone-500">प्रचार व संपर्क</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      <nav
        aria-label="मोबाइल नेविगेशन"
        className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-[#1B1A18] border-t border-stone-200 dark:border-stone-800 safe-area-pb"
      >
        <div className="grid grid-cols-5 h-15 items-center">
          <button
            type="button"
            onClick={handleHomeClick}
            className={`flex flex-col items-center justify-center h-full gap-1 cursor-pointer ${
              selectedCategory === 'all' ? 'text-red-700 dark:text-red-400' : 'text-stone-600 dark:text-stone-400'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[11px] font-semibold leading-none">होम</span>
          </button>

          <button
            type="button"
            onClick={handleChuruClick}
            className={`flex flex-col items-center justify-center h-full gap-1 cursor-pointer ${
              selectedCategory === 'churu' ? 'text-red-700 dark:text-red-400' : 'text-stone-600 dark:text-stone-400'
            }`}
          >
            <MapPin className="w-5 h-5" />
            <span className="text-[11px] font-semibold leading-none">चूरू</span>
          </button>

          <button
            type="button"
            onClick={handleLatestClick}
            className={`flex flex-col items-center justify-center h-full gap-1 cursor-pointer ${
              selectedCategory === 'latest' ? 'text-red-700 dark:text-red-400' : 'text-stone-600 dark:text-stone-400'
            }`}
          >
            <Newspaper className="w-5 h-5" />
            <span className="text-[11px] font-semibold leading-none">ताज़ा</span>
          </button>

          <a
            href="https://chat.whatsapp.com/FCPFV5r3eruEvFMS9yy2Fa?s=cl&p=a&iam=2"
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center h-full gap-1 text-emerald-700 dark:text-emerald-400"
          >
            <MessageCircle className="w-5 h-5" />
            <span className="text-[11px] font-semibold leading-none">व्हाट्सऐप</span>
          </a>

          <button
            type="button"
            onClick={() => setIsConnectSheetOpen(true)}
            className="flex flex-col items-center justify-center h-full gap-1 text-stone-600 dark:text-stone-400 cursor-pointer"
          >
            <PhoneCall className="w-5 h-5" />
            <span className="text-[11px] font-semibold leading-none">संपर्क</span>
          </button>
        </div>
      </nav>
    </>
  );
};
