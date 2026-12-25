/**
 * HUNKAR 24 (हुंकार 24) - Dynamic Google SEO, News Tags & OpenGraph Manager
 * Dynamically updates title, description, keywords, news_keywords, article:tag,
 * OpenGraph/Twitter cards, canonical URL, and Schema.org JSON-LD (NewsArticle,
 * CollectionPage, BreadcrumbList, Speakable) for Google Search, Google News & WhatsApp.
 */

import { Article } from '../types';
import { SITE_CONFIG } from '../config/siteConfig';
import { sanitizeHeadline, sanitizeSummary } from './newsUtils';

const DEFAULT_TITLE = 'HUNKAR 24 – राजस्थान व चूरू की ताज़ा हिंदी खबरें';
const DEFAULT_DESCRIPTION =
  'चूरू, बीकानेर, सीकर, जयपुर और पूरे राजस्थान की ताज़ा खबरें, सरकारी योजनाएं, फसल बीमा, मंडी भाव व RPSC/REET भर्ती अपडेट पढ़ें हुंकार 24 पर।';
const DEFAULT_KEYWORDS =
  'Hunkar 24, हुंकार 24, Churu News, चूरू समाचार, Rajasthan News Hindi, राजस्थान की ताज़ा खबरें, Sikar News, Bikaner News, Jhunjhunu News, Nagaur News, Jaipur News, Mandi Bhav Rajasthan, मंडी भाव, सरकारी योजनाएं, PMFBY, RPSC, REET, Sarkari Naukri Rajasthan, हिंदी समाचार';
const SHARE_CARD_PATH = '/assets/hunkar24-share-card.jpg';
const BRAND_LOGO_PATH = '/assets/hunkar24-logo.png';
const SCHEMA_SCRIPT_ID = 'hunkar24-dynamic-article-schema';

