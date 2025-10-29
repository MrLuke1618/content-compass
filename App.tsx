

import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import Header from './components/Header';
import InputSection from './components/InputSection';
import ResultsDisplay from './components/ResultsDisplay';
import { generate, generateAllSuggestions, generateFieldSuggestion, Mode, FormState, extractInfoFromScript, initAi } from './services/geminiService';
import { getFullDocumentMarkdown } from './services/markdownService';
import HelpModal from './components/HelpModal';
import Footer from './components/Footer';
import FloatingActionButton from './components/FloatingActionButton';
import ResearchPanel from './components/ResearchPanel';
import EcosystemDisplay from './components/EcosystemDisplay';
import AddPresetModal from './components/AddPresetModal';

// Declare global variables from CDN scripts
declare var marked: { parse: (markdown: string) => string };
declare var html2canvas: any;
declare var jspdf: { jsPDF: any };


// FIX: Defined a consistent AIStudio interface within the global scope to resolve TypeScript errors about subsequent property declarations.
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
  interface Window {
    aistudio?: AIStudio;
  }
}

export type OperatingMode = 'customer' | 'teaching' | 'intern' | 'ecosystem';


const initialFormState: FormState = {
  brief: { goal: '', audience: '', message: '', cta: '', tone: [] },
  persona: { product: '', customer: '', benefits: [], painPoints: [] },
  script: { product: '', style: '', points: '' },
  campaign: { objective: '', channels: [], duration: '', budget: 'Medium', kpis: [] },
  email: { type: 'Welcome Series (for new subscribers)', product: '', offer: '', tone: [] },
  brandGuide: { mission: '', values: [], competitors: [], differentiation: '' },
};

const initialResultsState: Record<Mode, any | null> = {
  brief: null,
  persona: null,
  script: null,
  campaign: null,
  email: null,
  brandGuide: null,
};

// --- START: API Key Modal Component ---
const ApiKeyModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSave: (key: string) => void;
  currentKey: string;
}> = ({ isOpen, onClose, onSave, currentKey }) => {
  const [key, setKey] = useState(currentKey);

  useEffect(() => {
    setKey(currentKey);
  }, [currentKey, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (key.trim()) {
      onSave(key.trim());
    } else {
      // Clear key if input is empty
      onSave('');
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-primary w-full max-w-md rounded-lg border border-border-color shadow-2xl p-6 text-text-primary animate-fade-in-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold flex items-center gap-2"><i className="fas fa-key text-secondary"></i> API Key Required</h2>
          <button onClick={onClose} className="text-text-secondary hover:text-white" aria-label="Close modal">
            <i className="fas fa-times"></i>
          </button>
        </div>

        <p className="text-sm text-text-secondary mb-4">
          To use this app, please enter your Google AI API key. Your key is stored only in your browser's local storage and is never sent to our servers.
        </p>

        <div>
          <label htmlFor="api-key-input" className="block text-sm font-bold text-text-secondary mb-2">
            Your Gemini API Key
          </label>
          <input
            id="api-key-input"
            type="password"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSave(); }}
            placeholder="Enter your API key here"
            autoFocus
            className="w-full p-3 bg-[#0d0c1b] border border-border-color rounded-md text-text-primary focus:ring-2 focus:ring-secondary focus:border-transparent transition"
          />
        </div>
        
        <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="inline-block mt-4 w-full text-center bg-secondary/20 text-secondary border border-secondary/50 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-secondary hover:text-white transition-colors">
            Get a Free API Key from Google AI Studio <i className="fas fa-external-link-alt text-xs ml-1"></i>
        </a>

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg transition-colors bg-primary/80 border border-border-color text-text-secondary hover:text-text-primary"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="bg-secondary text-white font-bold py-2 px-5 rounded-lg hover:bg-opacity-90 transition-colors"
          >
            Save Key
          </button>
        </div>
      </div>
    </div>
  );
};

// --- END: API Key Modal Component ---


// --- START: Printable PDF Components ---

