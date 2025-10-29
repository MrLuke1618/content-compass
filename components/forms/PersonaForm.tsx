import React, { useState } from 'react';
import TagInput from './TagInput';
import FormField from './FormField';
import { EnrichedLabel } from '../TeachingComponents';
import { OperatingMode } from '../../App';

interface PersonaFormProps {
  value: { product: string; customer: string; benefits: string[]; painPoints: string[]; };
  onChange: (field: string, value: string | string[]) => void;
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

const PersonaForm: React.FC<PersonaFormProps> = ({ value, onChange, disabled, operatingMode, onGenerateSuggestion, activePreset }) => {
  const [isSuggestingBenefits, setIsSuggestingBenefits] = useState(false);
  const [isSuggestingPainPoints, setIsSuggestingPainPoints] = useState(false);

  const isGenerationDisabled = !value.product.trim() || !value.customer.trim();

  const handleSuggest = async (field: 'benefits' | 'painPoints') => {
    if (field === 'benefits') setIsSuggestingBenefits(true);
    if (field === 'painPoints') setIsSuggestingPainPoints(true);
    
    await onGenerateSuggestion(field);

    if (field === 'benefits') setIsSuggestingBenefits(false);
    if (field === 'painPoints') setIsSuggestingPainPoints(false);
  };

  const getPlaceholders = (preset: string) => {
    const presetType = getPresetType(preset);
    const placeholders = {
      product: {
        ecommerce: "e.g., A line of eco-friendly, reusable coffee cups.",
        b2b: "e.g., A B2B SaaS platform for project management.",
        general: "e.g., A premium subscription box for dog owners."
      },
      customer: {
        ecommerce: "e.g., Environmentally conscious students, busy professionals.",
        b2b: "e.g., Marketing managers at startups, VPs of Sales at mid-size companies.",
        general: "e.g., Urban dog lovers who treat their pets like family."
      },
      benefits: {
        ecommerce: "e.g., Keeps drinks hot, Reduces waste, Saves money...",
        b2b: "e.g., Saves time, Increases ROI, Integrates seamlessly...",
        general: "e.g., Healthy ingredients, convenient delivery, surprises pet..."
      },
      painPoints: {
        ecommerce: "e.g., Leaky disposable cups, Cold coffee, Constant spending...",
        b2b: "e.g., Inaccurate reporting, Wasted ad spend, Manual data entry...",
        general: "e.g., Guilt about leaving dog alone, Unhealthy pet store treats..."
      }
    };

    return {
      product: {
        customer: placeholders.product[presetType],
        teaching: "e.g., Describe the product from a customer's point of view.",
        intern: "Focus on what it is and who it's for. E.g., 'A vegan leather tote bag for working professionals'."
      },
      customer: {
        customer: placeholders.customer[presetType],
        teaching: "e.g., Use keywords to capture their identity and values.",
        intern: "'Eco-conscious minimalist' is better than 'woman, 25-30'. Describe their soul."
      },
      benefits: {
        customer: placeholders.benefits[presetType],
        teaching: "e.g., Think outcomes. Instead of '5000mAh battery', say 'lasts all day'.",
        intern: "List the transformations. 'Gives you more free time', not 'automates tasks'."
      },
      painPoints: {
        customer: placeholders.painPoints[presetType],
        teaching: "e.g., What specific problems does your product solve?",
        intern: "Get specific about their struggles. 'My shirts wrinkle in my suitcase' is a great pain point."
      }
    };
  };

  const placeholders = getPlaceholders(activePreset);
  
  return (
    <div className="space-y-4">
      <FormField
        id="persona-product"
        label="WHAT PRODUCT/SERVICE ARE YOU MARKETING?"
        placeholder={placeholders.product[operatingMode]}
        value={value.product}
        onChange={(val) => onChange('product', val)}
        disabled={disabled}
        isTextarea
        operatingMode={operatingMode}
        onGenerateSuggestion={() => onGenerateSuggestion('product')}
      />
      <FormField
        id="persona-customer"
        label="DESCRIBE YOUR IDEAL BUYER IN A FEW WORDS:"
        placeholder={placeholders.customer[operatingMode]}
        value={value.customer}
        onChange={(val) => onChange('customer', val)}
        disabled={disabled}
        isTextarea
        operatingMode={operatingMode}
        onGenerateSuggestion={() => onGenerateSuggestion('customer')}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <div className="flex justify-between items-center mb-2">
            <EnrichedLabel htmlFor="benefits-input" text="KEY PRODUCT BENEFITS:" operatingMode={operatingMode} />
            <div className="group relative">
                <button
                    type="button"
                    onClick={() => handleSuggest('benefits')}
                    disabled={disabled || isSuggestingBenefits || isGenerationDisabled}
                    className="text-text-secondary hover:text-secondary disabled:text-gray-500 disabled:cursor-not-allowed"
                    aria-label="Generate suggestion for Key Product Benefits"
                >
                    {isSuggestingBenefits ? (
                        <i className="fas fa-spinner fa-spin"></i>
                    ) : (
                        <i className="fas fa-wand-magic-sparkles"></i>
                    )}
                </button>
                <div className="absolute bottom-full right-1/2 translate-x-1/2 mb-2 w-max px-2 py-1 bg-primary border border-border-color text-text-primary text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                    {isGenerationDisabled ? 'Fill out product & buyer fields first' : 'Generate with AI'}
                    <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-border-color"></div>
                </div>
            </div>
          </div>
          <TagInput
            tags={value.benefits}
            setTags={(tags) => onChange('benefits', tags)}
            disabled={disabled}
            placeholder={placeholders.benefits[operatingMode]}
          />
        </div>
        <div>
          <div className="flex justify-between items-center mb-2">
            <EnrichedLabel htmlFor="painpoints-input" text="CUSTOMER PAIN POINTS IT SOLVES:" operatingMode={operatingMode} />
             <div className="group relative">
                <button
                    type="button"
                    onClick={() => handleSuggest('painPoints')}
                    disabled={disabled || isSuggestingPainPoints || isGenerationDisabled}
                    className="text-text-secondary hover:text-secondary disabled:text-gray-500 disabled:cursor-not-allowed"
                    aria-label="Generate suggestion for Customer Pain Points"
                >
                    {isSuggestingPainPoints ? (
                        <i className="fas fa-spinner fa-spin"></i>
                    ) : (
                        <i className="fas fa-wand-magic-sparkles"></i>
                    )}
                </button>
                <div className="absolute bottom-full right-1/2 translate-x-1/2 mb-2 w-max px-2 py-1 bg-primary border border-border-color text-text-primary text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                    {isGenerationDisabled ? 'Fill out product & buyer fields first' : 'Generate with AI'}
                    <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-border-color"></div>
                </div>
            </div>
          </div>
          <TagInput
            tags={value.painPoints}
            setTags={(tags) => onChange('painPoints', tags)}
            disabled={disabled}
            placeholder={placeholders.painPoints[operatingMode]}
          />
        </div>
      </div>
    </div>
  );
};

export default PersonaForm;