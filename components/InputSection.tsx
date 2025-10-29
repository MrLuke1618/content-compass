
import React, { useState, useEffect } from 'react';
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
  onSelectApiKey: () => void;
  onHelpClick: () => void;
}

const ApiRecommendationBanner: React.FC<{ onDismiss: () => void, onSelectKey: () => void, onLearnMore: () => void }> = ({ onDismiss, onSelectKey, onLearnMore }) => (
  <div className="mb-6 p-4 bg-secondary/10 border-l-4 border-secondary text-secondary-content rounded-lg flex flex-col sm:flex-row items-start sm:items-center gap-4 relative">
    <i className="fa-solid fa-lightbulb text-secondary text-xl mt-1"></i>
    <div className="flex-grow">
      <h4 className="font-bold text-text-primary">Pro Tip: Avoid Usage Limits</h4>
      <p className="text-sm text-text-secondary">For a seamless experience, we recommend using your own free Google AI Studio API key. This helps prevent interruptions from shared usage quotas.</p>
    </div>
    <div className="flex-shrink-0 flex items-center gap-2 self-start sm:self-center">
      <button onClick={onSelectKey} className="text-sm font-semibold px-3 py-1.5 bg-secondary text-white rounded-md hover:bg-opacity-90 transition-colors whitespace-nowrap">
        Select API Key
      </button>
      <button onClick={onLearnMore} className="text-sm px-3 py-1.5 text-text-secondary hover:text-text-primary transition-colors whitespace-nowrap">
        Learn More
      </button>
    </div>
    <button onClick={onDismiss} className="absolute top-2 right-2 text-text-secondary hover:text-white" aria-label="Dismiss API recommendation">
      <i className="fa-solid fa-times text-sm"></i>
    </button>
  </div>
);


