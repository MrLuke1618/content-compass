
import React from 'react';

interface ResultSectionProps {
  title: string;
  icon: string;
  children: React.ReactNode;
  mentorNote?: string;
}

const ResultSection: React.FC<ResultSectionProps> = ({ title, icon, children, mentorNote }) => {
  return (
    <div className="bg-primary p-6 rounded-lg border border-border-color shadow-lg min-h-[300px] flex flex-col">
      <h3 className="text-lg font-bold text-text-primary mb-4 flex items-center gap-3">
        <i className={`fas ${icon} text-secondary w-6 text-center`}></i>
        <span>{title}</span>
      </h3>
      {mentorNote && (
        <blockquote className="mb-4 p-3 bg-background/50 border-l-4 border-secondary text-text-secondary text-sm italic">
           <strong className="text-text-primary not-italic">Mentor's Note:</strong> {mentorNote}
        </blockquote>
      )}
      <div className="flex-grow text-text-secondary leading-relaxed prose prose-invert max-w-none">
        {children}
      </div>
    </div>
  );
};

export default ResultSection;
