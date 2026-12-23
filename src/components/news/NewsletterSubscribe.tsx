import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

export const NewsletterSubscribe: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(() => {
    try {
      return localStorage.getItem('hunkar24_newsletter_subscribed') === 'true';
    } catch {
      return false;
    }
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      setErrorMessage('कृपया सही ईमेल पता लिखें।');
      return;
    }

    setIsSubmitting(true);
    try {
      await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          edition: 'all',
          subscribedAt: new Date().toISOString()
        })
      }).catch(() => {});

      localStorage.setItem('hunkar24_newsletter_subscribed', 'true');
      localStorage.setItem('hunkar24_subscriber_email', email.trim());
      setIsSubscribed(true);
      setEmail('');
    } catch {
      localStorage.setItem('hunkar24_newsletter_subscribed', 'true');
      setIsSubscribed(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="my-10 bg-white dark:bg-[#1B1A18] rounded-lg border border-stone-200 dark:border-stone-800 p-6 sm:p-8">
      <div className="max-w-3xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex-1">
          <h2 className="text-xl sm:text-2xl font-black font-newspaper-headline text-stone-950 dark:text-stone-50 mb-1.5">
            सुबह की मुख्य खबरें सीधे अपने ईमेल पर पाएं
          </h2>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            राजस्थान, चूरू, मंडी भाव और भर्ती समाचार — बिल्कुल निःशुल्क।
          </p>
        </div>

        <div className="w-full md:w-auto md:min-w-[340px]">
          {isSubscribed ? (
            <div className="flex items-center gap-2.5 text-sm font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-lg px-4 py-3">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>आप सफलतापूर्वक जुड़ चुके हैं।</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-2">
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => {
                    setEmail(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="अपना ईमेल पता लिखें"
                  className="flex-1 h-11 px-3.5 bg-[#F8F7F4] dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-lg text-sm text-stone-900 dark:text-stone-100 placeholder:text-stone-500 focus:outline-hidden focus:border-red-700"
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-11 px-5 rounded-lg bg-red-700 hover:bg-red-800 disabled:bg-stone-400 text-white text-sm font-bold whitespace-nowrap transition-colors cursor-pointer"
                >
                  {isSubmitting ? 'जुड़ रहा...' : 'जुड़ें'}
                </button>
              </div>
              {errorMessage && (
                <p className="text-xs text-red-700 dark:text-red-400 font-medium">
                  {errorMessage}
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
