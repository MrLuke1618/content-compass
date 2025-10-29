import React from 'react';

interface ResultCardProps {
  title: string;
  children: React.ReactNode;
}

const ResultCard: React.FC<ResultCardProps> = ({ title, children }) => {
  return (
    <div className="bg-primary p-6 rounded-lg border border-border-color shadow-lg">
      <h3 className="text-xl font-bold text-text-primary mb-4 border-b-2 border-border-color pb-2">
        {title}
      </h3>
      <div className="prose prose-invert max-w-none text-text-secondary">
        {children}
      </div>
    </div>
  );
};

export default ResultCard;