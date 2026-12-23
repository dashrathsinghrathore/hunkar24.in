import React from 'react';
import { MapPin, Wheat, Landmark, GraduationCap, Camera } from 'lucide-react';
import { useNews } from '../../context/NewsContext';

interface RuralQuickBarProps {
  onSelectCategory?: (category: string) => void;
}

const NEARBY_AREAS = [
  { key: 'churu', label: 'चूरू' },
  { key: 'bikaner', label: 'बीकानेर' },
  { key: 'sikar', label: 'सीकर' },
  { key: 'jhunjhunu', label: 'झुंझुनूं' },
  { key: 'nagaur', label: 'नागौर' },
  { key: 'jaipur', label: 'जयपुर' },
  { key: 'rajasthan', label: 'राजस्थान' },
];

export const RuralQuickBar: React.FC<RuralQuickBarProps> = ({ onSelectCategory }) => {
  const { setSelectedCategory, setIsSubmitNewsOpen, selectedCategory } = useNews();

  const handleNavigate = (cat: string) => {
    setSelectedCategory(cat);
    onSelectCategory?.(cat);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const quickActions = [
    {
      id: 'churu',
      label: 'चूरू व आसपास',
      icon: MapPin,
      onClick: () => handleNavigate('churu'),
    },
    {
      id: 'agriculture',
      label: 'मंडी व खेती',
      icon: Wheat,
      onClick: () => handleNavigate('agriculture'),
    },
    {
      id: 'schemes',
      label: 'सरकारी योजना',
      icon: Landmark,
      onClick: () => handleNavigate('schemes'),
    },
    {
      id: 'jobs',
      label: 'नौकरी व पढ़ाई',
      icon: GraduationCap,
      onClick: () => handleNavigate('jobs'),
    },
    {
      id: 'submit',
      label: 'अपनी खबर भेजें',
      icon: Camera,
      onClick: () => setIsSubmitNewsOpen(true),
    },
  ];

  return (
    <section
      aria-label="सीधे मुख्य विषय चुनें"
      className="mb-6 pb-4 border-b border-stone-200 dark:border-stone-800 space-y-3"
    >
      {/* Clean single-row editorial topic strip */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        {quickActions.map((item) => {
          const Icon = item.icon;
          const isActive = selectedCategory === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                isActive
                  ? 'bg-red-700 text-white border-red-700'
                  : 'bg-white dark:bg-[#1B1A18] text-stone-900 dark:text-stone-100 border-stone-200 dark:border-stone-800 hover:border-red-700 dark:hover:border-red-500'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-red-700 dark:text-red-400'}`} aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Nearby District Quick Links */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar text-xs sm:text-sm">
        <span className="text-stone-500 dark:text-stone-400 font-semibold shrink-0 mr-1">
          इलाका चुनें:
        </span>
        {NEARBY_AREAS.map((area, idx) => {
          const active = selectedCategory === area.key;
          return (
            <React.Fragment key={area.key}>
              <button
                type="button"
                onClick={() => handleNavigate(area.key)}
                className={`px-2 py-1 rounded whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-red-700 dark:text-red-400 font-bold underline underline-offset-4'
                    : 'text-stone-700 dark:text-stone-300 hover:text-red-700 dark:hover:text-red-400 font-medium'
                }`}
              >
                {area.label}
              </button>
              {idx < NEARBY_AREAS.length - 1 && (
                <span className="text-stone-300 dark:text-stone-700 select-none" aria-hidden="true">·</span>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </section>
  );
};
