import React from 'react';

interface LoadingSpinnerProps {
  status?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ status }) => {
  return (
    <div className="flex flex-col justify-center items-center space-y-4 py-10">
      <div className="flex space-x-2">
        <div className="w-4 h-4 bg-secondary rounded-full animate-pulse"></div>
        <div className="w-4 h-4 bg-secondary rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
        <div className="w-4 h-4 bg-secondary rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
      </div>
      {status && <p className="text-text-secondary text-sm animate-fade-in">{status}</p>}
    </div>
  );
};

export default LoadingSpinner;