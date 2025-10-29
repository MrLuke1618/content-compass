import React, { useState } from 'react';
import FormField from './FormField';
import { EnrichedLabel } from '../TeachingComponents';
import ComboboxTagInput from './ComboboxTagInput';
import TagInput from './TagInput';
import { OperatingMode } from '../../App';

interface BrandGuideFormProps {
  value: { mission: string; values: string[]; competitors: string[]; differentiation: string; };
  briefState: { goal: string; audience: string; message: string; cta: string; tone: string[]; };
  personaState: { product: string; customer: string; benefits: string[]; painPoints: string[]; };
  onChange: (field: string, value: any) => void;
  disabled: boolean;
  operatingMode: OperatingMode;
  onGenerateSuggestion: (field: string) => Promise<void>;
  activePreset: string;
}

const getPresetType = (preset: string): 'ecommerce' | 'b2b' | 'general' => {
  const lowerPreset = preset.toLowerCase();
  if (lowerPreset.includes('shopify')) return 'ecommerce';
  if (lowerPreset.includes('b2b') || lowerPreset.includes('saas')) return 'b2b';
  return 'general';
}

const InfoDisplayField = ({ label, value }: { label: string; value: string | string[] }) => {
    const displayValue = Array.isArray(value) ? value.join(', ') : value;
    return (
      <div>
        <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">{label}</p>
        <div className="text-sm text-text-primary bg-background/50 p-2 rounded-md min-h-[40px] border border-border-color/50 mt-1 break-words">
          {displayValue || <span className="italic text-text-secondary/70">Not provided yet...</span>}
        </div>
      </div>
    );
};

