import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useNews } from '../../context/NewsContext';
import { PhotoGalleryAlbum } from '../../types';

export const PhotoGallerySection: React.FC = () => {
  const { galleries } = useNews();
  const [activeAlbum, setActiveAlbum] = useState<PhotoGalleryAlbum | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);

  if (galleries.length === 0) return null;

  const handleOpenAlbum = (album: PhotoGalleryAlbum) => {
    setActiveAlbum(album);
    setPhotoIndex(0);
  };

  const handleNextPhoto = () => {
    if (!activeAlbum) return;
    setPhotoIndex(prev => (prev + 1) % activeAlbum.photos.length);
  };

  const handlePrevPhoto = () => {
    if (!activeAlbum) return;
    setPhotoIndex(prev => (prev - 1 + activeAlbum.photos.length) % activeAlbum.photos.length);
  };

  return (
    <section className="mb-12">
      <div className="pb-2.5 border-b-2 border-stone-900 dark:border-stone-200 mb-6 flex items-baseline justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-stone-950 dark:text-stone-50 font-newspaper-headline">
            तस्वीरों में राजस्थान
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 mt-0.5">
            धरोहर, खेती, खेल और जनजीवन की प्रमुख झलकियाँ
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {galleries.map(album => (
          <article
            key={album.id}
            onClick={() => handleOpenAlbum(album)}
            className="group cursor-pointer rounded-lg overflow-hidden border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1B1A18]"
          >
            <div className="aspect-16/9 overflow-hidden bg-stone-200 dark:bg-stone-800">
              <img
                src={album.coverImage}
                alt={album.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>

            <div className="p-4">
              <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400 mb-1.5">
                <span className="font-bold text-red-700 dark:text-red-400">{album.category}</span>
                <span aria-hidden="true">·</span>
                <span>{album.photos.length} तस्वीरें</span>
              </div>
              <h3 className="text-base sm:text-lg font-bold font-newspaper-headline text-stone-950 dark:text-stone-50 group-hover:text-red-700 dark:group-hover:text-red-400 leading-snug mb-1 transition-colors">
                {album.title}
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 line-clamp-2">
                {album.description}
              </p>
            </div>
          </article>
        ))}
      </div>

      {activeAlbum && (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between p-4 sm:p-6 select-none">
          <div className="flex items-center justify-between text-white border-b border-stone-800 pb-3">
            <div>
              <h3 className="text-base font-bold font-newspaper-headline truncate">
                {activeAlbum.title}
              </h3>
              <p className="text-xs text-stone-400 tabular-nums">
                तस्वीर {photoIndex + 1} / {activeAlbum.photos.length}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveAlbum(null)}
              className="p-2 text-stone-400 hover:text-white rounded-lg hover:bg-stone-800 cursor-pointer"
              aria-label="बंद करें"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="relative flex-1 flex items-center justify-center my-4 overflow-hidden">
            <img
              src={activeAlbum.photos[photoIndex].url}
              alt={activeAlbum.photos[photoIndex].caption}
              className="max-h-full max-w-full object-contain rounded"
            />
            <button
              type="button"
              onClick={handlePrevPhoto}
              className="absolute left-2 p-2.5 rounded-full bg-black/60 text-white hover:bg-red-700 transition-colors cursor-pointer"
              aria-label="पिछली तस्वीर"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={handleNextPhoto}
              className="absolute right-2 p-2.5 rounded-full bg-black/60 text-white hover:bg-red-700 transition-colors cursor-pointer"
              aria-label="अगली तस्वीर"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          <div className="text-center text-white bg-stone-900/90 p-3 rounded-lg border border-stone-800">
            <p className="text-sm font-medium">{activeAlbum.photos[photoIndex].caption}</p>
            {activeAlbum.photos[photoIndex].photographer && (
              <span className="text-xs text-stone-400 mt-1 block">
                फोटो: {activeAlbum.photos[photoIndex].photographer}
              </span>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
