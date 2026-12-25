import React, { useState } from 'react';
import {
  Home,
  MapPin,
  MessageCircle,
  Newspaper,
  PhoneCall,
  X,
  Send,
  PenLine,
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

  const navItems = [
    {
      id: 'all',
      label: 'होम',
      icon: Home,
      isActive: selectedCategory === 'all' || selectedCategory === 'home',
      onClick: handleHomeClick
    },
    {
      id: 'churu',
      label: 'चूरू',
      icon: MapPin,
      isActive: selectedCategory === 'churu',
      onClick: handleChuruClick
    },
    {
      id: 'latest',
      label: 'ताज़ा',
      icon: Newspaper,
      isActive: selectedCategory === 'latest',
      onClick: handleLatestClick
    }
  ];

  return (
    <>
      {/* Thumb-friendly Bottom Contact Sheet */}
      {isConnectSheetOpen && (
        <div className="sm:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex flex-col justify-end">
          <button
            type="button"
            aria-label="बंद करें"
            className="fixed inset-0 cursor-default"
            onClick={() => setIsConnectSheetOpen(false)}
          />

          <div className="relative bg-white dark:bg-[#1B1A18] border-t border-stone-200 dark:border-stone-800 rounded-t-3xl px-5 pt-3 pb-6 pb-safe shadow-2xl z-10 space-y-4">
            {/* Drag Handle Affordance */}
            <div className="w-10 h-1 bg-stone-300 dark:bg-stone-700 rounded-full mx-auto" />

            <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-stone-800">
              <div>
                <h3 className="text-lg font-bold font-newspaper-headline text-stone-950 dark:text-stone-50">
                  हुंकार 24 न्यूज़ डेस्क
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  सीधे जुड़ें, खबर भेजें या विज्ञापन दें
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsConnectSheetOpen(false)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                aria-label="बंद करें"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsConnectSheetOpen(false);
                setIsSubmitNewsOpen(true);
              }}
              className="w-full h-12 rounded-xl bg-red-700 hover:bg-red-800 active:scale-[0.99] text-white text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <PenLine className="w-4 h-4" />
              <span>अपनी खबर या फोटो भेजें</span>
            </button>

            <div className="grid grid-cols-2 gap-3">
              <a
                href="https://wa.me/917726084809"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsConnectSheetOpen(false)}
                className="min-h-[60px] flex items-center gap-3 p-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-[#F8F7F4] dark:bg-stone-900 active:scale-[0.98] transition-transform"
              >
                <MessageCircle className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-stone-900 dark:text-stone-100 leading-tight">व्हाट्सऐप</p>
                  <p className="text-xs tabular-nums text-stone-500 dark:text-stone-400">7726084809</p>
                </div>
              </a>

              <a
                href="https://t.me/HUNKAR24"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsConnectSheetOpen(false)}
                className="min-h-[60px] flex items-center gap-3 p-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-[#F8F7F4] dark:bg-stone-900 active:scale-[0.98] transition-transform"
              >
                <Send className="w-5 h-5 text-sky-700 dark:text-sky-400 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-stone-900 dark:text-stone-100 leading-tight">टेलीग्राम</p>
                  <p className="text-xs text-stone-500 dark:text-stone-400">@HUNKAR24</p>
                </div>
              </a>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsConnectSheetOpen(false);
                setIsPromotionModalOpen(true);
              }}
              className="w-full h-11 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 text-sm font-semibold flex items-center justify-center gap-2 active:scale-[0.99] transition-transform cursor-pointer"
            >
              <Megaphone className="w-4 h-4 text-stone-600 dark:text-stone-300" />
              <span>विज्ञापन व प्रमोशन के लिए संपर्क</span>
            </button>
          </div>
        </div>
      )}

      {/* Fixed Thumb-Zone Bottom Bar */}
      <nav
        aria-label="मोबाइल नेविगेशन"
        className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#1B1A18]/95 backdrop-blur-md border-t border-stone-200 dark:border-stone-800 pb-safe"
      >
        <div className="grid grid-cols-5 h-[60px] items-stretch">
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className={`relative flex flex-col items-center justify-center gap-1 active:scale-95 transition-transform cursor-pointer ${
                  item.isActive
                    ? 'text-red-700 dark:text-red-400 font-bold'
                    : 'text-stone-600 dark:text-stone-400 font-medium'
                }`}
              >
                {item.isActive && (
                  <span className="absolute top-0 left-1/4 right-1/4 h-[2.5px] bg-red-700 dark:bg-red-500 rounded-b-full" />
                )}
                <Icon className="w-[21px] h-[21px]" />
                <span className="text-[11px] leading-none whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}

          <a
            href="https://chat.whatsapp.com/FCPFV5r3eruEvFMS9yy2Fa?s=cl&p=a&iam=2"
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium active:scale-95 transition-transform"
          >
            <MessageCircle className="w-[21px] h-[21px]" />
            <span className="text-[11px] leading-none whitespace-nowrap">ग्रुप</span>
          </a>

          <button
            type="button"
            onClick={() => setIsConnectSheetOpen(true)}
            className={`relative flex flex-col items-center justify-center gap-1 active:scale-95 transition-transform cursor-pointer ${
              isConnectSheetOpen
                ? 'text-red-700 dark:text-red-400 font-bold'
                : 'text-stone-600 dark:text-stone-400 font-medium'
            }`}
          >
            <PhoneCall className="w-[21px] h-[21px]" />
            <span className="text-[11px] leading-none whitespace-nowrap">संपर्क</span>
          </button>
        </div>
      </nav>
    </>
  );
};
