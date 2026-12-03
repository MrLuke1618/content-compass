import React from 'react';
import FileUpload from '../FileUpload';
import FormField from './FormField';
import { EnrichedLabel } from '../TeachingComponents';
import { OperatingMode } from '../../App';

interface ScriptFormProps {
  value: any; 
  onChange: (field: string, val: string) => void; 
  disabled: boolean;
  onScriptUpload: (content: string | null) => void;
  onApplyScript: () => void;
  hasScript: boolean;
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

const ScriptForm: React.FC<ScriptFormProps> = ({ value, onChange, disabled, onScriptUpload, onApplyScript, hasScript, operatingMode, onGenerateSuggestion, activePreset }) => {
  const styles = [
    "Direct Response (Problem/Agitate/Solve)",
    "UGC-Style Testimonial",
    "Viral Trend / \"TikTok Made Me Buy It\"",
    "Satisfying Product Demo (ASMR-style)",
    "Founder Story / Brand Mission",
    "Quick Product Hack / How-To",
    "Unboxing & First Impression",
  ];
  
  const getPlaceholders = (preset: string) => {
    const presetType = getPresetType(preset);
    const placeholders = {
      product: {
        ecommerce: "e.g., Our new 'Sunrise' coffee blend",
        b2b: "e.g., Our new AI-powered analytics dashboard",
        general: "e.g., The 'Wanderer' all-weather backpack"
      },
      points: {
        ecommerce: "e.g., Mention our 100% organic beans. Highlight the limited-time 20% off discount.",
        b2b: "e.g., Show the 3-click report generation. Emphasize the time-saving benefits vs competitors.",
        general: "e.g., Show its waterproof material. Highlight the hidden anti-theft pocket."
      }
    };

    return {
      product: {
        customer: placeholders.product[presetType],
        teaching: "e.g., A video should focus on a single product.",
        intern: "Focus on one hero product. A video that sells everything sells nothing."
      },
      points: {
        customer: placeholders.points[presetType],
        teaching: "e.g., What are the 1-2 most powerful benefits to mention in a short video?",
        intern: "List the most exciting points. This isn't a feature list; it's a hype list."
      }
    };
  };
  const placeholders = getPlaceholders(activePreset);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          id="script-product"
          label="WHAT PRODUCT DO YOU WANT TO SELL?"
          placeholder={placeholders.product[operatingMode]}
          value={value.product}
          onChange={(val) => onChange('product', val)}
          disabled={disabled}
          isTextarea
          operatingMode={operatingMode}
          onGenerateSuggestion={() => onGenerateSuggestion('product')}
        />
        <div>
          <EnrichedLabel htmlFor="script-style" text="VIDEO STYLE / TONE" operatingMode={operatingMode} />
          <select
            id="script-style"
            value={value.style}
            onChange={(e) => onChange('style', e.target.value)}
            disabled={disabled}
            className="w-full p-3 bg-background border border-border-color rounded-md text-text-primary focus:ring-2 focus:ring-secondary focus:border-transparent transition appearance-none"
            style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%23a7a3b3' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.5rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.5em 1.5em' }}
          >
            <option value="" disabled>Select a style...</option>
            {styles.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>
      <FormField
        id="script-points"
        label="KEY TALKING POINTS / BENEFITS"
        placeholder={placeholders.points[operatingMode]}
        value={value.points}
        onChange={(val) => onChange('points', val)}
        disabled={disabled}
        isTextarea
        operatingMode={operatingMode}
        onGenerateSuggestion={() => onGenerateSuggestion('points')}
      />
      <div className="pt-2 border-t border-border-color space-y-3">
          <EnrichedLabel htmlFor="" text="OR UPLOAD AN EXISTING SCRIPT" operatingMode={operatingMode} />
          <FileUpload onFileUpload={onScriptUpload} disabled={disabled} />
          {hasScript && (
            <div className="text-center p-4 bg-secondary/10 border border-secondary/30 rounded-lg">
              <p className="text-sm text-secondary mb-3">Script uploaded! Let AI extract key info to populate your Sales Brief and Buyer Persona.</p>
              <button 
                onClick={onApplyScript}
                disabled={disabled}
                className="px-4 py-2 bg-secondary text-[#090D16] font-bold rounded-lg text-sm hover:brightness-110 transition-colors disabled:opacity-50"
              >
                <i className="fa-solid fa-wand-magic-sparkles mr-2"></i>
                Use Script to Inform Brief & Persona
              </button>
            </div>
          )}
      </div>
    </div>
  );
};

export default ScriptForm;