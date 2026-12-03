import React from 'react';
import LoadingSpinner from './LoadingSpinner';
import { OperatingMode } from '../App';
import { Mode } from '../services/geminiService';
import BriefResult from './results/BriefResult';
import PersonaResult from './results/PersonaResult';
import CampaignResult from './results/CampaignResult';
import ScriptResult from './results/ScriptResult';
import EmailResult from './results/EmailResult';
import BrandGuideResult from './results/BrandGuideResult';

const WelcomePlaceholder: React.FC<{ activeMode: Mode }> = ({ activeMode }) => {
  const modeDetails: Record<Mode, { icon: string; title: string; description: string; tip: string }> = {
    brief: {
      icon: 'fa-file-invoice',
      title: '1. Sales Brief Dossier',
      description: 'Define your commercial goal, target audience, USP, and CTA to anchor the entire Pipeline A flow.',
      tip: 'Fill in a primary objective or click Auto Fill to synthesize an executive brief immediately.',
    },
    persona: {
      icon: 'fa-user-astronaut',
      title: '2. Buyer Persona Dossier',
      description: 'Uncover psychological drivers, conversion blockers, and trust signals behind your ideal buyer.',
      tip: 'Think beyond demographics. Identify what makes them hesitate right before checkout.',
    },
    campaign: {
      icon: 'fa-rocket',
      title: '3. Growth Campaign Dossier',
      description: 'Architect a phased multi-channel rollout with North Star metrics and funnel KPIs.',
      tip: 'Pick 2 to 3 focused channels and one primary KPI to keep execution crisp.',
    },
    script: {
      icon: 'fa-clapperboard',
      title: '4. Direct-Response Video Script',
      description: 'Build a shot-by-shot scroll-stopping script ready to feed Step 2 Video Ideation.',
      tip: 'Upload an existing script or run Auto Fill to extract Brief and Persona data in one click.',
    },
    email: {
      icon: 'fa-envelope-open-text',
      title: '5. Automated Email Sequence',
      description: 'Generate a 3-part conversion sequence tailored to your offer and brand voice.',
      tip: 'Pair an urgent quick-win incentive in Email 1 with merchant proof in Email 2.',
    },
    brandGuide: {
      icon: 'fa-gem',
      title: '6. Brand & Positioning Guide',
      description: 'Synthesize mission, archetype, voice guardrails, and messaging pillars into one source of truth.',
      tip: 'Your Sales Brief and Buyer Persona automatically enrich your Brand Guide synthesis.',
    },
  };

  const details = modeDetails[activeMode];

  return (
    <div className="bg-primary border border-border-color rounded-xl p-6 shadow-lg animate-fade-in">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-surface-elevated border border-secondary/40 flex items-center justify-center text-secondary flex-shrink-0">
          <i className={`fa-solid ${details.icon} text-xl`} />
        </div>
        <div className="min-w-0 space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-accent-cyan/15 text-accent-cyan border border-accent-cyan/40">
              Awaiting Synthesis
            </span>
            <h3 className="text-lg font-bold text-text-primary">{details.title}</h3>
          </div>
          <p className="text-sm text-text-secondary leading-relaxed">{details.description}</p>
          <div className="mt-3 p-3 rounded-lg bg-background border border-border-color text-xs text-text-secondary flex items-start gap-2">
            <i className="fa-solid fa-lightbulb text-secondary mt-0.5" />
            <span>
              <strong className="text-text-primary">Tactical Tip:</strong> {details.tip}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ResultsDisplayProps {
  result: any | null;
  isLoading: boolean;
  loadingStatus: string;
  operatingMode: OperatingMode;
  activeMode: Mode;
}

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({
  result,
  isLoading,
  loadingStatus,
  operatingMode,
  activeMode,
}) => {
  if (isLoading) {
    return (
      <div className="bg-primary border border-border-color rounded-xl p-8">
        <LoadingSpinner status={loadingStatus} />
      </div>
    );
  }

  if (!result) {
    return <WelcomePlaceholder activeMode={activeMode} />;
  }

  const renderResult = () => {
    switch (activeMode) {
      case 'brief':
        return <BriefResult data={result} operatingMode={operatingMode} />;
      case 'persona':
        return <PersonaResult data={result} operatingMode={operatingMode} />;
      case 'campaign':
        return <CampaignResult data={result} operatingMode={operatingMode} />;
      case 'script':
        return <ScriptResult data={result} operatingMode={operatingMode} />;
      case 'email':
        return <EmailResult data={result} operatingMode={operatingMode} />;
      case 'brandGuide':
        return <BrandGuideResult data={result} operatingMode={operatingMode} />;
      default:
        return <div className="text-red-400">Error: Unknown result type.</div>;
    }
  };

  return <div className="animate-fade-in">{renderResult()}</div>;
};

export default ResultsDisplay;
