import React from 'react';

interface FloatingActionButtonProps {
  onClick: () => void;
}

const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-6 right-6 z-30 w-12 h-12 bg-secondary rounded-full text-[#090D16] shadow-lg flex items-center justify-center transform hover:scale-110 transition-transform focus:outline-none focus:ring-4 focus:ring-secondary/50"
      aria-label="Open Research & Help Panel"
    >
      <i className="fa-solid fa-compass text-2xl"></i>
    </button>
  );
};

export default FloatingActionButton;
