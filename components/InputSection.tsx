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
    <div className="h-full min-h-0 bg-[#090D16] p-4 rounded-xl border border-[#1E293B] flex flex-col justify-between gap-3 overflow-hidden">
      {/* Responsive Mode Selector Grid (zero horizontal overflow at 390px, 768px, 1920px) */}
      <div className="shrink-0 grid grid-cols-2 sm:grid-cols-3 gap-1.5 pb-3 border-b border-[#1E293B]">
        {modes.map((mode) => {
          const active = activeMode === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => onModeChange(mode.id)}
              data-guide={`Open the ${mode.name} builder to configure inputs and synthesize this module.`}
              className={`group px-2.5 py-2 rounded-lg text-xs font-bold transition-all text-center flex items-center justify-center gap-1.5 hover:-translate-y-0.5 ${
                active
                  ? 'bg-[#34D399]/20 text-[#34D399] border border-[#34D399]/60 shadow-sm'
                  : 'bg-[#131B2E] text-[#CBD5E1] border border-[#1E293B] hover:text-white hover:border-[#34D399]/40'
              }`}
            >
              {active && <span className="w-1.5 h-1.5 rounded-full bg-[#34D399] animate-pulse shrink-0" />}
              <span className="hidden sm:inline">{mode.name}</span>
              <span className="sm:hidden">{mode.short}</span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 min-h-0 overflow-hidden flex flex-col justify-between">{renderForm()}</div>

      <div className="shrink-0 pt-3 border-t border-[#1E293B] flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onReset}
          disabled={isBusy}
          data-guide="Clear all fields in the current strategy module back to their defaults."
          className="px-3 py-2 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5 text-xs font-semibold bg-[#05070B] border border-[#1E293B] text-[#CBD5E1] hover:text-white hover:border-[#34D399]/60"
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
            data-guide="Automatically populate realistic sample inputs for this module so you can test generation in one click."
            className="px-3 py-2 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5 text-xs font-bold bg-[#34D399]/15 border border-[#34D399]/50 text-[#34D399] hover:bg-[#34D399] hover:text-[#05070B]"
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
            data-guide="Synthesize your inputs into a structured strategy dossier in the Intelligence panel on the right."
            className="px-4 py-2 rounded-lg transition-all disabled:opacity-50 flex items-center justify-center gap-1.5 text-xs sm:text-sm font-extrabold bg-[#34D399] text-[#05070B] shadow-lg hover:brightness-110"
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
