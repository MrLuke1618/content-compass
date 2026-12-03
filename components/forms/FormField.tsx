import React, { useState } from 'react';
import { EnrichedLabel } from '../TeachingComponents';
import { OperatingMode } from '../../App';

interface FormFieldProps {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (val: string) => void;
  disabled: boolean;
  isTextarea?: boolean;
  rows?: number;
  operatingMode: OperatingMode;
  onGenerateSuggestion: () => Promise<void>;
}

const FormField: React.FC<FormFieldProps> = ({ id, label, placeholder, value, onChange, disabled, isTextarea = false, rows = 3, operatingMode, onGenerateSuggestion }) => {
  const [isSuggesting, setIsSuggesting] = useState(false);

  const handleSuggestClick = async () => {
    setIsSuggesting(true);
    await onGenerateSuggestion();
    setIsSuggesting(false);
  };

  const commonClasses = "w-full p-3 pr-10 bg-background border border-border-color rounded-md text-text-primary focus:ring-2 focus:ring-secondary focus:border-transparent transition";

  return (
    <div>
      <EnrichedLabel htmlFor={id} text={label} operatingMode={operatingMode} />
      <div className="relative">
        {isTextarea ? (
          <textarea
            id={id}
            rows={rows}
            className={`${commonClasses} resize-y`}
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled || isSuggesting}
          />
        ) : (
          <input
            type="text"
            id={id}
            className={commonClasses}
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled || isSuggesting}
          />
        )}
        <div className="group absolute top-3 right-3">
            <button
            type="button"
            onClick={handleSuggestClick}
            disabled={disabled || isSuggesting}
            className="text-text-secondary hover:text-secondary disabled:text-gray-500 disabled:cursor-not-allowed"
            aria-label={`Generate suggestion for ${label}`}
            >
            {isSuggesting ? (
                <i className="fas fa-spinner fa-spin"></i>
            ) : (
                <i className="fas fa-wand-magic-sparkles"></i>
            )}
            </button>
            <div className="absolute bottom-full right-1/2 translate-x-1/2 mb-2 w-max px-2 py-1 bg-primary border border-border-color text-text-primary text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                Generate with AI
                <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-border-color"></div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default FormField;