function setMetaTag(selector: string, attr: string, value: string) {
  let element = document.querySelector(selector);
  if (!element) {
    element = document.createElement('meta');
    const [attrName, attrVal] = selector.replace(/[\[\]']/g, '').split('=');
    if (attrName && attrVal) {
      element.setAttribute(attrName, attrVal);
      document.head.appendChild(element);
    }
  }
  element.setAttribute(attr, value);
}

function replaceArticleTags(tags: string[]) {
  document.querySelectorAll('meta[property="article:tag"]').forEach(el => el.remove());
  tags.slice(0, 10).forEach(tag => {
    const clean = tag.trim();
    if (!clean) return;
    const meta = document.createElement('meta');
    meta.setAttribute('property', 'article:tag');
    meta.setAttribute('content', clean);
    document.head.appendChild(meta);
  });
}

function setCanonical(url: string) {
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = url;
}

function upsertDynamicSchema(data: object | null) {
  const existing = document.getElementById(SCHEMA_SCRIPT_ID);
  if (!data) {
    if (existing) existing.remove();
    return;
  }
  let script = existing as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = SCHEMA_SCRIPT_ID;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

/**
 * Updates Google SEO, OpenGraph, Twitter Card, Keywords & Schema.org JSON-LD for category / district / homepage views
 */
export function updateCategorySEO(categorySlug: string, categoryTitleHi: string) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const baseUrl = window.location?.origin || SITE_CONFIG.currentSiteUrl;
  const shareCardUrl = `${baseUrl}${SHARE_CARD_PATH}`;
  const isHome = !categorySlug || categorySlug === 'all' || categorySlug === 'home';

  const pageUrl = isHome ? `${baseUrl}/` : `${baseUrl}/${encodeURIComponent(categorySlug)}`;
  const pageTitle = isHome
    ? DEFAULT_TITLE
    : `${categoryTitleHi} समाचार – ताज़ा खबरें | HUNKAR 24`;
  const pageDesc = isHome
    ? DEFAULT_DESCRIPTION
    : `${categoryTitleHi} की ताज़ा खबरें, ज़मीनी रिपोर्ट, मौसम, मंडी भाव और प्रमुख सरकारी अपडेट पढ़ें हुंकार 24 (HUNKAR 24) पर।`;
  const pageKeywords = isHome
    ? DEFAULT_KEYWORDS
    : `${categoryTitleHi} समाचार, ${categoryTitleHi} News, ${categorySlug} Rajasthan, Hunkar 24, हुंकार 24, ताज़ा हिंदी खबरें, ${DEFAULT_KEYWORDS}`;

  document.documentElement.lang = 'hi';
  document.title = pageTitle;
  setCanonical(pageUrl);
  replaceArticleTags([]);

  setMetaTag('meta[name="description"]', 'content', pageDesc);
  setMetaTag('meta[name="keywords"]', 'content', pageKeywords);
  setMetaTag('meta[name="news_keywords"]', 'content', pageKeywords);

  setMetaTag('meta[property="og:type"]', 'content', 'website');
  setMetaTag('meta[property="og:locale"]', 'content', 'hi_IN');
  setMetaTag('meta[property="og:site_name"]', 'content', 'HUNKAR 24 (हुंकार 24)');
  setMetaTag('meta[property="og:title"]', 'content', pageTitle);
  setMetaTag('meta[property="og:description"]', 'content', pageDesc);
  setMetaTag('meta[property="og:image"]', 'content', shareCardUrl);
  setMetaTag('meta[property="og:image:secure_url"]', 'content', shareCardUrl);
  setMetaTag('meta[property="og:image:alt"]', 'content', 'HUNKAR 24 (हुंकार 24) – राजस्थान की बुलंद आवाज़');
  setMetaTag('meta[property="og:url"]', 'content', pageUrl);

  setMetaTag('meta[name="twitter:card"]', 'content', 'summary_large_image');
  setMetaTag('meta[name="twitter:title"]', 'content', pageTitle);
  setMetaTag('meta[name="twitter:description"]', 'content', pageDesc);
  setMetaTag('meta[name="twitter:image"]', 'content', shareCardUrl);
  setMetaTag('meta[name="twitter:image:alt"]', 'content', 'HUNKAR 24 (हुंकार 24) – राजस्थान की बुलंद आवाज़');

  if (isHome) {
    upsertDynamicSchema(null);
    return;
  }

  upsertDynamicSchema({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': pageUrl,
        'url': pageUrl,
        'name': pageTitle,
        'description': pageDesc,
        'inLanguage': 'hi-IN',
        'isPartOf': { '@id': `${baseUrl}/#website` }
      },
      {
        '@type': 'BreadcrumbList',
        'itemListElement': [
          {
            '@type': 'ListItem',
            'position': 1,
            'name': 'होम',
            'item': `${baseUrl}/`
          },
          {
            '@type': 'ListItem',
            'position': 2,
            'name': `${categoryTitleHi} समाचार`,
            'item': pageUrl
          }
        ]
      }
    ]
  });
}

/**
 * Updates page SEO, article:tag, news_keywords & rich NewsArticle JSON-LD when viewing an article
 */
