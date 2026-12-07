import React, { useState, useEffect, useRef, useCallback } from 'react';
import ReactDOM from 'react-dom/client';
import InputSection from './components/InputSection';
import ResultsDisplay from './components/ResultsDisplay';
import StrategicRadarCard from './components/StrategicRadarCard';
import { EcosystemHudShell } from './components/hud/EcosystemHudShell';
import {
  generate,
  generateAllSuggestions,
  generateFieldSuggestion,
  Mode,
  FormState,
  extractInfoFromScript,
  subscribeAiFallbackNotice,
} from './services/geminiService';
import { getFullDocumentMarkdown } from './services/markdownService';
import HelpModal from './components/HelpModal';
import FloatingActionButton from './components/FloatingActionButton';
import ResearchPanel from './components/ResearchPanel';
import EcosystemDisplay from './components/EcosystemDisplay';
import AddPresetModal from './components/AddPresetModal';
import {
  EcosystemBar,
  DevSandboxModal,
  useDevSandboxHotkey,
  emitEcosystemXp,
  getEcosystemApp,
  createHandoffEnvelope,
  buildHandoffUrl,
  downloadMissionCartridge,
  BYOK_STORAGE_KEY,
  XP_UPDATED_EVENT,
  type HandoffEnvelope,
  type DevSandboxPreset,
} from './bridge';

function snapshotNonByokLocalStorage(): Record<string, string> {
  const snapshot: Record<string, string> = {};
  if (typeof window === 'undefined') return snapshot;
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key !== BYOK_STORAGE_KEY) {
        const val = window.localStorage.getItem(key);
        if (val !== null) {
          snapshot[key] = val;
        }
      }
    }
  } catch {
    // Ignore storage access errors
  }
  return snapshot;
}

function restoreNonByokLocalStorage(snapshot: Record<string, string>): void {
  if (typeof window === 'undefined') return;
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key !== BYOK_STORAGE_KEY && !Object.prototype.hasOwnProperty.call(snapshot, key)) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((key) => window.localStorage.removeItem(key));
    Object.entries(snapshot).forEach(([key, val]) => {
      window.localStorage.setItem(key, val);
    });
    window.dispatchEvent(new CustomEvent(XP_UPDATED_EVENT));
  } catch {
    // Ignore storage access errors
  }
}

declare var html2canvas: any;
declare var jspdf: { jsPDF: any };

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

interface SandboxSnapshot {
  activeMode: Mode;
  operatingMode: OperatingMode;
  activePreset: string;
  presets: string[];
  formState: FormState;
  results: Record<Mode, any | null>;
  storage: Record<string, string>;
}

