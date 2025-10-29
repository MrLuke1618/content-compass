import React, { useState, useRef, useCallback, useEffect } from 'react';
import { glossary, GlossaryTerm, internGlossary, InternGlossaryTerm } from '../services/geminiService';
import { OperatingMode } from '../App';

export const TeachingTooltip: React.FC<{ termData: GlossaryTerm; term: string; children: React.ReactNode; }> = ({ termData, term, children }) => {
  const [isVisible, setIsVisible] = useState(false);
  const wrapperRef = useRef<HTMLSpanElement>(null);

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsVisible(prev => !prev);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsVisible(false);
      }
    };
    if (isVisible) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isVisible]);

  const googleSearchUrl = `https://www.google.com/search?q=${encodeURIComponent(term)}`;

  return (
    <span className="relative inline-block" ref={wrapperRef}>
      <span className="text-secondary border-b-2 border-dotted border-secondary/50 cursor-help" onClick={handleToggle}>
        {children}
      </span>
      {isVisible && (
        <div className="absolute bottom-full mb-2 w-72 bg-primary border border-border-color text-text-primary text-sm rounded-lg p-3 z-20 transform -translate-x-1/2 left-1/2 shadow-lg">
          <p>{termData.definition}</p>
          <a href={googleSearchUrl} target="_blank" rel="noopener noreferrer" className="text-secondary hover:underline mt-2 inline-block font-semibold">
            Learn more on Google <i className="fas fa-external-link-alt text-xs ml-1"></i>
          </a>
          <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-8 border-x-transparent border-t-8 border-t-border-color"></div>
        </div>
      )}
    </span>
  );
};

export const StrategicTooltip: React.FC<{ termData: InternGlossaryTerm; children: React.ReactNode; }> = ({ termData, children }) => {
  return (
    <span className="relative inline-block group">
      <span className="text-secondary border-b-2 border-dashed border-secondary/50 cursor-help">
        {children}
      </span>
      <div className="absolute bottom-full mb-2 w-72 bg-primary border border-border-color text-text-primary text-sm rounded-lg p-3 z-20 transform -translate-x-1/2 left-1/2 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
        <p>{termData.explanation}</p>
        <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-8 border-x-transparent border-t-8 border-t-border-color"></div>
      </div>
    </span>
  );
};

export const EnrichedText: React.FC<{ text: string; operatingMode: OperatingMode; }> = ({ text, operatingMode }) => {
    if (operatingMode !== 'teaching' || !text) {
      return <>{text}</>;
    }
  
    const keywords = Object.keys(glossary).sort((a, b) => b.length - a.length);
    if (keywords.length === 0) return <>{text}</>;
    
    const regex = new RegExp(`\\b(${keywords.join('|')})\\b`, 'gi');
    const matches = Array.from(text.matchAll(regex));
  
    if (matches.length === 0) {
      return <>{text}</>;
    }
  
    const processedMatches: { match: { text: string; index: number }; termData: GlossaryTerm }[] = [];
    let i = 0;
    while (i < matches.length) {
      const currentMatch = matches[i] as RegExpMatchArray;
      const nextMatch = matches[i + 1] as RegExpMatchArray | undefined;
  
      if (typeof currentMatch.index === 'undefined') {
        i++;
        continue;
      }

      const currentTermData = Object.entries(glossary).find(([key]) => key.toLowerCase() === currentMatch[0].toLowerCase())?.[1];
      if (!currentTermData) {
        i++;
        continue;
      }

      if (nextMatch && typeof nextMatch.index !== 'undefined') {
        const textBetween = text.substring(currentMatch.index + currentMatch[0].length, nextMatch.index);
        
        if (textBetween.trim().replace(/[()\[\]]/g, '').length === 0) {
          const nextTermData = Object.entries(glossary).find(([key]) => key.toLowerCase() === nextMatch[0].toLowerCase())?.[1];
          
          if (nextTermData && nextTermData === currentTermData) {
            const combinedText = text.substring(currentMatch.index, nextMatch.index + nextMatch[0].length);
            
            processedMatches.push({ match: { text: combinedText, index: currentMatch.index }, termData: currentTermData });
            i += 2;
            continue;
          }
        }
      }
      
      processedMatches.push({ match: { text: currentMatch[0], index: currentMatch.index }, termData: currentTermData });
      i++;
    }

    const result: React.ReactNode[] = [];
    let lastIndex = 0;
    
    processedMatches.forEach(({ match, termData }, index) => {
      if (match.index > lastIndex) {
        result.push(text.substring(lastIndex, match.index));
      }
      result.push(
        <TeachingTooltip key={index} termData={termData} term={match.text}>
          {match.text}
        </TeachingTooltip>
      );
      lastIndex = match.index + match.text.length;
    });

    if (lastIndex < text.length) {
      result.push(text.substring(lastIndex));
    }
  
    return <>{result}</>;
};

const normalizeLabel = (text: string) => {
    return text.replace(/[?:]/g, '').toUpperCase();
}

export const EnrichedLabel: React.FC<{ htmlFor: string; text: string; operatingMode: OperatingMode; }> = ({ htmlFor, text, operatingMode }) => {
    
    const baseLabel = (
        <label htmlFor={htmlFor} className="block text-sm font-bold text-text-secondary mb-2">
            {text}
        </label>
    );

    if (operatingMode === 'customer') {
        return baseLabel;
    }

    if (operatingMode === 'teaching') {
        return (
            <label htmlFor={htmlFor} className="block text-sm font-bold text-text-secondary mb-2">
                <EnrichedText text={text} operatingMode={operatingMode} />
            </label>
        );
    }

    if (operatingMode === 'intern') {
        const normalizedText = normalizeLabel(text);
        const termKey = Object.keys(internGlossary).find(key => normalizedText.includes(key));
        const termData = termKey ? internGlossary[termKey] : null;

        if (termData) {
            return (
                <label htmlFor={htmlFor} className="block text-sm font-bold text-text-secondary mb-2">
                    <StrategicTooltip termData={termData}>
                        {text}
                    </StrategicTooltip>
                </label>
            );
        }
    }

    return baseLabel;
};