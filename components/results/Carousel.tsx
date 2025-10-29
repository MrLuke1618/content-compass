
import React, { useState, Children } from 'react';

interface CarouselProps {
  items: React.ReactNode[];
}

const Carousel: React.FC<CarouselProps> = ({ items }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const validItems = Children.toArray(items).filter(Boolean);

  if (validItems.length === 0) {
    return <div className="text-center p-8 text-text-secondary">No content to display.</div>;
  }

  const goToPrevious = () => {
    const isFirstSlide = currentIndex === 0;
    const newIndex = isFirstSlide ? validItems.length - 1 : currentIndex - 1;
    setCurrentIndex(newIndex);
  };

  const goToNext = () => {
    const isLastSlide = currentIndex === validItems.length - 1;
    const newIndex = isLastSlide ? 0 : currentIndex + 1;
    setCurrentIndex(newIndex);
  };

  return (
    <div className="relative">
      <div className="overflow-hidden">
        <div 
            className="transition-opacity duration-300 ease-in-out"
            key={currentIndex}
        >
            {validItems[currentIndex]}
        </div>
      </div>

      {validItems.length > 1 && (
        <>
          <button
            onClick={goToPrevious}
            className="absolute top-1/2 -left-4 md:-left-6 transform -translate-y-1/2 z-10 w-10 h-10 bg-primary/80 border border-border-color rounded-full text-text-secondary hover:text-text-primary hover:border-secondary transition-colors backdrop-blur-sm"
            aria-label="Previous Slide"
          >
            <i className="fas fa-chevron-left"></i>
          </button>
          <button
            onClick={goToNext}
            className="absolute top-1/2 -right-4 md:-right-6 transform -translate-y-1/2 z-10 w-10 h-10 bg-primary/80 border border-border-color rounded-full text-text-secondary hover:text-text-primary hover:border-secondary transition-colors backdrop-blur-sm"
            aria-label="Next Slide"
          >
            <i className="fas fa-chevron-right"></i>
          </button>
        </>
      )}
      
      {validItems.length > 1 && (
        <div className="flex justify-center items-center mt-4">
          <p className="text-text-secondary text-sm font-semibold tracking-wider">
            {currentIndex + 1} / {validItems.length}
          </p>
        </div>
      )}
    </div>
  );
};

export default Carousel;