const BrandGuideForm: React.FC<BrandGuideFormProps> = ({ value, briefState, personaState, onChange, disabled, operatingMode, onGenerateSuggestion, activePreset }) => {
  const [isSuggestingValues, setIsSuggestingValues] = useState(false);
  const [isSuggestingCompetitors, setIsSuggestingCompetitors] = useState(false);

  const valueSuggestions = [
    "Sustainability", "Innovation", "Simplicity", "Craftsmanship", "Community", "Authenticity", "Luxury", "Inclusivity"
  ];

  const handleSuggest = async (field: 'values' | 'competitors') => {
      if (field === 'values') setIsSuggestingValues(true);
      if (field === 'competitors') setIsSuggestingCompetitors(true);
      
      await onGenerateSuggestion(field);

      if (field === 'values') setIsSuggestingValues(false);
      if (field === 'competitors') setIsSuggestingCompetitors(false);
  };

  const getPlaceholders = (preset: string) => {
    const presetType = getPresetType(preset);
    const placeholders = {
      mission: {
        ecommerce: "e.g., To empower creators with beautifully simple tools for their craft.",
        b2b: "e.g., To become the #1 project management solution for remote teams.",
        general: "e.g., To inspire a healthier lifestyle through accessible fitness content."
      },
      differentiation: {
        ecommerce: "e.g., We use sustainable, ethically-sourced materials, while our competitors focus on fast fashion.",
        b2b: "e.g., Our intuitive UI and 24/7 human support set us apart from complex, legacy systems.",
        general: "e.g., Unlike other fitness apps, we focus on body-positive coaching and mental well-being."
      },
      competitors: {
        ecommerce: "e.g., Everlane, Cuyana, Allbirds",
        b2b: "e.g., Asana, Trello, Jira",
        general: "e.g., Peloton, Nike Training Club, MyFitnessPal"
      }
    };
    
    return {
      mission: {
        customer: placeholders.mission[presetType],
        teaching: "e.g., What is your 'why'? What is the purpose behind the products?",
        intern: "Think big. A mission isn't what you sell, it's what you stand for."
      },
      differentiation: {
        customer: placeholders.differentiation[presetType],
        teaching: "e.g., What makes you the superior choice in the market?",
        intern: "Be specific. 'Better quality' is weak. 'Hand-stitched leather that lasts a lifetime' is strong."
      },
      values: {
        customer: "e.g., Sustainability, Innovation...",
        teaching: "e.g., What are the principles your brand lives by?",
        intern: "What does your brand believe in? This guides your actions. e.g., 'Radical Transparency'."
      },
      competitors: {
        customer: placeholders.competitors[presetType],
        teaching: "e.g., Who are the main players in your market space?",
        intern: "List the brands your customers are comparing you to. This context is critical."
      }
    };
  };

  const placeholders = getPlaceholders(activePreset);

  return (
    <div className="space-y-4">
      <div className="p-4 bg-secondary/10 border-l-4 border-secondary text-secondary">
          <h4 className="font-bold">Advanced Mode: Brand Guide</h4>
          <p className="text-sm">This powerful tool synthesizes information from your Sales Brief and Buyer Persona to create a comprehensive brand style guide. Ensure those sections are filled out for the best results.</p>
      </div>

      <div className="p-4 border border-border-color rounded-lg space-y-3 bg-primary/50">
        <h4 className="text-md font-bold text-text-primary flex items-center gap-2">
            <i className="fa-solid fa-file-import text-secondary"></i>
            <span>Context from Previous Steps</span>
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InfoDisplayField label="Sales Objective" value={briefState.goal} />
            <InfoDisplayField label="Target Audience" value={briefState.audience} />
            <InfoDisplayField label="Unique Selling Proposition" value={briefState.message} />
            <InfoDisplayField label="Product" value={personaState.product} />
            <InfoDisplayField label="Ideal Customer" value={personaState.customer} />
        </div>
      </div>


      <FormField
        id="brand-mission"
        label="WHAT IS YOUR CORE BRAND MISSION?"
        placeholder={placeholders.mission[operatingMode]}
        value={value.mission}
        onChange={(val) => onChange('mission', val)}
        disabled={disabled}
        isTextarea
        operatingMode={operatingMode}
        onGenerateSuggestion={() => onGenerateSuggestion('mission')}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
            <div className="flex justify-between items-center mb-2">
                <EnrichedLabel htmlFor="brand-values" text="CORE BRAND VALUES:" operatingMode={operatingMode} />
                <div className="group relative">
                    <button
                        type="button"
                        onClick={() => handleSuggest('values')}
                        disabled={disabled || isSuggestingValues}
                        className="text-text-secondary hover:text-secondary disabled:text-gray-500 disabled:cursor-not-allowed"
                        aria-label="Generate suggestion for Brand Values"
                    >
                         {isSuggestingValues ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-wand-magic-sparkles"></i>}
                    </button>
                    <div className="absolute bottom-full right-1/2 translate-x-1/2 mb-2 w-max px-2 py-1 bg-primary border border-border-color text-text-primary text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                        Generate with AI
                        <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-border-color"></div>
                    </div>
                </div>
            </div>
          <ComboboxTagInput
            tags={value.values}
            setTags={(tags) => onChange('values', tags)}
            disabled={disabled}
            placeholder={placeholders.values[operatingMode]}
            suggestions={valueSuggestions}
          />
        </div>
        <div>
            <div className="flex justify-between items-center mb-2">
              <EnrichedLabel htmlFor="brand-competitors" text="KEY COMPETITORS:" operatingMode={operatingMode} />
              <div className="group relative">
                    <button
                        type="button"
                        onClick={() => handleSuggest('competitors')}
                        disabled={disabled || isSuggestingCompetitors}
                        className="text-text-secondary hover:text-secondary disabled:text-gray-500 disabled:cursor-not-allowed"
                        aria-label="Generate suggestion for Competitors"
                    >
                        {isSuggestingCompetitors ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-wand-magic-sparkles"></i>}
                    </button>
                    <div className="absolute bottom-full right-1/2 translate-x-1/2 mb-2 w-max px-2 py-1 bg-primary border border-border-color text-text-primary text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                        Generate with AI
                        <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-border-color"></div>
                    </div>
                </div>
            </div>
          <TagInput
            tags={value.competitors}
            setTags={(tags) => onChange('competitors', tags)}
            disabled={disabled}
            placeholder={placeholders.competitors[operatingMode]}
          />
        </div>
      </div>
      <FormField
        id="brand-differentiation"
        label="HOW ARE YOU DIFFERENT FROM COMPETITORS?"
        placeholder={placeholders.differentiation[operatingMode]}
        value={value.differentiation}
        onChange={(val) => onChange('differentiation', val)}
        disabled={disabled}
        isTextarea
        operatingMode={operatingMode}
        onGenerateSuggestion={() => onGenerateSuggestion('differentiation')}
      />
    </div>
  );
};

export default BrandGuideForm;