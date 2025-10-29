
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

// --- Placeholder for initial state ---
const WelcomePlaceholder: React.FC<{ activeMode: Mode }> = ({ activeMode }) => {
  const modeDetails: Record<Mode, { icon: string; title: string; description: string; tip: string }> = {
    brief: {
      icon: 'fa-file-invoice',
      title: 'Craft Your Sales Brief',
      description: 'This is the foundation of your campaign. Define your goals, audience, and message to guide your entire strategy.',
      tip: 'Be specific about your goals and audience for the best results.'
    },
    persona: {
      icon: 'fa-user-astronaut',
      title: 'Meet Your Buyer Persona',
      description: 'Go beyond demographics to understand the motivations and pain points that drive your ideal customer.',
      tip: 'Think like your customer. What are their real-life frustrations? The more empathy, the better the persona.'
    },
    campaign: {
      icon: 'fa-rocket',
      title: 'Architect Your Growth Campaign',
      description: 'Plan your multi-channel attack. Define objectives, channels, and KPIs to create a roadmap for success.',
      tip: 'A great campaign starts with a clear objective. What is the single most important thing you want to achieve?'
    },
    script: {
      icon: 'fa-clapperboard',
      title: 'Produce a Viral Video Script',
      description: 'Generate a shot-by-shot script for platforms like TikTok and Reels, engineered to stop the scroll and drive sales.',
      tip: 'For video, the first 3 seconds are everything. Focus on creating a strong hook.'
    },
    email: {
      icon: 'fa-envelope-open-text',
      title: 'Launch Your Email Sequence',
      description: 'Create automated email campaigns that nurture leads, recover abandoned carts, and drive repeat purchases.',
      tip: 'A compelling offer is the engine of an email campaign. What can you offer that provides real value?'
    },
    brandGuide: {
      icon: 'fa-gem',
      title: 'Define Your Brand Guide',
      description: 'Synthesize your strategy into a core document that defines your brand voice, messaging, and competitive positioning.',
      tip: 'Your brand is your story. Use this guide to ensure you\'re telling a consistent and powerful one.'
    }
  };

  const details = modeDetails[activeMode];
  const modeName = activeMode.charAt(0).toUpperCase() + activeMode.slice(1).replace('Guide', ' Guide');
  
  return (
     <div className="flex justify-center items-center animate-fade-in">
        <div className="bg-primary p-4 border border-border-color rounded-lg text-text-secondary shadow-lg max-w-2xl mx-auto">
            <p className="text-sm [text-wrap:balance] text-center"><i className="fa-solid fa-lightbulb mr-2 text-yellow-400"></i><strong>Pro Tip for {modeName}:</strong> {details.tip}</p>
        </div>
    </div>
  );
};


// --- Main Component ---
interface ResultsDisplayProps {
  result: any | null;
  isLoading: boolean;
  loadingStatus: string;
  operatingMode: OperatingMode;
  activeMode: Mode;
}

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ result, isLoading, loadingStatus, operatingMode, activeMode }) => {
  if (isLoading) {
    return <LoadingSpinner status={loadingStatus} />;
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
  }

  return <div className="animate-fade-in">{renderResult()}</div>;
};

export default ResultsDisplay;
