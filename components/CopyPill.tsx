import React, { useState } from 'react';

interface CopyPillProps {
  textToCopy: string;
  displayText: string;
}

const CopyPill: React.FC<CopyPillProps> = ({ textToCopy, displayText }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div 
      onClick={handleCopy}
      className="relative flex items-center bg-border-color text-sm text-text-secondary p-2 pl-4 pr-10 rounded-full cursor-pointer hover:bg-[#4f4a7e] transition-colors"
    >
      <span>{displayText}</span>
      <div className="absolute right-1.5 flex items-center justify-center w-6 h-6 rounded-full bg-primary shadow-sm">
        <i className={`fas text-xs ${copied ? 'fa-check text-green-400' : 'fa-copy text-text-secondary'}`}></i>
      </div>
    </div>
  );
};

export default CopyPill;
