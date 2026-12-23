import React from 'react';
import {
  MessageCircle,
  Send,
  Youtube,
  Instagram,
  Facebook
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { SITE_CONFIG } from '../../config/siteConfig';
import { useNews } from '../../context/NewsContext';

interface FooterProps {
  onSelectPolicy: (policyName: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onSelectPolicy }) => {
  const {
    setSelectedCategory,
    setActiveArticle,
    setIsSubmitNewsOpen,
    setIsPromotionModalOpen
  } = useNews();

  const handleCategoryClick = (slug: string) => {
    setSelectedCategory(slug);
    setActiveArticle(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#161514] text-stone-300 pt-12 pb-8 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-10 pb-10 border-b border-stone-800">
          {/* Brand */}
          <div className="space-y-4">
            <BrandLogo variant="footer" showTagline={false} />
            <p className="text-xs sm:text-sm text-stone-400 leading-relaxed">
              <strong className="text-stone-100">हुंकार 24</strong> — चूरू, शेखावाटी और पूरे राजस्थान का स्वतंत्र डिजिटल समाचार पत्र। निष्पक्ष खबरें, किसान योजनाएं, रोज़गार अपडेट और ज़मीनी रिपोर्टिंग।
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href={SITE_CONFIG.social.whatsappGroup}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-stone-800 hover:bg-emerald-700 text-stone-300 hover:text-white flex items-center justify-center transition-colors"
                aria-label="व्हाट्सऐप ग्रुप"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                href={SITE_CONFIG.social.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-stone-800 hover:bg-sky-600 text-stone-300 hover:text-white flex items-center justify-center transition-colors"
                aria-label="टेलीग्राम चैनल"
              >
                <Send className="w-4 h-4" />
              </a>
              <a
                href={SITE_CONFIG.social.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-stone-800 hover:bg-red-700 text-stone-300 hover:text-white flex items-center justify-center transition-colors"
                aria-label="यूट्यूब"
              >
                <Youtube className="w-4 h-4" />
              </a>
              <a
                href={SITE_CONFIG.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-stone-800 hover:bg-stone-600 text-stone-300 hover:text-white flex items-center justify-center transition-colors"
                aria-label="इंस्टाग्राम"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={SITE_CONFIG.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-stone-800 hover:bg-stone-600 text-stone-300 hover:text-white flex items-center justify-center transition-colors"
                aria-label="फेसबुक"
              >
                <Facebook className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Sections */}
          <div>
            <h3 className="text-sm font-bold text-stone-100 mb-4">मुख्य अनुभाग</h3>
            <ul className="grid grid-cols-2 gap-y-2.5 text-xs sm:text-sm text-stone-400">
              <li><button type="button" onClick={() => handleCategoryClick('churu')} className="hover:text-white cursor-pointer">चूरू समाचार</button></li>
              <li><button type="button" onClick={() => handleCategoryClick('rajasthan')} className="hover:text-white cursor-pointer">राजस्थान</button></li>
              <li><button type="button" onClick={() => handleCategoryClick('agriculture')} className="hover:text-white cursor-pointer">खेती व मंडी</button></li>
              <li><button type="button" onClick={() => handleCategoryClick('schemes')} className="hover:text-white cursor-pointer">योजनाएं</button></li>
              <li><button type="button" onClick={() => handleCategoryClick('jobs')} className="hover:text-white cursor-pointer">भर्ती व नौकरी</button></li>
              <li><button type="button" onClick={() => handleCategoryClick('education')} className="hover:text-white cursor-pointer">शिक्षा</button></li>
              <li><button type="button" onClick={() => handleCategoryClick('sports')} className="hover:text-white cursor-pointer">खेल</button></li>
              <li><button type="button" onClick={() => handleCategoryClick('national')} className="hover:text-white cursor-pointer">देश</button></li>
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h3 className="text-sm font-bold text-stone-100 mb-4">नीतियाँ एवं नियम</h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-stone-400">
              <li><button type="button" onClick={() => onSelectPolicy('editorial')} className="hover:text-white cursor-pointer">पत्रकारिता आचार संहिता</button></li>
              <li><button type="button" onClick={() => onSelectPolicy('fact-check')} className="hover:text-white cursor-pointer">तथ्य जांच नीति</button></li>
              <li><button type="button" onClick={() => onSelectPolicy('corrections')} className="hover:text-white cursor-pointer">संशोधन एवं खंडन नीति</button></li>
              <li><button type="button" onClick={() => onSelectPolicy('privacy')} className="hover:text-white cursor-pointer">गोपनीयता नीति</button></li>
              <li><button type="button" onClick={() => onSelectPolicy('terms')} className="hover:text-white cursor-pointer">नियम एवं शर्तें</button></li>
              <li><button type="button" onClick={() => onSelectPolicy('grievance')} className="hover:text-white cursor-pointer">शिकायत निवारण</button></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3 text-xs sm:text-sm text-stone-400">
            <h3 className="text-sm font-bold text-stone-100 mb-4">संपर्क एवं न्यूज़ डेस्क</h3>

            <a
              href="https://wa.me/917726084809"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 rounded-lg bg-stone-900 border border-stone-800 hover:border-emerald-700 transition-colors"
            >
              <div>
                <span className="block text-xs text-stone-400">व्हाट्सऐप सहायता</span>
                <span className="block text-sm font-bold tabular-nums text-white mt-0.5">7726084809</span>
              </div>
              <MessageCircle className="w-5 h-5 text-emerald-500" />
            </a>

            <div className="grid grid-cols-1 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsSubmitNewsOpen(true)}
                className="w-full py-2.5 px-3 bg-red-700 hover:bg-red-800 text-white text-sm font-bold rounded-lg transition-colors cursor-pointer"
              >
                खबर भेजें
              </button>
              <button
                type="button"
                onClick={() => setIsPromotionModalOpen(true)}
                className="w-full py-2.5 px-3 bg-stone-800 hover:bg-stone-700 text-stone-100 text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                विज्ञापन के लिए संपर्क करें
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500">
          <span>© {new Date().getFullYear()} HUNKAR 24 (हुंकार 24). सर्वाधिकार सुरक्षित।</span>
          <span>राजस्थान, भारत</span>
        </div>
      </div>
    </footer>
  );
};