export function updateArticleSEO(article: Article | null) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const baseUrl = window.location?.origin || SITE_CONFIG.currentSiteUrl;
  const shareCardUrl = `${baseUrl}${SHARE_CARD_PATH}`;
  const brandLogoUrl = `${baseUrl}${BRAND_LOGO_PATH}`;

  if (!article) {
    updateCategorySEO('all', 'सभी');
    return;
  }

  const cleanTitle = sanitizeHeadline(article.headline);
  const cleanDesc = sanitizeSummary(article.summary, cleanTitle, article.category).slice(0, 160);
  const pageUrl = `${baseUrl}/news/${article.slug}`;
  const rawImg = article.mainImage || shareCardUrl;
  const imageUrl =
    rawImg.startsWith('data:')
      ? shareCardUrl
      : rawImg.startsWith('http')
      ? rawImg
      : `${baseUrl}${rawImg.startsWith('/') ? '' : '/'}${rawImg}`;
  const pageTitle = `${cleanTitle} | HUNKAR 24`;

  const articleTags = Array.from(
    new Set([
      ...(article.tags || []),
      ...(article.district ? [article.district] : []),
      ...(article.category ? [article.category] : []),
      'राजस्थान',
      'हुंकार 24',
      'Hunkar 24'
    ])
  ).filter(Boolean);
  const keywordsStr = articleTags.join(', ');
  const wordCount = (article.content || cleanDesc).trim().split(/\s+/).filter(Boolean).length;

  document.documentElement.lang = 'hi';
  document.title = pageTitle;
  setCanonical(pageUrl);

  setMetaTag('meta[name="description"]', 'content', cleanDesc);
  setMetaTag('meta[name="keywords"]', 'content', keywordsStr);
  setMetaTag('meta[name="news_keywords"]', 'content', keywordsStr);
  replaceArticleTags(articleTags);

  setMetaTag('meta[property="og:type"]', 'content', 'article');
  setMetaTag('meta[property="og:locale"]', 'content', 'hi_IN');
  setMetaTag('meta[property="og:site_name"]', 'content', 'HUNKAR 24 (हुंकार 24)');
  setMetaTag('meta[property="og:title"]', 'content', cleanTitle);
  setMetaTag('meta[property="og:description"]', 'content', cleanDesc);
  setMetaTag('meta[property="og:image"]', 'content', imageUrl);
  setMetaTag('meta[property="og:image:secure_url"]', 'content', imageUrl);
  setMetaTag('meta[property="og:image:alt"]', 'content', cleanTitle);
  setMetaTag('meta[property="og:url"]', 'content', pageUrl);
  setMetaTag('meta[property="article:author"]', 'content', 'HUNKAR 24 News Network');
  if (article.publishedAt) {
    setMetaTag('meta[property="article:published_time"]', 'content', article.publishedAt);
  }
  if (article.updatedAt || article.publishedAt) {
    setMetaTag('meta[property="article:modified_time"]', 'content', article.updatedAt || article.publishedAt);
  }
  if (article.category) {
    setMetaTag('meta[property="article:section"]', 'content', article.category);
  }

  setMetaTag('meta[name="twitter:card"]', 'content', 'summary_large_image');
  setMetaTag('meta[name="twitter:title"]', 'content', cleanTitle);
  setMetaTag('meta[name="twitter:description"]', 'content', cleanDesc);
  setMetaTag('meta[name="twitter:image"]', 'content', imageUrl);
  setMetaTag('meta[name="twitter:image:alt"]', 'content', cleanTitle);

  upsertDynamicSchema({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'NewsArticle',
        'mainEntityOfPage': {
          '@type': 'WebPage',
          '@id': pageUrl
        },
        'headline': cleanTitle,
        'description': cleanDesc,
        'image': [imageUrl, shareCardUrl],
        'datePublished': article.publishedAt,
        'dateModified': article.updatedAt || article.publishedAt,
        'inLanguage': 'hi-IN',
        'isAccessibleForFree': true,
        'wordCount': wordCount,
        'speakable': {
          '@type': 'SpeakableSpecification',
          'cssSelector': ['h1', 'header p']
        },
        'author': {
          '@type': 'NewsMediaOrganization',
          'name': 'HUNKAR 24',
          'url': baseUrl
        },
        'publisher': {
          '@type': 'NewsMediaOrganization',
          'name': 'HUNKAR 24',
          'alternateName': 'हुंकार 24',
          'url': baseUrl,
          'logo': {
            '@type': 'ImageObject',
            'url': brandLogoUrl,
            'width': 600,
            'height': 600
          }
        },
        'articleSection': article.category,
        'keywords': keywordsStr
      },
      {
        '@type': 'BreadcrumbList',
        'itemListElement': [
          {
            '@type': 'ListItem',
            'position': 1,
            'name': 'होम',
            'item': `${baseUrl}/`
          },
          {
            '@type': 'ListItem',
            'position': 2,
            'name': article.category || 'राजस्थान',
            'item': `${baseUrl}/${encodeURIComponent(article.category || 'rajasthan')}`
          },
          {
            '@type': 'ListItem',
            'position': 3,
            'name': cleanTitle,
            'item': pageUrl
          }
        ]
      }
    ]
  });
}