const PrintableInputSection: React.FC<{ title: string; data: Record<string, any> }> = ({ title, data }) => {
  const entries = Object.entries(data).filter(
    ([_, value]) => value && (Array.isArray(value) ? value.length > 0 : String(value).trim() !== '')
  );
  if (entries.length === 0) return null;

  const formatLabel = (key: string) =>
    key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, (str) => str.toUpperCase())
      .trim();

  return (
    <div style={{ padding: '10px 40px', fontFamily: 'sans-serif', color: '#F8FAFC' }}>
      <div
        style={{
          marginBottom: '1rem',
          backgroundColor: '#111827',
          borderRadius: '8px',
          border: '1px solid #263248',
          padding: '16px',
        }}
      >
        <h4 style={{ fontSize: '18px', fontWeight: 'bold', color: '#F59E0B', marginBottom: '1rem' }}>
          {title}
        </h4>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.75rem' }}>
          {entries.map(([key, value]) => (
            <div key={key}>
              <p
                style={{
                  fontSize: '12px',
                  fontWeight: 'bold',
                  color: '#CBD5E1',
                  textTransform: 'uppercase',
                  marginBottom: '4px',
                }}
              >
                {formatLabel(key)}
              </p>
              <p style={{ fontSize: '14px', color: '#F8FAFC' }}>
                {Array.isArray(value) ? value.join(', ') : String(value)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const PrintableResultSubSection: React.FC<{
  title: string;
  icon: string;
  children: React.ReactNode;
  mentorNote?: string;
  isFirst?: boolean;
}> = ({ title, icon, children, mentorNote, isFirst = false }) => (
  <div style={{ padding: '20px 40px', fontFamily: 'sans-serif', color: '#F8FAFC' }}>
    <div style={{ paddingTop: isFirst ? 0 : '1.5rem', borderTop: isFirst ? 'none' : '1px solid #263248' }}>
      <h4
        style={{
          fontSize: '18px',
          fontWeight: 'bold',
          color: '#F8FAFC',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '1rem',
        }}
      >
        <i className={`fas ${icon}`} style={{ color: '#22D3EE', width: '24px', textAlign: 'center' }} />
        <span>{title}</span>
      </h4>
      {mentorNote && (
        <div
          style={{
            marginBottom: '1rem',
            marginLeft: '36px',
            padding: '12px',
            backgroundColor: '#090D16',
            borderLeft: '4px solid #F59E0B',
            color: '#CBD5E1',
            fontSize: '14px',
            fontStyle: 'italic',
            lineHeight: '1.6',
          }}
        >
          <strong style={{ color: '#F8FAFC', fontStyle: 'normal' }}>Mentor's Note:</strong> {mentorNote}
        </div>
      )}
      <div style={{ marginLeft: '36px', color: '#F8FAFC', fontSize: '14px', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
        {children}
      </div>
    </div>
  </div>
);

const PrintableList: React.FC<{ items: string[] }> = ({ items }) => (
  <ul style={{ listStyleType: 'disc', paddingLeft: '20px', margin: 0 }}>
    {items.map((item, index) => (
      <li key={index} style={{ marginBottom: '0.5rem' }}>
        {item}
      </li>
    ))}
  </ul>
);

const App: React.FC = () => {
  const [activeMode, setActiveMode] = useState<Mode>('brief');

  const [formState, setFormState] = useState<FormState>(() => {
    try {
      const savedStateJSON = window.localStorage.getItem('contentCompassFormState');
      if (savedStateJSON) {
        const savedState = JSON.parse(savedStateJSON);
        const initialStateCopy = JSON.parse(JSON.stringify(initialFormState));
        Object.keys(initialStateCopy).forEach((modeKey) => {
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
      console.warn('Could not load form state from localStorage:', error);
    }
    return JSON.parse(JSON.stringify(initialFormState));
  });

  const [results, setResults] = useState<Record<Mode, any | null>>(initialResultsState);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingStatus, setLoadingStatus] = useState<string>('');
  const [isAutoGenerating, setIsAutoGenerating] = useState<boolean>(false);
  const [error, setError] = useState<React.ReactNode | null>(null);
  const [aiNotice, setAiNotice] = useState<string | null>(null);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState<boolean>(false);
  const [isAddPresetModalOpen, setIsAddPresetModalOpen] = useState<boolean>(false);
  const [uploadedScriptContent, setUploadedScriptContent] = useState<string | null>(null);
  const [operatingMode, setOperatingMode] = useState<OperatingMode>('customer');
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [isResearchPanelOpen, setIsResearchPanelOpen] = useState<boolean>(false);

  const [presets, setPresets] = useState<string[]>(['Shopify', 'General Marketing']);
  const [activePreset, setActivePreset] = useState<string>('Shopify');

  // [P] DEV-00 Sandbox state + clean snapshot/restore
  const [isSandboxOpen, setIsSandboxOpen] = useState<boolean>(false);
  const sandboxSnapshotRef = useRef<SandboxSnapshot | null>(null);

  const openSandbox = useCallback(() => {
    if (!sandboxSnapshotRef.current) {
      sandboxSnapshotRef.current = {
        activeMode,
        operatingMode,
        activePreset,
        presets: [...presets],
        formState: JSON.parse(JSON.stringify(formState)),
        results: JSON.parse(JSON.stringify(results)),
        storage: snapshotNonByokLocalStorage(),
      };
    }
    setIsSandboxOpen(true);
  }, [activeMode, operatingMode, activePreset, presets, formState, results]);

  const restoreFromSandbox = useCallback(() => {
    const snap = sandboxSnapshotRef.current;
    if (snap) {
      setActiveMode(snap.activeMode);
      setOperatingMode(snap.operatingMode);
      setActivePreset(snap.activePreset);
      setPresets(snap.presets);
      setFormState(snap.formState);
      setResults(snap.results);
      setAiNotice(null);
      setError(null);
      restoreNonByokLocalStorage(snap.storage);
      sandboxSnapshotRef.current = null;
    }
  }, []);

  const handleToggleSandbox = useCallback(
    (nextOpen: boolean) => {
      if (nextOpen) {
        openSandbox();
      } else {
        restoreFromSandbox();
        setIsSandboxOpen(false);
      }
    },
    [openSandbox, restoreFromSandbox]
  );

  useDevSandboxHotkey(isSandboxOpen, handleToggleSandbox);

  useEffect(() => {
    return subscribeAiFallbackNotice((notice) => {
      setAiNotice(notice);
    });
  }, []);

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
    } catch (err) {
      console.warn('Could not load presets from localStorage:', err);
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem('contentCompassPresets', JSON.stringify(presets));
      window.localStorage.setItem('contentCompassActivePreset', activePreset);
    } catch (err) {
      console.warn('Could not save presets to localStorage:', err);
    }
  }, [presets, activePreset]);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        window.localStorage.setItem('contentCompassFormState', JSON.stringify(formState));
      } catch (err) {
        console.warn('Could not save form state to localStorage:', err);
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [formState]);

  const handleFormChange = (mode: Mode, field: string, value: any) => {
    setFormState((prevState) => ({
      ...prevState,
      [mode]: {
        ...prevState[mode],
        [field]: value,
      },
    }));
  };

  const handleGenerate = async () => {
    const currentData = formState[activeMode];
    const mainInput = Object.values(currentData)[0];

    if (typeof mainInput === 'string' && !mainInput.trim()) {
      setError('Please fill out the primary field (or click Auto Fill) to synthesize your strategy.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setAiNotice(null);

    try {
      const result = await generate(
        activeMode,
        formState,
        operatingMode,
        activePreset,
        (status: string) => setLoadingStatus(status)
      );
      setResults((prev) => ({ ...prev, [activeMode]: result }));
      emitEcosystemXp('content-compass', 45, `Generated ${activeMode} dossier`);
    } catch (err) {
      console.error(err);
      setError(`An error occurred while generating your ${activeMode}. Please try again.`);
    } finally {
      setIsLoading(false);
      setLoadingStatus('');
    }
  };

  const handleAutoGenerate = async () => {
    setIsAutoGenerating(true);
    setError(null);
    setAiNotice(null);
    try {
      const suggestions = await generateAllSuggestions(activeMode);
      setFormState((prevState) => {
        const currentModeState = { ...prevState[activeMode] } as Record<string, any>;

        for (const key in suggestions) {
          if (Object.prototype.hasOwnProperty.call(currentModeState, key)) {
            currentModeState[key] = (suggestions as any)[key];
          }
        }

        return {
          ...prevState,
          [activeMode]: currentModeState,
        };
      });
    } catch (err) {
      console.error(err);
      setError('Could not auto-fill the form. Please try again.');
    } finally {
      setIsAutoGenerating(false);
    }
  };

  const handleGenerateFieldSuggestion = async (mode: Mode, field: string): Promise<void> => {
    try {
      const suggestion = await (async () => {
        switch (mode) {
          case 'brief':
            return generateFieldSuggestion(mode, field as keyof FormState['brief'], formState[mode]);
          case 'persona':
            return generateFieldSuggestion(mode, field as keyof FormState['persona'], formState[mode]);
          case 'script':
            return generateFieldSuggestion(mode, field as keyof FormState['script'], formState[mode]);
          case 'campaign':
            return generateFieldSuggestion(mode, field as keyof FormState['campaign'], formState[mode]);
          case 'email':
            return generateFieldSuggestion(mode, field as keyof FormState['email'], formState[mode]);
          case 'brandGuide':
            return generateFieldSuggestion(mode, field as keyof FormState['brandGuide'], formState[mode]);
          default: {
            const _exhaustiveCheck: never = mode;
            throw new Error(`Unknown mode: ${_exhaustiveCheck}`);
          }
        }
      })();

      if (!suggestion) return;

      if (
        (mode === 'persona' && (field === 'benefits' || field === 'painPoints')) ||
        (mode === 'brandGuide' && (field === 'values' || field === 'competitors'))
      ) {
        const newTags = suggestion
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean);
        handleFormChange(mode, field, newTags);
      } else {
        handleFormChange(mode, field, suggestion);
      }
    } catch (err) {
      console.error(err);
      setError(`Could not generate a suggestion for ${field}.`);
    }
  };

  const handleApplyScript = async () => {
    if (!uploadedScriptContent) {
      setError('No script content to apply.');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const extractedData = await extractInfoFromScript(uploadedScriptContent);

      setFormState((prevState) => ({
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
        },
      }));
      emitEcosystemXp('content-compass', 15, 'Extracted brief from script');
    } catch (err) {
      console.error(err);
      setError('Could not extract info from the script. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetForm = () => {
    setFormState((prevState) => ({
      ...prevState,
      [activeMode]: initialFormState[activeMode],
    }));
    setResults((prev) => ({ ...prev, [activeMode]: null }));
  };

  const handleExportMarkdown = () => {
    let fullDocument = getFullDocumentMarkdown(results);
    const currentYear = new Date().getFullYear();
    const yearString = currentYear > 2025 ? `2025–${currentYear}` : '2025';
    const markdownFooter = `\n\n---\n\n*This document was generated using Content Compass. © ${yearString} Developed by MrLuke1618.*`;
    fullDocument += markdownFooter;

    const blob = new Blob([fullDocument], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'content-compass-strategy.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    emitEcosystemXp('content-compass', 15, 'Exported Strategy Markdown');
  };

  const hasContentToExport = Object.values(results).some((result) => result && typeof result === 'object');

  const handleExportPdf = async () => {
    setIsExportingPdf(true);
    setError(null);

    if (!hasContentToExport) {
      setError('No content has been generated to export.');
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

    const canvasOptions = { useCORS: true, scale: 2, backgroundColor: '#090D16' };

    const container = document.createElement('div');
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    container.style.top = '0';
    container.style.width = '800px';
    document.body.appendChild(container);
    const root = ReactDOM.createRoot(container);

    const renderAndAddElement = async (element: React.ReactElement) => {
      root.render(element);
      await new Promise((resolve) => setTimeout(resolve, 50));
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
          sliceCtx.drawImage(
            canvas,
            0,
            sourceY,
            canvas.width,
            sourceSliceHeight,
            0,
            0,
            canvas.width,
            sourceSliceHeight
          );
          pdf.addImage(
            sliceCanvas.toDataURL('image/jpeg', 0.95),
            'JPEG',
            margin,
            currentY,
            contentWidth,
            pageImageHeight
          );
        }
        currentY += pageImageHeight;
        heightLeft -= pageImageHeight;
        sourceY += sourceSliceHeight;
      }
    };

    try {
      const modes: Mode[] = ['brief', 'persona', 'campaign', 'script', 'email', 'brandGuide'];
      const generatedModes = modes.filter((mode) => results[mode]);
      const hasInputsToShow = generatedModes.some((mode) =>
        Object.values(formState[mode]).some((v) =>
          v && (Array.isArray(v) ? v.length > 0 : String(v).trim() !== '')
        )
      );

      let inputsWereRendered = false;
      if (hasInputsToShow) {
        await renderAndAddElement(
          <div style={{ padding: '20px 40px', fontFamily: 'sans-serif', color: '#F8FAFC' }}>
            <h1
              style={{
                fontSize: '28px',
                fontWeight: 'bold',
                borderBottom: '1px solid #263248',
                paddingBottom: '1rem',
                color: '#F8FAFC',
              }}
            >
              Content Compass: Strategic Inputs
            </h1>
          </div>
        );

        const modeTitles: Record<Mode, string> = {
          brief: 'Sales Brief',
          persona: 'Buyer Persona',
          campaign: 'Growth Campaign',
          script: 'Video Script',
          email: 'Email Sequence',
          brandGuide: 'Brand Guide',
        };
        for (const mode of generatedModes) {
          const data = formState[mode];
          const hasData = Object.values(data).some(
            (value) => value && (Array.isArray(value) ? value.length > 0 : String(value).trim() !== '')
          );
          if (hasData) {
            await renderAndAddElement(
              <PrintableInputSection key={`input-${mode}`} title={modeTitles[mode]} data={data} />
            );
            inputsWereRendered = true;
          }
        }
      }

      if (generatedModes.length > 0) {
        if (inputsWereRendered) {
          pdf.addPage();
          currentY = margin;
        }
        await renderAndAddElement(
          <div style={{ padding: '20px 40px', fontFamily: 'sans-serif' }}>
            <h1
              style={{
                fontSize: '28px',
                fontWeight: 'bold',
                borderBottom: '1px solid #263248',
                paddingBottom: '1rem',
                color: '#F8FAFC',
              }}
            >
              Generated Intelligence Dossier
            </h1>
          </div>
        );

        for (const mode of generatedModes) {
          const chunks = getPrintableChunksForMode(mode, results[mode]);
          for (const chunk of chunks) {
            await renderAndAddElement(chunk);
          }
        }
      }

      const pageCount = pdf.internal.getNumberOfPages();
      const currentYear = new Date().getFullYear();
      const yearString = currentYear > 2025 ? `2025–${currentYear}` : '2025';

      for (let i = 1; i <= pageCount; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.setTextColor(148, 163, 184);
        pdf.text(`Page ${i} of ${pageCount}`, pdfWidth - margin, pdfHeight - 10, { align: 'right' });
        pdf.text(`© ${yearString} Developed by MrLuke1618.`, pdfWidth / 2, pdfHeight - 10, {
          align: 'center',
        });
      }

      pdf.save('content-compass-strategy.pdf');
      emitEcosystemXp('content-compass', 15, 'Exported Strategy PDF');
    } catch (err) {
      setError('An error occurred while creating the PDF. Please try again.');
      console.error(err);
    } finally {
      root.unmount();
      if (document.body.contains(container)) document.body.removeChild(container);
      setIsExportingPdf(false);
    }
  };

  const getPrintableChunksForMode = (mode: Mode, data: any): React.ReactElement[] => {
    if (!data) return [];
    const chunks: React.ReactElement[] = [];

    const addChunk = (title: string, icon: string, content: React.ReactNode, mentorNote?: string) => {
      if (!content) return;
      chunks.push(
        <PrintableResultSubSection
          key={`${mode}-${title}`}
          title={title}
          icon={icon}
          mentorNote={mentorNote}
          isFirst={chunks.length === 0}
        >
          {content}
        </PrintableResultSubSection>
      );
    };

    const addTeachingChunk = (title: string, contentData: any) => {
      if (!contentData) return;
      const content = Object.entries(contentData).map(([key, value]) => {
        const formattedKey = key.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase());
        return (
          <div key={key}>
            <h5 style={{ fontWeight: 'bold', color: '#F8FAFC', marginTop: '1rem', marginBottom: '0.5rem' }}>
              {formattedKey}:
            </h5>
            <p>{typeof value === 'object' ? JSON.stringify(value) : String(value)}</p>
          </div>
        );
      });
      if (content.length > 0) {
        chunks.push(
          <div key={`${mode}-teaching`} style={{ padding: '20px 40px', fontFamily: 'sans-serif' }}>
            <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '2px dashed #263248' }}>
              <div
                style={{
                  padding: '1.5rem',
                  backgroundColor: '#111827',
                  borderRadius: '8px',
                  border: '1px solid #263248',
                }}
              >
                <h4
                  style={{
                    fontSize: '18px',
                    fontWeight: 'bold',
                    color: '#F8FAFC',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    marginBottom: '1rem',
                  }}
                >
                  <i
                    className="fas fa-graduation-cap"
                    style={{ color: '#F59E0B', width: '24px', textAlign: 'center' }}
                  />
                  <span>{title}</span>
                </h4>
                <div style={{ fontSize: '14px', lineHeight: '1.6', color: '#CBD5E1' }}>{content}</div>
              </div>
            </div>
          </div>
        );
      }
    };

    switch (mode) {
      case 'brief':
        chunks.push(
          <div key="title" style={{ padding: '20px 40px 0', fontFamily: 'sans-serif' }}>
            <h3 style={{ fontSize: '22px', fontWeight: 'bold', color: '#F59E0B' }}>1. Sales Brief</h3>
          </div>
        );
        addChunk('Key Commercial Objective', 'fa-sack-dollar', <p>{data.objective}</p>, data.mentorNotes?.objective);
        addChunk(
          "The Customer's Inner World",
          'fa-user-astronaut',
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {Object.entries(data.customerProfile || {}).map(([k, v]) => (
              <p key={k}>
                <strong style={{ color: '#F8FAFC' }}>
                  {k.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())}:
                </strong>{' '}
                {String(v)}
              </p>
            ))}
          </div>,
          data.mentorNotes?.customerProfile
        );
        addChunk('Core Sales Argument', 'fa-gavel', <p>{data.salesArgument}</p>, data.mentorNotes?.salesArgument);
        addChunk(
          'Creative Mandatories',
          'fa-check-double',
          Array.isArray(data.mandatories) ? <PrintableList items={data.mandatories} /> : <p>{data.mandatories}</p>,
          data.mentorNotes?.mandatories
        );
        addChunk('Critical Success Factor', 'fa-bullseye', <p>{data.successFactor}</p>, data.mentorNotes?.successFactor);
        addChunk('The Biggest Risk', 'fa-triangle-exclamation', <p>{data.risk}</p>, data.mentorNotes?.risk);
        addTeachingChunk('Marketing Teardown', data.teardown);
        break;
      case 'persona':
        chunks.push(
          <div key="title" style={{ padding: '20px 40px 0', fontFamily: 'sans-serif' }}>
            <h3 style={{ fontSize: '22px', fontWeight: 'bold', color: '#F59E0B' }}>2. Buyer Persona: {data.name}</h3>
            <p style={{ color: '#CBD5E1', marginTop: '0.25rem' }}>The {data.archetype}</p>
          </div>
        );
        addChunk('Psychological Profile', 'fa-brain', <PrintableList items={data.psychologicalProfile || []} />, data.mentorNotes?.psychologicalProfile);
        addChunk('Key Conversion Blockers', 'fa-lock', <PrintableList items={data.conversionBlockers || []} />, data.mentorNotes?.conversionBlockers);
        addChunk('Digital Journey & Trust Signals', 'fa-map-signs', <p>{data.digitalJourney}</p>, data.mentorNotes?.digitalJourney);
        addChunk('Most Effective Marketing Angle', 'fa-lightbulb-on', <p>{data.marketingAngle}</p>, data.mentorNotes?.marketingAngle);
        addTeachingChunk('Learning Corner', data.learningCorner);
        break;
      case 'campaign':
        chunks.push(
          <div key="title" style={{ padding: '20px 40px 0', fontFamily: 'sans-serif' }}>
            <h3 style={{ fontSize: '22px', fontWeight: 'bold', color: '#F59E0B' }}>
              3. Growth Campaign: "{data.campaignName}"
            </h3>
          </div>
        );
        addChunk('North Star Metric', 'fa-star', <p>{data.northStarMetric}</p>, data.mentorNotes?.northStarMetric);
        addChunk(
          'Phased Rollout',
          'fa-road',
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {(data.phasedRollout || []).map((p: any, i: number) => (
              <div key={i}>
                <strong style={{ color: '#F8FAFC' }}>
                  {p.phaseName} ({p.duration})
                </strong>
                <ul style={{ listStyleType: 'disc', paddingLeft: '20px', marginTop: '0.5rem' }}>
                  <li>
                    <strong>Objective:</strong> {p.objective}
                  </li>
                  <li>
                    <strong>Tactics:</strong> {p.tactics}
                  </li>
                </ul>
              </div>
            ))}
          </div>,
          data.mentorNotes?.phasedRollout
        );
        addChunk('Budget Allocation', 'fa-money-bill-wave', <p>{data.budgetAllocation}</p>, data.mentorNotes?.budgetAllocation);
        addChunk(
          'Performance Dashboard',
          'fa-chart-line',
          <div>
            <p>
              <strong>Top of Funnel:</strong> {(data.performanceDashboard?.topOfFunnel || []).join(', ')}
            </p>
            <p>
              <strong>Middle of Funnel:</strong> {(data.performanceDashboard?.middleOfFunnel || []).join(', ')}
            </p>
            <p>
              <strong>Bottom of Funnel:</strong> {(data.performanceDashboard?.bottomOfFunnel || []).join(', ')}
            </p>
          </div>,
          data.mentorNotes?.performanceDashboard
        );
        addChunk('Critical Success Factor', 'fa-bullseye', <p>{data.successFactor}</p>, data.mentorNotes?.successFactor);
        addChunk('Failure Point', 'fa-triangle-exclamation', <p>{data.failurePoint}</p>, data.mentorNotes?.failurePoint);
        addTeachingChunk('Strategy Session', data.strategySession);
        break;
      case 'script':
        chunks.push(
          <div key="title" style={{ padding: '20px 40px 0', fontFamily: 'sans-serif' }}>
            <h3 style={{ fontSize: '22px', fontWeight: 'bold', color: '#F59E0B' }}>
              4. Video Script: "{data.conceptTitle}"
            </h3>
          </div>
        );
        addChunk('Psychological Driver', 'fa-brain', <p>{data.psychologicalDriver}</p>, data.mentorNotes?.psychologicalDriver);
        addChunk(
          'Storyboard',
          'fa-clapperboard',
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {(data.storyboard || []).map((s: any, i: number) => (
              <div key={i}>
                <strong style={{ color: '#F8FAFC' }}>
                  {s.shot} ({s.timing})
                </strong>
                <ul style={{ listStyleType: 'disc', paddingLeft: '20px', marginTop: '0.5rem' }}>
                  <li>
                    <strong>Visual:</strong> {s.visual}
                  </li>
                  <li>
                    <strong>Audio/VO:</strong> {s.audio}
                  </li>
                  <li>
                    <strong>On-Screen Text:</strong> {s.onScreenText}
                  </li>
                </ul>
              </div>
            ))}
          </div>,
          data.mentorNotes?.storyboard
        );
        addTeachingChunk('Deconstructing the Formula', data.deconstruction);
        break;
      case 'email':
        chunks.push(
          <div key="title" style={{ padding: '20px 40px 0', fontFamily: 'sans-serif' }}>
            <h3 style={{ fontSize: '22px', fontWeight: 'bold', color: '#F59E0B' }}>5. Email Sequence</h3>
          </div>
        );
        (data.emails || []).forEach((e: any, i: number) =>
          addChunk(
            `Email ${i + 1}: ${e.purpose}`,
            'fa-envelope-open-text',
            <div>
              <p>
                <strong>Subject:</strong> {e.subject}
              </p>
              <div
                style={{
                  marginTop: '0.5rem',
                  padding: '12px',
                  backgroundColor: '#090D16',
                  borderRadius: '4px',
                  border: '1px solid #263248',
                }}
              >
                {e.body}
              </div>
            </div>,
            e.mentorNote
          )
        );
        addTeachingChunk('Email Masterclass', data.masterclass);
        break;
      case 'brandGuide':
        chunks.push(
          <div key="title" style={{ padding: '20px 40px 0', fontFamily: 'sans-serif' }}>
            <h3 style={{ fontSize: '22px', fontWeight: 'bold', color: '#F59E0B' }}>6. Brand Guide</h3>
          </div>
        );
        addChunk('Brand Foundation', 'fa-building-columns', <p>{data.foundation}</p>, data.mentorNotes?.foundation);
        addChunk('Brand Archetype', 'fa-masks-theater', <p>{data.archetype}</p>, data.mentorNotes?.archetype);
        addChunk(
          'Voice & Tone',
          'fa-comment-dots',
          <div>
            <p>
              <strong>We Are:</strong> {(data.voiceGuidelines?.weAre || []).join(', ')}
            </p>
            <p>
              <strong>We Are Not:</strong> {(data.voiceGuidelines?.weAreNot || []).join(', ')}
            </p>
          </div>,
          data.mentorNotes?.voiceGuidelines
        );
        addChunk('Messaging Pillars', 'fa-light-ceiling', <p>{(data.messagingPillars || []).join(', ')}</p>, data.mentorNotes?.messagingPillars);
        addChunk('Positioning Statement', 'fa-bullseye-arrow', <p>{data.positioningStatement}</p>, data.mentorNotes?.positioningStatement);
        addChunk('Visual Keywords', 'fa-palette', <p>{(data.visualKeywords || []).join(', ')}</p>, data.mentorNotes?.visualKeywords);
        addTeachingChunk('Brand-Building 101', data.brandBuilding101);
        break;
    }
    return chunks;
  };

  const handleSavePreset = (newPreset: string) => {
    const updatedPresets = [...presets, newPreset];
    setPresets(updatedPresets);
    setActivePreset(newPreset);
    setIsAddPresetModalOpen(false);
  };

  const buildHandoffPayload = useCallback(() => {
    const briefGoal = formState.brief.goal || results.brief?.objective || `${activePreset} Merchant Growth Sprint`;
    const targetAudience =
      formState.brief.audience || formState.persona.customer || 'Scaling Shopify DTC merchants';
    const usp =
      formState.brief.message ||
      results.brief?.salesArgument ||
      'High-velocity storefront optimization and SEO automation';
    const suggestedTopic =
      formState.script.product ||
      formState.persona.product ||
      formState.brief.goal ||
      `How ${activePreset} stores boost conversion velocity`;

    return {
      title: formState.campaign.objective
        ? `${activePreset}: ${formState.campaign.objective.slice(0, 60)}`
        : `${activePreset} Strategy Brief`,
      missionType: 'strategy-brief' as const,
      xpEarned: 50,
      payload: {
        preset: activePreset,
        operatingMode,
        campaignGoal: briefGoal,
        targetAudience,
        usp,
        cta: formState.brief.cta || 'Start your free storefront audit today',
        suggestedTopic,
        kpis: formState.campaign.kpis.length ? formState.campaign.kpis : ['CTR', 'Conversion Rate', 'ROAS'],
        messagingPillars: results.brandGuide?.messagingPillars ?? [usp],
        briefSummary: results.brief ?? formState.brief,
        personaSummary: results.persona ?? formState.persona,
        scriptConcept: results.script ?? formState.script,
      },
    };
  }, [activePreset, formState, operatingMode, results]);

  const handleApplyInboundHandoff = useCallback((envelope: HandoffEnvelope) => {
    const p = envelope.payload || {};
    const goal = String(p.campaignGoal ?? p.goal ?? p.summary ?? envelope.title ?? '');
    const audience = String(p.targetAudience ?? p.audience ?? p.persona ?? '');
    const usp = String(p.usp ?? p.message ?? p.keyInsight ?? p.painPoint ?? '');
    const cta = String(p.cta ?? '');
    const product = String(p.product ?? p.suggestedTopic ?? '');

    setFormState((prev) => ({
      ...prev,
      brief: {
        ...prev.brief,
        goal: goal || prev.brief.goal,
        audience: audience || prev.brief.audience,
        message: usp || prev.brief.message,
        cta: cta || prev.brief.cta,
      },
      persona: {
        ...prev.persona,
        product: product || prev.persona.product,
        customer: audience || prev.persona.customer,
      },
    }));
    if (typeof p.preset === 'string' && p.preset.trim()) {
      setActivePreset(p.preset.trim());
    }
    setActiveMode('brief');
    setAiNotice(`Loaded "${envelope.title}" from ${envelope.sourceApp} into Sales Brief.`);
  }, []);

  const handleSendToStep2 = () => {
    const nextApp = getEcosystemApp('shopify-growth-video-idea-generator-v2');
    if (!nextApp) return;
    const built = buildHandoffPayload();
    const envelope = createHandoffEnvelope({
      sourceApp: 'content-compass',
      targetApp: nextApp.id,
      pipeline: 'A',
      missionType: 'strategy-brief',
      title: built.title,
      payload: built.payload,
      xpEarned: 50,
    });
    const { url, exceededLimit } = buildHandoffUrl(nextApp.liveUrl, envelope);
    emitEcosystemXp('content-compass', 35, `Sent strategy brief to ${nextApp.title}`);
    if (exceededLimit) {
      downloadMissionCartridge(envelope);
    }
    window.open(url, '_blank');
  };

  const sandboxPresets: DevSandboxPreset[] = [
    {
      id: 'avada-seo-q4',
      label: 'Avada SEO Suite Q4 Velocity Brief',
      description: 'Populates Sales Brief + Campaign + synthesizes a complete Demo brief immediately.',
      onApply: () => {
        const nextForm: FormState = {
          ...formState,
          brief: {
            goal: 'Drive 400+ qualified Shopify Plus installs for Avada SEO Image Optimizer in Q4.',
            audience: 'Scaling DTC Shopify merchants spending $10K+/mo on paid social.',
            message: 'Sub-second mobile page speed + automated JSON-LD & LLMs.txt AI search citations.',
            cta: 'Run your free 60-second store speed audit now',
            tone: ['Authoritative', 'Friendly', 'Playful'],
          },
          campaign: {
            ...formState.campaign,
            objective: 'Grow trial-to-paid conversion rate by 25% via YouTube & TikTok tutorials.',
            channels: ['YouTube', 'TikTok', 'Email'],
            duration: '4 weeks',
            budget: 'Medium',
            kpis: ['Click-Through Rate (CTR)', 'Conversion Rate', 'Return on Ad Spend (ROAS)'],
          },
        };
        setActivePreset('Shopify');
        setActiveMode('brief');
        setFormState(nextForm);
      },
    },
    {
      id: 'bfcm-speed-sprint',
      label: 'BFCM Core Web Vitals Sprint',
      description: 'Loads a high-urgency Black Friday Cyber Monday video script & persona scenario.',
      onApply: () => {
        setActivePreset('Shopify');
        setActiveMode('script');
        setFormState((prev) => ({
          ...prev,
          script: {
            product: 'Avada SEO Speed & Lazy Load Suite',
            style: 'Direct Response (Problem/Agitate/Solve)',
            points: 'Instant WebP image compression, Eliminates render blocking scripts, Preserves ad ROAS during BFCM',
          },
          persona: {
            product: 'Avada SEO Speed Suite',
            customer: 'Time-pressed DTC store owner preparing for BFCM traffic spikes',
            benefits: ['Faster mobile checkout', 'Higher ad conversion', 'Zero developer overhead'],
            painPoints: ['Heavy hero images slowing mobile', 'High bounce rates on paid clicks'],
          },
        }));
      },
    },
  ];

  const hasResultForMode = !!results[activeMode] && !isLoading;
  const [leftTab, setLeftTab] = useState<'inputs' | 'radar'>('inputs');

  const opModes: { id: OperatingMode; label: string; guide: string }[] = [
    {
      id: 'customer',
      label: 'Customer',
      guide: 'Switch to Customer mode for concise, ready-to-use marketing briefs, scripts, and emails.',
    },
    {
      id: 'teaching',
      label: 'Teaching',
      guide: 'Switch to Teaching mode to see strategic explanations and copywriting breakdowns alongside outputs.',
    },
    {
      id: 'intern',
      label: 'Intern',
      guide: 'Switch to Intern mode for guided step-by-step templates and checklists.',
    },
    {
      id: 'ecosystem',
      label: 'Ecosystem',
      guide: 'Inspect how Content Compass connects across Pipeline A from Strategy to Launch.',
    },
  ];

  const headerCenter = (
    <div className="flex items-center gap-1 rounded-xl border border-[#1E293B] bg-[#05070B] p-1">
      {opModes.map((m) => {
        const active = operatingMode === m.id;
        return (
          <button
            key={m.id}
            type="button"
            onClick={() => setOperatingMode(m.id)}
            data-guide={m.guide}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${
              active
                ? 'bg-[#34D399]/20 text-[#34D399] border border-[#34D399]/50'
                : 'text-[#CBD5E1] hover:text-white border border-transparent'
            }`}
          >
            {m.label}
          </button>
        );
      })}
    </div>
  );

  const headerRight = (
    <div className="flex items-center gap-1.5">
      <div className="hidden md:flex items-center gap-1 rounded-lg border border-[#1E293B] bg-[#05070B] p-0.5">
        {presets.slice(0, 3).map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => setActivePreset(preset)}
            data-guide={`Load the "${preset}" brand context and tone presets for generation.`}
            className={`px-2 py-1 rounded-md text-[11px] font-bold transition ${
              activePreset === preset
                ? 'bg-[#34D399] text-[#05070B]'
                : 'text-[#CBD5E1] hover:text-white'
            }`}
          >
            {preset}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setIsAddPresetModalOpen(true)}
          data-guide="Create and save a custom brand preset for future strategy sessions."
          className="px-2 py-1 rounded-md text-xs font-bold text-[#34D399] hover:bg-[#131B2E]"
          aria-label="Add custom preset"
        >
          +
        </button>
      </div>
      <button
        type="button"
        onClick={() => setIsResearchPanelOpen(true)}
        data-guide="Open the Quick Research Drawer to jot down market notes and competitor links."
        className="min-h-[34px] px-2.5 rounded-lg border border-[#1E293B] bg-[#05070B] hover:border-[#34D399]/60 text-xs font-semibold text-[#CBD5E1] hover:text-white transition"
      >
        Research
      </button>
      <button
        type="button"
        onClick={() => setIsHelpModalOpen(true)}
        data-guide="Open the Content Compass Field Guide to learn how Pipeline A Step 1 works."
        className="min-h-[34px] px-2.5 rounded-lg border border-[#1E293B] bg-[#05070B] hover:border-[#334155] text-xs font-semibold text-[#CBD5E1] hover:text-white transition"
      >
        Guide
      </button>
    </div>
  );

  return (
    <>
      <EcosystemHudShell
        title="Content Compass"
        wing="growth-ops"
        badgeIcon={<i className="fa-solid fa-compass text-xs" />}
        topStrip={
          <EcosystemBar
            appId="content-compass"
            pipeline="A"
            onBuildHandoff={buildHandoffPayload}
            onApplyHandoff={handleApplyInboundHandoff}
            onOpenSandbox={openSandbox}
          />
        }
        headerCenter={headerCenter}
        headerRight={headerRight}
        defaultGuide="Pipeline A Step 1 of 5: Choose a strategy module, fill or Auto Fill your brief, and send it to Step 2. Press [P] for Dev Sandbox."
      >
        {aiNotice && (
          <div
            role="status"
            className="shrink-0 px-3.5 py-2 rounded-xl bg-[#34D399]/10 border border-[#34D399]/40 text-[#34D399] text-xs flex items-center justify-between gap-3"
          >
            <span className="flex items-center gap-2 truncate">
              <i className="fa-solid fa-circle-info" />
              <span className="truncate">{aiNotice}</span>
            </span>
            <button
              type="button"
              onClick={() => setAiNotice(null)}
              data-guide="Dismiss this status notification."
              className="text-[#CBD5E1] hover:text-white px-2"
              aria-label="Dismiss notice"
            >
              <i className="fa-solid fa-times" />
            </button>
          </div>
        )}

        {operatingMode === 'ecosystem' ? (
          <div className="flex-1 min-h-0 overflow-hidden">
            <EcosystemDisplay />
          </div>
        ) : (
          <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 overflow-hidden">
            {/* Left Tactical Column: Switchable Inputs / Strategic Radar */}
            <div className="lg:col-span-5 h-full min-h-0 flex flex-col gap-2 overflow-hidden">
              <div className="shrink-0 flex items-center justify-between gap-2 bg-[#090D16] border border-[#1E293B] rounded-xl px-3 py-2">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#34D399]">
                  Pipeline A · Step 1 / 5
                </span>
                <div className="flex items-center gap-1 bg-[#05070B] p-0.5 rounded-lg border border-[#1E293B]">
                  <button
                    type="button"
                    onClick={() => setLeftTab('inputs')}
                    data-guide="Show the 6-module strategy input deck to configure and generate dossiers."
                    className={`px-2.5 py-1 rounded-md text-xs font-bold transition ${
                      leftTab === 'inputs'
                        ? 'bg-[#34D399]/20 text-[#34D399] border border-[#34D399]/40'
                        : 'text-[#CBD5E1] hover:text-white border border-transparent'
                    }`}
                  >
                    Inputs
                  </button>
                  <button
                    type="button"
                    onClick={() => setLeftTab('radar')}
                    data-guide="Inspect the 6-axis Strategic Readiness Radar to see which modules are complete."
                    className={`px-2.5 py-1 rounded-md text-xs font-bold transition ${
                      leftTab === 'radar'
                        ? 'bg-[#34D399]/20 text-[#34D399] border border-[#34D399]/40'
                        : 'text-[#CBD5E1] hover:text-white border border-transparent'
                    }`}
                  >
                    Radar
                  </button>
                </div>
              </div>

              <div className="flex-1 min-h-0 overflow-hidden">
                {leftTab === 'inputs' ? (
                  <InputSection
                    activeMode={activeMode}
                    onModeChange={(mode) => {
                      setActiveMode(mode);
                      setError(null);
                    }}
                    formState={formState}
                    onFormChange={handleFormChange}
                    onGenerate={handleGenerate}
                    isLoading={isLoading}
                    loadingStatus={loadingStatus}
                    onAutoGenerate={handleAutoGenerate}
                    isAutoGenerating={isAutoGenerating}
                    onGenerateFieldSuggestion={handleGenerateFieldSuggestion}
                    onScriptUpload={setUploadedScriptContent}
                    onApplyScript={handleApplyScript}
                    uploadedScriptContent={uploadedScriptContent}
                    operatingMode={operatingMode}
                    onReset={handleResetForm}
                    hasResultForMode={hasResultForMode}
                    activePreset={activePreset}
                  />
                ) : (
                  <StrategicRadarCard
                    formState={formState}
                    results={results}
                    activeMode={activeMode}
                    onSelectMode={(mode) => {
                      setActiveMode(mode);
                      setLeftTab('inputs');
                      setError(null);
                    }}
                    activePreset={activePreset}
                  />
                )}
              </div>
            </div>

            {/* Right Intelligence Dossier Column */}
            <div className="lg:col-span-7 h-full min-h-0 flex flex-col gap-3 overflow-hidden">
              {/* Action & Export Ribbon */}
              <div className="shrink-0 bg-[#090D16] border border-[#1E293B] rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-[#34D399] animate-pulse flex-shrink-0" />
                  <span className="text-xs sm:text-sm font-bold text-white truncate">
                    Intelligence Dossier · {activePreset}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {hasContentToExport && (
                    <>
                      <button
                        type="button"
                        onClick={handleExportMarkdown}
                        disabled={isExportingPdf}
                        data-guide="Download your generated strategy dossier as a clean Markdown document."
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#05070B] border border-[#1E293B] rounded-lg text-xs font-semibold text-[#CBD5E1] hover:text-white hover:border-[#34D399] transition-colors disabled:opacity-50"
                      >
                        <i className="fa-solid fa-file-lines" />
                        <span>Markdown</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleExportPdf}
                        disabled={isExportingPdf}
                        data-guide="Export all generated strategy modules into a formatted PDF deck."
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#05070B] border border-[#1E293B] rounded-lg text-xs font-semibold text-[#CBD5E1] hover:text-white hover:border-[#34D399] transition-colors disabled:opacity-50"
                      >
                        <i className={`fa-solid ${isExportingPdf ? 'fa-spinner fa-spin' : 'fa-file-pdf'}`} />
                        <span>{isExportingPdf ? 'Exporting...' : 'PDF'}</span>
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={handleSendToStep2}
                    data-testid="content-compass-handoff-step2-btn"
                    data-guide="Send your finished strategy brief straight to Shopify Growth Video Idea Gen (Pipeline A Step 2)."
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-extrabold bg-[#34D399] text-[#05070B] hover:brightness-110 transition-all"
                  >
                    <span>Send Brief to Step 2</span>
                    <i className="fa-solid fa-arrow-right" />
                  </button>
                </div>
              </div>

              {error && (
                <div className="shrink-0 p-3 bg-rose-950/60 border border-rose-500/70 text-rose-200 rounded-xl text-xs sm:text-sm">
                  {error}
                </div>
              )}

              <div className="flex-1 min-h-0 overflow-hidden">
                <ResultsDisplay
                  result={results[activeMode]}
                  isLoading={isLoading}
                  loadingStatus={loadingStatus}
                  operatingMode={operatingMode}
                  activeMode={activeMode}
                />
              </div>
            </div>
          </div>
        )}
      </EcosystemHudShell>

      <DevSandboxModal
        appId="content-compass"
        pipeline="A"
        isOpen={isSandboxOpen}
        onClose={() => setIsSandboxOpen(false)}
        onRestoreState={restoreFromSandbox}
        presets={sandboxPresets}
        onBuildSampleHandoff={() => buildHandoffPayload().payload}
        onInjectHandoff={handleApplyInboundHandoff}
      />

      {isHelpModalOpen && <HelpModal onClose={() => setIsHelpModalOpen(false)} />}
      {isAddPresetModalOpen && (
        <AddPresetModal
          onClose={() => setIsAddPresetModalOpen(false)}
          onSave={handleSavePreset}
          existingPresets={presets}
        />
      )}
      <ResearchPanel isOpen={isResearchPanelOpen} onClose={() => setIsResearchPanelOpen(false)} />
    </>
  );
};

export default App;
