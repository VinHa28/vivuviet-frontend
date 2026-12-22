'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Vị trí từng ô ảnh. Desktop: 4 cột, ô 1 và 4 cao gấp đôi, ô 5 rộng gấp đôi.
 * Mobile: 2 cột, chọn cỡ theo số ảnh để lưới không bị hở.
 */
const getTileClass = (idx, count) => {
    let mobile = '';
    if (idx === 0) mobile = count === 1 ? 'col-span-2 row-span-2' : 'row-span-2';
    else if (idx === 1 && count === 2) mobile = 'row-span-2';
    else if (idx === 3 && count === 4) mobile = 'col-span-2';

    let desktop = 'md:col-span-1 md:row-span-1';
    if (idx === 0 || idx === 3) desktop = 'md:col-span-1 md:row-span-2';
    else if (idx === 4) desktop = 'md:col-span-2 md:row-span-1';

    return `${mobile} ${desktop}`;
};

export default function Gallery({ images }) {
    const [selectedImageIndex, setSelectedImageIndex] = useState(null);
    const [isAnimating, setIsAnimating] = useState(false);

    const touchStartX = useRef(null);
    const total = images?.length || 0;
    const isOpen = selectedImageIndex !== null;

    const openLightbox = (index) => {
        setSelectedImageIndex(index);
        setTimeout(() => setIsAnimating(true), 10);
    };

    const closeLightbox = useCallback(() => {
        setIsAnimating(false);
        setTimeout(() => setSelectedImageIndex(null), 300);
    }, []);

    const step = useCallback(
        (delta) => setSelectedImageIndex((prev) => (prev === null ? prev : (prev + delta + total) % total)),
        [total],
    );

    // Khi đang xem ảnh: khoá cuộn trang, điều khiển bằng bàn phím
    useEffect(() => {
        if (!isOpen) return;

        const onKeyDown = (e) => {
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowRight') step(1);
            if (e.key === 'ArrowLeft') step(-1);
        };

        // Thanh cuộn của trang thuộc về <html> (xem overflow-x trong globals.css)
        document.documentElement.style.overflow = 'hidden';
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.documentElement.style.overflow = '';
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [isOpen, closeLightbox, step]);

    if (total === 0) return null;

    const tiles = images.slice(0, 5);

    const showNext = (e) => {
        e.stopPropagation();
        step(1);
    };

    const showPrev = (e) => {
        e.stopPropagation();
        step(-1);
    };

    // Vuốt ngang để chuyển ảnh trên màn hình cảm ứng
    const handleTouchStart = (e) => {
        touchStartX.current = e.touches.length === 1 ? e.touches[0].clientX : null;
    };

    const handleTouchEnd = (e) => {
        if (touchStartX.current === null || total < 2) return;
        const distance = e.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(distance) > 50) step(distance < 0 ? 1 : -1);
    };

    return (
        <section className="w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] bg-white pt-8 pb-3 lg:pt-3">
            <div className="max-w-[1170px] mx-auto px-4">
                <h2 className="text-2xl md:text-4xl font-bold text-secondary mb-6 lg:mb-8 uppercase text-center tracking-wide lg:tracking-widest font-primary">
                    Khoảnh khắc
                </h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4 w-full auto-rows-[160px] sm:auto-rows-[200px] md:auto-rows-[300px]">
                {tiles.map((img, idx) => (
                    <div
                        key={idx}
                        onClick={() => openLightbox(idx)}
                        className={`overflow-hidden cursor-zoom-in relative ${getTileClass(idx, tiles.length)}`}
                    >
                        <Image
                            src={img.image}
                            alt={img.alt || ''}
                            fill
                            sizes="(min-width: 768px) 25vw, 50vw"
                            className="object-cover hover:scale-105 transition-transform duration-700"
                        />
                    </div>
                ))}
            </div>

            {selectedImageIndex !== null && (
                <div
                    className={`fixed inset-0 bg-black/80 z-[999] flex items-center justify-center md:p-10 transition-opacity duration-300 ${isAnimating ? 'opacity-100' : 'opacity-0'
                        }`}
                    role="dialog"
                    aria-modal="true"
                    aria-label="Image gallery lightbox"
                    onClick={closeLightbox}
                    onTouchStart={handleTouchStart}
                    onTouchEnd={handleTouchEnd}
                >
                    <button
                        onClick={closeLightbox}
                        className="absolute top-5 right-5 text-white bg-red-600 p-2 hover:bg-red-700 transition-colors z-[1000]"
                        aria-label="Close lightbox"
                    >
                        <X className="w-6 h-6" aria-hidden="true" />
                    </button>

                    <button
                        onClick={showPrev}
                        className="absolute left-2 md:left-4 z-10 bg-black/40 text-white hover:text-secondary transition-colors p-2 rounded-full"
                        aria-label="Previous image"
                    >
                        <ChevronLeft className="w-8 h-8" aria-hidden="true" />
                    </button>

                    <div
                        className={`relative w-full max-w-5xl h-[75dvh] md:h-full transition-all duration-500 ease-out transform ${isAnimating ? 'translate-y-0 opacity-100' : '-translate-y-20 opacity-0'
                            }`}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <Image
                            src={images[selectedImageIndex].image}
                            alt={images[selectedImageIndex].alt || ''}
                            fill
                            loading="eager"
                            sizes="(min-width: 1024px) 1024px, 90vw"
                            className="object-contain"
                        />
                    </div>

                    <div className="sr-only" aria-live="polite">
                        Image {selectedImageIndex + 1} of {images.length}
                    </div>

                    <button
                        onClick={showNext}
                        className="absolute right-2 md:right-4 z-10 bg-black/40 text-white hover:text-secondary transition-colors p-2 rounded-full"
                        aria-label="Next image"
                    >
                        <ChevronRight className="w-8 h-8" aria-hidden="true" />
                    </button>
                </div>
            )}
        </section>
    );
}