import React from 'react';
import FormField from './FormField';
import { EnrichedLabel } from '../TeachingComponents';
import ComboboxTagInput from './ComboboxTagInput';
import { OperatingMode } from '../../App';

interface BriefFormProps {
  value: { goal: string; audience: string; message: string; cta: string; tone: string[]; };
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

const BriefForm: React.FC<BriefFormProps> = ({ value, onChange, disabled, operatingMode, onGenerateSuggestion, activePreset }) => {
  const toneSuggestions = [
    "Playful", "Authoritative", "Exclusive", "Friendly", "Professional", "Witty", "Inspirational", "Sarcastic", "Luxurious", "Minimalist"
  ];
  
  const getPlaceholders = (preset: string) => {
    const presetType = getPresetType(preset);
    const placeholders = {
      goal: {
        ecommerce: "e.g., Sell out our new summer collection in 30 days.",
        b2b: "e.g., Generate 200 demo requests for our new feature this quarter.",
        general: "e.g., Increase mailing list subscribers by 20% this month."
      },
      audience: {
        ecommerce: "e.g., Millennial home-owners on Pinterest who love DIY projects.",
        b2b: "e.g., VPs of Engineering at tech companies with 50-200 employees.",
        general: "e.g., Fitness enthusiasts aged 25-40 who follow major influencers."
      },
      cta: {
        ecommerce: "e.g., 'Shop Now & Get Free Shipping'",
        b2b: "e.g., 'Book a 15-Minute Demo'",
        general: "e.g., 'Download Your Free Guide'"
      },
      message: {
        ecommerce: "e.g., The only travel mug that keeps drinks hot for 24 hours, guaranteed.",
        b2b: "e.g., The AI-powered platform that cuts your team's reporting time in half.",
        general: "e.g., The most durable, lightweight running shoe for city marathoners."
      },
      tone: {
        customer: "e.g., Playful, Authoritative, Exclusive...",
        teaching: "e.g., How should the brand sound? Witty, professional...",
        intern: "Think of your brand as a person. How would they talk? Confident, funny, serious?"
      }
    };

    return {
      goal: {
        customer: placeholders.goal[presetType],
        teaching: "e.g., What is the *measurable* goal? Increase AOV by 15%.",
        intern: "Be specific! 'Achieve 100 sales in the first week' is a better goal than 'sell more'."
      },
      audience: {
        customer: placeholders.audience[presetType],
        teaching: "e.g., Who are they, really? Think psychographics, not just demographics.",
        intern: "Describe their mindset. 'Anxious first-time parents' is more helpful than 'people 25-35'."
      },
      cta: {
        customer: placeholders.cta[presetType],
        teaching: "e.g., What one action should they take? 'Shop the Collection'",
        intern: "What's the most direct command? 'Buy Now' is clear. 'Learn More' is not for sales."
      },
      message: {
        customer: placeholders.message[presetType],
        teaching: "e.g., What's the one thing that makes you the obvious choice?",
        intern: "Focus on one powerful claim. 'The warmest jacket for sub-zero weather.' Not a list of features."
      },
      tone: placeholders.tone
    };
  };

  const placeholders = getPlaceholders(activePreset);

  return (
    <div className="space-y-4">
      <FormField
        id="brief-goal"
        label="WHAT'S THE MAIN SALES OBJECTIVE?"
        placeholder={placeholders.goal[operatingMode]}
        value={value.goal}
        onChange={(val) => onChange('goal', val)}
        disabled={disabled}
        isTextarea
        operatingMode={operatingMode}
        onGenerateSuggestion={() => onGenerateSuggestion('goal')}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
            id="brief-audience"
            label="WHO IS YOUR TARGET CUSTOMER?"
            placeholder={placeholders.audience[operatingMode]}
            value={value.audience}
            onChange={(val) => onChange('audience', val)}
            disabled={disabled}
            isTextarea
            operatingMode={operatingMode}
            onGenerateSuggestion={() => onGenerateSuggestion('audience')}
        />
        <FormField
            id="brief-cta"
            label="WHAT IS THE CALL TO ACTION (CTA)?"
            placeholder={placeholders.cta[operatingMode]}
            value={value.cta}
            onChange={(val) => onChange('cta', val)}
            disabled={disabled}
            isTextarea
            operatingMode={operatingMode}
            onGenerateSuggestion={() => onGenerateSuggestion('cta')}
        />
      </div>
      <FormField
        id="brief-message"
        label="WHAT'S YOUR UNIQUE SELLING PROPOSITION (USP)?"
        placeholder={placeholders.message[operatingMode]}
        value={value.message}
        onChange={(val) => onChange('message', val)}
        disabled={disabled}
        isTextarea
        operatingMode={operatingMode}
        onGenerateSuggestion={() => onGenerateSuggestion('message')}
      />
       <div>
        <EnrichedLabel htmlFor="tone-input" text="BRAND VOICE & TONE:" operatingMode={operatingMode} />
        <ComboboxTagInput
          tags={value.tone}
          setTags={(tags) => onChange('tone', tags)}
          disabled={disabled}
          placeholder={placeholders.tone.customer}
          suggestions={toneSuggestions}
        />
      </div>
    </div>
  );
};

export default BriefForm;