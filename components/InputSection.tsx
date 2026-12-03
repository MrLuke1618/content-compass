import React from 'react';
import { Mode, FormState } from '../services/geminiService';
import BriefForm from './forms/BriefForm';
import PersonaForm from './forms/PersonaForm';
import ScriptForm from './forms/ScriptForm';
import CampaignForm from './forms/CampaignForm';
import EmailForm from './forms/EmailForm';
import BrandGuideForm from './forms/BrandGuideForm';
import { OperatingMode } from '../App';

interface InputSectionProps {
  activeMode: Mode;
  onModeChange: (mode: Mode) => void;
  formState: FormState;
  onFormChange: (mode: Mode, field: string, value: any) => void;
  onGenerate: () => void;
  isLoading: boolean;
  loadingStatus: string;
  onAutoGenerate: () => void;
  isAutoGenerating: boolean;
  onGenerateFieldSuggestion: (mode: Mode, field: string) => Promise<void>;
  onScriptUpload: (content: string | null) => void;
  onApplyScript: () => void;
  uploadedScriptContent: string | null;
  operatingMode: OperatingMode;
  onReset: () => void;
  hasResultForMode: boolean;
  activePreset: string;
}

const InputSection: React.FC<InputSectionProps> = ({
  activeMode,
  onModeChange,
  formState,
  onFormChange,
  onGenerate,
  isLoading,
  onAutoGenerate,
  isAutoGenerating,
  onGenerateFieldSuggestion,
  onScriptUpload,
  onApplyScript,
  uploadedScriptContent,
  operatingMode,
  onReset,
  hasResultForMode,
  activePreset,
}) => {
  const isBusy = isLoading || isAutoGenerating;

  const modes: { id: Mode; name: string; short: string }[] = [
    { id: 'brief', name: '1. Sales Brief', short: '1. Brief' },
    { id: 'persona', name: '2. Buyer Persona', short: '2. Persona' },
    { id: 'campaign', name: '3. Growth Campaign', short: '3. Campaign' },
    { id: 'script', name: '4. Video Script', short: '4. Script' },
    { id: 'email', name: '5. Email Sequence', short: '5. Email' },
    { id: 'brandGuide', name: '6. Brand Guide', short: '6. Brand' },
  ];

  const currentConfig = {
    brief: { buttonText: 'Generate Brief' },
    persona: { buttonText: 'Generate Persona' },
    script: { buttonText: 'Generate Script' },
    campaign: { buttonText: 'Generate Campaign' },
    email: { buttonText: 'Generate Sequence' },
    brandGuide: { buttonText: 'Generate Guide' },
  }[activeMode];

  const handleFieldChange = (field: string, value: any) => {
    onFormChange(activeMode, field, value);
  };

  const handleFieldSuggestion = (field: string) => {
    return onGenerateFieldSuggestion(activeMode, field);
  };

  const renderForm = () => {
    switch (activeMode) {
      case 'brief':
        return (
          <BriefForm
            value={formState.brief}
            onChange={handleFieldChange}
            disabled={isBusy}
            operatingMode={operatingMode}
            onGenerateSuggestion={handleFieldSuggestion}
            activePreset={activePreset}
          />
        );
      case 'persona':
        return (
          <PersonaForm
            value={formState.persona}
            onChange={handleFieldChange}
            disabled={isBusy}
            operatingMode={operatingMode}
            onGenerateSuggestion={handleFieldSuggestion}
            activePreset={activePreset}
          />
        );
      case 'script':
        return (
          <ScriptForm
            value={formState.script}
            onChange={handleFieldChange}
            disabled={isBusy}
            onScriptUpload={onScriptUpload}
            onApplyScript={onApplyScript}
            hasScript={!!uploadedScriptContent}
            operatingMode={operatingMode}
            onGenerateSuggestion={handleFieldSuggestion}
            activePreset={activePreset}
          />
        );
      case 'campaign':
        return (
          <CampaignForm
            value={formState.campaign}
            onChange={handleFieldChange}
            disabled={isBusy}
            operatingMode={operatingMode}
            onGenerateSuggestion={handleFieldSuggestion}
            activePreset={activePreset}
          />
        );
      case 'email':
        return (
          <EmailForm
            value={formState.email}
            onChange={handleFieldChange}
            disabled={isBusy}
            operatingMode={operatingMode}
            onGenerateSuggestion={handleFieldSuggestion}
            activePreset={activePreset}
          />
        );
      case 'brandGuide':
        return (
          <BrandGuideForm
            value={formState.brandGuide}
            briefState={formState.brief}
            personaState={formState.persona}
            onChange={handleFieldChange}
            disabled={isBusy}
            operatingMode={operatingMode}
            onGenerateSuggestion={handleFieldSuggestion}
            activePreset={activePreset}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-primary p-4 md:p-5 rounded-xl border border-border-color shadow-lg space-y-5">
      {/* Responsive Mode Selector Grid (zero horizontal overflow at 390px, 768px, 1920px) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 pb-3 border-b border-border-color">
        {modes.map((mode) => (
          <button
            key={mode.id}
            type="button"
            onClick={() => onModeChange(mode.id)}
            className={`px-2.5 py-2 rounded-lg text-xs font-bold transition-colors text-center ${
              activeMode === mode.id
                ? 'bg-secondary text-[#090D16] shadow'
                : 'bg-background/70 text-text-secondary border border-border-color hover:text-text-primary hover:border-accent-cyan/50'
            }`}
          >
            <span className="hidden sm:inline">{mode.name}</span>
            <span className="sm:hidden">{mode.short}</span>
          </button>
        ))}
      </div>

      <div className="min-h-[260px]">{renderForm()}</div>

      <div className="pt-4 border-t border-border-color flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onReset}
          disabled={isBusy}
          className="px-3.5 py-2 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2 text-xs font-semibold bg-background border border-border-color text-text-secondary hover:text-text-primary hover:border-accent-cyan/60"
          aria-label={`Reset ${activeMode} form`}
        >
          <i className="fa-solid fa-rotate-left" />
          <span>Reset</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onAutoGenerate}
            disabled={isBusy}
            className="px-3.5 py-2 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2 text-xs font-bold bg-accent-cyan/15 border border-accent-cyan/50 text-accent-cyan hover:bg-accent-cyan hover:text-[#090D16]"
          >
            {isAutoGenerating ? (
              <>
                <i className="fa-solid fa-spinner fa-spin" />
                <span>Filling...</span>
              </>
            ) : (
              <>
                <i className="fa-solid fa-wand-sparkles" />
                <span>Auto Fill</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onGenerate}
            disabled={isBusy}
            data-testid="content-compass-generate-btn"
            className="px-5 py-2 rounded-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2 text-sm font-extrabold bg-secondary text-[#090D16] shadow-lg hover:brightness-110"
          >
            {isLoading ? (
              <i className="fa-solid fa-spinner fa-spin" />
            ) : (
              <i className="fa-solid fa-bolt" />
            )}
            <span>{hasResultForMode ? `Regenerate` : currentConfig.buttonText}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default InputSection;
