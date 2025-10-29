
import React from 'react';

interface TeachingSectionProps {
  title: string;
  icon: string;
  children: React.ReactNode;
}

export const TeachingSection: React.FC<TeachingSectionProps> = ({ title, icon, children }) => {
  return (
    <div className="mt-6 pt-4 border-t-2 border-dashed border-border-color">
      <div className="bg-primary p-6 rounded-lg border border-border-color shadow-inner">
        <h3 className="text-xl font-bold text-text-primary mb-4 flex items-center gap-3">
          <i className={`fas ${icon} text-secondary w-6 text-center`}></i>
          <span>{title}</span>
        </h3>
        <div className="prose prose-invert max-w-none text-text-secondary leading-relaxed space-y-4">
            {children}
        </div>
      </div>
    </div>
  );
};
