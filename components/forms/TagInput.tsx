import React, { useState } from 'react';

interface TagInputProps {
  tags: string[];
  setTags: (tags: string[]) => void;
  disabled: boolean;
  placeholder: string;
}

const TagInput: React.FC<TagInputProps> = ({ tags, setTags, disabled, placeholder }) => {
  const [inputValue, setInputValue] = useState('');

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      e.preventDefault();
      if (!tags.includes(inputValue.trim())) {
        setTags([...tags, inputValue.trim()]);
      }
      setInputValue('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 p-2 bg-background border border-border-color rounded-md min-h-[48px]">
        {tags.map(tag => (
          <div key={tag} className="flex items-center gap-2 bg-secondary/20 border border-secondary/40 text-secondary font-semibold text-sm px-3 py-1 rounded-full">
            <span>{tag}</span>
            <button onClick={() => removeTag(tag)} disabled={disabled} className="text-secondary/80 hover:text-text-primary disabled:cursor-not-allowed">
              <i className="fa-solid fa-times text-xs"></i>
            </button>
          </div>
        ))}
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={placeholder}
          className="flex-grow bg-transparent focus:outline-none text-text-primary p-1"
        />
      </div>
    </div>
  );
};

export default TagInput;
