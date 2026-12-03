import React, { useState, useEffect, useRef } from 'react';

interface ComboboxTagInputProps {
  tags: string[];
  setTags: (tags: string[]) => void;
  disabled: boolean;
  placeholder: string;
  suggestions: string[];
}

const ComboboxTagInput: React.FC<ComboboxTagInputProps> = ({ tags, setTags, disabled, placeholder, suggestions }) => {
  const [inputValue, setInputValue] = useState('');
  const [filteredSuggestions, setFilteredSuggestions] = useState<string[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputValue) {
      const lowercasedInput = inputValue.toLowerCase();
      setFilteredSuggestions(
        suggestions.filter(
          suggestion => 
            !tags.includes(suggestion) && 
            suggestion.toLowerCase().includes(lowercasedInput)
        )
      );
    } else {
      setFilteredSuggestions(suggestions.filter(s => !tags.includes(s)));
    }
  }, [inputValue, tags, suggestions]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const addTag = (tag: string) => {
    const trimmedTag = tag.trim();
    if (trimmedTag && !tags.includes(trimmedTag)) {
      setTags([...tags, trimmedTag]);
    }
    setInputValue('');
    setIsDropdownOpen(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag(inputValue);
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  return (
    <div className="relative" ref={wrapperRef}>
      <div 
        className="flex flex-wrap items-center gap-2 p-2 pr-10 bg-background border border-border-color rounded-md min-h-[48px] relative cursor-text"
        onClick={() => inputRef.current?.focus()}
      >
        {tags.map(tag => (
          <div key={tag} className="flex items-center gap-2 bg-secondary/20 border border-secondary/40 text-secondary font-semibold text-sm px-3 py-1 rounded-full">
            <span>{tag}</span>
            <button 
              onClick={(e) => { e.stopPropagation(); removeTag(tag); }} 
              disabled={disabled} 
              className="text-secondary/80 hover:text-text-primary disabled:cursor-not-allowed"
              aria-label={`Remove ${tag}`}
            >
              <i className="fa-solid fa-times text-xs"></i>
            </button>
          </div>
        ))}
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onFocus={() => setIsDropdownOpen(true)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={tags.length === 0 ? placeholder : ''}
          className="flex-grow bg-transparent focus:outline-none text-text-primary p-1"
        />
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); setIsDropdownOpen(!isDropdownOpen); }}
          disabled={disabled}
          className="absolute top-0 right-0 h-full w-10 flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors disabled:cursor-not-allowed"
          aria-label={isDropdownOpen ? 'Hide suggestions' : 'Show suggestions'}
        >
          <i className={`fas ${isDropdownOpen ? 'fa-chevron-up' : 'fa-chevron-down'}`}></i>
        </button>
      </div>
      {isDropdownOpen && filteredSuggestions.length > 0 && (
        <ul className="absolute z-10 w-full mt-1 bg-background border border-border-color rounded-md shadow-lg max-h-60 overflow-auto">
          {filteredSuggestions.map((suggestion) => (
            <li
              key={suggestion}
              onClick={() => addTag(suggestion)}
              className="px-4 py-2 text-text-secondary hover:bg-primary hover:text-text-primary cursor-pointer"
            >
              {suggestion}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ComboboxTagInput;