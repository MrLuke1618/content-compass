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
    <div className="h-full min-h-0 bg-[#090D16] border border-[#1E293B] rounded-xl p-5 flex flex-col justify-center gap-4 overflow-hidden">
      <div className="flex items-start gap-4">
        <div className="relative w-14 h-14 rounded-2xl bg-[#131B2E] border border-[#34D399]/50 flex items-center justify-center text-[#34D399] flex-shrink-0 shadow-lg shadow-[#34D399]/10">
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#34D399] animate-ping" />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#34D399]" />
          <i className={`fa-solid ${details.icon} text-xl animate-pulse`} />
        </div>
        <div className="min-w-0 space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#34D399]/15 text-[#34D399] border border-[#34D399]/40">
              <span className="w-1.5 h-1.5 rounded-full bg-[#34D399] animate-pulse" />
              Awaiting Synthesis
            </span>
            <h3 className="text-lg font-extrabold text-white">{details.title}</h3>
          </div>
          <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">{details.description}</p>
          <div className="mt-2 p-3 rounded-lg bg-[#05070B] border border-[#1E293B] text-xs text-[#CBD5E1] flex items-start gap-2">
            <i className="fa-solid fa-lightbulb text-[#34D399] mt-0.5" />
            <span>
              <strong className="text-white">Tactical Tip:</strong> {details.tip}
            </span>
          </div>
        </div>
      </div>

      {/* Live Preview Telemetry Strip */}
      <div className="rounded-xl border border-[#1E293B] bg-[#05070B] p-3 grid grid-cols-3 gap-2">
        <div className="rounded-lg bg-[#131B2E] border border-[#1E293B] p-2.5 space-y-1.5">
          <span className="block font-mono text-[10px] text-[#34D399]">01 · HOOK ENGINE</span>
          <div className="h-1.5 rounded bg-[#34D399]/40 w-4/5 animate-pulse" />
        </div>
        <div className="rounded-lg bg-[#131B2E] border border-[#1E293B] p-2.5 space-y-1.5">
          <span className="block font-mono text-[10px] text-[#94A3B8]">02 · PERSONA FIT</span>
          <div className="h-1.5 rounded bg-[#34D399]/25 w-3/5 animate-pulse" />
        </div>
        <div className="rounded-lg bg-[#131B2E] border border-[#1E293B] p-2.5 space-y-1.5">
          <span className="block font-mono text-[10px] text-[#94A3B8]">03 · HANDOFF READY</span>
          <div className="h-1.5 rounded bg-[#34D399]/25 w-2/3 animate-pulse" />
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
      <div className="h-full min-h-0 bg-[#090D16] border border-[#1E293B] rounded-xl p-6 flex items-center justify-center">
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

  return <div className="h-full min-h-0 overflow-hidden flex flex-col">{renderResult()}</div>;
};

export default ResultsDisplay;