const PrintableInputSection: React.FC<{ title: string, data: Record<string, any> }> = ({ title, data }) => {
    const entries = Object.entries(data).filter(([_, value]) => value && (Array.isArray(value) ? value.length > 0 : String(value).trim() !== ''));
    if (entries.length === 0) return null;

    const formatLabel = (key: string) => {
        return key
            .replace(/([A-Z])/g, ' $1')
            .replace(/^./, str => str.toUpperCase())
            .trim();
    };

    return (
        <div style={{ padding: '10px 40px', fontFamily: 'sans-serif', color: '#E0E0E0' }}>
            <div style={{ marginBottom: '1rem', backgroundColor: '#1e1a3a', borderRadius: '8px', border: '1px solid #3a3561', padding: '16px' }}>
                <h4 style={{ fontSize: '18px', fontWeight: 'bold', color: '#BD8AFF', marginBottom: '1rem' }}>{title}</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.75rem' }}>
                    {entries.map(([key, value]) => (
                        <div key={key}>
                            <p style={{ fontSize: '12px', fontWeight: 'bold', color: '#a7a3b3', textTransform: 'uppercase', marginBottom: '4px' }}>{formatLabel(key)}</p>
                            <p style={{ fontSize: '14px', color: '#E0E0E0' }}>
                                {Array.isArray(value) ? value.join(', ') : String(value)}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const PrintableResultSubSection: React.FC<{ title: string; icon: string; children: React.ReactNode; mentorNote?: string; isFirst?: boolean; }> = ({ title, icon, children, mentorNote, isFirst = false }) => (
    <div style={{ padding: '20px 40px', fontFamily: 'sans-serif', color: '#E0E0E0' }}>
        <div style={{ paddingTop: isFirst ? 0 : '1.5rem', borderTop: isFirst ? 'none' : '1px solid #3a3561' }}>
             <h4 style={{ fontSize: '18px', fontWeight: 'bold', color: '#E0E0E0', display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1rem' }}>
                <i className={`fas ${icon}`} style={{ color: '#BD8AFF', width: '24px', textAlign: 'center' }}></i>
                <span>{title}</span>
            </h4>
            {mentorNote && (
                <div style={{ marginBottom: '1rem', marginLeft: '36px', padding: '12px', backgroundColor: '#0d0c1b', borderLeft: '4px solid #865DFF', color: '#a7a3b3', fontSize: '14px', fontStyle: 'italic', lineHeight: '1.6' }}>
                    <strong style={{ color: '#E0E0E0', fontStyle: 'normal' }}>Mentor's Note:</strong> {mentorNote}
                </div>
            )}
            <div style={{ marginLeft: '36px', color: '#E0E0E0', fontSize: '14px', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                {children}
            </div>
        </div>
    </div>
);

const PrintableList: React.FC<{ items: string[] }> = ({ items }) => (
    <ul style={{ listStyleType: 'disc', paddingLeft: '20px', margin: 0 }}>
        {items.map((item, index) => <li key={index} style={{ marginBottom: '0.5rem' }}>{item}</li>)}
    </ul>
);

// --- END: Printable PDF Components ---


const App: React.FC = () => {
  const [activeMode, setActiveMode] = useState<Mode>('brief');
  
  // Load state from localStorage on initial mount
  const [formState, setFormState] = useState<FormState>(() => {
    try {
      const savedStateJSON = window.localStorage.getItem('contentCompassFormState');
      if (savedStateJSON) {
        const savedState = JSON.parse(savedStateJSON);
        const initialStateCopy = JSON.parse(JSON.stringify(initialFormState)); // Deep copy to avoid mutation
        
        // Deep merge one level to handle loading older state shapes without losing new fields
        Object.keys(initialStateCopy).forEach(modeKey => {
            const mode = modeKey as Mode;
            if (savedState[mode]) {
                initialStateCopy[mode] = {
                    ...initialStateCopy[mode],
                    ...savedState[mode],
                };
            }
        });
        return initialStateCopy;
      }
    } catch (error) {
      console.warn("Could not load form state from localStorage:", error);
    }
    return JSON.parse(JSON.stringify(initialFormState));
  });

  const [results, setResults] = useState<Record<Mode, any | null>>(initialResultsState);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingStatus, setLoadingStatus] = useState<string>('');
  const [isAutoGenerating, setIsAutoGenerating] = useState<boolean>(false);
  const [error, setError] = useState<React.ReactNode | null>(null);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState<boolean>(false);
  const [isAddPresetModalOpen, setIsAddPresetModalOpen] = useState<boolean>(false);
  const [uploadedScriptContent, setUploadedScriptContent] = useState<string | null>(null);
  const [operatingMode, setOperatingMode] = useState<OperatingMode>('customer');
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [isResearchPanelOpen, setIsResearchPanelOpen] = useState<boolean>(false);
  
  // Presets State
  const [presets, setPresets] = useState<string[]>(['Shopify', 'General Marketing']);
  const [activePreset, setActivePreset] = useState<string>('Shopify');
  
  // API Key State
  const [apiKey, setApiKey] = useState<string>(() => localStorage.getItem('gemini-api-key') || '');
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);

  // Initialize Gemini Service on API Key change
  useEffect(() => {
    initAi(apiKey);
  }, [apiKey]);
  
  // Check for API key on initial load
  useEffect(() => {
      if (!apiKey) {
          setIsApiKeyModalOpen(true);
      }
  }, []);

  // Load presets from localStorage
  useEffect(() => {
    try {
      const savedPresets = window.localStorage.getItem('contentCompassPresets');
      const savedActivePreset = window.localStorage.getItem('contentCompassActivePreset');
      if (savedPresets) {
        setPresets(JSON.parse(savedPresets));
      }
      if (savedActivePreset) {
        setActivePreset(savedActivePreset);
      }
    } catch (error) {
      console.warn("Could not load presets from localStorage:", error);
    }
  }, []);

  // Save presets to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem('contentCompassPresets', JSON.stringify(presets));
      window.localStorage.setItem('contentCompassActivePreset', activePreset);
    } catch (error) {
      console.warn("Could not save presets to localStorage:", error);
    }
  }, [presets, activePreset]);

  // Auto-save form state to localStorage with a debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        window.localStorage.setItem('contentCompassFormState', JSON.stringify(formState));
      } catch (error) {
        console.warn("Could not save form state to localStorage:", error);
      }
    }, 1000); // Save 1 second after the last change

    return () => clearTimeout(timer);
  }, [formState]);


  useEffect(() => {
    const body = document.body;
    const html = document.documentElement;
    const isModalOpen = isResearchPanelOpen || isHelpModalOpen || isAddPresetModalOpen || isApiKeyModalOpen;
    if (isModalOpen) {
      body.classList.add('modal-open');
      html.classList.add('modal-open');
    } else {
      body.classList.remove('modal-open');
      html.classList.remove('modal-open');
    }
    return () => {
      body.classList.remove('modal-open');
      html.classList.remove('modal-open');
    };
  }, [isResearchPanelOpen, isHelpModalOpen, isAddPresetModalOpen, isApiKeyModalOpen]);

  const handleCloseHelpModal = () => {
    setIsHelpModalOpen(false);
  };
  
  const handleSaveApiKey = (newKey: string) => {
    setApiKey(newKey);
    localStorage.setItem('gemini-api-key', newKey);
    setIsApiKeyModalOpen(false);
    setError(null); // Clear errors after saving a new key
  };

  const handleOperatingModeChange = (mode: OperatingMode) => {
    setOperatingMode(mode);
  };

  const handleFormChange = (mode: Mode, field: string, value: any) => {
    setFormState(prevState => ({
      ...prevState,
      [mode]: {
        ...prevState[mode],
        [field]: value,
      },
    }));
    // When form changes, invalidate the current result to show generate buttons again
    if (results[mode]) {
      setResults(prev => ({ ...prev, [mode]: null }));
    }
  };

  const ensureApiKey = (): boolean => {
    if (!apiKey) {
      setIsApiKeyModalOpen(true);
      return false;
    }
    return true;
  };

  const handleApiError = (error: any, actionText: string = "generating content") => {
      console.error(error);
      const errorMessage = error?.message?.toLowerCase() || '';
      
      const selectKeyButton = (
        <button onClick={() => setIsApiKeyModalOpen(true)} className="w-full text-center bg-secondary/20 text-secondary border border-secondary/50 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-secondary hover:text-white transition-colors">
            <i className="fas fa-key mr-2"></i>Enter/Update API Key
        </button>
      );

      if (errorMessage.includes('api_key_missing')) {
           setError(
              <div>
                  <h4 className="font-bold mb-2">API Key Required</h4>
                  <p className="text-sm mb-3">Please enter your Google AI API key to continue.</p>
                  {selectKeyButton}
              </div>
          );
      } else if (errorMessage.includes('quota')) {
          setError(
              <div>
                  <h4 className="font-bold mb-2">Usage Limit Reached</h4>
                  <p className="text-sm mb-3">You've likely hit the usage limit for your API key. Please check your Google AI Studio account for details or try a different key.</p>
                  {selectKeyButton}
              </div>
          );
      } else if (errorMessage.includes('requested entity was not found') || errorMessage.includes('api key not valid')) {
          setError(
              <div>
                  <h4 className="font-bold mb-2">Invalid API Key</h4>
                  <p className="text-sm mb-3">Your API key appears to be invalid or is not correctly configured. Please enter a valid one to continue.</p>
                  {selectKeyButton}
              </div>
          );
      } else {
          setError(`An error occurred while ${actionText}. Please try again.`);
      }
  };
  
  const handleGenerate = async () => {
    const currentData = formState[activeMode];
    const mainInput = Object.values(currentData)[0];

    if (typeof mainInput === 'string' && !mainInput.trim()) {
      setError('Please fill out the primary field to generate.');
      return;
    }
    
    if (!ensureApiKey()) return;

    setIsLoading(true);
    setError(null);
    setResults(prev => ({ ...prev, [activeMode]: null }));

    try {
      const result = await generate(
        activeMode, 
        formState, 
        operatingMode,
        activePreset,
        (status: string) => setLoadingStatus(status)
      );
      setResults(prev => ({ ...prev, [activeMode]: result }));
    } catch (err: any) {
      handleApiError(err, `generating your ${activeMode}`);
    } finally {
      setIsLoading(false);
      setLoadingStatus('');
    }
  };

  const handleAutoGenerate = async () => {
    if (!ensureApiKey()) return;
    setIsAutoGenerating(true);
    setError(null);
    try {
      const suggestions = await generateAllSuggestions(activeMode);
      setFormState(prevState => {
        const newState = { ...prevState };
        const currentModeState = { ...newState[activeMode] };
        
        for (const key in suggestions) {
          if (Object.prototype.hasOwnProperty.call(currentModeState, key)) {
            (currentModeState as any)[key] = (suggestions as any)[key];
          }
        }
        
        newState[activeMode] = currentModeState;
        return newState;
      });
    } catch (err: any) {
      handleApiError(err, 'auto-generating content');
    } finally {
      setIsAutoGenerating(false);
    }
  };
  
  // FIX: Refactored `handleGenerateFieldSuggestion` to use an async IIFE. This helps TypeScript's type inference by creating a new scope where the `mode` variable is correctly narrowed, resolving a complex generic type mismatch error when calling `generateFieldSuggestion`.
  const handleGenerateFieldSuggestion = async (mode: Mode, field: string): Promise<void> => {
    if (!ensureApiKey()) return;
    try {
      const suggestion = await (async () => {
        switch (mode) {
          case 'brief':
            // FIX: Used indexed access `formState[mode]` to help TypeScript infer the correct type for the context argument.
            return generateFieldSuggestion(mode, field as keyof FormState['brief'], formState[mode]);
          case 'persona':
            // FIX: Used indexed access `formState[mode]` to help TypeScript infer the correct type for the context argument.
            return generateFieldSuggestion(mode, field as keyof FormState['persona'], formState[mode]);
          case 'script':
            // FIX: Used indexed access `formState[mode]` to help TypeScript infer the correct type for the context argument.
            return generateFieldSuggestion(mode, field as keyof FormState['script'], formState[mode]);
          case 'campaign':
            // FIX: Used indexed access `formState[mode]` to help TypeScript infer the correct type for the context argument.
            return generateFieldSuggestion(mode, field as keyof FormState['campaign'], formState[mode]);
          case 'email':
            // FIX: Used indexed access `formState[mode]` to help TypeScript infer the correct type for the context argument.
            return generateFieldSuggestion(mode, field as keyof FormState['email'], formState[mode]);
          case 'brandGuide':
            // FIX: Used indexed access `formState[mode]` to help TypeScript infer the correct type for the context argument.
            return generateFieldSuggestion(mode, field as keyof FormState['brandGuide'], formState[mode]);
          default:
            // This will never be hit if `mode` is of type `Mode`, but it's good for type safety
            const _exhaustiveCheck: never = mode;
            throw new Error(`Unknown mode: ${_exhaustiveCheck}`);
        }
      })();
      
      if (!suggestion) return;

      if (
        (mode === 'persona' && (field === 'benefits' || field === 'painPoints')) ||
        (mode === 'brandGuide' && (field === 'values' || field === 'competitors'))
      ) {
        const newTags = suggestion.split(',').map(tag => tag.trim()).filter(Boolean);
        handleFormChange(mode, field, newTags);
      } else {
        handleFormChange(mode, field, suggestion);
      }
    } catch (err: any) {
      handleApiError(err, `generating a suggestion for ${field}`);
    }
  };

  const handleModeChange = (mode: Mode) => {
    setActiveMode(mode);
    setError(null);
  };
  
  const handleScriptUpload = (content: string | null) => {
    setUploadedScriptContent(content);
  };

  const handleApplyScript = async () => {
    if (!uploadedScriptContent) {
      setError("No script content to apply.");
      return;
    }
    if (!ensureApiKey()) return;
    
    setIsLoading(true);
    setError(null);
    try {
      const extractedData = await extractInfoFromScript(uploadedScriptContent);
      
      setFormState(prevState => ({
        ...prevState,
        brief: {
          ...prevState.brief,
          goal: extractedData.goal || prevState.brief.goal,
          audience: extractedData.audience || prevState.brief.audience,
          message: extractedData.message || prevState.brief.message,
        },
        persona: {
          ...prevState.persona,
          product: extractedData.product || prevState.persona.product,
          customer: extractedData.customer || prevState.persona.customer,
        }
      }));

    } catch (err: any) {
      handleApiError(err, 'extracting info from the script');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetForm = () => {
    setFormState(prevState => ({
      ...prevState,
      [activeMode]: initialFormState[activeMode],
    }));
  };
  
  const handleExportMarkdown = () => {
    let fullDocument = getFullDocumentMarkdown(results);
    const currentYear = new Date().getFullYear();
    const yearString = currentYear > 2025 ? `2025-${currentYear}` : '2025';
    const markdownFooter = `\n\n---\n\n*This document was generated using Content Compass. © ${yearString} Developed by MrLuke1618. All rights reserved.*`;
    fullDocument += markdownFooter;

    const blob = new Blob([fullDocument], { type: 'text/markdown;charset=utf-t' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'content-compass-strategy.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // FIX: Added a type guard to prevent a TypeScript error where `result` was inferred as `unknown`.
  const hasContentToExport = Object.values(results).some(result => result && typeof result === 'object');

  const handleExportPdf = async () => {
      setIsExportingPdf(true);
      setError(null);

      if (!hasContentToExport) {
          setError("No content has been generated to export.");
          setIsExportingPdf(false);
          return;
      }
      
      const { jsPDF } = jspdf;
      const pdf = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
      const margin = 15;
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const contentWidth = pdfWidth - margin * 2;
      const contentHeight = pdfHeight - margin * 2;
      let currentY = margin;

      const canvasOptions = { useCORS: true, scale: 2, backgroundColor: '#0d0c1b' };
      
      const container = document.createElement('div');
      container.style.position = 'absolute';
      container.style.left = '-9999px';
      container.style.top = '0';
      container.style.width = '800px';
      document.body.appendChild(container);
      const root = ReactDOM.createRoot(container);

      const renderAndAddElement = async (element: React.ReactElement) => {
        root.render(element);
        await new Promise(resolve => setTimeout(resolve, 50));
        const canvas = await html2canvas(container, canvasOptions);
        if (canvas.height === 0) return;

        const imgHeight = (canvas.height * contentWidth) / canvas.width;
        
        if (currentY > margin && currentY + imgHeight > pdfHeight - margin) {
            pdf.addPage();
            currentY = margin;
        }

        let heightLeft = imgHeight;
        let sourceY = 0;
        while (heightLeft > 0) {
            if (sourceY > 0) {
                pdf.addPage();
                currentY = margin;
            }
            const pageImageHeight = Math.min(heightLeft, contentHeight - (currentY - margin));
            const sourceSliceHeight = (pageImageHeight * canvas.width) / contentWidth;

            const sliceCanvas = document.createElement('canvas');
            sliceCanvas.width = canvas.width;
            sliceCanvas.height = sourceSliceHeight;
            const sliceCtx = sliceCanvas.getContext('2d');
            if (sliceCtx) {
                sliceCtx.drawImage(canvas, 0, sourceY, canvas.width, sourceSliceHeight, 0, 0, canvas.width, sourceSliceHeight);
                pdf.addImage(sliceCanvas.toDataURL('image/jpeg', 0.95), 'JPEG', margin, currentY, contentWidth, pageImageHeight);
            }
            currentY += pageImageHeight;
            heightLeft -= pageImageHeight;
            sourceY += sourceSliceHeight;
        }
      };

      try {
          // --- Phase 1: Render Inputs ---
          const modes: Mode[] = ['brief', 'persona', 'campaign', 'script', 'email', 'brandGuide'];
          const generatedModes = modes.filter(mode => results[mode]);
          const hasInputsToShow = generatedModes.some(mode => Object.values(formState[mode]).some(v => v && (Array.isArray(v) ? v.length > 0 : String(v).trim() !== '')));
          
          let inputsWereRendered = false;
          if (hasInputsToShow) {
            await renderAndAddElement(
                <div style={{ padding: '20px 40px', fontFamily: 'sans-serif', color: '#E0E0E0' }}>
                    <h1 style={{ fontSize: '28px', fontWeight: 'bold', borderBottom: '1px solid #3a3561', paddingBottom: '1rem', color: 'white' }}>Content Compass: Provided Inputs</h1>
                </div>
            );
            
            const modeTitles: Record<Mode, string> = { brief: 'Sales Brief', persona: 'Buyer Persona', campaign: 'Growth Campaign', script: 'Video Script', email: 'Email Sequence', brandGuide: 'Brand Guide' };
            for (const mode of generatedModes) {
                const data = formState[mode];
                const hasData = Object.values(data).some(value => value && (Array.isArray(value) ? value.length > 0 : String(value).trim() !== ''));
                if (hasData) {
                    await renderAndAddElement(<PrintableInputSection key={`input-${mode}`} title={modeTitles[mode]} data={data} />);
                    inputsWereRendered = true;
                }
            }
          }

          // --- Phase 2: Render Strategy (starting on a new page) ---
          if (generatedModes.length > 0) {
            if (inputsWereRendered) {
                pdf.addPage();
                currentY = margin;
            }
            await renderAndAddElement(
                 <div style={{ padding: '20px 40px', fontFamily: 'sans-serif' }}>
                    <h1 style={{ fontSize: '28px', fontWeight: 'bold', borderBottom: '1px solid #3a3561', paddingBottom: '1rem', color: 'white' }}>Generated Strategy</h1>
                </div>
            );
            
            for (const mode of generatedModes) {
                const chunks = getPrintableChunksForMode(mode, results[mode], operatingMode);
                for (const chunk of chunks) {
                    await renderAndAddElement(chunk);
                }
            }
          }

          // --- Phase 3: Add Footers and Save ---
          const pageCount = pdf.internal.getNumberOfPages();
          const currentYear = new Date().getFullYear();
          const yearString = currentYear > 2025 ? `2025-${currentYear}` : '2025';

          for (let i = 1; i <= pageCount; i++) {
              pdf.setPage(i);
              pdf.setFontSize(8);
              pdf.setTextColor(167, 163, 179);
              pdf.text(`Page ${i} of ${pageCount}`, pdfWidth - margin, pdfHeight - 10, { align: 'right' });
              pdf.text(`© ${yearString} Developed by MrLuke1618. All rights reserved.`, pdfWidth / 2, pdfHeight - 10, { align: 'center' });
          }

          pdf.save('content-compass-strategy.pdf');

      } catch (err) {
          setError("An error occurred while creating the PDF. Please try again.");
          console.error(err);
      } finally {
          root.unmount();
          if (document.body.contains(container)) document.body.removeChild(container);
          setIsExportingPdf(false);
      }
  };

  const getPrintableChunksForMode = (mode: Mode, data: any, opMode: OperatingMode): React.ReactElement[] => {
      if (!data) return [];
      const chunks: React.ReactElement[] = [];
      
      const addChunk = (title: string, icon: string, content: React.ReactNode, mentorNote?: string) => {
        if (!content) return;
        chunks.push(
            <PrintableResultSubSection key={`${mode}-${title}`} title={title} icon={icon} mentorNote={mentorNote} isFirst={chunks.length === 0}>
                {content}
            </PrintableResultSubSection>
        );
      };
      
      const addTeachingChunk = (title: string, contentData: any) => {
          if (!contentData) return;
          const content = Object.entries(contentData).map(([key, value]) => {
              const formattedKey = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
              return <div key={key}><h5 style={{fontWeight: 'bold', color: '#E0E0E0', marginTop: '1rem', marginBottom: '0.5rem'}}>{formattedKey}:</h5><p>{String(value)}</p></div>;
          });
          if (content.length > 0) {
            chunks.push(
                <div key={`${mode}-teaching`} style={{ padding: '20px 40px', fontFamily: 'sans-serif' }}>
                    <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '2px dashed #3a3561' }}>
                         <div style={{ padding: '1.5rem', backgroundColor: '#1e1a3a', borderRadius: '8px', border: '1px solid #3a3561' }}>
                            <h4 style={{ fontSize: '18px', fontWeight: 'bold', color: '#E0E0E0', display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1rem' }}>
                                <i className="fas fa-graduation-cap" style={{ color: '#BD8AFF', width: '24px', textAlign: 'center' }}></i>
                                <span>{title}</span>
                            </h4>
                            <div style={{ fontSize: '14px', lineHeight: '1.6', color: '#a7a3b3' }}>{content}</div>
                         </div>
                    </div>
                </div>
            );
          }
      };

      switch (mode) {
        case 'brief':
            chunks.push(<div key="title" style={{ padding: '20px 40px 0', fontFamily: 'sans-serif' }}><h3 style={{ fontSize: '22px', fontWeight: 'bold', color: '#BD8AFF' }}>1. Sales Brief</h3></div>);
            addChunk("Key Commercial Objective", "fa-sack-dollar", <p>{data.objective}</p>, data.mentorNotes?.objective);
            addChunk("The Customer's Inner World", "fa-user-astronaut", <div style={{display: 'flex', flexDirection: 'column', gap: '0.5rem'}}>{Object.entries(data.customerProfile || {}).map(([k, v])=> <p key={k}><strong style={{color: '#E0E0E0'}}>{k.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}:</strong> {String(v)}</p>)}</div>, data.mentorNotes?.customerProfile);
            addChunk("Core Sales Argument", "fa-gavel", <p>{data.salesArgument}</p>, data.mentorNotes?.salesArgument);
            addChunk("Creative Mandatories", "fa-check-double", Array.isArray(data.mandatories) ? <PrintableList items={data.mandatories} /> : <p>{data.mandatories}</p>, data.mentorNotes?.mandatories);
            addChunk("Critical Success Factor", "fa-bullseye", <p>{data.successFactor}</p>, data.mentorNotes?.successFactor);
            addChunk("The Biggest Risk", "fa-triangle-exclamation", <p>{data.risk}</p>, data.mentorNotes?.risk);
            addTeachingChunk("Marketing Teardown", data.teardown);
            break;
        case 'persona':
            chunks.push(<div key="title" style={{ padding: '20px 40px 0', fontFamily: 'sans-serif' }}><h3 style={{ fontSize: '22px', fontWeight: 'bold', color: '#BD8AFF' }}>2. Buyer Persona: {data.name}</h3><p style={{color: '#a7a3b3', marginTop: '0.25rem'}}>The {data.archetype}</p></div>);
            addChunk("Psychological Profile", "fa-brain", <PrintableList items={data.psychologicalProfile || []} />, data.mentorNotes?.psychologicalProfile);
            addChunk("Key Conversion Blockers", "fa-lock", <PrintableList items={data.conversionBlockers || []} />, data.mentorNotes?.conversionBlockers);
            addChunk("Digital Journey & Trust Signals", "fa-map-signs", <p>{data.digitalJourney}</p>, data.mentorNotes?.digitalJourney);
            addChunk("Most Effective Marketing Angle", "fa-lightbulb-on", <p>{data.marketingAngle}</p>, data.mentorNotes?.marketingAngle);
            addTeachingChunk("Learning Corner", data.learningCorner);
            break;
        case 'campaign':
            chunks.push(<div key="title" style={{ padding: '20px 40px 0', fontFamily: 'sans-serif' }}><h3 style={{ fontSize: '22px', fontWeight: 'bold', color: '#BD8AFF' }}>3. Growth Campaign: "{data.campaignName}"</h3></div>);
            addChunk("North Star Metric", "fa-star", <p>{data.northStarMetric}</p>, data.mentorNotes?.northStarMetric);
            addChunk("Phased Rollout", "fa-road", <div style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>{(data.phasedRollout || []).map((p: any, i: number) => <div key={i}><strong style={{color: '#E0E0E0'}}>{p.phaseName} ({p.duration})</strong><ul style={{listStyleType:'disc', paddingLeft:'20px', marginTop:'0.5rem'}}><li><strong>Objective:</strong> {p.objective}</li><li><strong>Tactics:</strong> {p.tactics}</li></ul></div>)}</div>, data.mentorNotes?.phasedRollout);
            addChunk("Budget Allocation", "fa-money-bill-wave", <p>{data.budgetAllocation}</p>, data.mentorNotes?.budgetAllocation);
            addChunk("Performance Dashboard", "fa-chart-line", <div><p><strong>Top of Funnel:</strong> {(data.performanceDashboard?.topOfFunnel || []).join(', ')}</p><p><strong>Middle of Funnel:</strong> {(data.performanceDashboard?.middleOfFunnel || []).join(', ')}</p><p><strong>Bottom of Funnel:</strong> {(data.performanceDashboard?.bottomOfFunnel || []).join(', ')}</p></div>, data.mentorNotes?.performanceDashboard);
            addChunk("Critical Success Factor", "fa-bullseye", <p>{data.successFactor}</p>, data.mentorNotes?.successFactor);
            addChunk("Failure Point", "fa-triangle-exclamation", <p>{data.failurePoint}</p>, data.mentorNotes?.failurePoint);
            addTeachingChunk("Strategy Session", data.strategySession);
            break;
        case 'script':
            chunks.push(<div key="title" style={{ padding: '20px 40px 0', fontFamily: 'sans-serif' }}><h3 style={{ fontSize: '22px', fontWeight: 'bold', color: '#BD8AFF' }}>4. Video Script: "{data.conceptTitle}"</h3></div>);
            addChunk("Psychological Driver", "fa-brain", <p>{data.psychologicalDriver}</p>, data.mentorNotes?.psychologicalDriver);
            addChunk("Storyboard", "fa-clapperboard", <div style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>{(data.storyboard || []).map((s: any, i: number) => <div key={i}><strong style={{color: '#E0E0E0'}}>{s.shot} ({s.timing})</strong><ul style={{listStyleType:'disc', paddingLeft:'20px', marginTop:'0.5rem'}}><li><strong>Visual:</strong> {s.visual}</li><li><strong>Audio/VO:</strong> {s.audio}</li><li><strong>On-Screen Text:</strong> {s.onScreenText}</li></ul>{s.mentorNote && <div style={{marginTop: '0.5rem', padding:'8px', backgroundColor:'#0d0c1b', borderLeft:'2px solid #865DFF', fontSize:'12px', fontStyle:'italic'}}><strong>Mentor:</strong> {s.mentorNote}</div>}</div>)}</div>, data.mentorNotes?.storyboard);
            addTeachingChunk("Deconstructing the Formula", data.deconstruction);
            break;
        case 'email':
            chunks.push(<div key="title" style={{ padding: '20px 40px 0', fontFamily: 'sans-serif' }}><h3 style={{ fontSize: '22px', fontWeight: 'bold', color: '#BD8AFF' }}>5. Email Sequence</h3></div>);
            (data.emails || []).forEach((e: any, i: number) => addChunk(`Email ${i+1}: ${e.purpose}`, "fa-envelope-open-text", <div><p><strong>Subject:</strong> {e.subject}</p><div style={{marginTop:'0.5rem', padding:'12px', backgroundColor:'#0d0c1b', borderRadius:'4px', border:'1px solid #3a3561'}}>{e.body}</div></div>, e.mentorNote));
            addTeachingChunk("Email Masterclass", data.masterclass);
            break;
        case 'brandGuide':
            chunks.push(<div key="title" style={{ padding: '20px 40px 0', fontFamily: 'sans-serif' }}><h3 style={{ fontSize: '22px', fontWeight: 'bold', color: '#BD8AFF' }}>6. Brand Guide</h3></div>);
            addChunk("Brand Foundation", "fa-building-columns", <p>{data.foundation}</p>, data.mentorNotes?.foundation);
            addChunk("Brand Archetype", "fa-masks-theater", <p>{data.archetype}</p>, data.mentorNotes?.archetype);
            addChunk("Voice & Tone", "fa-comment-dots", <div><p><strong>We Are:</strong> {(data.voiceGuidelines?.weAre || []).join(', ')}</p><p><strong>We Are Not:</strong> {(data.voiceGuidelines?.weAreNot || []).join(', ')}</p></div>, data.mentorNotes?.voiceGuidelines);
            addChunk("Messaging Pillars", "fa-light-ceiling", <p>{(data.messagingPillars || []).join(', ')}</p>, data.mentorNotes?.messagingPillars);
            addChunk("Positioning Statement", "fa-bullseye-arrow", <p>{data.positioningStatement}</p>, data.mentorNotes?.positioningStatement);
            addChunk("Visual Keywords", "fa-palette", <p>{(data.visualKeywords || []).join(', ')}</p>, data.mentorNotes?.visualKeywords);
            addTeachingChunk("Brand-Building 101", data.brandBuilding101);
            break;
      }
      return chunks;
  };

  const handleAddPreset = () => {
    setIsAddPresetModalOpen(true);
  };

  const handleSavePreset = (newPreset: string) => {
    const updatedPresets = [...presets, newPreset];
    setPresets(updatedPresets);
    setActivePreset(newPreset);
    setIsAddPresetModalOpen(false);
  };

  const hasResultForMode = !!results[activeMode] && !isLoading;

  return (
    <>
      <div className="min-h-screen bg-background text-text-primary font-sans flex flex-col">
        <Header 
          onHelpClick={() => setIsHelpModalOpen(true)}
          operatingMode={operatingMode}
          onOperatingModeChange={handleOperatingModeChange}
          onSelectApiKey={() => setIsApiKeyModalOpen(true)}
          presets={presets}
          activePreset={activePreset}
          onPresetChange={setActivePreset}
          onAddPreset={handleAddPreset}
        />
        <main className="container mx-auto px-4 md:px-8 pt-6 flex-grow">
          {operatingMode === 'ecosystem' ? (
            <EcosystemDisplay />
          ) : (
            <div className="max-w-4xl mx-auto">
              <InputSection
                activeMode={activeMode}
                onModeChange={handleModeChange}
                formState={formState}
                onFormChange={handleFormChange}
                onGenerate={handleGenerate}
                isLoading={isLoading}
                loadingStatus={loadingStatus}
                onAutoGenerate={handleAutoGenerate}
                isAutoGenerating={isAutoGenerating}
                onGenerateFieldSuggestion={handleGenerateFieldSuggestion}
                // FIX: Corrected a typo where an undefined variable was passed as a prop instead of the correct handler.
                onScriptUpload={handleScriptUpload}
                onApplyScript={handleApplyScript}
                uploadedScriptContent={uploadedScriptContent}
                operatingMode={operatingMode}
                onReset={handleResetForm}
                hasResultForMode={hasResultForMode}
                activePreset={activePreset}
                onSelectApiKey={() => setIsApiKeyModalOpen(true)}
                onHelpClick={() => setIsHelpModalOpen(true)}
              />
              {error && (
                <div className="mt-6 p-4 bg-red-900/50 border border-red-500 text-red-300 rounded-lg">
                  {error}
                </div>
              )}
              {hasContentToExport && (
                <div className="mt-8 -mb-2 flex justify-end items-center gap-3">
                  <div className="group relative flex items-center gap-2 mr-2">
                      <span className="text-sm text-text-secondary">Export full strategy</span>
                      <i className="fa-solid fa-circle-info text-text-secondary/80 cursor-help"></i>
                      <div className="absolute bottom-full right-0 mb-2 w-72 p-3 bg-[#0d0c1b] border border-border-color text-text-secondary text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 text-left">
                          This exports a single document containing all generated content for every section you've completed (Sales Brief, Buyer Persona, etc.).
                          <div className="absolute top-full right-2 w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-border-color"></div>
                      </div>
                  </div>
                  <button
                    onClick={handleExportMarkdown}
                    disabled={isExportingPdf}
                    className="flex items-center gap-2 px-4 py-2 bg-primary/80 border border-border-color rounded-lg text-text-secondary hover:text-text-primary hover:border-secondary transition-colors disabled:opacity-50"
                    aria-label="Export all generated content as Markdown"
                  >
                    <i className="fa-solid fa-file-lines"></i>
                    <span>Markdown</span>
                  </button>
                  <button
                    onClick={handleExportPdf}
                    disabled={isExportingPdf}
                    className="flex items-center gap-2 px-4 py-2 bg-primary/80 border border-border-color rounded-lg text-text-secondary hover:text-text-primary hover:border-secondary transition-colors disabled:opacity-50 w-32 justify-center"
                    aria-label="Export all generated content as PDF"
                  >
                    {isExportingPdf ? (
                      <>
                        <i className="fa-solid fa-spinner fa-spin"></i>
                        <span>Exporting...</span>
                      </>
                    ) : (
                      <>
                        <i className="fa-solid fa-file-pdf"></i>
                        <span>PDF</span>
                      </>
                    )}
                  </button>
                </div>
              )}
              <div className="mt-8">
                <ResultsDisplay result={results[activeMode]} isLoading={isLoading} loadingStatus={loadingStatus} operatingMode={operatingMode} activeMode={activeMode} />
              </div>
            </div>
          )}
        </main>
        <Footer />
      </div>
      <ApiKeyModal
        isOpen={isApiKeyModalOpen}
        onClose={() => setIsApiKeyModalOpen(false)}
        onSave={handleSaveApiKey}
        currentKey={apiKey}
      />
      {isHelpModalOpen && <HelpModal onClose={handleCloseHelpModal} />}
      {isAddPresetModalOpen && (
        <AddPresetModal 
          onClose={() => setIsAddPresetModalOpen(false)}
          onSave={handleSavePreset}
          existingPresets={presets}
        />
      )}
      <FloatingActionButton onClick={() => setIsResearchPanelOpen(true)} />
      <ResearchPanel 
        isOpen={isResearchPanelOpen}
        onClose={() => setIsResearchPanelOpen(false)}
      />
    </>
  );
};

export default App;