const InputSection: React.FC<InputSectionProps> = ({ 
  activeMode, onModeChange, formState, onFormChange, 
  onGenerate, isLoading, loadingStatus, onAutoGenerate, isAutoGenerating,
  onGenerateFieldSuggestion, onScriptUpload, onApplyScript, 
  uploadedScriptContent, operatingMode, onReset, hasResultForMode,
  activePreset, onSelectApiKey, onHelpClick
}) => {
  const isBusy = isLoading || isAutoGenerating;
  const [startIndex, setStartIndex] = useState(0);
  const [showApiBanner, setShowApiBanner] = useState(false);

  useEffect(() => {
    try {
      const bannerDismissed = window.localStorage.getItem('contentCompassApiBannerDismissed');
      if (bannerDismissed !== 'true') {
        setShowApiBanner(true);
      }
    } catch (error) {
      console.warn("Could not access localStorage for API banner:", error);
      setShowApiBanner(true); // Show banner if localStorage is unavailable
    }
  }, []);

  const handleDismissApiBanner = () => {
    setShowApiBanner(false);
    try {
      window.localStorage.setItem('contentCompassApiBannerDismissed', 'true');
    } catch (error) {
      console.warn("Could not save banner dismissal state to localStorage:", error);
    }
  };

  const modes: { id: Mode; name: string }[] = [
    { id: 'brief', name: '1. Sales Brief' },
    { id: 'persona', name: '2. Buyer Persona' },
    { id: 'campaign', name: '3. Growth Campaign' },
    { id: 'script', name: '4. Video Script' },
    { id: 'email', name: '5. Email Sequence' },
    { id: 'brandGuide', name: '6. Brand Guide' },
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
        return <BriefForm value={formState.brief} onChange={handleFieldChange} disabled={isBusy} operatingMode={operatingMode} onGenerateSuggestion={handleFieldSuggestion} activePreset={activePreset} />;
      case 'persona':
        return <PersonaForm value={formState.persona} onChange={handleFieldChange} disabled={isBusy} operatingMode={operatingMode} onGenerateSuggestion={handleFieldSuggestion} activePreset={activePreset} />;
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
        return <CampaignForm value={formState.campaign} onChange={handleFieldChange} disabled={isBusy} operatingMode={operatingMode} onGenerateSuggestion={handleFieldSuggestion} activePreset={activePreset} />;
      case 'email':
        return <EmailForm value={formState.email} onChange={handleFieldChange} disabled={isBusy} operatingMode={operatingMode} onGenerateSuggestion={handleFieldSuggestion} activePreset={activePreset} />;
      case 'brandGuide':
        return <BrandGuideForm 
          value={formState.brandGuide} 
          briefState={formState.brief}
          personaState={formState.persona}
          onChange={handleFieldChange} 
          disabled={isBusy} 
          operatingMode={operatingMode} 
          onGenerateSuggestion={handleFieldSuggestion} 
          activePreset={activePreset}
        />;
      default:
        return null;
    }
  };

  const renderModeButton = (mode: {id: Mode, name: string}) => (
     <button
        key={mode.id}
        onClick={() => onModeChange(mode.id)}
        className={`flex-1 px-3 py-2 -mb-px text-sm font-semibold transition-colors whitespace-nowrap
          ${activeMode === mode.id 
            ? 'border-b-2 border-secondary text-white' 
            : 'text-text-secondary hover:text-white'
          }`}
      >
        {mode.name}
      </button>
  );

  return (
    <div>
      {showApiBanner && (
        <ApiRecommendationBanner 
          onDismiss={handleDismissApiBanner}
          onSelectKey={onSelectApiKey}
          onLearnMore={onHelpClick}
        />
      )}
      <div className="bg-primary p-6 rounded-lg border border-border-color shadow-lg space-y-6">
        {/* Mobile Navigation */}
        <div className="md:hidden flex items-center border-b border-border-color mb-4">
          <button 
            onClick={() => setStartIndex(s => Math.max(0, s - 2))} 
            disabled={startIndex === 0}
            className="px-2 text-text-secondary disabled:opacity-30"
            aria-label="Previous modes"
          >
            <i className="fas fa-chevron-left"></i>
          </button>
          <div className="flex-grow flex justify-around">
            {modes.slice(startIndex, startIndex + 2).map(renderModeButton)}
          </div>
          <button 
            onClick={() => setStartIndex(s => Math.min(modes.length - 2, s + 2))} 
            disabled={startIndex >= modes.length - 2}
            className="px-2 text-text-secondary disabled:opacity-30"
            aria-label="Next modes"
          >
            <i className="fas fa-chevron-right"></i>
          </button>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex border-b border-border-color mb-4 overflow-x-auto no-scrollbar">
          {modes.map(mode => (
            <button
              key={mode.id}
              onClick={() => onModeChange(mode.id)}
              className={`px-4 py-2 -mb-px text-sm font-semibold transition-colors whitespace-nowrap
                ${activeMode === mode.id 
                  ? 'border-b-2 border-secondary text-white' 
                  : 'text-text-secondary hover:text-white'
                }`}
            >
              {mode.name}
            </button>
          ))}
        </div>
        
        <div className="min-h-[300px]">
          {renderForm()}
        </div>
        
        {!hasResultForMode && (
          <div className="pt-6 border-t border-border-color flex flex-col-reverse sm:flex-row sm:justify-center gap-3">
            <button
              onClick={onReset}
              disabled={isBusy}
              className="px-4 py-2 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2 text-sm bg-primary/80 border border-border-color text-text-secondary hover:text-text-primary hover:border-secondary"
              aria-label={`Reset ${activeMode} form`}
            >
              <i className="fa-solid fa-rotate-left"></i>
              <span>Reset Form</span>
            </button>
            
            <button
              onClick={onAutoGenerate}
              disabled={isBusy}
              className="px-4 py-2 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2 text-sm font-semibold bg-secondary/10 border border-secondary/50 text-secondary hover:bg-secondary hover:text-white"
            >
              {isAutoGenerating ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin"></i>
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <i className="fa-solid fa-magic-sparkles"></i>
                  <span>Auto Generate</span>
                </>
              )}
            </button>
            
            <button
              onClick={onGenerate}
              disabled={isBusy}
              className="px-6 py-2 rounded-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2 text-sm font-bold bg-secondary text-white shadow-lg hover:bg-opacity-90 transform hover:scale-105"
            >
              {isLoading ? (
                <i className="fa-solid fa-spinner fa-spin"></i>
              ) : (
                <i className="fa-solid fa-wand-magic-sparkles"></i>
              )}
              <span>{currentConfig.buttonText}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default InputSection;
